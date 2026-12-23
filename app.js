(() => {
  const STORAGE_KEY = "toeic_prep_state_v1";
  const EXAM_DATE = new Date("2027-01-31T00:00:00+08:00");
  const DAY_CHUNK_SIZE = 37;

  const defaultState = {
    speechRate: 1.0,
    autoSpeakFront: true,
    masteredVocab: [],       // array of vocab IDs
    masteredAffixes: [],     // array of affix IDs
    wrongItems: [],          // { key, source: 'vocab'|'stem'|'part5'|'affix'|'custom', front, answer, detail, example, addedAt }
    dailyLogs: {},           // { "YYYY-MM-DD": number }
    stemStats: { right: 0, total: 0 },
    part5Stats: { right: 0, total: 0 }
  };

  let state = loadState();
  let coreVocab = [];
  let finalsVocab = [];
  let extraVocab = [];
  let stemData = { category_a: [], category_b: [], category_c: [] };

  // Tab 1 state
  let fcList = [];
  let fcIndex = 0;

  // Tab 2 state
  let stemQueue = [];
  let stemIndex = 0;
  let stemSessionRight = 0;
  let stemSessionTotal = 0;
  let stemAnswered = false;

  // Tab 3 state
  let p5Queue = [];
  let p5Index = 0;
  let p5SessionRight = 0;
  let p5SessionTotal = 0;
  let p5Answered = false;
  let p5TimerId = null;
  let p5TimeLeft = 5.0;

  // Tab 4 retry state
  let retryQueue = [];
  let retryIndex = 0;

  // Tab Affixes state
  let afList = [];
  let afIndex = 0;
  let mmOpenState = {};
  let mmShowAllAnswers = false;

  // ==================== Helpers ====================
  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      return { ...structuredClone(defaultState), ...JSON.parse(raw) };
    } catch {
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    updateWrongBadge();
    renderDashboard();
  }

  function recordActivity(count = 1) {
    const k = todayKey();
    state.dailyLogs[k] = (state.dailyLogs[k] || 0) + count;
    saveState();
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(el._tid);
    el._tid = setTimeout(() => el.classList.add("hidden"), 2200);
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function speakText(text) {
    if (!("speechSynthesis" in window)) {
      showToast("此瀏覽器不支援語音朗讀功能");
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-US";
    utter.rate = state.speechRate;
    window.speechSynthesis.speak(utter);
  }

  function addWrongItem(item) {
    const exists = state.wrongItems.findIndex(x => x.key === item.key);
    if (exists === -1) {
      state.wrongItems.unshift({ ...item, addedAt: new Date().toISOString() });
    } else {
      state.wrongItems[exists] = { ...state.wrongItems[exists], ...item };
    }
    saveState();
    renderWrongBook();
  }

  function removeWrongItem(key) {
    state.wrongItems = state.wrongItems.filter(x => x.key !== key);
    saveState();
    renderWrongBook();
  }

  function updateWrongBadge() {
    document.getElementById("wrong-count-badge").textContent = state.wrongItems.length;
  }

  function updateCountdown() {
    const now = new Date();
    const diffMs = EXAM_DATE - now;
    const days = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    document.getElementById("header-countdown").textContent = `🎯 距 2027/01/31 剩 ${days} 天`;
    document.getElementById("dash-days-left").textContent = `${days} 天`;
  }

  function updateSpeedUI() {
    const label = state.speechRate === 1.0 ? "1.0x 正常" : "0.85x 慢速";
    document.getElementById("speech-speed-label").textContent = label;
  }

  async function fetchJsonWithFallback(urls) {
    for (const u of urls) {
      try {
        const res = await fetch(u);
        if (res.ok) return await res.json();
      } catch {}
    }
    throw new Error("無法載入資料檔：" + urls.join(", "));
  }

  // ==================== Tabs Navigation ====================
  function setupTabs() {
    document.querySelectorAll(".tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.tab;
        document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b === btn));
        document.querySelectorAll(".tab-panel").forEach(p => p.classList.toggle("active", p.id === `tab-${target}`));
        if (target !== "part5") stopP5Timer();
        else if (!p5Answered && document.getElementById("p5-timer-toggle").checked) startP5Timer();
        if (target === "flashcards") {
          const cardEl = document.getElementById("flashcard");
          if (cardEl && !cardEl.classList.contains("flipped")) autoSpeakCurrentFront();
        }
        if (target === "wrongbook") renderWrongBook();
        if (target === "dashboard") renderDashboard();
      });
    });

    document.getElementById("speech-speed-btn").addEventListener("click", () => {
      state.speechRate = state.speechRate === 1.0 ? 0.85 : 1.0;
      updateSpeedUI();
      saveState();
      showToast(`語速已切換為 ${state.speechRate === 1.0 ? "1.0x 正常" : "0.85x 慢速練聽力"}`);
    });
  }

  // ==================== Tab 1: Flashcards ====================
  function populateFlashcardFilters() {
    const mode = document.getElementById("fc-mode-select").value;
    const sel = document.getElementById("fc-filter-select");
    sel.innerHTML = "";
    if (mode === "finals") {
      const t1Cnt = finalsVocab.filter(v => v.tier === "T1").length;
      const t2Cnt = finalsVocab.filter(v => v.tier === "T2").length;
      const bslCnt = finalsVocab.filter(v => v.tier === "BSL").length;
      const coreCnt = t1Cnt + t2Cnt;
      sel.appendChild(new Option(`🎯 期末考核心必背 (${coreCnt} 字｜T1+T2)`, "core"));
      if (bslCnt) {
        sel.appendChild(new Option(`🔷 進階防雷：BSL 商務字 (${bslCnt} 字｜含 tenure)`, "tier:BSL"));
        sel.appendChild(new Option(`📚 全部收錄：核心＋進階 (${finalsVocab.length} 字)`, "all"));
      }
      sel.appendChild(new Option(`🔥 只看 Tier 1 未考必背 (${t1Cnt} 字)`, "tier:T1"));
      sel.appendChild(new Option(`⭐ 只看 Tier 2 回馬槍必防 (${t2Cnt} 字)`, "tier:T2"));
      for (let d = 1; d <= 10; d++) {
        const dItems = finalsVocab.filter(v => v.day === d);
        if (dItems.length) {
          sel.appendChild(new Option(`Day ${d} (${dItems[0].unit}｜${dItems.length} 字)`, `day:${d}`));
        }
      }
      for (let u = 3; u <= 7; u++) {
        const uCnt = finalsVocab.filter(v => v.unit === `Unit ${u}`).length;
        sel.appendChild(new Option(`Unit ${u} 期末範圍 (${uCnt} 字)`, `unit:Unit ${u}`));
      }
    } else if (mode === "extra") {
      const e1Cnt = extraVocab.filter(v => v.tier === "E1").length;
      const e2Cnt = extraVocab.filter(v => v.tier === "E2").length;
      sel.appendChild(new Option(`📌 全部教材外補遺 (${extraVocab.length} 字)`, "all"));
      sel.appendChild(new Option(`🟢 只看基礎必備 (${e1Cnt} 字)`, "tier:E1"));
      sel.appendChild(new Option(`🔥 只看多益高頻 (${e2Cnt} 字)`, "tier:E2"));
      const cats = [...new Set(extraVocab.map(v => v.unit))];
      cats.forEach(cat => {
        const cnt = extraVocab.filter(v => v.unit === cat).length;
        sel.appendChild(new Option(`📂 ${cat} (${cnt} 字)`, `unit:${cat}`));
      });
    } else if (mode === "unit") {
      sel.appendChild(new Option(`全部單元 (${coreVocab.length} 字)`, "all"));
      for (let u = 1; u <= 8; u++) {
        const cnt = coreVocab.filter(v => v.unit === `Unit ${u}`).length;
        sel.appendChild(new Option(`Unit ${u} (${cnt} 字)`, `Unit ${u}`));
      }
    } else {
      const totalDays = Math.ceil(coreVocab.length / DAY_CHUNK_SIZE);
      sel.appendChild(new Option(`全部天數 (Day 1–${totalDays})`, "all"));
      for (let d = 1; d <= totalDays; d++) {
        const start = (d - 1) * DAY_CHUNK_SIZE + 1;
        const end = Math.min(d * DAY_CHUNK_SIZE, coreVocab.length);
        sel.appendChild(new Option(`Day ${d} (第 ${start}–${end} 字)`, String(d)));
      }
    }
    buildFlashcardDeck();
  }

  function buildFlashcardDeck(doShuffle = false) {
    const mode = document.getElementById("fc-mode-select").value;
    const val = document.getElementById("fc-filter-select").value;
    const hideMastered = document.getElementById("fc-hide-mastered").checked;

    let items = mode === "finals" ? [...finalsVocab] : (mode === "extra" ? [...extraVocab] : [...coreVocab]);
    if (val !== "all") {
      if (mode === "finals" || mode === "extra") {
        if (val === "core") {
          items = items.filter(v => v.tier === "T1" || v.tier === "T2");
        } else if (val.startsWith("tier:")) {
          const t = val.slice(5);
          items = items.filter(v => v.tier === t);
        } else if (val.startsWith("day:")) {
          const d = parseInt(val.slice(4), 10);
          items = items.filter(v => v.day === d);
        } else if (val.startsWith("unit:")) {
          const u = val.slice(5);
          items = items.filter(v => v.unit === u);
        }
      } else if (mode === "extra") {
      const e1Cnt = extraVocab.filter(v => v.tier === "E1").length;
      const e2Cnt = extraVocab.filter(v => v.tier === "E2").length;
      sel.appendChild(new Option(`📌 全部教材外補遺 (${extraVocab.length} 字)`, "all"));
      sel.appendChild(new Option(`🟢 只看基礎必備 (${e1Cnt} 字)`, "tier:E1"));
      sel.appendChild(new Option(`🔥 只看多益高頻 (${e2Cnt} 字)`, "tier:E2"));
      const cats = [...new Set(extraVocab.map(v => v.unit))];
      cats.forEach(cat => {
        const cnt = extraVocab.filter(v => v.unit === cat).length;
        sel.appendChild(new Option(`📂 ${cat} (${cnt} 字)`, `unit:${cat}`));
      });
    } else if (mode === "unit") {
        items = items.filter(v => v.unit === val);
      } else {
        const d = parseInt(val, 10);
        const start = (d - 1) * DAY_CHUNK_SIZE;
        items = items.slice(start, start + DAY_CHUNK_SIZE);
      }
    }
    if (hideMastered) {
      items = items.filter(v => !state.masteredVocab.includes(v.id));
    }
    fcList = doShuffle ? shuffle(items) : items;
    fcIndex = 0;
    renderFlashcard();
  }

  function autoSpeakCurrentFront() {
    const autoOn = document.getElementById("fc-auto-speak")?.checked;
    const isFlashcardsActive = document.getElementById("tab-flashcards")?.classList.contains("active");
    if (!autoOn || !isFlashcardsActive) return;
    const item = fcList[fcIndex];
    if (item && item.word) {
      speakText(item.word);
    }
  }

  function renderFlashcard(shouldAutoSpeak = true) {
    const cardEl = document.getElementById("flashcard");
    cardEl.classList.remove("flipped");
    const masteredCount = fcList.filter(v => state.masteredVocab.includes(v.id)).length;
    document.getElementById("fc-mastered-meta").textContent = `本區已記熟：${masteredCount} / ${fcList.length}`;
    const tierTag = document.getElementById("fc-tier-tag");
    const mnemBox = document.getElementById("fc-mnemonic-box");
    const mnemText = document.getElementById("fc-mnemonic-text");
    const derivText = document.getElementById("fc-deriv-text");

    if (fcList.length === 0) {
      document.getElementById("fc-counter").textContent = "第 0 / 0 張";
      document.getElementById("fc-word").textContent = "🎉 本區全部記熟！";
      document.getElementById("fc-unit-tag").textContent = "完成";
      document.getElementById("fc-pos-tag").textContent = "Great";
      tierTag.classList.add("hidden");
      mnemBox.classList.add("hidden");
      document.getElementById("fc-mastered-tag").classList.add("hidden");
      document.getElementById("fc-zh").textContent = "請取消勾選「只看未熟練」或切換其他單元";
      document.getElementById("fc-example-en").textContent = "";
      document.getElementById("fc-example-zh").textContent = "";
      return;
    }

    if (fcIndex >= fcList.length) fcIndex = 0;
    if (fcIndex < 0) fcIndex = fcList.length - 1;
    const item = fcList[fcIndex];
    const dayNum = item.day || (Math.floor((item.id - 1) / DAY_CHUNK_SIZE) + 1);
    const isMastered = state.masteredVocab.includes(item.id);

    document.getElementById("fc-counter").textContent = `第 ${fcIndex + 1} / ${fcList.length} 張`;
    document.getElementById("fc-unit-tag").textContent = `${item.unit}・Day ${dayNum}`;
    document.getElementById("fc-pos-tag").textContent = item.pos;
    if (item.tierLabel) {
      tierTag.textContent = item.tierLabel;
      tierTag.classList.remove("hidden");
      const pillClass = item.tier === "T2" ? "pill-amber" : (item.tier === "E1" ? "pill-emerald" : (item.tier === "BSL" ? "pill-indigo" : "pill-rose"));
      tierTag.className = `pill ${pillClass}`;
    } else {
      tierTag.classList.add("hidden");
    }
    document.getElementById("fc-mastered-tag").classList.toggle("hidden", !isMastered);
    document.getElementById("fc-word").textContent = item.word;

    document.getElementById("fc-back-word").textContent = `${item.word} (${item.pos})`;
    document.getElementById("fc-back-collocation").textContent = `💡 破題搭配：${item.collocation}`;
    document.getElementById("fc-zh").textContent = item.zh;
    if (item.mnemonic) {
      mnemText.textContent = `🧠 字根速記：${item.mnemonic}`;
      if (item.derivatives) {
        derivText.textContent = `🔄 親生變化：${item.derivatives}`;
        derivText.classList.remove("hidden");
      } else {
        derivText.classList.add("hidden");
      }
      mnemBox.classList.remove("hidden");
    } else {
      mnemBox.classList.add("hidden");
    }
    document.getElementById("fc-example-en").textContent = item.short_example;
    document.getElementById("fc-example-zh").textContent = item.example_zh;

    if (shouldAutoSpeak) {
      autoSpeakCurrentFront();
    }
  }

  function toggleFlashcardFlip() {
    const cardEl = document.getElementById("flashcard");
    if (!cardEl || fcList.length === 0) return;
    const isNowFlipped = cardEl.classList.toggle("flipped");
    if (!isNowFlipped) {
      // 翻回正面（單字面）時自動唸單字；翻到背面時不自動唸例句（維持按下才唸）
      autoSpeakCurrentFront();
    } else if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function markCurrentKnown() {
    const item = fcList[fcIndex];
    if (!item) return;
    if (!state.masteredVocab.includes(item.id)) state.masteredVocab.push(item.id);
    recordActivity(1);
    showToast(`✅ 已標記熟練：${item.word}`);
    if (document.getElementById("fc-hide-mastered").checked) {
      fcList.splice(fcIndex, 1);
    } else {
      fcIndex++;
    }
    renderFlashcard(true);
  }

  function markCurrentUnknown() {
    const item = fcList[fcIndex];
    if (!item) return;
    state.masteredVocab = state.masteredVocab.filter(id => id !== item.id);
    addWrongItem({
      key: `vocab-${item.id}`,
      source: "vocab",
      front: item.word,
      answer: `(${item.pos}) ${item.zh}`,
      detail: item.mnemonic
        ? `${item.mnemonic}｜詞塊：${item.collocation}（${item.unit}）`
        : `詞塊：${item.collocation}（${item.unit}）`,
      example: `${item.short_example}（${item.example_zh}）`
    });
    recordActivity(1);
    showToast(`🔖 已加入錯題本：${item.word}`);
    fcIndex++;
    renderFlashcard(true);
  }

  function setupFlashcards() {
    const autoSpeakEl = document.getElementById("fc-auto-speak");
    autoSpeakEl.checked = state.autoSpeakFront !== false;
    autoSpeakEl.addEventListener("change", () => {
      state.autoSpeakFront = autoSpeakEl.checked;
      saveState();
      showToast(autoSpeakEl.checked ? "🔊 已開啟：正面自動唸單字" : "🔇 已關閉自動唸單字");
    });

    document.getElementById("fc-mode-select").addEventListener("change", populateFlashcardFilters);
    document.getElementById("fc-filter-select").addEventListener("change", () => buildFlashcardDeck(false));
    document.getElementById("fc-hide-mastered").addEventListener("change", () => buildFlashcardDeck(false));
    document.getElementById("fc-shuffle-btn").addEventListener("click", () => {
      buildFlashcardDeck(true);
      showToast("🔀 已隨機洗牌！");
    });

    const cardEl = document.getElementById("flashcard");
    cardEl.addEventListener("click", e => {
      if (e.target.closest("button")) return;
      toggleFlashcardFlip();
    });

    document.getElementById("fc-speak-word").addEventListener("click", e => {
      e.stopPropagation();
      if (fcList[fcIndex]) speakText(fcList[fcIndex].word);
    });
    document.getElementById("fc-speak-example").addEventListener("click", e => {
      e.stopPropagation();
      if (fcList[fcIndex]) speakText(fcList[fcIndex].short_example);
    });
    document.getElementById("fc-back-speak-example").addEventListener("click", e => {
      e.stopPropagation();
      if (fcList[fcIndex]) speakText(fcList[fcIndex].short_example);
    });

    document.getElementById("fc-prev-btn").addEventListener("click", () => { fcIndex--; renderFlashcard(true); });
    document.getElementById("fc-next-btn").addEventListener("click", () => { fcIndex++; renderFlashcard(true); });
    document.getElementById("fc-known-btn").addEventListener("click", markCurrentKnown);
    document.getElementById("fc-unknown-btn").addEventListener("click", markCurrentUnknown);

    // 鍵盤方向鍵：← 不熟、→ 熟悉、↓ 翻面
    document.addEventListener("keydown", e => {
      const isFlashcardsActive = document.getElementById("tab-flashcards")?.classList.contains("active");
      if (!isFlashcardsActive) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        toggleFlashcardFlip();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        markCurrentUnknown();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        markCurrentKnown();
      }
    });
  }

  // ==================== Tab 2: Stem Foundation Cloze ====================
  function buildStemQueue() {
    const cat = document.getElementById("stem-cat-select").value;
    let pool = [];
    if (cat === "all" || cat === "A") {
      pool.push(...stemData.category_a.map(x => ({ ...x, cat: "A" })));
    }
    if (cat === "all" || cat === "B") {
      pool.push(...stemData.category_b.map(x => ({ ...x, cat: "B" })));
    }
    stemQueue = shuffle(pool);
    stemIndex = 0;
    stemSessionRight = 0;
    stemSessionTotal = 0;
    updateStemScore();
    renderStemQuestion();
  }

  function updateStemScore() {
    const pct = stemSessionTotal ? Math.round((stemSessionRight / stemSessionTotal) * 100) : 0;
    document.getElementById("stem-score-pill").textContent = `本次答對：${stemSessionRight} / ${stemSessionTotal} (${pct}%)`;
  }

  function renderStemQuestion() {
    if (stemQueue.length === 0) return;
    if (stemIndex >= stemQueue.length) {
      stemQueue = shuffle(stemQueue);
      stemIndex = 0;
    }
    stemAnswered = false;
    const q = stemQueue[stemIndex];
    const pool = q.cat === "A" ? stemData.category_a : stemData.category_b;

    // Pick 3 distractors from same category
    const distractors = shuffle(pool.filter(x => x.word !== q.word)).slice(0, 3).map(x => x.word);
    const options = shuffle([q.word, ...distractors]);

    document.getElementById("stem-type-tag").textContent = q.cat === "A" ? "類別 A：連接詞與介系詞" : "類別 B：萬用基礎動詞";
    document.getElementById("stem-progress-tag").textContent = `第 ${stemIndex + 1} / ${stemQueue.length} 題`;
    document.getElementById("stem-sentence").innerHTML = q.cloze_sentence.replace("_____", `<span class="blank-slot" id="stem-blank">_____</span>`);

    const optContainer = document.getElementById("stem-options");
    optContainer.innerHTML = "";
    const letters = ["A", "B", "C", "D"];
    options.forEach((optWord, idx) => {
      const btn = document.createElement("button");
      btn.className = "option-btn";
      btn.innerHTML = `<span class="opt-letter">${letters[idx]}</span><span>${optWord}</span>`;
      btn.addEventListener("click", () => handleStemAnswer(btn, optWord, q, optContainer));
      optContainer.appendChild(btn);
    });

    document.getElementById("stem-feedback").classList.add("hidden");
  }

  function handleStemAnswer(clickedBtn, chosen, q, container) {
    if (stemAnswered) return;
    stemAnswered = true;
    const isCorrect = chosen === q.word;
    stemSessionTotal++;
    state.stemStats.total++;
    if (isCorrect) {
      stemSessionRight++;
      state.stemStats.right++;
      clickedBtn.classList.add("correct");
    } else {
      clickedBtn.classList.add("wrong");
      addWrongItem({
        key: `stem-${q.id}`,
        source: "stem",
        front: q.cloze_sentence,
        answer: `${q.word} (${q.pos}) ${q.zh}`,
        detail: q.cat === "A" ? `${q.logic}｜${q.grammar_rule}` : `詞塊：${q.collocation}`,
        example: `${q.short_example}（${q.example_zh}）`
      });
    }
    recordActivity(1);
    updateStemScore();

    // Disable all & highlight correct
    container.querySelectorAll(".option-btn").forEach(b => {
      b.disabled = true;
      if (b.querySelector("span:last-child").textContent === q.word) {
        b.classList.add("correct");
      }
    });

    const blankEl = document.getElementById("stem-blank");
    if (blankEl) blankEl.textContent = q.word;

    const fb = document.getElementById("stem-feedback");
    const title = document.getElementById("stem-feedback-title");
    title.textContent = isCorrect ? `✅ 答對！正解：${q.word}（${q.zh}）` : `❌ 答錯，已收進錯題本！正解：${q.word}（${q.zh}）`;
    title.className = `feedback-header ${isCorrect ? "ok" : "err"}`;

    const badges = document.getElementById("stem-logic-badges");
    if (q.cat === "A") {
      badges.innerHTML = `
        <span class="pill pill-indigo">➡️ 邏輯：${q.logic}</span>
        <span class="pill pill-amber">📐 規則：${q.grammar_rule}</span>
      `;
      document.getElementById("stem-feedback-note").textContent = q.note ? `💡 ${q.note}` : "";
    } else {
      badges.innerHTML = `<span class="pill pill-emerald">🔗 高頻詞塊：${q.collocation}</span>`;
      document.getElementById("stem-feedback-note").textContent = `完整例句：${q.short_example}`;
    }
    document.getElementById("stem-feedback-zh").textContent = `中譯：${q.example_zh}`;
    fb.classList.remove("hidden");
  }

  function setupStemQuiz() {
    document.getElementById("stem-cat-select").addEventListener("change", buildStemQueue);
    document.getElementById("stem-restart-btn").addEventListener("click", buildStemQueue);
    document.getElementById("stem-next-btn").addEventListener("click", () => {
      stemIndex++;
      renderStemQuestion();
    });
    document.getElementById("stem-speak-btn").addEventListener("click", () => {
      const q = stemQueue[stemIndex];
      if (q) speakText(q.short_example);
    });
  }

  // ==================== Tab 3: Part 5 Suffix Blind-Solve ====================
  function renderSuffixGuide() {
    const { core25, secondary6, traps } = window.PART5_DATA.suffixGuide;
    const el = document.getElementById("p5-guide-content");
    let html = "";
    core25.forEach(g => {
      html += `<div class="guide-group"><h4>🔥 ${g.group}</h4>`;
      g.items.forEach(it => {
        html += `<div class="guide-item"><code>${it.suffix}</code> ${it.anchor}（${it.toeic}）</div>`;
      });
      html += `</div>`;
    });
    html += `<div class="guide-group"><h4>⭐ 次要補充字尾（6 組）</h4>`;
    secondary6.forEach(it => {
      html += `<div class="guide-item"><code>${it.suffix}</code> (${it.pos})：${it.example}</div>`;
    });
    html += `</div>`;
    html += `<div class="guide-group"><h4>⚠️ 必防高頻陷阱</h4>`;
    traps.forEach(t => {
      html += `<div class="guide-item"><strong>${t.title}</strong>：${t.desc}</div>`;
    });
    html += `</div>`;
    el.innerHTML = html;
  }

  function buildP5Queue() {
    stopP5Timer();
    const filter = document.getElementById("p5-filter-select").value;
    let pool = window.PART5_DATA.questions;
    if (filter !== "all") pool = pool.filter(q => q.type === filter);
    p5Queue = shuffle(pool);
    p5Index = 0;
    p5SessionRight = 0;
    p5SessionTotal = 0;
    updateP5Score();
    renderP5Question();
  }

  function updateP5Score() {
    document.getElementById("p5-score-pill").textContent = `答對：${p5SessionRight} / ${p5SessionTotal}`;
  }

  function buildP5SentenceHtml(q, showHighlight, filledWord = "_____") {
    // Prevent duplicate left token if before already ends with left
    let beforeText = q.before;
    const trimmedBefore = beforeText.trimEnd();
    if (trimmedBefore.endsWith(q.left)) {
      beforeText = trimmedBefore.slice(0, trimmedBefore.length - q.left.length);
    }
    const leftHtml = showHighlight ? `<span class="hl-left">${q.left}</span>` : q.left;
    const rightHtml = showHighlight ? `<span class="hl-right">${q.right}</span>` : q.right;
    const spaceBeforeRight = q.right.startsWith(".") || q.right.startsWith("'") || q.right.startsWith(",") ? "" : " ";
    return `${beforeText}${leftHtml} <span class="blank-slot">${filledWord}</span>${spaceBeforeRight}${rightHtml}${q.after}`;
  }

  function stopP5Timer() {
    if (p5TimerId) {
      clearInterval(p5TimerId);
      p5TimerId = null;
    }
  }

  function startP5Timer() {
    stopP5Timer();
    const enabled = document.getElementById("p5-timer-toggle").checked;
    const wrap = document.getElementById("p5-timer-wrap");
    wrap.classList.toggle("hidden", !enabled);
    if (!enabled) return;

    p5TimeLeft = 5.0;
    updateTimerDisplay();
    p5TimerId = setInterval(() => {
      p5TimeLeft = Math.max(0, +(p5TimeLeft - 0.1).toFixed(1));
      updateTimerDisplay();
      if (p5TimeLeft <= 0) {
        stopP5Timer();
        if (!p5Answered) {
          handleP5Answer(null, -1, p5Queue[p5Index], document.getElementById("p5-options"), true);
        }
      }
    }, 100);
  }

  function updateTimerDisplay() {
    const textEl = document.getElementById("p5-timer-text");
    const barEl = document.getElementById("p5-timer-bar");
    textEl.textContent = `${p5TimeLeft.toFixed(1)}s`;
    const pct = (p5TimeLeft / 5.0) * 100;
    barEl.style.width = `${pct}%`;
    const urgent = p5TimeLeft <= 1.8;
    textEl.classList.toggle("urgent", urgent);
    barEl.classList.toggle("urgent", urgent);
  }

  function renderP5Question() {
    if (p5Queue.length === 0) return;
    if (p5Index >= p5Queue.length) {
      p5Queue = shuffle(p5Queue);
      p5Index = 0;
    }
    p5Answered = false;
    const q = p5Queue[p5Index];

    document.getElementById("p5-type-tag").textContent = q.typeLabel;
    document.getElementById("p5-progress-tag").textContent = `第 ${p5Index + 1} / ${p5Queue.length} 題`;
    document.getElementById("p5-sentence").innerHTML = buildP5SentenceHtml(q, false, "_____");
    document.getElementById("p5-feedback").classList.add("hidden");

    const optContainer = document.getElementById("p5-options");
    optContainer.innerHTML = "";
    const letters = ["A", "B", "C", "D"];
    q.options.forEach((optText, idx) => {
      const btn = document.createElement("button");
      btn.className = "option-btn";
      btn.innerHTML = `<span class="opt-letter">${letters[idx]}</span><span>${optText}</span>`;
      btn.addEventListener("click", () => handleP5Answer(btn, idx, q, optContainer, false));
      optContainer.appendChild(btn);
    });

    // Only start timer if Part 5 tab is currently active
    if (document.getElementById("tab-part5").classList.contains("active")) {
      startP5Timer();
    }
  }

  function handleP5Answer(clickedBtn, chosenIdx, q, container, isTimeout) {
    if (p5Answered) return;
    p5Answered = true;
    stopP5Timer();

    const isCorrect = !isTimeout && chosenIdx === q.answer;
    p5SessionTotal++;
    state.part5Stats.total++;
    const correctWord = q.options[q.answer];

    if (isCorrect) {
      p5SessionRight++;
      state.part5Stats.right++;
      clickedBtn.classList.add("correct");
    } else {
      if (clickedBtn) clickedBtn.classList.add("wrong");
      addWrongItem({
        key: `part5-${q.id}`,
        source: "part5",
        front: buildP5SentenceHtml(q, false, "_____").replace(/<[^>]+>/g, ""),
        answer: `${correctWord}（${q.suffixId}）`,
        detail: `左鄰居「${q.left}」＋ 右鄰居「${q.right}」`,
        example: q.blindTip
      });
    }
    recordActivity(1);
    updateP5Score();

    container.querySelectorAll(".option-btn").forEach((b, idx) => {
      b.disabled = true;
      if (idx === q.answer) b.classList.add("correct");
    });

    // Highlight left & right neighbors directly in the sentence!
    document.getElementById("p5-sentence").innerHTML = buildP5SentenceHtml(q, true, correctWord);

    const fb = document.getElementById("p5-feedback");
    const title = document.getElementById("p5-feedback-title");
    if (isTimeout) {
      title.textContent = `⏱️ 時間到！正解：${correctWord}（已加入錯題本）`;
      title.className = "feedback-header err";
    } else if (isCorrect) {
      title.textContent = `⚡ 盲解秒殺！正解：${correctWord}`;
      title.className = "feedback-header ok";
    } else {
      title.textContent = `❌ 答錯（已加入錯題本）！正解：${correctWord}`;
      title.className = "feedback-header err";
    }

    document.getElementById("p5-suffix-id").textContent = `🏷️ 字尾身分證：${q.suffixId}`;
    document.getElementById("p5-blind-tip").textContent = `⚡ ${q.blindTip}`;
    fb.classList.remove("hidden");
  }

  function setupPart5() {
    renderSuffixGuide();
    document.getElementById("p5-filter-select").addEventListener("change", buildP5Queue);
    document.getElementById("p5-timer-toggle").addEventListener("change", () => {
      if (!p5Answered) startP5Timer();
    });
    document.getElementById("p5-guide-toggle-btn").addEventListener("click", () => {
      document.getElementById("p5-guide-drawer").classList.toggle("hidden");
    });
    document.getElementById("p5-guide-close-btn").addEventListener("click", () => {
      document.getElementById("p5-guide-drawer").classList.add("hidden");
    });
    document.getElementById("p5-next-btn").addEventListener("click", () => {
      p5Index++;
      renderP5Question();
    });
  }

  // ==================== Tab Affixes: Flashcards & Mind Map ====================
  function createWordChip(word) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "word-chip";
    btn.textContent = `🔊 ${word}`;
    btn.addEventListener("click", e => {
      e.stopPropagation();
      speakText(word);
    });
    return btn;
  }

  function buildAffixDeck(doShuffle = false) {
    const cards = (window.AFFIXES_DATA && window.AFFIXES_DATA.cards) || [];
    const cat = document.getElementById("af-cat-select").value;
    const hideMastered = document.getElementById("af-hide-mastered").checked;
    let items = cat === "all" ? [...cards] : cards.filter(c => c.category === cat);
    if (hideMastered) {
      items = items.filter(c => !state.masteredAffixes.includes(c.id));
    }
    afList = doShuffle ? shuffle(items) : items;
    afIndex = 0;
    renderAffixCard();
  }

  function renderAffixCard() {
    const cardEl = document.getElementById("af-flashcard");
    if (!cardEl) return;
    cardEl.classList.remove("flipped");
    const masteredCnt = afList.filter(c => state.masteredAffixes.includes(c.id)).length;
    document.getElementById("af-mastered-meta").textContent = `本區已記熟：${masteredCnt} / ${afList.length}`;

    if (afList.length === 0) {
      document.getElementById("af-counter").textContent = "第 0 / 0 張";
      document.getElementById("af-front-title").textContent = "All Mastered!";
      document.getElementById("af-front-hint").textContent = "Switch category or uncheck filter to review again";
      document.getElementById("af-badge-tag").textContent = "Done";
      document.getElementById("af-badge-tag").className = "pill pill-emerald";
      document.getElementById("af-mastered-tag").classList.add("hidden");
      document.getElementById("af-back-badge").textContent = "完成";
      document.getElementById("af-back-summary").textContent = "";
      document.getElementById("af-back-tip").textContent = "";
      document.getElementById("af-back-example-note").textContent = "";
      document.getElementById("af-back-word-chips").innerHTML = "";
      return;
    }

    if (afIndex >= afList.length) afIndex = 0;
    if (afIndex < 0) afIndex = afList.length - 1;
    const item = afList[afIndex];
    const isMastered = state.masteredAffixes.includes(item.id);

    document.getElementById("af-counter").textContent = `第 ${afIndex + 1} / ${afList.length} 張`;
    const badgeEl = document.getElementById("af-badge-tag");
    const frontBadgeMap = { overlap: "Overlap Suffix", pure: "Pure Suffix", prefix: "Prefix", rule: "Core Rule" };
    badgeEl.textContent = item.frontBadge || frontBadgeMap[item.category] || "Affix";
    badgeEl.className = `pill pill-${item.badgeColor || "indigo"}`;
    document.getElementById("af-mastered-tag").classList.toggle("hidden", !isMastered);
    document.getElementById("af-front-title").textContent = item.frontAffix || item.affix;
    document.getElementById("af-front-hint").textContent = item.frontHint || (item.examples ? item.examples.slice(0, 3).join(" / ") : "");

    document.getElementById("af-back-badge").textContent = `${item.badge}｜${item.affix}`;
    document.getElementById("af-back-summary").textContent = item.summary;
    document.getElementById("af-back-tip").textContent = `🔑 判別口訣：${item.ruleTip}`;
    document.getElementById("af-back-example-note").textContent = item.exampleNote || "";

    const chipsWrap = document.getElementById("af-back-word-chips");
    chipsWrap.innerHTML = "";
    (item.examples || []).forEach(w => chipsWrap.appendChild(createWordChip(w)));
  }

  function toggleAffixFlip() {
    const cardEl = document.getElementById("af-flashcard");
    if (!cardEl || afList.length === 0) return;
    cardEl.classList.toggle("flipped");
  }

  function markAffixKnown() {
    const item = afList[afIndex];
    if (!item) return;
    if (!state.masteredAffixes.includes(item.id)) state.masteredAffixes.push(item.id);
    recordActivity(1);
    showToast(`✅ 已記熟：${item.affix}`);
    if (document.getElementById("af-hide-mastered").checked) {
      afList.splice(afIndex, 1);
    } else {
      afIndex++;
    }
    renderAffixCard();
  }

  function markAffixUnknown() {
    const item = afList[afIndex];
    if (!item) return;
    state.masteredAffixes = state.masteredAffixes.filter(id => id !== item.id);
    addWrongItem({
      key: `affix-${item.id}`,
      source: "affix",
      front: `${item.affix}（${item.badge}）`,
      answer: item.summary,
      detail: item.ruleTip,
      example: (item.examples || []).join(", ")
    });
    recordActivity(1);
    showToast(`🔖 已加入錯題本：${item.affix}`);
    afIndex++;
    renderAffixCard();
  }

  function initMindMapOpenState(node) {
    if (!node || !node.children) return;
    if (typeof mmOpenState[node.id] === "undefined") {
      mmOpenState[node.id] = Boolean(node.defaultOpen);
    }
    node.children.forEach(initMindMapOpenState);
  }

  function setAllMindMapOpen(node, openVal) {
    if (!node || !node.children) return;
    mmOpenState[node.id] = openVal;
    node.children.forEach(c => setAllMindMapOpen(c, openVal));
  }

  function leafMatchesQuery(leaf, q) {
    if (!q) return true;
    const hay = [leaf.affix, leaf.rule, leaf.tip, ...(leaf.words || [])].join(" ").toLowerCase();
    return hay.includes(q);
  }

  function branchHasMatch(node, q) {
    if (!q) return true;
    if (!node.children) return leafMatchesQuery(node, q);
    const selfMatch = [node.title, node.subtitle || ""].join(" ").toLowerCase().includes(q);
    if (selfMatch) return true;
    return node.children.some(c => branchHasMatch(c, q));
  }

  function renderMindMapNode(node, q) {
    if (!node.children) {
      const leafWrap = document.createElement("div");
      leafWrap.className = "mm-leaf-branch";
      const isAnsOpen = mmShowAllAnswers || Boolean(mmOpenState[node.id]);

      const quizBtn = document.createElement("div");
      quizBtn.className = `mm-leaf-quiz ${isAnsOpen ? "open" : ""}`;
      quizBtn.setAttribute("role", "button");
      quizBtn.setAttribute("tabindex", "0");

      const topRow = document.createElement("div");
      topRow.className = "mm-leaf-quiz-top";
      topRow.innerHTML = `
        <span class="mm-affix-code">${node.frontAffix || node.affix}</span>
        <span class="mm-caret">${isAnsOpen ? "▼ 收合中文" : "▶ 點開看中文解答"}</span>
      `;
      quizBtn.appendChild(topRow);

      if (node.words && node.words.length) {
        const wordsEl = document.createElement("div");
        wordsEl.className = "mm-leaf-words";
        node.words.forEach(w => wordsEl.appendChild(createWordChip(w)));
        quizBtn.appendChild(wordsEl);
      }

      const toggleLeaf = () => {
        mmOpenState[node.id] = !isAnsOpen;
        renderMindMap(document.getElementById("mm-search-input").value.trim().toLowerCase());
      };
      quizBtn.addEventListener("click", e => {
        if (e.target.closest("button")) return;
        toggleLeaf();
      });
      quizBtn.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleLeaf();
        }
      });
      leafWrap.appendChild(quizBtn);

      if (isAnsOpen) {
        const ansBox = document.createElement("div");
        ansBox.className = "mm-children mm-answer-branch";
        const ansCard = document.createElement("div");
        ansCard.className = "mm-answer-card";
        ansCard.innerHTML = `
          <div class="mm-leaf-rule">${node.rule}</div>
          ${node.tip ? `<div class="mm-leaf-tip">🔑 ${node.tip}</div>` : ""}
        `;
        ansBox.appendChild(ansCard);
        leafWrap.appendChild(ansBox);
      }
      return leafWrap;
    }

    const wrap = document.createElement("div");
    wrap.className = `mm-branch mm-theme-${node.theme || "slate"}`;
    const isOpen = q ? true : Boolean(mmOpenState[node.id]);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mm-node-btn";
    btn.innerHTML = `
      <div class="mm-node-main">
        <span class="mm-node-title">${node.title}</span>
        ${node.subtitle ? `<span class="mm-node-sub">${node.subtitle}</span>` : ""}
      </div>
      <span class="mm-caret">${isOpen ? "▼ 收合" : "▶ 展開"}</span>
    `;
    btn.addEventListener("click", () => {
      mmOpenState[node.id] = !isOpen;
      renderMindMap(document.getElementById("mm-search-input").value.trim().toLowerCase());
    });
    wrap.appendChild(btn);

    if (isOpen) {
      const childrenWrap = document.createElement("div");
      childrenWrap.className = "mm-children";
      const selfMatches = q && [node.title, node.subtitle || ""].join(" ").toLowerCase().includes(q);
      node.children.forEach(child => {
        if (!q || selfMatches || branchHasMatch(child, q)) {
          childrenWrap.appendChild(renderMindMapNode(child, selfMatches ? "" : q));
        }
      });
      wrap.appendChild(childrenWrap);
    }
    return wrap;
  }

  function renderMindMap(query = "") {
    const canvas = document.getElementById("mm-canvas");
    const root = window.AFFIXES_DATA && window.AFFIXES_DATA.mindmap;
    if (!canvas || !root) return;
    initMindMapOpenState(root);
    canvas.innerHTML = "";

    const rootBox = document.createElement("div");
    rootBox.className = "mm-root-node";
    rootBox.innerHTML = `
      <div class="mm-root-title">${root.title}</div>
      <div class="mm-root-sub">${root.subtitle}</div>
    `;
    canvas.appendChild(rootBox);

    const childrenWrap = document.createElement("div");
    childrenWrap.className = "mm-children";
    let matchCount = 0;
    root.children.forEach(branch => {
      if (!query || branchHasMatch(branch, query)) {
        childrenWrap.appendChild(renderMindMapNode(branch, query));
        matchCount++;
      }
    });
    if (matchCount === 0) {
      canvas.innerHTML += `<div class="empty-state">找不到符合「${query}」的字首或字尾 🔍</div>`;
      return;
    }
    canvas.appendChild(childrenWrap);
  }

  function setupAffixes() {
    if (!window.AFFIXES_DATA) return;

    document.querySelectorAll("[data-af-view]").forEach(btn => {
      btn.addEventListener("click", () => {
        const view = btn.dataset.afView;
        document.querySelectorAll("[data-af-view]").forEach(b => b.classList.toggle("active", b === btn));
        document.getElementById("af-view-cards").classList.toggle("hidden", view !== "cards");
        document.getElementById("af-view-mindmap").classList.toggle("hidden", view !== "mindmap");
      });
    });

    document.getElementById("af-cat-select").addEventListener("change", () => buildAffixDeck(false));
    document.getElementById("af-hide-mastered").addEventListener("change", () => buildAffixDeck(false));
    document.getElementById("af-shuffle-btn").addEventListener("click", () => {
      buildAffixDeck(true);
      showToast("🔀 已隨機洗牌！");
    });

    document.getElementById("af-flashcard").addEventListener("click", e => {
      if (e.target.closest("button")) return;
      toggleAffixFlip();
    });
    document.getElementById("af-speak-examples").addEventListener("click", e => {
      e.stopPropagation();
      const item = afList[afIndex];
      if (item && item.examples && item.examples.length) {
        speakText(item.examples.slice(0, 4).join(", "));
      }
    });
    document.getElementById("af-prev-btn").addEventListener("click", () => { afIndex--; renderAffixCard(); });
    document.getElementById("af-next-btn").addEventListener("click", () => { afIndex++; renderAffixCard(); });
    document.getElementById("af-known-btn").addEventListener("click", markAffixKnown);
    document.getElementById("af-unknown-btn").addEventListener("click", markAffixUnknown);

    document.addEventListener("keydown", e => {
      const isAffixActive = document.getElementById("tab-affixes")?.classList.contains("active");
      const isCardsView = !document.getElementById("af-view-cards")?.classList.contains("hidden");
      if (!isAffixActive || !isCardsView) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        toggleAffixFlip();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        markAffixUnknown();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        markAffixKnown();
      }
    });

    const searchInput = document.getElementById("mm-search-input");
    searchInput.addEventListener("input", () => {
      renderMindMap(searchInput.value.trim().toLowerCase());
    });
    document.getElementById("mm-expand-all").addEventListener("click", () => {
      setAllMindMapOpen(window.AFFIXES_DATA.mindmap, true);
      renderMindMap(searchInput.value.trim().toLowerCase());
    });
    document.getElementById("mm-collapse-all").addEventListener("click", () => {
      mmShowAllAnswers = false;
      const tBtn = document.getElementById("mm-toggle-answers");
      if (tBtn) tBtn.textContent = "👁️ 顯示全部中文";
      setAllMindMapOpen(window.AFFIXES_DATA.mindmap, false);
      Object.keys(mmOpenState).forEach(k => { if (k.startsWith("leaf-")) mmOpenState[k] = false; });
      renderMindMap(searchInput.value.trim().toLowerCase());
    });
    document.getElementById("mm-toggle-answers").addEventListener("click", () => {
      mmShowAllAnswers = !mmShowAllAnswers;
      const tBtn = document.getElementById("mm-toggle-answers");
      tBtn.textContent = mmShowAllAnswers ? "🙈 隱藏中文（測驗）" : "👁️ 顯示全部中文";
      if (!mmShowAllAnswers) {
        Object.keys(mmOpenState).forEach(k => { if (k.startsWith("leaf-")) mmOpenState[k] = false; });
      }
      renderMindMap(searchInput.value.trim().toLowerCase());
    });
    document.getElementById("mm-only-overlap").addEventListener("click", () => {
      const root = window.AFFIXES_DATA.mindmap;
      setAllMindMapOpen(root, false);
      const overlapBranch = root.children.find(c => c.id === "mm-overlap");
      if (overlapBranch) setAllMindMapOpen(overlapBranch, true);
      searchInput.value = "";
      renderMindMap("");
    });

    buildAffixDeck(false);
    renderMindMap("");
  }

  // ==================== Tab 4: Wrong Book & Custom Collector ====================
  const SOURCE_LABELS = {
    vocab: { text: "核心單字", cls: "pill-indigo" },
    stem: { text: "題幹骨架", cls: "pill-emerald" },
    part5: { text: "Part 5 盲解", cls: "pill-violet" },
    affix: { text: "字首字尾", cls: "pill-rose" },
    custom: { text: "手動收藏", cls: "pill-amber" }
  };

  function getFilteredWrongItems() {
    const f = document.getElementById("wb-filter-select").value;
    if (f === "all") return state.wrongItems;
    return state.wrongItems.filter(x => x.source === f);
  }

  function renderWrongBook() {
    const listEl = document.getElementById("wb-list");
    const items = getFilteredWrongItems();
    if (items.length === 0) {
      listEl.innerHTML = `<div class="empty-state">目前沒有錯題或收藏 🎉<br/>在單字卡按「不熟」、測驗答錯，或在左側手動新增生字，都會自動收錄在這裡！</div>`;
      return;
    }
    listEl.innerHTML = "";
    items.forEach(item => {
      const badge = SOURCE_LABELS[item.source] || SOURCE_LABELS.custom;
      const div = document.createElement("div");
      div.className = "wb-item";
      div.innerHTML = `
        <div>
          <span class="pill ${badge.cls}">${badge.text}</span>
          <div class="wb-item-title">${item.front}</div>
          <div class="wb-item-sub">${item.answer}</div>
          ${item.detail ? `<div class="wb-item-ex">${item.detail}</div>` : ""}
          ${item.example ? `<div class="wb-item-ex">${item.example}</div>` : ""}
        </div>
        <div class="wb-item-actions">
          <button class="btn btn-audio btn-sm" data-speak>🔊</button>
          <button class="btn btn-ghost btn-sm" data-remove>✅ 移出</button>
        </div>
      `;
      div.querySelector("[data-speak]").addEventListener("click", () => speakText(item.front.replace(/_____/g, "")));
      div.querySelector("[data-remove]").addEventListener("click", () => {
        removeWrongItem(item.key);
        showToast("✅ 已移出錯題本");
      });
      listEl.appendChild(div);
    });
  }

  function renderRetryCard() {
    const box = document.getElementById("wb-retry-box");
    if (retryQueue.length === 0) {
      box.classList.add("hidden");
      showToast("🎉 錯題已全部重刷完畢！");
      return;
    }
    if (retryIndex >= retryQueue.length) retryIndex = 0;
    const item = retryQueue[retryIndex];
    document.getElementById("wb-retry-title").textContent = `🔥 錯題快刷模式（第 ${retryIndex + 1} / ${retryQueue.length} 題）`;
    document.getElementById("wb-retry-front").textContent = item.front;
    const back = document.getElementById("wb-retry-back");
    back.innerHTML = `<strong>${item.answer}</strong><br/>${item.detail || ""}<br/><span style="color:#64748b">${item.example || ""}</span>`;
    back.classList.add("hidden");
    box.classList.remove("hidden");
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function setupWrongBook() {
    document.getElementById("wb-filter-select").addEventListener("change", renderWrongBook);

    document.getElementById("custom-word-form").addEventListener("submit", e => {
      e.preventDefault();
      const word = document.getElementById("cw-word").value.trim();
      const zh = document.getElementById("cw-zh").value.trim();
      const ex = document.getElementById("cw-example").value.trim();
      if (!word || !zh) return;
      addWrongItem({
        key: `custom-${Date.now()}`,
        source: "custom",
        front: word,
        answer: zh,
        detail: "手動收藏盲區生字",
        example: ex
      });
      e.target.reset();
      showToast(`💾 已收藏：${word}`);
    });

    document.getElementById("wb-retry-btn").addEventListener("click", () => {
      const items = getFilteredWrongItems();
      if (items.length === 0) {
        showToast("目前此分類沒有可重刷的錯題！");
        return;
      }
      retryQueue = shuffle(items);
      retryIndex = 0;
      renderRetryCard();
    });
    document.getElementById("wb-retry-close").addEventListener("click", () => {
      document.getElementById("wb-retry-box").classList.add("hidden");
    });
    document.getElementById("wb-retry-speak").addEventListener("click", () => {
      if (retryQueue[retryIndex]) speakText(retryQueue[retryIndex].front.replace(/_____/g, ""));
    });
    document.getElementById("wb-retry-reveal").addEventListener("click", () => {
      document.getElementById("wb-retry-back").classList.remove("hidden");
    });
    document.getElementById("wb-retry-resolve").addEventListener("click", () => {
      const item = retryQueue[retryIndex];
      if (!item) return;
      removeWrongItem(item.key);
      retryQueue.splice(retryIndex, 1);
      recordActivity(1);
      renderRetryCard();
    });
    document.getElementById("wb-retry-next").addEventListener("click", () => {
      retryIndex++;
      renderRetryCard();
    });

    // Export Quizlet .txt (strictly 1 half-width comma per line!)
    document.getElementById("export-quizlet-btn").addEventListener("click", () => {
      if (state.wrongItems.length === 0) {
        showToast("錯題本是空的，無需匯出！");
        return;
      }
      const noComma = s => String(s || "").replace(/,/g, "，").replace(/\r?\n/g, " ");
      const lines = state.wrongItems.map(it => {
        const front = noComma(it.front);
        const backParts = [it.answer, it.detail, it.example].filter(Boolean).map(noComma);
        return `${front},${backParts.join("｜")}`;
      });
      downloadFile(`toeic_wrongbook_quizlet_${todayKey()}.txt`, lines.join("\n"), "text/plain;charset=utf-8");
      showToast(`📝 已匯出 ${lines.length} 張錯題 Quizlet 字卡！`);
    });

    function restoreStateFromObject(parsed) {
      if (!parsed || typeof parsed !== "object") throw new Error("Invalid state");
      state = { ...structuredClone(defaultState), ...parsed };
      saveState();
      renderFlashcard();
      renderWrongBook();
      updateSpeedUI();
    }

    function encodeSyncCode(obj) {
      const bytes = new TextEncoder().encode(JSON.stringify(obj));
      let bin = "";
      bytes.forEach(b => { bin += String.fromCharCode(b); });
      return btoa(bin);
    }

    function decodeSyncCode(code) {
      const bin = atob(code.trim());
      const bytes = Uint8Array.from(bin, ch => ch.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes));
    }

    // Export JSON backup
    document.getElementById("export-json-btn").addEventListener("click", () => {
      downloadFile(`toeic_study_backup_${todayKey()}.json`, JSON.stringify(state, null, 2), "application/json;charset=utf-8");
      showToast("📤 已匯出 JSON 學習備份！");
    });

    // Import JSON backup
    document.getElementById("import-json-input").addEventListener("change", e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          restoreStateFromObject(JSON.parse(reader.result));
          showToast("📥 備份還原成功！");
        } catch {
          showToast("❌ JSON 格式錯誤，無法匯入");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    // Copy Sync Code
    document.getElementById("copy-sync-code-btn").addEventListener("click", async () => {
      try {
        const code = encodeSyncCode(state);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(code);
          showToast("📋 已複製同步代碼！可貼到 LINE / Keep / 信箱帶到另一台電腦");
        } else {
          document.getElementById("sync-code-input").value = code;
          showToast("📋 已產生同步代碼於下方框內，請手動全選複製");
        }
      } catch {
        showToast("❌ 複製失敗，請改用「匯出進度備份檔 (.json)」");
      }
    });

    // Apply Sync Code
    document.getElementById("apply-sync-code-btn").addEventListener("click", () => {
      const inputEl = document.getElementById("sync-code-input");
      const raw = inputEl.value.trim();
      if (!raw) {
        showToast("請先貼上同步代碼！");
        return;
      }
      try {
        restoreStateFromObject(decodeSyncCode(raw));
        inputEl.value = "";
        showToast("📥 同步代碼還原成功！");
      } catch {
        showToast("❌ 同步代碼格式無效，請確認是否完整複製");
      }
    });

    // Clear Local State (Lab PC Logout)
    document.getElementById("clear-local-state-btn").addEventListener("click", () => {
      if (!confirm("確定要清除這台電腦瀏覽器裡的所有練習進度與錯題本嗎？\n（建議先按「複製同步代碼」或「匯出進度備份檔」保存！）")) {
        return;
      }
      localStorage.removeItem(STORAGE_KEY);
      state = structuredClone(defaultState);
      saveState();
      renderFlashcard();
      renderWrongBook();
      updateSpeedUI();
      showToast("🧹 已清除本機所有紀錄，可安心離開實驗室電腦！");
    });
  }

  // ==================== Tab 5: Dashboard ====================
  function renderDashboard() {
    updateCountdown();
    const todayCnt = state.dailyLogs[todayKey()] || 0;
    document.getElementById("dash-today-count").textContent = todayCnt;
    document.getElementById("dash-today-goal").textContent = todayCnt >= 40 ? "🎉 已達成今日 40 題目標！" : `每日目標：40 題（還差 ${40 - todayCnt}）`;

    const totalVocab = coreVocab.length || 513;
    const masteredCnt = coreVocab.filter(v => state.masteredVocab.includes(v.id)).length;
    const pct = totalVocab ? Math.round((masteredCnt / totalVocab) * 100) : 0;
    document.getElementById("dash-mastered-total").textContent = `${masteredCnt} / ${totalVocab}`;
    document.getElementById("dash-mastered-pct").textContent = `整體熟練度 ${pct}%`;
    document.getElementById("dash-wrong-total").textContent = state.wrongItems.length;

    const barsEl = document.getElementById("dash-unit-bars");
    barsEl.innerHTML = "";
    for (let u = 1; u <= 8; u++) {
      const unitName = `Unit ${u}`;
      const unitItems = coreVocab.filter(v => v.unit === unitName);
      const unitMastered = unitItems.filter(v => state.masteredVocab.includes(v.id)).length;
      const uPct = unitItems.length ? Math.round((unitMastered / unitItems.length) * 100) : 0;
      const row = document.createElement("div");
      row.className = "unit-bar-row";
      row.innerHTML = `
        <span>${unitName}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${uPct}%"></div></div>
        <span>${unitMastered}/${unitItems.length} (${uPct}%)</span>
      `;
      barsEl.appendChild(row);
    }

    const stemPct = state.stemStats.total ? Math.round((state.stemStats.right / state.stemStats.total) * 100) : 0;
    const p5Pct = state.part5Stats.total ? Math.round((state.part5Stats.right / state.part5Stats.total) * 100) : 0;
    document.getElementById("dash-quiz-stats").innerHTML = `
      <span class="stat-pill">🧩 題幹骨架累計：${state.stemStats.right} / ${state.stemStats.total}（正確率 ${stemPct}%）</span>
      <span class="stat-pill">⚡ Part 5 盲解累計：${state.part5Stats.right} / ${state.part5Stats.total}（正確率 ${p5Pct}%）</span>
    `;
  }

  // ==================== Init ====================
  async function init() {
    updateCountdown();
    updateSpeedUI();
    updateWrongBadge();
    setupTabs();
    setupFlashcards();
    setupStemQuiz();
    setupPart5();
    setupAffixes();
    setupWrongBook();

    try {
      const isLocalDev = ["localhost", "127.0.0.1"].includes(window.location.hostname);
      if (window.OFFLINE_DATA && !isLocalDev) {
        coreVocab = window.OFFLINE_DATA.coreVocab || [];
        stemData = window.OFFLINE_DATA.stemData || { category_a: [], category_b: [], category_c: [] };
        finalsVocab = window.OFFLINE_DATA.finalsVocab || [];
        extraVocab = window.OFFLINE_DATA.extraVocab || [];
      } else {
        try {
          [coreVocab, stemData, finalsVocab, extraVocab] = await Promise.all([
            fetchJsonWithFallback(["../outputs/core_vocab.json", "/outputs/core_vocab.json"]),
            fetchJsonWithFallback(["../outputs/stem_foundation.json", "/outputs/stem_foundation.json"]),
            fetchJsonWithFallback(["../outputs/finals/finals_vocab.json", "/outputs/finals/finals_vocab.json"]).catch(() => []),
            fetchJsonWithFallback(["../outputs/extra_toeic_vocab.json", "/outputs/extra_toeic_vocab.json"]).catch(() => [])
          ]);
        } catch (fetchErr) {
          if (window.OFFLINE_DATA) {
            coreVocab = window.OFFLINE_DATA.coreVocab || [];
            stemData = window.OFFLINE_DATA.stemData || { category_a: [], category_b: [], category_c: [] };
            finalsVocab = window.OFFLINE_DATA.finalsVocab || [];
            extraVocab = window.OFFLINE_DATA.extraVocab || [];
          } else {
            throw fetchErr;
          }
        }
      }
      populateFlashcardFilters();
      buildStemQueue();
      buildP5Queue();
      renderWrongBook();
      renderDashboard();
    } catch (err) {
      document.getElementById("fc-word").textContent = "資料載入失敗";
      showToast(err.message);
      console.error(err);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
