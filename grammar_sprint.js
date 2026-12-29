(() => {
  const GS_STORAGE_KEY = "toeic_grammar_sprint_v1";
  const DEFAULT_GS_STATE = {
    wrongIds: [],
    stats: { right: 0, total: 0 },
    timerEnabled: true,
    timerSeconds: 25
  };

  let data = null;
  let gsState = loadGsState();
  let currentSubtab = "pos";
  let quizMode = "part5"; // "part5" | "part6" | "wrong"
  let p5TopicFilter = "all";
  let p5Queue = [];
  let p5Index = 0;
  let p5Answered = false;

  let p6PassageIdx = 0;
  let p6Answers = {}; // { [passageId]: { [qId]: chosenIdx } }

  let wrongQueue = [];
  let wrongIndex = 0;
  let wrongAnswered = false;

  let hideMods = false;
  let timerId = null;
  let timerRemaining = 25;
  let timerElapsed = 0;
  let questionStartTs = Date.now();
  let activeQuestionKey = null;

  // ==================== Helpers ====================
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeRegex(str) {
    return String(str || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function loadGsState() {
    try {
      const raw = localStorage.getItem(GS_STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_GS_STATE);
      const parsed = JSON.parse(raw);
      return {
        wrongIds: Array.isArray(parsed.wrongIds) ? [...new Set(parsed.wrongIds.map(String))] : [],
        stats: {
          right: Number(parsed.stats?.right) || 0,
          total: Number(parsed.stats?.total) || 0
        },
        timerEnabled: typeof parsed.timerEnabled === "boolean" ? parsed.timerEnabled : true,
        timerSeconds: [15, 20, 25].includes(Number(parsed.timerSeconds)) ? Number(parsed.timerSeconds) : 25
      };
    } catch {
      return structuredClone(DEFAULT_GS_STATE);
    }
  }

  function saveGsState() {
    try {
      localStorage.setItem(GS_STORAGE_KEY, JSON.stringify(gsState));
    } catch {
      // ignore storage quota errors gracefully
    }
    updateSummaryBadges();
  }

  function speakSentence(text) {
    const clean = String(text || "").replace(/_____/g, " ").replace(/\{\{\d+\}\}/g, " ").trim();
    if (!clean) return;
    if (window.__TOEIC_TEST_API__ && typeof window.__TOEIC_TEST_API__.speakText === "function") {
      window.__TOEIC_TEST_API__.speakText(clean);
      return;
    }
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = "en-US";
        u.rate = 1.0;
        window.speechSynthesis.speak(u);
      } catch {
        // ignore speech synthesis errors
      }
    }
  }

  function shuffleArray(arr) {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function highlightKeywordsPlain(text, keywords, cssClass = "gs-cue-hl") {
    const src = String(text || "");
    const list = (Array.isArray(keywords) ? keywords : [])
      .map(k => String(k || "").trim())
      .filter(k => k.length > 0)
      .sort((a, b) => b.length - a.length);
    if (!list.length) return escapeHtml(src);

    const pattern = list.map(k => {
      const esc = escapeRegex(k);
      const leftBound = /^[A-Za-z0-9]/.test(k) ? "\\b" : "";
      const rightBound = /[A-Za-z0-9]$/.test(k) ? "\\b" : "";
      return `${leftBound}${esc}${rightBound}`;
    }).join("|");
    let re;
    try {
      re = new RegExp(`(${pattern})`, "gi");
    } catch {
      return escapeHtml(src);
    }

    let html = "";
    let last = 0;
    let m;
    while ((m = re.exec(src)) !== null) {
      html += escapeHtml(src.slice(last, m.index));
      html += `<span class="${cssClass}">${escapeHtml(m[0])}</span>`;
      last = m.index + m[0].length;
      if (m[0].length === 0) re.lastIndex++;
    }
    html += escapeHtml(src.slice(last));
    return html;
  }

  function formatPart5Sentence(q, revealMode = false) {
    const blankText = revealMode ? q.options[q.answer] : "_____";
    const blankHtml = revealMode
      ? `<span class="gs-ans-slot">${escapeHtml(blankText)}</span>`
      : `<span class="blank-slot">${escapeHtml(blankText)}</span>`;
    const parts = String(q.sentence || "").split("_____");
    if (parts.length < 2) {
      return revealMode ? highlightKeywordsPlain(q.sentence, q.cueKeywords) : escapeHtml(q.sentence);
    }
    const left = revealMode ? highlightKeywordsPlain(parts[0], q.cueKeywords) : escapeHtml(parts[0]);
    const right = revealMode ? highlightKeywordsPlain(parts.slice(1).join("_____"), q.cueKeywords) : escapeHtml(parts.slice(1).join("_____"));
    return `${left}${blankHtml}${right}`;
  }

  function updateSummaryBadges() {
    const statsEl = document.getElementById("gs-stats-pill");
    if (statsEl) {
      const pct = gsState.stats.total ? Math.round((gsState.stats.right / gsState.stats.total) * 100) : 0;
      statsEl.textContent = `本次累積：${gsState.stats.right} / ${gsState.stats.total} (${pct}%)`;
    }
    const cnt = gsState.wrongIds.length;
    ["gs-hero-wrong-count", "gs-tab-wrong-count", "gs-mode-wrong-count"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(cnt);
    });
  }

  function addWrongId(id) {
    if (!id) return;
    if (!gsState.wrongIds.includes(id)) {
      gsState.wrongIds.unshift(id);
    }
    saveGsState();
  }

  function removeWrongId(id) {
    gsState.wrongIds = gsState.wrongIds.filter(x => x !== id);
    saveGsState();
  }

  function isGrammarTabActive() {
    return Boolean(document.getElementById("tab-grammar")?.classList.contains("active"));
  }

  // ==================== Timer ====================
  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function renderTimerUI() {
    const wrap = document.getElementById("gs-timer-bar-wrap");
    const txt = document.getElementById("gs-timer-text");
    const fill = document.getElementById("gs-timer-fill");
    const alertEl = document.getElementById("gs-overtime-alert");
    if (!wrap || !txt || !fill) return;

    wrap.classList.toggle("hidden", !gsState.timerEnabled || quizMode === "part6");
    if (!gsState.timerEnabled) {
      if (alertEl) alertEl.classList.add("hidden");
      return;
    }

    const total = gsState.timerSeconds;
    const clamped = Math.max(0, timerRemaining);
    const pct = total > 0 ? Math.max(0, Math.min(100, (clamped / total) * 100)) : 0;
    const warn = clamped <= 10 && clamped > 5;
    const urgent = clamped <= 5;

    txt.textContent = `${clamped}s`;
    txt.classList.toggle("warn", warn);
    txt.classList.toggle("urgent", urgent);
    fill.style.width = `${pct}%`;
    fill.classList.toggle("warn", warn);
    fill.classList.toggle("urgent", urgent);
    if (alertEl) {
      alertEl.textContent = `⏰ 已達 ${total} 秒建議時間（考場請果斷作答，仍可直接選取答案）`;
      alertEl.classList.toggle("hidden", clamped > 0);
    }
  }

  function startTimerForQuestion(qKey) {
    stopTimer();
    activeQuestionKey = qKey;
    timerRemaining = gsState.timerSeconds;
    timerElapsed = 0;
    questionStartTs = Date.now();
    renderTimerUI();
    if (!gsState.timerEnabled || !isGrammarTabActive() || currentSubtab !== "quiz" || quizMode === "part6") {
      return;
    }
    timerId = setInterval(() => {
      timerElapsed += 1;
      timerRemaining = Math.max(0, gsState.timerSeconds - timerElapsed);
      renderTimerUI();
      if (timerRemaining <= 0) {
        stopTimer();
      }
    }, 1000);
  }

  // ==================== Lookup Helpers ====================
  function buildQuestionIndex() {
    const map = new Map();
    (data.part5Questions || []).forEach(q => {
      map.set(q.id, { kind: "part5", question: q });
    });
    (data.part6Passages || []).forEach(p => {
      (p.questions || []).forEach(q => {
        map.set(q.id, { kind: "part6", passage: p, question: q });
      });
    });
    return map;
  }

  // ==================== Module 1: 八大詞類與秒殺公式 ====================
  function renderPosModule() {
    const root = document.getElementById("gs-panel-pos");
    if (!root) return;

    const posCardsHtml = data.partsOfSpeech.map(item => `
      <article class="gs-pos-card ${escapeHtml(item.colorClass)}">
        <div class="gs-pos-card-head">
          <div class="gs-pos-title">${escapeHtml(item.name)} <span class="gs-pos-abbr">${escapeHtml(item.abbr)}</span></div>
          <button class="btn btn-audio-outline btn-sm" type="button" data-gs-speak="${escapeHtml(item.exampleEn)}">🔊</button>
        </div>
        <div class="gs-pos-role">${escapeHtml(item.role)}</div>
        <ul class="gs-pos-list">
          ${item.positions.map(p => `<li>${escapeHtml(p)}</li>`).join("")}
        </ul>
        <div class="gs-example-box">
          <div class="gs-example-en">${highlightKeywordsPlain(item.exampleEn, item.exampleHighlight)}</div>
          <div class="gs-example-zh">${escapeHtml(item.exampleZh)}</div>
        </div>
        <div class="gs-pos-tip">💡 ${escapeHtml(item.tip)}</div>
      </article>
    `).join("");

    const chainHtml = data.posPositionMap.goldenOrder.map((blk, i) => `
      <div class="gs-chain-block ${escapeHtml(blk.roleClass)}">${escapeHtml(blk.label)}<span>${escapeHtml(blk.sub)}</span></div>
      ${i < data.posPositionMap.goldenOrder.length - 1 ? `<span class="gs-chain-arrow">→</span>` : ""}
    `).join("");

    const formulasHtml = data.posPositionMap.formulas.map(f => `
      <div class="gs-formula-card ${escapeHtml(f.posClass)}">
        <div class="gs-formula-title">${escapeHtml(f.title)}</div>
        <div class="gs-formula-cues">
          <span class="gs-cue-left">左：${escapeHtml(f.leftCue)}</span>
          <span class="gs-blank-pill">${escapeHtml(f.answerPos)}</span>
          <span class="gs-cue-right">右：${escapeHtml(f.rightCue)}</span>
        </div>
        <div class="gs-formula-ex">
          ${escapeHtml(f.exampleBefore)}<span class="gs-cue-left">${escapeHtml(f.exampleLeft)}</span>
          <span class="gs-ans-slot">${escapeHtml(f.exampleAnswer)}</span>
          <span class="gs-cue-right">${escapeHtml(f.exampleRight)}</span>${escapeHtml(f.exampleAfter)}
        </div>
        <div class="gs-formula-note">${escapeHtml(f.note)}</div>
      </div>
    `).join("");

    const suffixHtml = data.suffixTable.groups.map(g => `
      <h4 class="gs-suffix-group-title ${escapeHtml(g.posClass)}">${escapeHtml(g.groupTitle)}</h4>
      <div class="gs-table-wrap">
        <table class="gs-table">
          <thead>
            <tr>
              <th style="width:22%">字尾／字首</th>
              <th style="width:16%">判定</th>
              <th style="width:30%">常見多益例字</th>
              <th>陷阱與提醒</th>
            </tr>
          </thead>
          <tbody>
            ${g.items.map(it => `
              <tr>
                <td><code>${escapeHtml(it.suffix)}</code></td>
                <td><strong>${escapeHtml(it.rate)}</strong></td>
                <td>${escapeHtml(it.examples)}</td>
                <td>${escapeHtml(it.trapNote)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `).join("");

    root.innerHTML = `
      <div class="gs-section-card">
        <div class="gs-section-head">
          <h3>🧱 八大詞類速查卡</h3>
          <span class="pill pill-indigo">考前 3 分鐘快速掃描</span>
        </div>
        <div class="gs-pos-grid">${posCardsHtml}</div>
      </div>

      <div class="gs-section-card">
        <div class="gs-section-head">
          <h3>⚡ Part 5 詞性秒殺位置圖</h3>
          <span class="pill pill-amber">藍底左提示｜橘底右提示</span>
        </div>
        <p class="gs-section-sub">黃金排列順序：<strong>${escapeHtml(data.posPositionMap.goldenExample)}</strong></p>
        <div class="gs-order-chain">${chainHtml}</div>
        <div class="gs-formula-grid">${formulasHtml}</div>
      </div>

      <div class="gs-section-card">
        <div class="gs-section-head">
          <h3>🏷️ 高頻詞性字尾對照表</h3>
          <span class="pill pill-emerald">名詞 / 形容詞 / 副詞 / 動詞</span>
        </div>
        ${suffixHtml}
      </div>
    `;

    root.querySelectorAll("[data-gs-speak]").forEach(btn => {
      btn.addEventListener("click", () => speakSentence(btn.dataset.gsSpeak));
    });
  }

  // ==================== Module 2: 五大基本句型 ====================
  function roleToClass(role) {
    if (role === "S") return "gs-role-s";
    if (role === "V") return "gs-role-v";
    if (role === "O") return "gs-role-o";
    if (role === "C") return "gs-role-c";
    return "gs-role-mod";
  }

  function renderPatternsModule() {
    const root = document.getElementById("gs-panel-patterns");
    if (!root) return;

    const patternsHtml = data.sentencePatterns.map(p => `
      <article class="gs-pattern-card">
        <div class="gs-pattern-head">
          <div>
            <span class="pill pill-indigo">${escapeHtml(p.code)}</span>
            <strong style="margin-left:6px; font-size:15px;">${escapeHtml(p.title)}</strong>
          </div>
          <div class="gs-pattern-formula">
            ${p.formulaTokens.map((t, idx) => `
              <span class="gs-role-chip ${roleToClass(t.role)}">${escapeHtml(t.label)}</span>
              ${idx < p.formulaTokens.length - 1 ? `<span class="gs-chain-arrow">+</span>` : ""}
            `).join("")}
          </div>
        </div>
        <div style="font-size:13px; color:#334155;">${escapeHtml(p.desc)}</div>
        <div class="gs-pattern-ex-row">
          ${p.exampleTokens.map(t => `<span class="gs-role-chip ${roleToClass(t.role)}">${escapeHtml(t.text)}</span>`).join("")}
        </div>
        <div class="gs-example-zh">${escapeHtml(p.exampleZh)}</div>
        <div class="gs-pos-tip" style="margin-top:8px;">⚡ 考點秒殺：${escapeHtml(p.examKey)}</div>
        <div class="gs-pattern-signals">高頻代表動詞：${p.signalVerbs.map(v => `<code>${escapeHtml(v)}</code>`).join("")}</div>
      </article>
    `).join("");

    const stepsHtml = data.longSentenceSteps.steps.map(s => `
      <div class="gs-step-box">
        <div class="gs-step-num">${escapeHtml(s.num)}</div>
        <div class="gs-step-title">${escapeHtml(s.title)}</div>
        <div class="gs-step-desc">${escapeHtml(s.desc)}</div>
      </div>
    `).join("");

    const demosHtml = data.longSentenceSteps.demos.map(d => `
      <div class="gs-demo-box ${hideMods ? "gs-hide-mods" : ""}">
        <div class="gs-demo-title">${escapeHtml(d.title)}</div>
        <div class="gs-demo-tokens">
          ${d.tokens.map(t => `<span class="gs-role-chip ${roleToClass(t.role)}">${escapeHtml(t.text)}</span>`).join("")}
        </div>
        <div class="gs-demo-summary">${escapeHtml(d.skeletonSummary)}</div>
        <div class="gs-demo-zh">${escapeHtml(d.zh)}</div>
      </div>
    `).join("");

    const trapsHtml = data.patternTraps.map(t => `
      <div class="gs-trap-card">
        <div class="gs-trap-title">⚠️ ${escapeHtml(t.title)}</div>
        <div>❌ <span class="gs-trap-bad">${escapeHtml(t.wrongSentence)}</span></div>
        <div>✅ <span class="gs-trap-good">${escapeHtml(t.rightSentence)}</span></div>
        <div style="font-size:12px; color:#64748b; margin-top:3px;">破題：${escapeHtml(t.takeaway)}</div>
      </div>
    `).join("");

    root.innerHTML = `
      <div class="gs-section-card">
        <div class="gs-section-head">
          <h3>🏗️ 五大基本句型色塊拆解</h3>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <span class="gs-role-chip gs-role-s">S 主詞</span>
            <span class="gs-role-chip gs-role-v">V 動詞</span>
            <span class="gs-role-chip gs-role-o">O 受詞</span>
            <span class="gs-role-chip gs-role-c">C 補語</span>
            <span class="gs-role-chip gs-role-mod">修飾語</span>
          </div>
        </div>
        ${patternsHtml}
      </div>

      <div class="gs-section-card">
        <div class="gs-section-head">
          <h3>✂️ 長難句抓主幹 3 步驟</h3>
          <button class="btn btn-amber btn-sm" id="gs-toggle-mods-btn" type="button">
            ${hideMods ? "👁️ 還原修飾語" : "👁️ 一鍵淡化修飾語（抓主幹）"}
          </button>
        </div>
        <div class="gs-steps-grid">${stepsHtml}</div>
        <div id="gs-demos-wrap">${demosHtml}</div>
      </div>

      <div class="gs-section-card">
        <div class="gs-section-head">
          <h3>🚨 多益常見句型陷阱</h3>
        </div>
        ${trapsHtml}
      </div>
    `;

    document.getElementById("gs-toggle-mods-btn")?.addEventListener("click", () => {
      hideMods = !hideMods;
      renderPatternsModule();
    });
  }

  // ==================== Module 3: 6 大基礎必考文法摺疊懶人包 ====================
  function renderGrammar6Module() {
    const root = document.getElementById("gs-panel-grammar6");
    if (!root) return;

    const cardsHtml = data.grammarTopics.map((topic, idx) => `
      <article class="gs-accordion-card ${idx === 0 ? "open" : ""}" data-gs-acc="${escapeHtml(topic.id)}">
        <button class="gs-accordion-trigger" type="button" aria-expanded="${idx === 0 ? "true" : "false"}">
          <div class="gs-accordion-title-wrap">
            <span class="gs-accordion-title">${escapeHtml(topic.num)} ${escapeHtml(topic.title)}</span>
            <span class="gs-accordion-summary">${escapeHtml(topic.summary)}</span>
          </div>
          <span class="gs-accordion-chevron">▼</span>
        </button>
        <div class="gs-accordion-body">
          <ul class="gs-rules-list">
            ${topic.rules.map(r => `<li>${escapeHtml(r)}</li>`).join("")}
          </ul>
          <div class="gs-table-wrap">
            <table class="gs-table">
              <thead>
                <tr>${topic.table.headers.map(h => `<th>${escapeHtml(h)}</th>`).join("")}</tr>
              </thead>
              <tbody>
                ${topic.table.rows.map(row => `<tr>${row.map(cell => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}
              </tbody>
            </table>
          </div>
          <div style="display:grid; gap:8px;">
            ${topic.examples.map(ex => `
              <div class="gs-example-box">
                <div class="gs-example-en">${highlightKeywordsPlain(ex.en, ex.highlight)}</div>
                <div class="gs-example-zh">${escapeHtml(ex.zh)}</div>
              </div>
            `).join("")}
          </div>
          <div class="gs-accordion-footer">
            <button class="btn btn-primary btn-sm" type="button" data-gs-jump-topic="${escapeHtml(topic.quizTopic)}">🎯 立刻刷本考點題目</button>
          </div>
        </div>
      </article>
    `).join("");

    root.innerHTML = `
      <div class="gs-section-card">
        <div class="gs-section-head">
          <h3>📚 Part 5–6 基礎必考文法摺疊懶人包</h3>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-ghost btn-sm" id="gs-acc-expand-all" type="button">➕ 全部展開</button>
            <button class="btn btn-ghost btn-sm" id="gs-acc-collapse-all" type="button">➖ 全部收合</button>
          </div>
        </div>
        <div class="gs-accordion-list">${cardsHtml}</div>
      </div>
    `;

    root.querySelectorAll(".gs-accordion-trigger").forEach(btn => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".gs-accordion-card");
        const isOpen = card.classList.toggle("open");
        btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      });
    });

    document.getElementById("gs-acc-expand-all")?.addEventListener("click", () => {
      root.querySelectorAll(".gs-accordion-card").forEach(c => {
        c.classList.add("open");
        c.querySelector(".gs-accordion-trigger")?.setAttribute("aria-expanded", "true");
      });
    });

    document.getElementById("gs-acc-collapse-all")?.addEventListener("click", () => {
      root.querySelectorAll(".gs-accordion-card").forEach(c => {
        c.classList.remove("open");
        c.querySelector(".gs-accordion-trigger")?.setAttribute("aria-expanded", "false");
      });
    });

    root.querySelectorAll("[data-gs-jump-topic]").forEach(btn => {
      btn.addEventListener("click", () => {
        p5TopicFilter = btn.dataset.gsJumpTopic || "all";
        quizMode = "part5";
        buildP5Queue();
        switchSubtab("quiz");
      });
    });
  }

  // ==================== Module 4: 互動快刷題庫 ====================
  function buildP5Queue(doShuffle = false) {
    const all = data.part5Questions || [];
    const filtered = p5TopicFilter === "all" ? all : all.filter(q => q.topic === p5TopicFilter);
    p5Queue = doShuffle ? shuffleArray(filtered) : [...filtered];
    p5Index = 0;
    p5Answered = false;
  }

  function buildWrongQueue() {
    const map = buildQuestionIndex();
    wrongQueue = gsState.wrongIds.map(id => map.get(id)).filter(Boolean);
    wrongIndex = 0;
    wrongAnswered = false;
  }

  function renderQuizShell() {
    const root = document.getElementById("gs-panel-quiz");
    if (!root) return;

    const p5Total = (data.part5Questions || []).length;
    const p6Count = (data.part6Passages || []).length;
    const p6QTotal = (data.part6Passages || []).reduce((acc, p) => acc + (p.questions || []).length, 0);

    root.innerHTML = `
      <div class="gs-mode-bar">
        <button class="gs-mode-btn ${quizMode === "part5" ? "active" : ""}" data-gs-qmode="part5" type="button">
          ⚡ Part 5 單句填空 (${p5Total} 題)
        </button>
        <button class="gs-mode-btn ${quizMode === "part6" ? "active" : ""}" data-gs-qmode="part6" type="button">
          📄 Part 6 段落填空 (${p6Count} 篇 / ${p6QTotal} 題)
        </button>
        <button class="gs-mode-btn gs-mode-wrong ${quizMode === "wrong" ? "active" : ""}" data-gs-qmode="wrong" type="button">
          🔥 只刷錯題 (<span id="gs-mode-wrong-count">${gsState.wrongIds.length}</span>)
        </button>
      </div>

      <div class="toolbar">
        <div class="filter-group" id="gs-quiz-filter-area">
          ${quizMode === "part5" ? `
            <label for="gs-p5-topic-select">考點篩選</label>
            <select id="gs-p5-topic-select">
              <option value="all" ${p5TopicFilter === "all" ? "selected" : ""}>全部混合快刷 (${p5Total} 題)</option>
              <option value="pos" ${p5TopicFilter === "pos" ? "selected" : ""}>八大詞類＆詞性</option>
              <option value="patterns" ${p5TopicFilter === "patterns" ? "selected" : ""}>五大基本句型</option>
              <option value="sva" ${p5TopicFilter === "sva" ? "selected" : ""}>① 主詞動詞一致</option>
              <option value="tense" ${p5TopicFilter === "tense" ? "selected" : ""}>② 時態與被動語態</option>
              <option value="conj_prep" ${p5TopicFilter === "conj_prep" ? "selected" : ""}>③ 連接詞 vs. 介系詞</option>
              <option value="pronoun" ${p5TopicFilter === "pronoun" ? "selected" : ""}>④ 代名詞格位</option>
              <option value="relative" ${p5TopicFilter === "relative" ? "selected" : ""}>⑤ 關係代名詞</option>
              <option value="participle_comp" ${p5TopicFilter === "participle_comp" ? "selected" : ""}>⑥ 分詞 V-ing/V-ed 與比較級</option>
            </select>
            <button class="btn btn-ghost btn-sm" id="gs-p5-shuffle-btn" type="button">🔀 隨機洗牌</button>
          ` : ""}
        </div>

        <div class="filter-group">
          <label class="checkbox-label">
            <input type="checkbox" id="gs-timer-toggle" ${gsState.timerEnabled ? "checked" : ""} />
            ⏱️ 單題計時提醒
          </label>
          <select id="gs-timer-seconds" aria-label="單題秒數">
            <option value="25" ${gsState.timerSeconds === 25 ? "selected" : ""}>25 秒（建議）</option>
            <option value="20" ${gsState.timerSeconds === 20 ? "selected" : ""}>20 秒</option>
            <option value="15" ${gsState.timerSeconds === 15 ? "selected" : ""}>15 秒</option>
          </select>
        </div>
      </div>

      <div id="gs-quiz-stage"></div>
    `;

    root.querySelectorAll("[data-gs-qmode]").forEach(btn => {
      btn.addEventListener("click", () => {
        switchQuizMode(btn.dataset.gsQmode);
      });
    });

    document.getElementById("gs-p5-topic-select")?.addEventListener("change", e => {
      p5TopicFilter = e.target.value;
      buildP5Queue(false);
      renderQuizStage();
    });

    document.getElementById("gs-p5-shuffle-btn")?.addEventListener("click", () => {
      buildP5Queue(true);
      renderQuizStage();
    });

    document.getElementById("gs-timer-toggle")?.addEventListener("change", e => {
      gsState.timerEnabled = Boolean(e.target.checked);
      saveGsState();
      if (!gsState.timerEnabled) {
        stopTimer();
        renderTimerUI();
      } else if (!p5Answered && !wrongAnswered && quizMode !== "part6" && activeQuestionKey) {
        startTimerForQuestion(activeQuestionKey);
      }
    });

    document.getElementById("gs-timer-seconds")?.addEventListener("change", e => {
      gsState.timerSeconds = Number(e.target.value) || 25;
      saveGsState();
      if (gsState.timerEnabled && !p5Answered && !wrongAnswered && quizMode !== "part6" && activeQuestionKey) {
        startTimerForQuestion(activeQuestionKey);
      }
    });

    renderQuizStage();
  }

  function renderOptionZhHtml(q) {
    const letters = ["A", "B", "C", "D"];
    return `
      <div class="gs-opt-zh-grid">
        ${q.optionZh.map((txt, idx) => `
          <div class="gs-opt-zh-item ${idx === q.answer ? "is-correct" : ""}">
            <strong>(${letters[idx]})</strong> ${escapeHtml(txt)}
          </div>
        `).join("")}
      </div>
    `;
  }

  function renderPart5Card() {
    const stage = document.getElementById("gs-quiz-stage");
    if (!stage) return;
    if (!p5Queue.length) buildP5Queue(false);
    if (!p5Queue.length) {
      stage.innerHTML = `<div class="empty-state">此篩選條件目前沒有題目。</div>`;
      return;
    }
    if (p5Index >= p5Queue.length) p5Index = 0;

    const q = p5Queue[p5Index];
    p5Answered = false;

    const letters = ["A", "B", "C", "D"];
    stage.innerHTML = `
      <div class="quiz-card">
        <div class="p5-top-row">
          <div class="card-tags">
            <span class="pill pill-violet">${escapeHtml(q.topicLabel)}</span>
            <span class="pill pill-slate">第 ${p5Index + 1} / ${p5Queue.length} 題</span>
            <span class="pill pill-slate">${escapeHtml(q.id)}</span>
          </div>
          <div class="gs-timer-bar-wrap" id="gs-timer-bar-wrap">
            <span class="gs-timer-text" id="gs-timer-text">${gsState.timerSeconds}s</span>
            <div class="gs-timer-track"><div class="gs-timer-fill" id="gs-timer-fill"></div></div>
          </div>
        </div>

        <div class="gs-overtime-alert hidden" id="gs-overtime-alert"></div>
        <div class="quiz-sentence" id="gs-p5-sentence">${formatPart5Sentence(q, false)}</div>

        <div class="options-grid" id="gs-p5-options">
          ${q.options.map((opt, idx) => `
            <button class="option-btn" type="button" data-gs-opt="${idx}">
              <span class="opt-letter">${letters[idx]}</span>
              <span>${escapeHtml(opt)}</span>
            </button>
          `).join("")}
        </div>

        <div class="feedback-box hidden" id="gs-p5-feedback"></div>
      </div>
    `;

    startTimerForQuestion(q.id);

    stage.querySelectorAll("[data-gs-opt]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (p5Answered) return;
        p5Answered = true;
        stopTimer();

        const chosen = Number(btn.dataset.gsOpt);
        const isCorrect = chosen === q.answer;
        gsState.stats.total += 1;
        if (isCorrect) {
          gsState.stats.right += 1;
          btn.classList.add("correct");
          saveGsState();
        } else {
          btn.classList.add("wrong");
          addWrongId(q.id);
        }

        stage.querySelectorAll("[data-gs-opt]").forEach((b, idx) => {
          b.disabled = true;
          if (idx === q.answer) b.classList.add("correct");
        });

        document.getElementById("gs-p5-sentence").innerHTML = formatPart5Sentence(q, true);
        const fullPlain = q.sentence.replace("_____", q.options[q.answer]);
        const fb = document.getElementById("gs-p5-feedback");
        fb.innerHTML = `
          <div class="feedback-header ${isCorrect ? "ok" : "err"}">
            ${isCorrect ? `✅ 答對！（費時 ${Math.round((Date.now() - questionStartTs) / 1000)} 秒）` : `❌ 答錯，已收入錯題本！正解：(${letters[q.answer]}) ${escapeHtml(q.options[q.answer])}`}
          </div>
          <div class="logic-badges">
            <span class="pill pill-indigo">考點：${escapeHtml(q.topicLabel)}</span>
            <span class="pill pill-amber">關鍵字：${escapeHtml(q.cueKeywords.join(" / "))}</span>
          </div>
          <p class="blind-tip">${escapeHtml(q.explanation)}</p>
          ${renderOptionZhHtml(q)}
          <div class="feedback-actions">
            <button class="btn btn-audio-outline btn-sm" id="gs-p5-speak-btn" type="button">🔊 朗讀完整句</button>
            <button class="btn btn-primary" id="gs-p5-next-btn" type="button">下一題 →</button>
          </div>
        `;
        fb.classList.remove("hidden");

        document.getElementById("gs-p5-speak-btn")?.addEventListener("click", () => speakSentence(fullPlain));
        document.getElementById("gs-p5-next-btn")?.addEventListener("click", () => {
          p5Index = (p5Index + 1) % p5Queue.length;
          renderPart5Card();
        });
      });
    });
  }

  function renderPart6View() {
    stopTimer();
    const stage = document.getElementById("gs-quiz-stage");
    if (!stage) return;
    const passages = data.part6Passages || [];
    if (!passages.length) {
      stage.innerHTML = `<div class="empty-state">尚無 Part 6 題組。</div>`;
      return;
    }
    const passage = passages[p6PassageIdx] || passages[0];
    if (!p6Answers[passage.id]) p6Answers[passage.id] = {};
    const ansMap = p6Answers[passage.id];
    const letters = ["A", "B", "C", "D"];

    const tabsHtml = passages.map((p, idx) => `
      <button class="btn ${idx === p6PassageIdx ? "btn-primary" : "btn-ghost"} btn-sm" type="button" data-gs-p6-tab="${idx}">
        ${escapeHtml(p.title)}
      </button>
    `).join("");

    const parasHtml = passage.paragraphs.map(para => {
      const html = escapeHtml(para).replace(/\{\{(\d+)\}\}/g, (_, numStr) => {
        const num = Number(numStr);
        const q = passage.questions.find(item => item.num === num);
        if (!q) return `(${num})`;
        const chosen = ansMap[q.id];
        let cls = "gs-p6-blank";
        let label = `[ ${num} ]`;
        if (typeof chosen === "number") {
          const ok = chosen === q.answer;
          cls += ok ? " correct" : " wrong";
          label = q.qType === "句子插入"
            ? `[ ${num}: ${letters[q.answer]} ]`
            : `[ ${num}: ${q.options[q.answer]} ]`;
        }
        return `<button class="${cls}" type="button" data-gs-scroll-q="${escapeHtml(q.id)}">${escapeHtml(label)}</button>`;
      });
      return `<p class="gs-p6-para">${html}</p>`;
    }).join("");

    const qCardsHtml = passage.questions.map(q => {
      const chosen = ansMap[q.id];
      const answered = typeof chosen === "number";
      const isCorrect = answered && chosen === q.answer;
      return `
        <article class="gs-p6-qcard" id="gs-qcard-${escapeHtml(q.id)}">
          <div class="card-tags">
            <span class="pill pill-indigo">第 ${q.num} 題</span>
            <span class="pill pill-violet">${escapeHtml(q.qType)}</span>
            <span class="pill pill-slate">${escapeHtml(q.topicLabel)}</span>
          </div>
          <div class="gs-p6-options">
            ${q.options.map((opt, idx) => {
              let cls = "option-btn";
              if (answered) {
                if (idx === q.answer) cls += " correct";
                else if (idx === chosen) cls += " wrong";
              }
              return `
                <button class="${cls}" type="button" data-gs-p6-q="${escapeHtml(q.id)}" data-gs-p6-opt="${idx}" ${answered ? "disabled" : ""}>
                  <span class="opt-letter">${letters[idx]}</span>
                  <span>${escapeHtml(opt)}</span>
                </button>
              `;
            }).join("")}
          </div>
          ${answered ? `
            <div class="feedback-box" style="margin-top:10px; padding:12px;">
              <div class="feedback-header ${isCorrect ? "ok" : "err"}">
                ${isCorrect ? "✅ 答對！" : `❌ 答錯，已收入錯題本！正解：(${letters[q.answer]})`}
              </div>
              <div class="logic-badges">
                <span class="pill pill-amber">關鍵字：${escapeHtml(q.cueKeywords.join(" / "))}</span>
              </div>
              <p class="blind-tip" style="font-size:13px;">${escapeHtml(q.explanation)}</p>
              ${renderOptionZhHtml(q)}
            </div>
          ` : ""}
        </article>
      `;
    }).join("");

    stage.innerHTML = `
      <div class="gs-p6-tabs">
        ${tabsHtml}
        <button class="btn btn-ghost btn-sm" id="gs-p6-reset-btn" type="button">🔄 重寫本篇</button>
      </div>
      <div class="gs-p6-layout">
        <div class="gs-p6-passage-card">
          <div class="card-tags" style="margin-bottom:8px;">
            <span class="pill pill-emerald">${escapeHtml(passage.docType)}</span>
            <strong style="font-size:15px;">${escapeHtml(passage.title)}</strong>
          </div>
          <div class="gs-p6-meta">${escapeHtml(passage.meta)}</div>
          ${parasHtml}
        </div>
        <div class="gs-p6-questions">${qCardsHtml}</div>
      </div>
    `;

    stage.querySelectorAll("[data-gs-p6-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        p6PassageIdx = Number(btn.dataset.gsP6Tab) || 0;
        renderPart6View();
      });
    });

    document.getElementById("gs-p6-reset-btn")?.addEventListener("click", () => {
      p6Answers[passage.id] = {};
      renderPart6View();
    });

    stage.querySelectorAll("[data-gs-scroll-q]").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(`gs-qcard-${btn.dataset.gsScrollQ}`);
        target?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });

    stage.querySelectorAll("[data-gs-p6-q]").forEach(btn => {
      btn.addEventListener("click", () => {
        const qId = btn.dataset.gsP6Q;
        const chosen = Number(btn.dataset.gsP6Opt);
        const q = passage.questions.find(item => item.id === qId);
        if (!q || typeof ansMap[qId] === "number") return;
        ansMap[qId] = chosen;
        gsState.stats.total += 1;
        if (chosen === q.answer) {
          gsState.stats.right += 1;
          saveGsState();
        } else {
          addWrongId(q.id);
        }
        renderPart6View();
      });
    });
  }

  function renderWrongReviewCard() {
    const stage = document.getElementById("gs-quiz-stage");
    if (!stage) return;
    if (!wrongQueue.length) {
      stopTimer();
      stage.innerHTML = `<div class="empty-state">🎉 目前沒有閱讀文法錯題！去刷 Part 5 或 Part 6，答錯的題目會自動收錄在這裡。</div>`;
      return;
    }
    if (wrongIndex >= wrongQueue.length) wrongIndex = 0;

    const entry = wrongQueue[wrongIndex];
    const q = entry.question;
    const isP6 = entry.kind === "part6";
    wrongAnswered = false;
    const letters = ["A", "B", "C", "D"];

    let promptHtml = "";
    if (isP6) {
      const targetPara = entry.passage.paragraphs.find(p => p.includes(`{{${q.num}}}`)) || entry.passage.paragraphs[0] || "";
      const paraHtml = escapeHtml(targetPara).replace(`{{${q.num}}}`, `<span class="blank-slot">[ ${q.num} ]</span>`);
      promptHtml = `
        <div class="gs-wrong-context">
          <div style="font-size:12px; font-weight:800; color:var(--violet); margin-bottom:4px;">${escapeHtml(entry.passage.title)} — 第 ${q.num} 題</div>
          <div id="gs-wrong-p6-para">${paraHtml}</div>
        </div>
      `;
    } else {
      promptHtml = `<div class="quiz-sentence" id="gs-wrong-p5-sentence">${formatPart5Sentence(q, false)}</div>`;
    }

    stage.innerHTML = `
      <div class="quiz-card">
        <div class="p5-top-row">
          <div class="card-tags">
            <span class="pill pill-rose">🔥 錯題複習</span>
            <span class="pill pill-violet">${escapeHtml(q.topicLabel)}</span>
            <span class="pill pill-slate">剩餘 ${wrongQueue.length} 題（第 ${wrongIndex + 1} 題）</span>
          </div>
          <div class="gs-timer-bar-wrap" id="gs-timer-bar-wrap">
            <span class="gs-timer-text" id="gs-timer-text">${gsState.timerSeconds}s</span>
            <div class="gs-timer-track"><div class="gs-timer-fill" id="gs-timer-fill"></div></div>
          </div>
        </div>

        <div class="gs-overtime-alert hidden" id="gs-overtime-alert"></div>
        ${promptHtml}

        <div class="options-grid" id="gs-wrong-options">
          ${q.options.map((opt, idx) => `
            <button class="option-btn" type="button" data-gs-wopt="${idx}">
              <span class="opt-letter">${letters[idx]}</span>
              <span>${escapeHtml(opt)}</span>
            </button>
          `).join("")}
        </div>

        <div class="feedback-box hidden" id="gs-wrong-feedback"></div>
      </div>
    `;

    startTimerForQuestion(q.id);

    stage.querySelectorAll("[data-gs-wopt]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (wrongAnswered) return;
        wrongAnswered = true;
        stopTimer();

        const chosen = Number(btn.dataset.gsWopt);
        const isCorrect = chosen === q.answer;
        gsState.stats.total += 1;
        if (isCorrect) {
          gsState.stats.right += 1;
          btn.classList.add("correct");
          removeWrongId(q.id);
          wrongQueue.splice(wrongIndex, 1);
        } else {
          btn.classList.add("wrong");
          saveGsState();
        }

        stage.querySelectorAll("[data-gs-wopt]").forEach((b, idx) => {
          b.disabled = true;
          if (idx === q.answer) b.classList.add("correct");
        });

        if (!isP6) {
          document.getElementById("gs-wrong-p5-sentence").innerHTML = formatPart5Sentence(q, true);
        }

        const fb = document.getElementById("gs-wrong-feedback");
        fb.innerHTML = `
          <div class="feedback-header ${isCorrect ? "ok" : "err"}">
            ${isCorrect ? "✅ 已訂正答對，自動移出錯題本！" : `❌ 仍答錯，保留在錯題本。正解：(${letters[q.answer]})`}
          </div>
          <div class="logic-badges">
            <span class="pill pill-amber">關鍵字：${escapeHtml(q.cueKeywords.join(" / "))}</span>
          </div>
          <p class="blind-tip">${escapeHtml(q.explanation)}</p>
          ${renderOptionZhHtml(q)}
          <div class="feedback-actions">
            <button class="btn btn-primary" id="gs-wrong-next-btn" type="button">
              ${wrongQueue.length ? "下一題 →" : "完成錯題複習 🎉"}
            </button>
          </div>
        `;
        fb.classList.remove("hidden");

        document.getElementById("gs-wrong-next-btn")?.addEventListener("click", () => {
          if (!isCorrect && wrongQueue.length > 0) {
            wrongIndex = (wrongIndex + 1) % wrongQueue.length;
          }
          renderWrongReviewCard();
        });
      });
    });
  }

  function renderQuizStage() {
    if (quizMode === "part5") renderPart5Card();
    else if (quizMode === "part6") renderPart6View();
    else renderWrongReviewCard();
  }

  function switchQuizMode(mode) {
    stopTimer();
    quizMode = mode;
    if (mode === "part5" && !p5Queue.length) buildP5Queue(false);
    if (mode === "wrong") buildWrongQueue();
    renderQuizShell();
  }

  function switchSubtab(target) {
    currentSubtab = target;
    if (target !== "quiz") stopTimer();

    document.querySelectorAll("[data-gs-subtab]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.gsSubtab === target);
    });
    ["pos", "patterns", "grammar6", "quiz"].forEach(name => {
      document.getElementById(`gs-panel-${name}`)?.classList.toggle("hidden", name !== target);
    });
    if (target === "quiz") {
      renderQuizShell();
    }
  }

  // ==================== Init ====================
  function init() {
    data = window.GRAMMAR_SPRINT_DATA;
    if (!data) {
      console.error("GRAMMAR_SPRINT_DATA 未載入");
      return;
    }

    updateSummaryBadges();
    renderPosModule();
    renderPatternsModule();
    renderGrammar6Module();
    buildP5Queue(false);
    renderQuizShell();

    document.querySelectorAll("[data-gs-subtab]").forEach(btn => {
      btn.addEventListener("click", () => switchSubtab(btn.dataset.gsSubtab));
    });

    document.getElementById("gs-quick-wrong-btn")?.addEventListener("click", () => {
      quizMode = "wrong";
      buildWrongQueue();
      switchSubtab("quiz");
    });

    // 離開主分頁時停止計時器，避免背景計時
    document.querySelectorAll(".tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.dataset.tab !== "grammar") {
          stopTimer();
        } else if (currentSubtab === "quiz" && quizMode !== "part6" && !p5Answered && !wrongAnswered && activeQuestionKey) {
          startTimerForQuestion(activeQuestionKey);
        }
      });
    });

    window.__GRAMMAR_SPRINT_API__ = {
      GS_STORAGE_KEY,
      getState: () => structuredClone(gsState),
      getData: () => data,
      switchSubtab,
      switchQuizMode
    };
  }

  document.addEventListener("DOMContentLoaded", init);
})();
