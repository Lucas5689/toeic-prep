(() => {
  const FE_STORAGE_KEY = "toeic_final_exam_v1";
  const OPT_LETTERS = ["A", "B", "C", "D"];

  let data = null;
  let state = loadState();

  // Session runtime state
  let fcList = [];
  let fcIdx = 0;
  let fcFlipped = false;
  let isTransitioning = false;
  let transitionTimer = null;
  let pendingEnterAnim = false;
  let keyListenerBound = false;

  let quizList = [];
  let quizIdx = 0;
  let quizAnswered = false;
  let quizOptions = [];
  let quizCorrectIdx = -1;
  let quizPickedIdx = -1;
  let quizScore = { correct: 0, total: 0 };

  function defaultState() {
    return {
      section: "vocab", // "vocab" | "reading"
      mode: "flashcard", // "flashcard" | "quiz"
      vocabGroup: "core_comeback", // "core_comeback" | "core" | "comeback" | "bsl"
      vocabUnit: "all", // "all" | "Unit 3" .. "Unit 7"
      readingPriority: "all", // "all" | "footer" | "nawl" | "keyword"
      readingLesson: "all", // "all" | "L1" | "L2"
      onlyUnmastered: false,
      quizType: "cloze", // "cloze" | "en2zh"
      statuses: {}, // { [id]: "mastered" | "review" }
      stats: { quizCorrect: 0, quizTotal: 0 },
    };
  }

  function loadState() {
    const base = defaultState();
    try {
      const raw = localStorage.getItem(FE_STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      return {
        ...base,
        ...parsed,
        statuses: parsed && typeof parsed.statuses === "object" && parsed.statuses ? parsed.statuses : {},
        stats: parsed && typeof parsed.stats === "object" && parsed.stats ? { ...base.stats, ...parsed.stats } : base.stats,
      };
    } catch {
      return base;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(FE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota error
    }
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function shuffleArray(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function getSpeechConfig() {
    let lang = "en-US";
    let rate = 1.0;
    const accentEl = document.getElementById("speech-accent-label");
    if (accentEl && accentEl.textContent && accentEl.textContent.includes("英式")) {
      lang = "en-GB";
    }
    const speedEl = document.getElementById("speech-speed-label");
    if (speedEl && speedEl.textContent) {
      const m = speedEl.textContent.match(/(\d+(?:\.\d+)?)x/);
      if (m) rate = parseFloat(m[1]) || 1.0;
    }
    return { lang, rate };
  }

  function speakEnglish(text) {
    const clean = String(text || "").replace(/_{2,}/g, " ").trim();
    if (!clean) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window) || typeof window.SpeechSynthesisUtterance !== "function") {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const { lang, rate } = getSpeechConfig();
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = lang;
      u.rate = rate;
      window.speechSynthesis.speak(u);
    } catch {
      // ignore speech errors
    }
  }

  function getSectionFullPool() {
    if (!data) return [];
    return state.section === "vocab" ? data.vocabItems : data.readingItems;
  }

  function getFilteredItems(ignoreUnmastered = false) {
    const pool = getSectionFullPool();
    return pool.filter(item => {
      if (state.section === "vocab") {
        if (state.vocabGroup === "all_vocab") {
          // 全部 Unit 3-7（主力＋回馬槍＋BSL＋冷門補齊）
        } else if (state.vocabGroup === "core_comeback") {
          if (item.group !== "core" && item.group !== "comeback") return false;
        } else if (item.group !== state.vocabGroup) {
          return false;
        }
        if (state.vocabUnit !== "all") {
          const units = Array.isArray(item.units) ? item.units : [item.unit];
          if (!units.includes(state.vocabUnit)) return false;
        }
      } else {
        if (state.readingPriority !== "all" && item.priority !== state.readingPriority) return false;
        if (state.readingLesson !== "all" && item.lesson !== state.readingLesson) return false;
      }
      if (!ignoreUnmastered && state.onlyUnmastered && state.statuses[item.id] === "mastered") {
        return false;
      }
      return true;
    });
  }

  function cancelPendingTransition() {
    if (transitionTimer) {
      clearTimeout(transitionTimer);
      transitionTimer = null;
    }
    isTransitioning = false;
    pendingEnterAnim = false;
  }

  function rebuildFlashcards(shouldShuffle = false) {
    cancelPendingTransition();
    const items = getFilteredItems(false);
    fcList = shouldShuffle ? shuffleArray(items) : items;
    fcIdx = 0;
    fcFlipped = false;
  }

  function rebuildQuiz() {
    const items = getFilteredItems(false);
    quizList = shuffleArray(items);
    quizIdx = 0;
    quizScore = { correct: 0, total: 0 };
    prepareCurrentQuizQuestion();
  }

  function prepareCurrentQuizQuestion() {
    quizAnswered = false;
    quizPickedIdx = -1;
    quizOptions = [];
    quizCorrectIdx = -1;

    if (!quizList.length || quizIdx >= quizList.length) return;
    const target = quizList[quizIdx];

    // 低卡片數干擾選項防呆：先從目前篩選範圍抽，不足 3 個時自動從同區塊完整題庫補齊不重複選項
    const primaryPool = getFilteredItems(true).filter(x => x.id !== target.id);
    const fullSectionPool = getSectionFullPool().filter(x => x.id !== target.id);

    const distractors = [];
    const usedKeys = new Set([
      state.quizType === "cloze" ? target.word.toLowerCase() : target.zh.trim(),
    ]);

    function pickFrom(candidates) {
      for (const cand of shuffleArray(candidates)) {
        if (distractors.length >= 3) break;
        const key = state.quizType === "cloze" ? cand.word.toLowerCase() : cand.zh.trim();
        if (!key || usedKeys.has(key)) continue;
        usedKeys.add(key);
        distractors.push(cand);
      }
    }

    pickFrom(primaryPool);
    if (distractors.length < 3) {
      pickFrom(fullSectionPool);
    }

    const combined = shuffleArray([target, ...distractors]);
    quizOptions = combined;
    quizCorrectIdx = combined.findIndex(x => x.id === target.id);
  }

  function countVocab(groupKey) {
    if (!data) return 0;
    if (groupKey === "all_vocab") return data.vocabItems.length;
    return data.vocabItems.filter(item => {
      if (groupKey === "core_comeback") return item.group === "core" || item.group === "comeback";
      return item.group === groupKey;
    }).length;
  }

  function countReading(priorityKey) {
    if (!data) return 0;
    if (priorityKey === "all") return data.readingItems.length;
    return data.readingItems.filter(item => item.priority === priorityKey).length;
  }

  function render() {
    const mount = document.getElementById("fe-mount");
    if (!mount || !data) return;

    const allItems = [...data.vocabItems, ...data.readingItems];
    const totalMastered = allItems.filter(x => state.statuses[x.id] === "mastered").length;
    const totalReview = allItems.filter(x => state.statuses[x.id] === "review").length;

    const currentScopeAll = getFilteredItems(true);
    const currentScopeMastered = currentScopeAll.filter(x => state.statuses[x.id] === "mastered").length;
    const pct = currentScopeAll.length ? Math.round((currentScopeMastered / currentScopeAll.length) * 100) : 0;

    let filterHtml = "";
    if (state.section === "vocab") {
      const vChips = [
        { k: "core_comeback", label: "🔥 主力＋回馬槍", cnt: countVocab("core_comeback") },
        { k: "core", label: "🔥 主力必考", cnt: countVocab("core") },
        { k: "comeback", label: "⭐ 高頻回馬槍", cnt: countVocab("comeback") },
        { k: "bsl", label: "🔷 進階防雷 (BSL)", cnt: countVocab("bsl") },
        { k: "low", label: "⚪ 冷門補齊", cnt: countVocab("low") },
        { k: "all_vocab", label: "📚 全部未考＋回馬槍", cnt: countVocab("all_vocab") },
      ];
      const units = ["all", "Unit 3", "Unit 4", "Unit 5", "Unit 6", "Unit 7"];
      filterHtml = `
        <div class="fe-chip-row">
          ${vChips.map(c => `
            <button type="button" class="fe-chip ${state.vocabGroup === c.k ? "active" : ""}" data-fe-vgroup="${c.k}">
              ${c.label}<span class="fe-chip-count">(${c.cnt})</span>
            </button>
          `).join("")}
        </div>
        <div class="fe-sub-row">
          <div class="fe-sub-left">
            <label for="fe-unit-select" style="font-size:0.84rem;font-weight:700;color:#475569;">單元</label>
            <select id="fe-unit-select" class="fe-select">
              ${units.map(u => `<option value="${u}" ${state.vocabUnit === u ? "selected" : ""}>${u === "all" ? "全部單元 (Unit 3–7)" : u}</option>`).join("")}
            </select>
            <label class="fe-check">
              <input type="checkbox" id="fe-only-unmastered" ${state.onlyUnmastered ? "checked" : ""} />
              僅看未熟記
            </label>
          </div>
          <div class="fe-sub-right">
            ${state.mode === "flashcard"
              ? `<button type="button" class="btn btn-ghost btn-sm" id="fe-shuffle-btn">🔀 隨機洗牌</button>`
              : `
                <select id="fe-quiztype-select" class="fe-select">
                  <option value="cloze" ${state.quizType === "cloze" ? "selected" : ""}>📝 挖空句選單字</option>
                  <option value="en2zh" ${state.quizType === "en2zh" ? "selected" : ""}>🔤 看英文選中文</option>
                </select>
                <button type="button" class="btn btn-ghost btn-sm" id="fe-restart-quiz-btn">🔄 重新出題</button>
              `
            }
          </div>
        </div>
      `;
    } else {
      const rChips = [
        { k: "all", label: "📚 全部課文詞彙", cnt: countReading("all") },
        { k: "footer", label: "📌 課文底欄必考", cnt: countReading("footer") },
        { k: "nawl", label: "📌 課前 NAWL 核心", cnt: countReading("nawl") },
        { k: "keyword", label: "📝 課文關鍵詞／片語", cnt: countReading("keyword") },
      ];
      filterHtml = `
        <div class="fe-chip-row">
          ${rChips.map(c => `
            <button type="button" class="fe-chip ${state.readingPriority === c.k ? "active" : ""}" data-fe-rprio="${c.k}">
              ${c.label}<span class="fe-chip-count">(${c.cnt})</span>
            </button>
          `).join("")}
        </div>
        <div class="fe-sub-row">
          <div class="fe-sub-left">
            <label for="fe-lesson-select" style="font-size:0.84rem;font-weight:700;color:#475569;">篇目</label>
            <select id="fe-lesson-select" class="fe-select">
              <option value="all" ${state.readingLesson === "all" ? "selected" : ""}>全部兩篇課文 (76)</option>
              <option value="L1" ${state.readingLesson === "L1" ? "selected" : ""}>課文 1：禁菸政策與電子菸 (37)</option>
              <option value="L2" ${state.readingLesson === "L2" ? "selected" : ""}>課文 2：無被害人犯罪與法律 (39)</option>
            </select>
            <label class="fe-check">
              <input type="checkbox" id="fe-only-unmastered" ${state.onlyUnmastered ? "checked" : ""} />
              僅看未熟記
            </label>
          </div>
          <div class="fe-sub-right">
            ${state.mode === "flashcard"
              ? `<button type="button" class="btn btn-ghost btn-sm" id="fe-shuffle-btn">🔀 隨機洗牌</button>`
              : `
                <select id="fe-quiztype-select" class="fe-select">
                  <option value="cloze" ${state.quizType === "cloze" ? "selected" : ""}>📝 挖空句選單字</option>
                  <option value="en2zh" ${state.quizType === "en2zh" ? "selected" : ""}>🔤 看英文選中文</option>
                </select>
                <button type="button" class="btn btn-ghost btn-sm" id="fe-restart-quiz-btn">🔄 重新出題</button>
              `
            }
          </div>
        </div>
      `;
    }

    let bodyHtml = "";
    if (state.mode === "flashcard") {
      bodyHtml = renderFlashcardBody();
    } else {
      bodyHtml = renderQuizBody();
    }

    mount.innerHTML = `
      <div class="fe-root">
        <div class="fe-hero">
          <div>
            <h2 class="fe-hero-title">🎯 考前衝刺專區（Unit 3–7 單字 ＋ 兩篇課文詞彙）</h2>
            <p class="fe-hero-sub">獨立進度儲存（不影響既有多益分頁）｜涵蓋未考主力、高頻回馬槍與課文底欄必考詞彙</p>
          </div>
          <div class="fe-hero-stats">
            <span class="fe-stat-chip">✅ 已熟記 <strong>${totalMastered}</strong> / ${allItems.length}</span>
            <span class="fe-stat-chip">🟠 待加強 <strong>${totalReview}</strong></span>
          </div>
        </div>

        <div class="fe-top-controls">
          <div class="fe-seg-group" role="group" aria-label="切換考前衝刺區塊">
            <button type="button" class="fe-seg-btn ${state.section === "vocab" ? "active" : ""}" data-fe-section="vocab">📘 Unit 3–7 單字 (${data.vocabItems.length})</button>
            <button type="button" class="fe-seg-btn ${state.section === "reading" ? "active" : ""}" data-fe-section="reading">📄 兩篇課文詞彙 (${data.readingItems.length})</button>
          </div>
          <div class="fe-seg-group" role="group" aria-label="切換練習模式">
            <button type="button" class="fe-seg-btn ${state.mode === "flashcard" ? "active" : ""}" data-fe-mode="flashcard">🃏 字卡翻面</button>
            <button type="button" class="fe-seg-btn ${state.mode === "quiz" ? "active" : ""}" data-fe-mode="quiz">⚡ 模擬單選快刷</button>
          </div>
        </div>

        <div class="fe-filter-bar">${filterHtml}</div>

        <div class="fe-meta-row">
          <span>目前範圍熟記度：${currentScopeMastered} / ${currentScopeAll.length}（${pct}%）</span>
          <span>${state.mode === "flashcard"
            ? (fcList.length ? `字卡第 ${fcIdx + 1} / ${fcList.length} 張` : "本篩選目前 0 張")
            : `本輪答對：${quizScore.correct} / ${quizScore.total}`
          }</span>
        </div>
        <div class="fe-progress-track"><div class="fe-progress-fill" style="width:${pct}%"></div></div>

        ${bodyHtml}
      </div>
    `;

    bindEvents(mount);
  }

  function renderFlashcardBody() {
    if (!fcList.length) {
      return `
        <div class="fe-empty">
          <p style="font-size:1.05rem;font-weight:700;margin:0 0 8px;">🎉 此篩選範圍已全部熟記或無符合項目！</p>
          <p style="margin:0 0 12px;">你可以取消勾選「僅看未熟記」，或切換其他分類繼續衝刺。</p>
          ${state.onlyUnmastered ? `<button type="button" class="btn btn-primary btn-sm" id="fe-show-all-btn">顯示全部卡片</button>` : ""}
        </div>
      `;
    }

    if (fcIdx >= fcList.length) fcIdx = 0;
    const item = fcList[fcIdx];
    const st = state.statuses[item.id] || "";
    const statusBadge = st === "mastered"
      ? `<span class="fe-pill fe-pill-emerald">✅ 已熟記</span>`
      : st === "review"
        ? `<span class="fe-pill fe-pill-amber">🟠 待加強</span>`
        : `<span class="fe-pill fe-pill-slate">🆕 尚未標記</span>`;

    const leftTags = item.section === "vocab"
      ? `
        <span class="fe-pill fe-pill-indigo">${escapeHtml((item.units || [item.unit]).join(" / "))}</span>
        <span class="fe-pill ${item.group === "comeback" ? "fe-pill-amber" : item.group === "bsl" ? "fe-pill-violet" : item.group === "low" ? "fe-pill-slate" : "fe-pill-rose"}">${escapeHtml(item.groupLabel)}</span>
        ${(item.freq_tags || []).map(t => `<span class="fe-pill fe-pill-slate">${escapeHtml(t)}</span>`).join("")}
      `
      : `
        <span class="fe-pill fe-pill-indigo">${escapeHtml(item.lessonLabel)}</span>
        <span class="fe-pill ${item.priority === "footer" ? "fe-pill-rose" : item.priority === "nawl" ? "fe-pill-amber" : "fe-pill-violet"}">${escapeHtml(item.priorityLabel)}</span>
      `;

    return `
      <div class="fe-card-stage">
        <div class="fe-swipe-toast" id="fe-swipe-toast"></div>
        <div class="fe-card-motion ${pendingEnterAnim ? "is-enter-start" : ""}" id="fe-card-motion">
          <div class="fe-flashcard ${fcFlipped ? "is-flipped" : ""}" id="fe-flashcard" tabindex="0">
            <div class="fe-face fe-face-front">
              <div class="fe-tags">${leftTags}${statusBadge}</div>
              <div>
                <div class="fe-word-main">${escapeHtml(item.word)}</div>
                <div class="fe-pos-sub">${escapeHtml(item.pos)}</div>
              </div>
              <div class="fe-audio-row">
                <button type="button" class="btn btn-audio btn-sm" id="fe-speak-word">🔊 唸單字</button>
                <button type="button" class="btn btn-audio-outline btn-sm" id="fe-speak-ex">🗣️ 唸例句</button>
              </div>
              <p class="fe-flip-hint">點擊卡片任意處或按 ↑↓ 翻面看中文、搭配與原創例句</p>
            </div>

            <div class="fe-face fe-face-back">
              <div class="fe-tags">
                <span class="fe-pill fe-pill-indigo">${escapeHtml(item.word)} (${escapeHtml(item.pos)})</span>
                ${statusBadge}
              </div>
              <div class="fe-zh-main">${escapeHtml(item.zh)}</div>
              ${item.collocation ? `<div class="fe-colloc">💡 搭配用法：${escapeHtml(item.collocation)}</div>` : ""}
              ${item.mnemonic ? `<div class="fe-mnemonic">🧠 記憶提示：${escapeHtml(item.mnemonic)}</div>` : ""}
              <div class="fe-example-box">
                <div class="fe-example-en">${escapeHtml(item.short_example)}</div>
                <div class="fe-example-zh">${escapeHtml(item.example_zh)}</div>
              </div>
              <div class="fe-audio-row">
                <button type="button" class="btn btn-audio btn-sm" id="fe-back-speak-ex">🔊 朗讀例句</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="fe-actions">
        <button type="button" class="btn btn-ghost" id="fe-prev-btn">← 上一張</button>
        <button type="button" class="btn btn-amber" id="fe-mark-review">🟠 待加強</button>
        <button type="button" class="btn btn-success" id="fe-mark-mastered">✅ 已熟記</button>
        <button type="button" class="btn btn-ghost" id="fe-next-btn">下一張 →</button>
      </div>
      <div class="fe-shortcut-hint">
        <span><kbd>←</kbd> 不熟悉（待加強）</span>
        <span>｜</span>
        <span><kbd>↑</kbd><kbd>↓</kbd> 翻面</span>
        <span>｜</span>
        <span><kbd>→</kbd> 熟悉（已熟記）</span>
      </div>
    `;
  }

  function renderQuizBody() {
    if (!quizList.length) {
      return `
        <div class="fe-empty">
          <p style="font-size:1.05rem;font-weight:700;margin:0 0 8px;">🎉 此篩選範圍已全部熟記或無可出題項目！</p>
          ${state.onlyUnmastered ? `<button type="button" class="btn btn-primary btn-sm" id="fe-show-all-btn">顯示全部題目</button>` : ""}
        </div>
      `;
    }

    if (quizIdx >= quizList.length) {
      const rate = quizScore.total ? Math.round((quizScore.correct / quizScore.total) * 100) : 0;
      return `
        <div class="fe-empty">
          <p style="font-size:1.2rem;font-weight:800;color:#0f172a;margin:0 0 6px;">🏁 本輪模擬單選完成！</p>
          <p style="margin:0 0 14px;">本輪答對 <strong>${quizScore.correct} / ${quizScore.total}</strong> 題（正確率 ${rate}%），答錯題已自動標記為「🟠 待加強」。</p>
          <button type="button" class="btn btn-primary" id="fe-restart-quiz-btn">🔄 再刷一輪</button>
        </div>
      `;
    }

    const item = quizList[quizIdx];
    const tags = item.section === "vocab"
      ? `<span class="fe-pill fe-pill-indigo">${escapeHtml((item.units || [item.unit]).join(" / "))}</span>
         <span class="fe-pill ${item.group === "comeback" ? "fe-pill-amber" : item.group === "bsl" ? "fe-pill-violet" : item.group === "low" ? "fe-pill-slate" : "fe-pill-rose"}">${escapeHtml(item.groupLabel)}</span>`
      : `<span class="fe-pill fe-pill-indigo">${escapeHtml(item.lessonLabel)}</span>
         <span class="fe-pill ${item.priority === "footer" ? "fe-pill-rose" : item.priority === "nawl" ? "fe-pill-amber" : "fe-pill-violet"}">${escapeHtml(item.priorityLabel)}</span>`;

    const promptHtml = state.quizType === "cloze"
      ? escapeHtml(item.cloze).replace(/____/g, `<span class="fe-blank">${quizAnswered ? escapeHtml(item.word) : "____"}</span>`)
      : `<div style="font-size:1.45rem;font-weight:800;">${escapeHtml(item.word)} <span style="font-size:0.9rem;color:#64748b;font-weight:600;">(${escapeHtml(item.pos)})</span></div>
         <div style="font-size:0.85rem;color:#64748b;margin-top:4px;">請選出最正確的中文釋義：</div>`;

    const optionsHtml = quizOptions.map((opt, idx) => {
      let cls = "fe-opt-btn";
      if (quizAnswered) {
        if (idx === quizCorrectIdx) cls += " is-correct";
        else if (idx === quizPickedIdx) cls += " is-wrong";
      }
      const labelText = state.quizType === "cloze"
        ? `${escapeHtml(opt.word)} <span style="color:#64748b;font-size:0.82rem;">(${escapeHtml(opt.pos)})</span>`
        : escapeHtml(opt.zh);
      return `
        <button type="button" class="${cls}" data-fe-opt="${idx}" ${quizAnswered ? "disabled" : ""}>
          <span class="fe-opt-letter">${OPT_LETTERS[idx]}</span>
          <span>${labelText}</span>
        </button>
      `;
    }).join("");

    let feedbackHtml = "";
    if (quizAnswered) {
      const isOk = quizPickedIdx === quizCorrectIdx;
      feedbackHtml = `
        <div class="fe-feedback ${isOk ? "ok" : "ng"}">
          <div class="fe-feedback-title">${isOk ? "✅ 答對了！" : `❌ 答錯了，正確答案是 (${OPT_LETTERS[quizCorrectIdx]}) ${escapeHtml(item.word)}`}</div>
          <div><strong>${escapeHtml(item.word)}</strong> (${escapeHtml(item.pos)})：${escapeHtml(item.zh)}</div>
          ${item.collocation ? `<div style="font-size:0.88rem;color:#92400e;">💡 搭配：${escapeHtml(item.collocation)}</div>` : ""}
          <div style="font-size:0.9rem;color:#1e293b;">📖 ${escapeHtml(item.short_example)}<br /><span style="color:#475569;">${escapeHtml(item.example_zh)}</span></div>
          <div class="fe-feedback-actions">
            <button type="button" class="btn btn-audio-outline btn-sm" id="fe-quiz-speak">🔊 朗讀完整句</button>
            <button type="button" class="btn btn-primary btn-sm" id="fe-quiz-next">下一題 →</button>
          </div>
        </div>
      `;
    }

    return `
      <div class="fe-quiz-card">
        <div class="fe-tags">
          ${tags}
          <span class="fe-pill fe-pill-slate">第 ${quizIdx + 1} / ${quizList.length} 題</span>
        </div>
        <div class="fe-quiz-prompt">${promptHtml}</div>
        <div class="fe-options">${optionsHtml}</div>
        ${feedbackHtml}
      </div>
    `;
  }

  function bindEvents(mount) {
    mount.querySelectorAll("[data-fe-section]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.section = btn.dataset.feSection;
        saveState();
        rebuildFlashcards(false);
        rebuildQuiz();
        render();
      });
    });

    mount.querySelectorAll("[data-fe-mode]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.mode = btn.dataset.feMode;
        saveState();
        if (state.mode === "quiz") rebuildQuiz();
        else rebuildFlashcards(false);
        render();
      });
    });

    mount.querySelectorAll("[data-fe-vgroup]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.vocabGroup = btn.dataset.feVgroup;
        saveState();
        rebuildFlashcards(false);
        rebuildQuiz();
        render();
      });
    });

    mount.querySelectorAll("[data-fe-rprio]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.readingPriority = btn.dataset.feRprio;
        saveState();
        rebuildFlashcards(false);
        rebuildQuiz();
        render();
      });
    });

    const unitSel = mount.querySelector("#fe-unit-select");
    if (unitSel) {
      unitSel.addEventListener("change", () => {
        state.vocabUnit = unitSel.value;
        saveState();
        rebuildFlashcards(false);
        rebuildQuiz();
        render();
      });
    }

    const lessonSel = mount.querySelector("#fe-lesson-select");
    if (lessonSel) {
      lessonSel.addEventListener("change", () => {
        state.readingLesson = lessonSel.value;
        saveState();
        rebuildFlashcards(false);
        rebuildQuiz();
        render();
      });
    }

    const unmasteredChk = mount.querySelector("#fe-only-unmastered");
    if (unmasteredChk) {
      unmasteredChk.addEventListener("change", () => {
        state.onlyUnmastered = unmasteredChk.checked;
        saveState();
        rebuildFlashcards(false);
        rebuildQuiz();
        render();
      });
    }

    const showAllBtn = mount.querySelector("#fe-show-all-btn");
    if (showAllBtn) {
      showAllBtn.addEventListener("click", () => {
        state.onlyUnmastered = false;
        saveState();
        rebuildFlashcards(false);
        rebuildQuiz();
        render();
      });
    }

    const shuffleBtn = mount.querySelector("#fe-shuffle-btn");
    if (shuffleBtn) {
      shuffleBtn.addEventListener("click", () => {
        rebuildFlashcards(true);
        render();
      });
    }

    const qtSel = mount.querySelector("#fe-quiztype-select");
    if (qtSel) {
      qtSel.addEventListener("change", () => {
        state.quizType = qtSel.value;
        saveState();
        rebuildQuiz();
        render();
      });
    }

    const restartBtn = mount.querySelector("#fe-restart-quiz-btn");
    if (restartBtn) {
      restartBtn.addEventListener("click", () => {
        rebuildQuiz();
        render();
      });
    }

    // 進場平滑淡入（步驟 C 收尾）
    if (pendingEnterAnim) {
      pendingEnterAnim = false;
      const motionEl = mount.querySelector("#fe-card-motion");
      if (motionEl) {
        void motionEl.offsetWidth;
        requestAnimationFrame(() => {
          motionEl.classList.remove("is-enter-start");
        });
      }
    }

    // Flashcard interactions
    const cardEl = mount.querySelector("#fe-flashcard");
    if (cardEl && fcList[fcIdx]) {
      const currentItem = fcList[fcIdx];
      cardEl.addEventListener("click", e => {
        if (e.target.closest("button") || isTransitioning) return;
        flipCurrentCard();
      });

      const speakWordBtn = mount.querySelector("#fe-speak-word");
      if (speakWordBtn) {
        speakWordBtn.addEventListener("click", e => {
          e.stopPropagation();
          speakEnglish(currentItem.word);
        });
      }
      const speakExBtn = mount.querySelector("#fe-speak-ex");
      if (speakExBtn) {
        speakExBtn.addEventListener("click", e => {
          e.stopPropagation();
          speakEnglish(currentItem.short_example);
        });
      }
      const backSpeakExBtn = mount.querySelector("#fe-back-speak-ex");
      if (backSpeakExBtn) {
        backSpeakExBtn.addEventListener("click", e => {
          e.stopPropagation();
          speakEnglish(currentItem.short_example);
        });
      }

      const prevBtn = mount.querySelector("#fe-prev-btn");
      if (prevBtn) {
        prevBtn.addEventListener("click", () => {
          transitionCard("prev");
        });
      }
      const nextBtn = mount.querySelector("#fe-next-btn");
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          transitionCard("next");
        });
      }

      const markReview = mount.querySelector("#fe-mark-review");
      if (markReview) {
        markReview.addEventListener("click", () => {
          transitionCard("review");
        });
      }

      const markMastered = mount.querySelector("#fe-mark-mastered");
      if (markMastered) {
        markMastered.addEventListener("click", () => {
          transitionCard("mastered");
        });
      }
    }

    // Quiz interactions
    mount.querySelectorAll("[data-fe-opt]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (quizAnswered) return;
        const picked = parseInt(btn.dataset.feOpt, 10);
        quizPickedIdx = picked;
        quizAnswered = true;
        quizScore.total += 1;
        state.stats.quizTotal += 1;

        const target = quizList[quizIdx];
        if (picked === quizCorrectIdx) {
          quizScore.correct += 1;
          state.stats.quizCorrect += 1;
        } else if (target) {
          state.statuses[target.id] = "review";
        }
        saveState();
        render();
      });
    });

    const quizSpeakBtn = mount.querySelector("#fe-quiz-speak");
    if (quizSpeakBtn && quizList[quizIdx]) {
      quizSpeakBtn.addEventListener("click", () => {
        speakEnglish(quizList[quizIdx].short_example);
      });
    }

    const quizNextBtn = mount.querySelector("#fe-quiz-next");
    if (quizNextBtn) {
      quizNextBtn.addEventListener("click", () => {
        quizIdx += 1;
        prepareCurrentQuizQuestion();
        render();
      });
    }
  }

  function flipCurrentCard() {
    if (isTransitioning || !fcList.length) return;
    const cardEl = document.getElementById("fe-flashcard");
    if (!cardEl) return;
    fcFlipped = !fcFlipped;
    cardEl.classList.toggle("is-flipped", fcFlipped);
  }

  function transitionCard(action) {
    // 換卡動畫進行中鎖定重複觸發，防止快速連按露出背面
    if (isTransitioning || !fcList.length) return;
    const currentItem = fcList[fcIdx];
    if (!currentItem) return;

    const motionEl = document.getElementById("fe-card-motion");
    const cardEl = document.getElementById("fe-flashcard");
    const toastEl = document.getElementById("fe-swipe-toast");

    isTransitioning = true;

    // 步驟 A：維持原卡文字與正反面狀態不變，播放滑出淡出動畫（165ms）
    if (motionEl) {
      const exitClass = action === "review"
        ? "is-exit-left"
        : action === "mastered"
          ? "is-exit-right"
          : action === "prev"
            ? "is-exit-prev"
            : "is-exit-next";
      motionEl.classList.add(exitClass);
    }
    if (toastEl && (action === "review" || action === "mastered")) {
      toastEl.textContent = action === "review" ? "🟠 待加強" : "✅ 已熟記";
      toastEl.className = `fe-swipe-toast ${action} show`;
    }

    transitionTimer = setTimeout(() => {
      transitionTimer = null;

      // 步驟 B：卡片已完全淡出後，關閉翻面過渡、強制歸零回正面並觸發瀏覽器重繪
      if (cardEl) {
        cardEl.classList.add("no-flip-transition");
        cardEl.classList.remove("is-flipped");
        void cardEl.offsetWidth;
      }

      // 步驟 C：更新狀態與索引，確認回到正面後才寫入新卡內容並播放進場動畫
      if (action === "review") {
        state.statuses[currentItem.id] = "review";
        saveState();
        fcIdx = (fcIdx + 1) % fcList.length;
      } else if (action === "mastered") {
        state.statuses[currentItem.id] = "mastered";
        saveState();
        if (state.onlyUnmastered) {
          fcList.splice(fcIdx, 1);
          if (fcIdx >= fcList.length) fcIdx = 0;
        } else {
          fcIdx = (fcIdx + 1) % fcList.length;
        }
      } else if (action === "prev") {
        fcIdx = (fcIdx - 1 + fcList.length) % fcList.length;
      } else {
        fcIdx = (fcIdx + 1) % fcList.length;
      }

      fcFlipped = false;
      pendingEnterAnim = fcList.length > 0;
      render();
      isTransitioning = false;
    }, 165);
  }

  function handleKeydown(e) {
    // 嚴格作用域防呆：僅在「考前衝刺專區」作用中且為「字卡模式」時生效
    const panel = document.getElementById("tab-final-exam");
    if (!panel || !panel.classList.contains("active")) return;
    if (state.mode !== "flashcard") return;
    if (e.ctrlKey || e.altKey || e.metaKey) return;

    const activeTag = (document.activeElement && document.activeElement.tagName || "").toUpperCase();
    if (activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT") return;

    if (!fcList.length) return;

    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      flipCurrentCard();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      transitionCard("review");
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      transitionCard("mastered");
    }
  }

  function init() {
    if (typeof window === "undefined" || !window.FINAL_EXAM_DATA) return;
    data = window.FINAL_EXAM_DATA;
    rebuildFlashcards(false);
    rebuildQuiz();
    render();
    if (!keyListenerBound) {
      document.addEventListener("keydown", handleKeydown);
      keyListenerBound = true;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
