(() => {
  const RT_STORAGE_KEY = "toeic_reading_tips_v1";
  const OPT_LETTERS = ["A", "B", "C", "D"];

  let data = null;
  let starredIds = loadStarredIds();
  let activeFilter = "all"; // "all" | "pacing" | "part5" | "part6" | "part7" | "paraphrase" | "starred"
  let searchQuery = "";
  let revealAll = false;
  // 本次頁面互動狀態（不寫入既有 localStorage）
  const demoState = {}; // { [tipId]: { picked: number|null, revealed: boolean } }

  // ==================== Helpers ====================
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadStarredIds() {
    try {
      const raw = localStorage.getItem(RT_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed?.starredIds) ? [...new Set(parsed.starredIds.map(String))] : [];
    } catch {
      return [];
    }
  }

  function saveStarredIds() {
    try {
      localStorage.setItem(RT_STORAGE_KEY, JSON.stringify({ starredIds }));
    } catch {
      // ignore storage quota errors gracefully
    }
  }

  function isStarred(id) {
    return starredIds.includes(String(id));
  }

  function toggleStar(id) {
    const key = String(id);
    if (starredIds.includes(key)) {
      starredIds = starredIds.filter(x => x !== key);
    } else {
      starredIds.push(key);
    }
    saveStarredIds();
    render();
  }

  function speakEnglish(text) {
    const clean = String(text || "").replace(/_____/g, " ").trim();
    if (!clean) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window) || typeof window.SpeechSynthesisUtterance !== "function") {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = "en-US";
      u.rate = 0.98;
      window.speechSynthesis.speak(u);
    } catch {
      // 安全防呆：不支援或權限受限時靜默忽略
    }
  }

  function stopSpeechSafely() {
    try {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // ignore
    }
  }

  function matchesQuery(text, q) {
    if (!q) return true;
    return String(text || "").toLowerCase().includes(q);
  }

  function filterTips(tips) {
    const q = searchQuery.trim().toLowerCase();
    return tips.filter(tip => {
      if (activeFilter === "part5" && tip.part !== "part5") return false;
      if (activeFilter === "part6" && tip.part !== "part6") return false;
      if (activeFilter === "part7" && tip.part !== "part7") return false;
      if (activeFilter === "starred" && !isStarred(tip.id)) return false;
      if (!q) return true;
      const haystack = [
        tip.partLabel,
        tip.badge,
        tip.title,
        tip.mnemonic,
        ...(tip.steps || []),
        tip.demo?.context || "",
        tip.demo?.prompt || "",
        ...(tip.demo?.options || []),
        tip.demo?.clueTag || "",
        tip.demo?.explanation || ""
      ].join(" ");
      return matchesQuery(haystack, q);
    });
  }

  function filterParaphrases(items) {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(p => matchesQuery(`${p.original} ${p.rewrite} ${p.zh}`, q));
  }

  // ==================== Renderers ====================
  function renderHero() {
    const segments = data.pacingPlan?.segments || [];
    const barHtml = segments
      .map(s => `<div class="rt-pace-seg-${escapeHtml(s.color)}" style="width:${Number(s.pct) || 10}%" title="${escapeHtml(s.part)}：${escapeHtml(s.minutes)}"></div>`)
      .join("");
    const legendHtml = segments
      .map(s => `<span class="rt-legend-item"><span class="rt-dot rt-pace-seg-${escapeHtml(s.color)}"></span>${escapeHtml(s.part)} ${escapeHtml(s.minutes)}</span>`)
      .join("");

    return `
      <div class="rt-hero">
        <div class="rt-hero-top">
          <div>
            <h2 class="rt-hero-title">${escapeHtml(data.meta.title)}</h2>
            <p class="rt-hero-sub">${escapeHtml(data.meta.subtitle)}</p>
          </div>
          <div class="rt-hero-actions">
            <button class="btn btn-primary btn-sm" id="rt-toggle-reveal-all" type="button">
              ${revealAll ? "🙈 收合全部解析" : "👀 一鍵展開全部解析"}
            </button>
          </div>
        </div>
        <div class="rt-mini-pace" aria-label="75分鐘閱讀配速條">${barHtml}</div>
        <div class="rt-mini-pace-legend">${legendHtml}</div>
      </div>
    `;
  }

  function renderControls() {
    const counts = {
      all: data.tips.length,
      part5: data.tips.filter(t => t.part === "part5").length,
      part6: data.tips.filter(t => t.part === "part6").length,
      part7: data.tips.filter(t => t.part === "part7").length,
      starred: starredIds.length,
      paraphrase: (data.paraphrases || []).length
    };
    const tabs = [
      { id: "all", label: `全部技巧 (${counts.all})` },
      { id: "pacing", label: "⏱️ 配速與止損線" },
      { id: "part5", label: `⚡ Part 5 (${counts.part5})` },
      { id: "part6", label: `📄 Part 6 (${counts.part6})` },
      { id: "part7", label: `📚 Part 7 (${counts.part7})` },
      { id: "paraphrase", label: `🔁 同義替換 (${counts.paraphrase})` },
      { id: "starred", label: `⭐ 考前必看 (${counts.starred})` }
    ];

    return `
      <div class="rt-controls">
        <div class="rt-subtab-bar" role="tablist" aria-label="閱讀解題速查分類">
          ${tabs.map(t => `
            <button class="rt-subtab-btn ${activeFilter === t.id ? "active" : ""}" data-rt-filter="${t.id}" type="button">
              ${escapeHtml(t.label)}
            </button>
          `).join("")}
        </div>
        <div class="rt-search-wrap">
          <input
            type="search"
            id="rt-search-input"
            class="rt-search-input"
            value="${escapeHtml(searchQuery)}"
            placeholder="🔍 搜尋口訣、關鍵字（如 However、被動、星號）"
            aria-label="搜尋閱讀解題技巧"
          />
        </div>
      </div>
    `;
  }

  function renderPacingSection() {
    const plan = data.pacingPlan;
    if (!plan) return "";
    return `
      <div class="rt-panel-card">
        <h3 class="rt-panel-title">⏱️ 75 分鐘實戰配速表（目標 550–600+ 專屬）</h3>
        <div class="rt-panel-headline">🎯 ${escapeHtml(plan.headline)}</div>
        <div class="rt-pacing-grid">
          ${plan.segments.map(s => `
            <div class="rt-pace-card rt-border-${escapeHtml(s.color)}">
              <div class="rt-pace-part">${escapeHtml(s.part)}｜${escapeHtml(s.name)}</div>
              <div class="rt-pace-min">${escapeHtml(s.minutes)}</div>
              <div class="rt-pace-meta">${escapeHtml(s.perQ)}</div>
              <div class="rt-pace-check">⏰ ${escapeHtml(s.checkpoint)}</div>
              <p class="rt-pace-action">${escapeHtml(s.action)}</p>
            </div>
          `).join("")}
        </div>
        <div class="rt-stoploss-box">
          <h4 class="rt-stoploss-title">🛑 四條鐵血猜題止損線（卡住立刻切斷，保護後面拿分區）</h4>
          <ul class="rt-stoploss-list">
            ${plan.stopLossRules.map(rule => `<li>${escapeHtml(rule)}</li>`).join("")}
          </ul>
        </div>
      </div>
    `;
  }

  function renderTipCard(tip) {
    const st = demoState[tip.id] || { picked: null, revealed: false };
    const showExplain = revealAll || st.revealed || st.picked !== null;
    const isLongOpts = (tip.demo.options || []).some(opt => String(opt).length > 22);
    const pillClass = tip.part === "part5" ? "pill-indigo" : (tip.part === "part6" ? "pill-violet" : "pill-emerald");
    const starred = isStarred(tip.id);

    const optionsHtml = (tip.demo.options || []).map((opt, idx) => {
      let cls = "rt-opt-btn";
      if (showExplain) {
        if (idx === tip.demo.answer) cls += " is-correct";
        else if (st.picked === idx) cls += " is-wrong";
      }
      return `
        <button class="${cls}" type="button" data-rt-pick="${escapeHtml(tip.id)}" data-rt-idx="${idx}">
          (${OPT_LETTERS[idx] || idx + 1}) ${escapeHtml(opt)}
        </button>
      `;
    }).join("");

    let verdictPrefix = "";
    if (st.picked !== null) {
      verdictPrefix = st.picked === tip.demo.answer
        ? "✅ 秒殺答對！ "
        : `❌ 正解是 (${OPT_LETTERS[tip.demo.answer]})。 `;
    } else if (showExplain) {
      verdictPrefix = `✅ 正解：(${OPT_LETTERS[tip.demo.answer]}) `;
    }

    return `
      <article class="rt-tip-card rt-${escapeHtml(tip.part)}">
        <div class="rt-card-top">
          <div class="rt-card-badges">
            <span class="pill ${pillClass}">${escapeHtml(tip.partLabel)}</span>
            <span class="pill pill-amber">${escapeHtml(tip.badge)}</span>
          </div>
          <button class="rt-star-btn ${starred ? "starred" : ""}" type="button" data-rt-star="${escapeHtml(tip.id)}">
            ${starred ? "⭐ 已標記" : "☆ 考前必看"}
          </button>
        </div>

        <h3 class="rt-card-title">${escapeHtml(tip.title)}</h3>

        <div class="rt-mnemonic">
          <span class="rt-mnemonic-label">口訣</span>${escapeHtml(tip.mnemonic)}
        </div>

        <ul class="rt-steps">
          ${(tip.steps || []).map(step => `<li>${escapeHtml(step)}</li>`).join("")}
        </ul>

        <div class="rt-demo-box">
          <div class="rt-demo-head">
            <span class="rt-demo-label">⚡ 實戰示範（點選項直接測驗）</span>
            <div class="rt-demo-head-btns">
              ${tip.demo.speakText ? `<button class="rt-mini-btn" type="button" data-rt-speak="${escapeHtml(tip.demo.speakText)}">🔊 朗讀</button>` : ""}
              <button class="rt-mini-btn" type="button" data-rt-reveal="${escapeHtml(tip.id)}">
                ${showExplain && !revealAll ? "🙈 收合解析" : "👀 看解析"}
              </button>
            </div>
          </div>

          ${tip.demo.context ? `<div class="rt-demo-context">${escapeHtml(tip.demo.context)}</div>` : ""}
          <div class="rt-demo-prompt">${escapeHtml(tip.demo.prompt)}</div>

          <div class="rt-demo-options ${isLongOpts ? "rt-opts-stack" : ""}">
            ${optionsHtml}
          </div>

          ${showExplain ? `
            <div class="rt-demo-explain ${st.picked !== null && st.picked !== tip.demo.answer ? "is-wrong-picked" : ""}">
              <div class="rt-clue-pill">${escapeHtml(tip.demo.clueTag)}</div>
              <div><strong>${escapeHtml(verdictPrefix)}</strong>${escapeHtml(tip.demo.explanation)}</div>
            </div>
          ` : ""}
        </div>
      </article>
    `;
  }

  function renderParaphraseSection() {
    const list = filterParaphrases(data.paraphrases || []);
    return `
      <div class="rt-panel-card">
        <h3 class="rt-panel-title">🔁 Part 7 必背高頻同義替換（Paraphrasing）速查表</h3>
        <p class="rt-hero-sub" style="margin-bottom:12px;">看到左邊原文寫法，眼睛直接聯想右邊選項改寫；點 🔊 可聽美式發音。</p>
        ${list.length ? `
          <div class="rt-para-grid">
            ${list.map(p => `
              <div class="rt-para-item">
                <div class="rt-para-row">
                  <span class="rt-para-zh">${escapeHtml(p.zh)}</span>
                  <button class="rt-mini-btn" type="button" data-rt-speak="${escapeHtml(p.original.split("/")[0].trim() + ". " + p.rewrite.split("/")[0].trim())}">🔊 唸一組</button>
                </div>
                <div class="rt-para-pair">
                  <span class="rt-para-orig">${escapeHtml(p.original)}</span>
                  <span class="rt-para-arrow">↔</span>
                  <span class="rt-para-rew">${escapeHtml(p.rewrite)}</span>
                </div>
              </div>
            `).join("")}
          </div>
        ` : `<div class="rt-empty">找不到符合「${escapeHtml(searchQuery)}」的同義替換詞組。</div>`}
      </div>
    `;
  }

  function renderBody() {
    if (activeFilter === "pacing") {
      return renderPacingSection();
    }
    if (activeFilter === "paraphrase") {
      return renderParaphraseSection();
    }

    const filtered = filterTips(data.tips || []);
    if (!filtered.length) {
      const msg = activeFilter === "starred"
        ? "目前還沒有標記「考前必看」的技巧。點卡片右上角的「☆ 考前必看」即可收藏！"
        : `找不到符合「${escapeHtml(searchQuery)}」的解題技巧，試著換個關鍵字。`;
      return `<div class="rt-empty">${msg}</div>`;
    }

    return `<div class="rt-cards-grid">${filtered.map(renderTipCard).join("")}</div>`;
  }

  function render() {
    const root = document.getElementById("rt-app-root");
    if (!root || !data) return;

    const activeEl = document.activeElement;
    const keepSearchFocus = activeEl && activeEl.id === "rt-search-input";
    const selStart = keepSearchFocus ? activeEl.selectionStart : null;
    const selEnd = keepSearchFocus ? activeEl.selectionEnd : null;

    root.innerHTML = renderHero() + renderControls() + renderBody();
    bindDynamicEvents(root);

    if (keepSearchFocus) {
      const nextInput = document.getElementById("rt-search-input");
      if (nextInput) {
        nextInput.focus();
        if (selStart !== null && selEnd !== null) {
          try { nextInput.setSelectionRange(selStart, selEnd); } catch {}
        }
      }
    }
  }

  function bindDynamicEvents(root) {
    root.querySelector("#rt-toggle-reveal-all")?.addEventListener("click", () => {
      revealAll = !revealAll;
      render();
    });

    root.querySelectorAll("[data-rt-filter]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.rtFilter || "all";
        render();
      });
    });

    root.querySelector("#rt-search-input")?.addEventListener("input", e => {
      searchQuery = e.target.value || "";
      render();
    });

    root.querySelectorAll("[data-rt-star]").forEach(btn => {
      btn.addEventListener("click", () => {
        toggleStar(btn.dataset.rtStar);
      });
    });

    root.querySelectorAll("[data-rt-pick]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.rtPick;
        const idx = Number(btn.dataset.rtIdx);
        demoState[id] = { picked: idx, revealed: true };
        render();
      });
    });

    root.querySelectorAll("[data-rt-reveal]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.rtReveal;
        if (revealAll) {
          revealAll = false;
          demoState[id] = { picked: null, revealed: false };
        } else {
          const cur = demoState[id] || { picked: null, revealed: false };
          const nextRev = !(cur.revealed || cur.picked !== null);
          demoState[id] = { picked: nextRev ? cur.picked : null, revealed: nextRev };
        }
        render();
      });
    });

    root.querySelectorAll("[data-rt-speak]").forEach(btn => {
      btn.addEventListener("click", () => {
        speakEnglish(btn.dataset.rtSpeak);
      });
    });
  }

  // ==================== Init ====================
  function init() {
    data = window.READING_TIPS_DATA;
    if (!data) {
      console.error("READING_TIPS_DATA 未載入");
      return;
    }

    render();

    // 離開本分頁時安全停止朗讀
    document.querySelectorAll(".tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.dataset.tab !== "reading-tips") {
          stopSpeechSafely();
        }
      });
    });

    window.__READING_TIPS_API__ = {
      RT_STORAGE_KEY,
      getData: () => data,
      getStarredIds: () => [...starredIds],
      setFilter: f => { activeFilter = f; render(); }
    };
  }

  document.addEventListener("DOMContentLoaded", init);
})();
