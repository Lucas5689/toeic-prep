(() => {
  const LEGACY_STORAGE_KEY = "toeic_prep_state_v1";
  const STORAGE_KEY = "toeic_prep_state_v2";
  const DEFAULT_EXAM_DATE = "2027-01-31";
  const DAY_CHUNK_SIZE = 37;

  const DECK_LABELS = {
    core: "📘 核心字庫",
    finals: "🎯 重點衝刺",
    extra: "📌 教材外補遺"
  };

  const ALLOWED_SPEECH_RATES = [0.85, 1.0, 1.15];

  const defaultState = {
    schemaVersion: 2,
    examDate: DEFAULT_EXAM_DATE,
    speechAccent: "en-US",
    speechRate: 1.0,
    autoSpeakFront: true,
    masteredVocab: [],       // ["core:1", "finals:finals-001", "extra:extra-001", ...]
    masteredAffixes: [],     // ["affix:af-01", ...]
    masteredStem: [],        // ["stem:A01", "stem:B01", "stem:C01", ...]
    masteredPart5: [],       // ["part5:P5-01", ...]
    wrongItems: [],          // { key, source: 'vocab'|'stem'|'part5'|'affix'|'custom', front, answer, detail, example, addedAt }
    srs: {},                 // { [itemKey]: { box, interval, ease, reps, dueDate, lastReviewed } }
    dailyLogs: {},           // { "YYYY-MM-DD": number }
    stemStats: { right: 0, total: 0 },
    part5Stats: { right: 0, total: 0 },
    listeningStats: { right: 0, total: 0 }
  };

  let migratedFromV1OnBoot = false;
  let state = loadState();
  let coreVocab = [];
  let finalsVocab = [];
  let extraVocab = [];
  let stemData = { category_a: [], category_b: [], category_c: [] };

  // Speech synthesis state
  let cachedSpeechVoices = [];
  let activeSpeakFallbackTid = null;

  // Tab 1 state
  let fcList = [];
  let fcIndex = 0;
  let fcFreqFilter = "all";

  // Tab 2 state
  let stemQueue = [];
  let stemIndex = 0;
  let stemFreqFilter = "all";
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

  // Tab Listening state
  let lsMode = "mc"; // "mc" | "spell"
  let lsFreqFilter = "all";
  let lsQueue = [];
  let lsIndex = 0;
  let lsSessionRight = 0;
  let lsSessionTotal = 0;
  let lsAnswered = false;
  let lsTimerId = null;
  let lsTimeLeft = 8.0;
  let lsTimerMax = 8.0;
  let lsSpeakToken = 0;
  let lsCurrentCloze = { cloze: "", surface: "", leakedFallback: false };

  // Tab 5 retry state
  let retryQueue = [];
  let retryIndex = 0;

  // Tab Affixes state
  let afList = [];
  let afIndex = 0;
  let mmOpenState = {};
  let mmShowAllAnswers = false;

  // ==================== Date, Namespace & Migration Helpers ====================
  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function addDays(dateStr, days) {
    const parts = String(dateStr || todayKey()).split("-").map(Number);
    const base = parts.length === 3 && !parts.some(Number.isNaN)
      ? new Date(parts[0], parts[1] - 1, parts[2])
      : new Date();
    base.setDate(base.getDate() + Number(days || 0));
    return `${base.getFullYear()}-${String(base.getMonth() + 1).padStart(2, "0")}-${String(base.getDate()).padStart(2, "0")}`;
  }

  function diffDays(fromDateStr, toDateStr) {
    const parse = str => {
      const [y, m, d] = String(str || todayKey()).split("-").map(Number);
      return new Date(y, m - 1, d);
    };
    return Math.round((parse(toDateStr) - parse(fromDateStr)) / (1000 * 60 * 60 * 24));
  }

  function normalizeVocabKey(id) {
    const s = String(id ?? "").trim();
    if (!s) return null;
    if (/^(core|finals|extra):/.test(s)) return s;
    if (/^finals-/.test(s)) return `finals:${s}`;
    if (/^extra-/.test(s)) return `extra:${s}`;
    if (/^\d+$/.test(s)) return `core:${s}`;
    return `core:${s}`;
  }

  function normalizeAffixKey(id) {
    const s = String(id ?? "").trim();
    if (!s) return null;
    if (s.startsWith("affix:")) return s;
    if (s.startsWith("affix-")) return `affix:${s.slice(6)}`;
    return `affix:${s}`;
  }

  function normalizeStemKey(id) {
    const s = String(id ?? "").trim();
    if (!s) return null;
    if (s.startsWith("stem:")) return s;
    if (s.startsWith("stem-")) return `stem:${s.slice(5)}`;
    return `stem:${s}`;
  }

  function normalizePart5Key(id) {
    const s = String(id ?? "").trim();
    if (!s) return null;
    if (s.startsWith("part5:")) return s;
    if (s.startsWith("part5-")) return `part5:${s.slice(6)}`;
    return `part5:${s}`;
  }

  function normalizeWrongKey(itemOrKey) {
    const isObj = itemOrKey && typeof itemOrKey === "object";
    const rawKey = String(isObj ? (itemOrKey.key ?? "") : (itemOrKey ?? "")).trim();
    const source = isObj ? itemOrKey.source : "";
    if (!rawKey) return null;
    if (/^(core|finals|extra|stem|part5|affix|custom):/.test(rawKey)) return rawKey;
    if (rawKey.startsWith("vocab-")) return normalizeVocabKey(rawKey.slice(6));
    if (rawKey.startsWith("stem-")) return normalizeStemKey(rawKey.slice(5));
    if (rawKey.startsWith("part5-")) return normalizePart5Key(rawKey.slice(6));
    if (rawKey.startsWith("affix-")) return normalizeAffixKey(rawKey.slice(6));
    if (rawKey.startsWith("custom-")) return `custom:${rawKey.slice(7)}`;
    if (source === "vocab") return normalizeVocabKey(rawKey);
    if (source === "stem") return normalizeStemKey(rawKey);
    if (source === "part5") return normalizePart5Key(rawKey);
    if (source === "affix") return normalizeAffixKey(rawKey);
    return `custom:${rawKey}`;
  }

  function isValidDateKey(val) {
    return typeof val === "string" && /^\d{4}-\d{2}-\d{2}$/.test(val);
  }

  function normalizeSpeechRate(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return 1.0;
    if (Math.abs(n - 0.85) < 0.06) return 0.85;
    if (Math.abs(n - 1.15) < 0.06) return 1.15;
    return 1.0;
  }

  function migrateState(raw) {
    const next = structuredClone(defaultState);
    if (!raw || typeof raw !== "object") return next;

    const today = todayKey();
    const plus3 = addDays(today, 3);

    next.schemaVersion = 2;
    next.examDate = isValidDateKey(raw.examDate) ? raw.examDate : DEFAULT_EXAM_DATE;
    next.speechAccent = raw.speechAccent === "en-GB" ? "en-GB" : "en-US";
    next.speechRate = typeof raw.speechRate === "number" ? normalizeSpeechRate(raw.speechRate) : 1.0;
    next.autoSpeakFront = typeof raw.autoSpeakFront === "boolean" ? raw.autoSpeakFront : true;
    next.dailyLogs = (raw.dailyLogs && typeof raw.dailyLogs === "object" && !Array.isArray(raw.dailyLogs))
      ? { ...raw.dailyLogs }
      : {};
    next.stemStats = {
      right: Number(raw.stemStats?.right) || 0,
      total: Number(raw.stemStats?.total) || 0
    };
    next.part5Stats = {
      right: Number(raw.part5Stats?.right) || 0,
      total: Number(raw.part5Stats?.total) || 0
    };
    next.listeningStats = {
      right: Number(raw.listeningStats?.right) || 0,
      total: Number(raw.listeningStats?.total) || 0
    };

    next.masteredVocab = [...new Set(
      (Array.isArray(raw.masteredVocab) ? raw.masteredVocab : [])
        .map(normalizeVocabKey)
        .filter(Boolean)
    )];
    next.masteredAffixes = [...new Set(
      (Array.isArray(raw.masteredAffixes) ? raw.masteredAffixes : [])
        .map(normalizeAffixKey)
        .filter(Boolean)
    )];
    next.masteredStem = [...new Set(
      (Array.isArray(raw.masteredStem) ? raw.masteredStem : [])
        .map(normalizeStemKey)
        .filter(Boolean)
    )];
    next.masteredPart5 = [...new Set(
      (Array.isArray(raw.masteredPart5) ? raw.masteredPart5 : [])
        .map(normalizePart5Key)
        .filter(Boolean)
    )];

    const seenWrong = new Set();
    next.wrongItems = [];
    for (const item of (Array.isArray(raw.wrongItems) ? raw.wrongItems : [])) {
      if (!item || typeof item !== "object") continue;
      const newKey = normalizeWrongKey(item);
      if (!newKey || seenWrong.has(newKey)) continue;
      seenWrong.add(newKey);
      next.wrongItems.push({ ...item, key: newKey });
    }

    const srs = {};
    if (raw.srs && typeof raw.srs === "object" && !Array.isArray(raw.srs)) {
      for (const [k, rec] of Object.entries(raw.srs)) {
        if (!rec || typeof rec !== "object") continue;
        const nk = normalizeWrongKey(k);
        if (!nk) continue;
        srs[nk] = {
          box: Number.isFinite(Number(rec.box)) ? Number(rec.box) : 0,
          interval: Number.isFinite(Number(rec.interval)) ? Number(rec.interval) : 0,
          ease: Number.isFinite(Number(rec.ease)) ? Number(rec.ease) : 2.5,
          reps: Number.isFinite(Number(rec.reps)) ? Number(rec.reps) : 0,
          dueDate: isValidDateKey(rec.dueDate) ? rec.dueDate : today,
          lastReviewed: isValidDateKey(rec.lastReviewed) ? rec.lastReviewed : null
        };
      }
    }

    const wrongKeySet = new Set(next.wrongItems.map(x => x.key));
    for (const item of next.wrongItems) {
      if (!srs[item.key]) {
        srs[item.key] = {
          box: 0,
          interval: 0,
          ease: 2.5,
          reps: 0,
          dueDate: today,
          lastReviewed: null
        };
      }
    }

    const allMasteredKeys = [
      ...next.masteredVocab,
      ...next.masteredAffixes,
      ...next.masteredStem,
      ...next.masteredPart5
    ];
    for (const k of allMasteredKeys) {
      if (!wrongKeySet.has(k) && !srs[k]) {
        srs[k] = {
          box: 2,
          interval: 3,
          ease: 2.5,
          reps: 2,
          dueDate: plus3,
          lastReviewed: today
        };
      }
    }

    next.srs = srs;
    return next;
  }

  function loadState() {
    try {
      const rawV2 = localStorage.getItem(STORAGE_KEY);
      if (rawV2) {
        return migrateState(JSON.parse(rawV2));
      }
      const rawV1 = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (rawV1) {
        const migrated = migrateState(JSON.parse(rawV1));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        migratedFromV1OnBoot = true;
        return migrated;
      }
      return structuredClone(defaultState);
    } catch {
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    updateWrongBadge();
    updateDueBanner();
    renderDashboard();
  }

  // ==================== Lightweight SRS Engine (SM-2 / Leitner Hybrid) ====================
  function applySrsRating(itemKey, rating) {
    if (!itemKey) return null;
    if (!state.srs || typeof state.srs !== "object") state.srs = {};
    const today = todayKey();
    const prev = state.srs[itemKey] || {
      box: 0,
      interval: 0,
      ease: 2.5,
      reps: 0,
      dueDate: today,
      lastReviewed: null
    };
    let box = Number(prev.box) || 0;
    let interval = Number(prev.interval) || 0;
    let ease = Number(prev.ease) || 2.5;
    let reps = Number(prev.reps) || 0;
    let dueDate = today;

    if (rating === "again") {
      box = 0;
      interval = 0;
      reps = 0;
      ease = Math.max(1.3, Number((ease - 0.2).toFixed(2)));
      dueDate = today;
    } else if (rating === "hard") {
      box = 1;
      interval = 1;
      reps = Math.max(1, reps);
      ease = Math.max(1.3, Number((ease - 0.1).toFixed(2)));
      dueDate = addDays(today, 1);
    } else if (rating === "good") {
      ease = Math.min(2.8, Number((ease + 0.05).toFixed(2)));
      reps = reps + 1;
      if (box <= 1) {
        box = 2;
        interval = 3;
      } else if (box === 2) {
        box = 3;
        interval = 7;
      } else if (box === 3) {
        box = 4;
        interval = 14;
      } else {
        box = 5;
        interval = Math.min(30, Math.max(14, Math.round((interval || 14) * ease)));
      }
      dueDate = addDays(today, interval);
    }

    const updated = {
      box,
      interval,
      ease,
      reps,
      dueDate,
      lastReviewed: today
    };
    state.srs[itemKey] = updated;
    return updated;
  }

  function isDueToday(key, today = todayKey()) {
    const rec = state.srs && state.srs[key];
    if (!rec || !rec.dueDate) return false;
    return rec.dueDate <= today;
  }

  function getDueVocabItems() {
    const today = todayKey();
    const all = [...coreVocab, ...finalsVocab, ...extraVocab];
    const due = all.filter(item => item._key && isDueToday(item._key, today));
    due.sort((a, b) => {
      const ra = state.srs[a._key] || {};
      const rb = state.srs[b._key] || {};
      const boxDiff = (ra.box ?? 0) - (rb.box ?? 0);
      if (boxDiff !== 0) return boxDiff;
      return String(ra.dueDate || "").localeCompare(String(rb.dueDate || ""));
    });
    return due;
  }

  function getDueSummary() {
    const today = todayKey();
    const dueVocabItems = getDueVocabItems();
    const affixCards = (window.AFFIXES_DATA && window.AFFIXES_DATA.cards) || [];
    const stemItems = [
      ...(stemData.category_a || []),
      ...(stemData.category_b || []),
      ...(stemData.category_c || [])
    ];
    const p5Items = (window.PART5_DATA && window.PART5_DATA.questions) || [];

    const vocab = dueVocabItems.length;
    const affixes = affixCards.filter(c => c._key && isDueToday(c._key, today)).length;
    const stem = stemItems.filter(q => q._key && isDueToday(q._key, today)).length;
    const part5 = p5Items.filter(q => q._key && isDueToday(q._key, today)).length;
    const custom = state.wrongItems.filter(w => w.key.startsWith("custom:") && isDueToday(w.key, today)).length;
    const wrong = state.wrongItems.filter(w => isDueToday(w.key, today)).length;

    return {
      vocab,
      affixes,
      stem,
      part5,
      custom,
      wrong,
      total: vocab + affixes + stem + part5 + custom,
      dueVocabItems
    };
  }

  function getSrsBadgeInfo(key) {
    const rec = state.srs && state.srs[key];
    if (!rec || !rec.dueDate) {
      return { text: "🆕 新卡", cls: "pill-slate", status: "new", daysUntil: null };
    }
    const d = diffDays(todayKey(), rec.dueDate);
    if (d <= 0) {
      return {
        text: rec.box === 0 ? "⏰ 今日到期（重刷）" : "⏰ 今日到期",
        cls: "pill-rose",
        status: "due",
        daysUntil: d
      };
    }
    if (d === 1) {
      return { text: "🟡 明天複習", cls: "pill-amber", status: "soon", daysUntil: 1 };
    }
    return { text: `📅 ${d} 天後複習`, cls: "pill-emerald", status: "scheduled", daysUntil: d };
  }

  function markKeyMastered(key) {
    if (!key) return;
    if (/^(core|finals|extra):/.test(key)) {
      if (!state.masteredVocab.includes(key)) state.masteredVocab.push(key);
    } else if (key.startsWith("affix:")) {
      if (!state.masteredAffixes.includes(key)) state.masteredAffixes.push(key);
    } else if (key.startsWith("stem:")) {
      if (!state.masteredStem.includes(key)) state.masteredStem.push(key);
    } else if (key.startsWith("part5:")) {
      if (!state.masteredPart5.includes(key)) state.masteredPart5.push(key);
    }
  }

  function unmarkKeyMastered(key) {
    if (!key) return;
    if (/^(core|finals|extra):/.test(key)) {
      state.masteredVocab = state.masteredVocab.filter(k => k !== key);
    } else if (key.startsWith("affix:")) {
      state.masteredAffixes = state.masteredAffixes.filter(k => k !== key);
    } else if (key.startsWith("stem:")) {
      state.masteredStem = state.masteredStem.filter(k => k !== key);
    } else if (key.startsWith("part5:")) {
      state.masteredPart5 = state.masteredPart5.filter(k => k !== key);
    }
  }

  function updateDueBanner() {
    const banner = document.getElementById("fc-due-banner");
    if (!banner) return;
    const titleEl = document.getElementById("fc-due-banner-title");
    const subEl = document.getElementById("fc-due-banner-sub");
    const btnEl = document.getElementById("fc-jump-due-btn");
    const dueVocab = getDueVocabItems();
    const dueCnt = dueVocab.length;

    banner.classList.toggle("has-due", dueCnt > 0);
    banner.classList.toggle("all-clear", dueCnt === 0);

    if (dueCnt > 0) {
      const coreCnt = dueVocab.filter(v => v._deck === "core").length;
      const finalsCnt = dueVocab.filter(v => v._deck === "finals").length;
      const extraCnt = dueVocab.filter(v => v._deck === "extra").length;
      const parts = [];
      if (coreCnt) parts.push(`核心 ${coreCnt}`);
      if (finalsCnt) parts.push(`重點衝刺 ${finalsCnt}`);
      if (extraCnt) parts.push(`補遺 ${extraCnt}`);
      titleEl.textContent = `今日到期複習：${dueCnt} 張單字待刷`;
      subEl.textContent = `跨庫到期明細：${parts.join("｜")}（依遺忘風險優先排序）`;
      btnEl.textContent = `⏰ 立刻複習 (${dueCnt})`;
    } else {
      titleEl.textContent = "今日到期複習：0 張（全部清零 🎉）";
      subEl.textContent = "目前沒有今日到期的單字卡，可安心學習新單元或到錯題本複習";
      btnEl.textContent = "⏰ 查看到期佇列";
    }
  }

  function attachStaticNamespaceKeys() {
    if (window.AFFIXES_DATA && Array.isArray(window.AFFIXES_DATA.cards)) {
      window.AFFIXES_DATA.cards.forEach(c => {
        c._deck = "affix";
        c._key = `affix:${c.id}`;
      });
    }
    if (window.PART5_DATA && Array.isArray(window.PART5_DATA.questions)) {
      window.PART5_DATA.questions.forEach(q => {
        q._deck = "part5";
        q._key = `part5:${q.id}`;
      });
    }
  }

  function attachLoadedNamespaceKeys() {
    coreVocab.forEach(v => { v._deck = "core"; v._key = `core:${v.id}`; });
    finalsVocab.forEach(v => { v._deck = "finals"; v._key = `finals:${v.id}`; });
    extraVocab.forEach(v => { v._deck = "extra"; v._key = `extra:${v.id}`; });
    (stemData.category_a || []).forEach(q => { q._deck = "stem"; q._key = `stem:${q.id}`; });
    (stemData.category_b || []).forEach(q => { q._deck = "stem"; q._key = `stem:${q.id}`; });
    (stemData.category_c || []).forEach(q => { q._deck = "stem"; q._key = `stem:${q.id}`; });
  }

  // ==================== Frequency Filter & Speech Helpers ====================
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function matchesFreqFilter(item, mode) {
    if (!mode || mode === "all") return true;
    const tags = Array.isArray(item && item.freq_tags) ? item.freq_tags : [];
    if (mode === "bridge") return tags.includes("NGSL") || tags.includes("TSL");
    if (mode === "bsl") return tags.includes("BSL");
    return true;
  }

  function renderFreqPills(containerEl, item) {
    if (!containerEl) return;
    const tags = Array.isArray(item && item.freq_tags) ? item.freq_tags : [];
    if (tags.length === 0) {
      containerEl.innerHTML = "";
      containerEl.classList.add("hidden");
      return;
    }
    const ranks = (item && item.freq_ranks && typeof item.freq_ranks === "object") ? item.freq_ranks : {};
    const clsMap = {
      NGSL: "pill-freq-ngsl",
      TSL: "pill-freq-tsl",
      BSL: "pill-freq-bsl"
    };
    containerEl.innerHTML = tags
      .filter(t => clsMap[t])
      .map(t => {
        const rank = ranks[t];
        const title = Number.isFinite(Number(rank)) ? ` title="${t} 詞頻排名 #${rank}"` : "";
        return `<span class="pill ${clsMap[t]}"${title}>${t}</span>`;
      })
      .join("");
    containerEl.classList.toggle("hidden", containerEl.innerHTML === "");
  }

  function updateFreqChipBar(barId, baseItems, activeMode) {
    const bar = document.getElementById(barId);
    if (!bar) return;
    const list = Array.isArray(baseItems) ? baseItems : [];
    const counts = {
      all: list.length,
      bridge: list.filter(item => matchesFreqFilter(item, "bridge")).length,
      bsl: list.filter(item => matchesFreqFilter(item, "bsl")).length
    };
    bar.querySelectorAll(".freq-chip").forEach(btn => {
      const freq = btn.dataset.freq || "all";
      btn.classList.toggle("active", freq === activeMode);
      const cntEl = btn.querySelector(".freq-chip-count");
      if (cntEl) cntEl.textContent = String(counts[freq] ?? 0);
    });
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

  function refreshSpeechVoices() {
    if (!("speechSynthesis" in window)) return [];
    try {
      const list = window.speechSynthesis.getVoices();
      if (Array.isArray(list) && list.length > 0) {
        cachedSpeechVoices = list;
      }
      return cachedSpeechVoices;
    } catch {
      return [];
    }
  }

  function pickEnglishVoice(lang = state.speechAccent || "en-US") {
    const voices = refreshSpeechVoices();
    if (!voices.length) return null;
    const target = String(lang || "en-US").toLowerCase().replace("_", "-");
    const matching = voices.filter(v => {
      const vl = String(v.lang || "").toLowerCase().replace("_", "-");
      return vl === target || vl.startsWith(target);
    });
    const candidates = matching.length > 0
      ? matching
      : voices.filter(v => /^en[-_]/i.test(String(v.lang || "")));
    if (!candidates.length) return null;

    const scoreVoice = v => {
      const name = String(v.name || "").toLowerCase();
      const vl = String(v.lang || "").toLowerCase().replace("_", "-");
      let score = 0;
      if (vl === target) score += 4;
      if (/natural|neural|online/.test(name)) score += 3;
      if (/google|microsoft|samantha|daniel|serena|aria|libby|jenny/.test(name)) score += 2;
      if (v.localService) score += 1;
      return score;
    };
    return [...candidates].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0];
  }

  function clearSpeakFallbackTimer() {
    if (activeSpeakFallbackTid) {
      clearTimeout(activeSpeakFallbackTid);
      activeSpeakFallbackTid = null;
    }
  }

  function speakText(text, opts = {}) {
    const cleanText = String(text ?? "").trim();
    const onEnd = typeof opts.onEnd === "function" ? opts.onEnd : null;
    const onError = typeof opts.onError === "function" ? opts.onError : null;
    clearSpeakFallbackTimer();

    if (!cleanText) {
      if (onEnd) setTimeout(onEnd, 0);
      return;
    }
    if (!("speechSynthesis" in window)) {
      if (!opts.silentFail) showToast("此瀏覽器不支援語音朗讀功能");
      if (onEnd) setTimeout(onEnd, 0);
      return;
    }

    let settled = false;
    const finishEnd = () => {
      if (settled) return;
      settled = true;
      clearSpeakFallbackTimer();
      if (onEnd) onEnd();
    };
    const finishError = err => {
      if (settled) return;
      settled = true;
      clearSpeakFallbackTimer();
      if (onError) onError(err);
      else if (onEnd) onEnd();
    };

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(cleanText);
      const targetLang = opts.langOverride || state.speechAccent || "en-US";
      const rate = typeof opts.rateOverride === "number"
        ? opts.rateOverride
        : normalizeSpeechRate(state.speechRate);
      utter.lang = targetLang;
      utter.rate = rate;
      const voice = pickEnglishVoice(targetLang);
      if (voice) utter.voice = voice;

      utter.onend = finishEnd;
      utter.onerror = finishError;

      // Safety fallback so headless / voice-less browsers never hang waiting for onend
      const voices = refreshSpeechVoices();
      const wordCount = Math.max(1, cleanText.split(/\s+/).length);
      const fallbackMs = voices.length === 0
        ? 250
        : Math.min(12000, Math.max(2200, Math.round((wordCount * 750) / Math.max(0.5, rate) + 1800)));
      activeSpeakFallbackTid = setTimeout(finishEnd, fallbackMs);

      window.speechSynthesis.speak(utter);
    } catch (err) {
      finishError(err);
    }
  }

  function addWrongItem(item) {
    const key = normalizeWrongKey(item);
    const normalized = { ...item, key };
    const exists = state.wrongItems.findIndex(x => x.key === key);
    if (exists === -1) {
      state.wrongItems.unshift({ ...normalized, addedAt: new Date().toISOString() });
    } else {
      state.wrongItems[exists] = { ...state.wrongItems[exists], ...normalized };
    }
    if (!state.srs[key]) {
      state.srs[key] = {
        box: 0,
        interval: 0,
        ease: 2.5,
        reps: 0,
        dueDate: todayKey(),
        lastReviewed: null
      };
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

  function getExamDaysLeft() {
    const examDateStr = isValidDateKey(state.examDate) ? state.examDate : DEFAULT_EXAM_DATE;
    const examDate = new Date(`${examDateStr}T00:00:00+08:00`);
    const now = new Date();
    const diffMs = examDate - now;
    return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  }

  function updateCountdown() {
    const examDateStr = isValidDateKey(state.examDate) ? state.examDate : DEFAULT_EXAM_DATE;
    const days = getExamDaysLeft();
    const displayDate = examDateStr.replace(/-/g, "/");
    document.getElementById("header-countdown").textContent = `🎯 距 ${displayDate} 剩 ${days} 天`;
    const dashDaysEl = document.getElementById("dash-days-left");
    if (dashDaysEl) dashDaysEl.textContent = `${days} 天`;
    const dashLabelEl = document.getElementById("dash-exam-label");
    if (dashLabelEl) dashLabelEl.textContent = `🎯 距離 ${displayDate} 目標日`;
    const dateInput = document.getElementById("dash-exam-date-input");
    if (dateInput && dateInput.value !== examDateStr) {
      dateInput.value = examDateStr;
    }
  }

  function getSpeechRateLabel(rate = state.speechRate) {
    const r = normalizeSpeechRate(rate);
    if (r === 0.85) return "0.85x 慢速";
    if (r === 1.15) return "1.15x 實戰快";
    return "1.0x 正常";
  }

  function getSpeechAccentLabel(accent = state.speechAccent) {
    return accent === "en-GB" ? "🇬🇧 英式" : "🇺🇸 美式";
  }

  function updateSpeedUI() {
    const label = getSpeechRateLabel(state.speechRate);
    const headerLabel = document.getElementById("speech-speed-label");
    if (headerLabel) headerLabel.textContent = label;
    const lsBtn = document.getElementById("ls-speed-btn");
    if (lsBtn) lsBtn.textContent = `🔊 ${label}`;
  }

  function updateAccentUI() {
    const label = getSpeechAccentLabel(state.speechAccent);
    const headerLabel = document.getElementById("speech-accent-label");
    if (headerLabel) headerLabel.textContent = label;
    const lsBtn = document.getElementById("ls-accent-btn");
    if (lsBtn) lsBtn.textContent = label;
  }

  function cycleSpeechRate() {
    const cur = normalizeSpeechRate(state.speechRate);
    const idx = ALLOWED_SPEECH_RATES.indexOf(cur);
    state.speechRate = ALLOWED_SPEECH_RATES[(idx + 1) % ALLOWED_SPEECH_RATES.length];
    updateSpeedUI();
    saveState();
    showToast(`語速已切換為 ${getSpeechRateLabel(state.speechRate)}`);
  }

  function toggleSpeechAccent() {
    state.speechAccent = state.speechAccent === "en-GB" ? "en-US" : "en-GB";
    updateAccentUI();
    saveState();
    showToast(`發音已切換為 ${getSpeechAccentLabel(state.speechAccent)} (${state.speechAccent})`);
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

        if (target !== "listening") {
          stopListeningTimer();
          if ("speechSynthesis" in window) window.speechSynthesis.cancel();
        } else if (lsQueue.length > 0 && !lsAnswered) {
          playCurrentListeningPrompt(true);
        }

        if (target === "flashcards") {
          const cardEl = document.getElementById("flashcard");
          if (cardEl && !cardEl.classList.contains("flipped")) autoSpeakCurrentFront();
        }
        if (target === "wrongbook") renderWrongBook();
        if (target === "dashboard") renderDashboard();
      });
    });

    document.getElementById("speech-speed-btn").addEventListener("click", cycleSpeechRate);
    const accentBtn = document.getElementById("speech-accent-btn");
    if (accentBtn) accentBtn.addEventListener("click", toggleSpeechAccent);
  }

  // ==================== Tab 1: Flashcards ====================
  function populateFlashcardFilters() {
    const mode = document.getElementById("fc-mode-select").value;
    const sel = document.getElementById("fc-filter-select");
    sel.innerHTML = "";
    if (mode === "due") {
      const dueAll = getDueVocabItems();
      const coreCnt = dueAll.filter(v => v._deck === "core").length;
      const finalsCnt = dueAll.filter(v => v._deck === "finals").length;
      const extraCnt = dueAll.filter(v => v._deck === "extra").length;
      sel.appendChild(new Option(`⏰ 全部到期單字 (${dueAll.length} 張)`, "all"));
      sel.appendChild(new Option(`📘 核心字庫 (${coreCnt} 張)`, "deck:core"));
      sel.appendChild(new Option(`🎯 重點衝刺 (${finalsCnt} 張)`, "deck:finals"));
      sel.appendChild(new Option(`📌 教材外補遺 (${extraCnt} 張)`, "deck:extra"));
    } else if (mode === "finals") {
      const t1Cnt = finalsVocab.filter(v => v.tier === "T1").length;
      const t2Cnt = finalsVocab.filter(v => v.tier === "T2").length;
      const bslCnt = finalsVocab.filter(v => v.tier === "BSL").length;
      const coreCnt = t1Cnt + t2Cnt;
      sel.appendChild(new Option(`🎯 重點核心必背 (${coreCnt} 字｜T1+T2)`, "core"));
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
        sel.appendChild(new Option(`Unit ${u} 重點範圍 (${uCnt} 字)`, `unit:Unit ${u}`));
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

  function getFlashcardBasePool() {
    const mode = document.getElementById("fc-mode-select").value;
    const val = document.getElementById("fc-filter-select").value;
    const hideMastered = document.getElementById("fc-hide-mastered").checked;

    let items;
    if (mode === "due") {
      items = getDueVocabItems();
      if (val && val.startsWith("deck:")) {
        const deck = val.slice(5);
        items = items.filter(v => v._deck === deck);
      }
    } else {
      items = mode === "finals" ? [...finalsVocab] : (mode === "extra" ? [...extraVocab] : [...coreVocab]);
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
        } else if (mode === "unit") {
          items = items.filter(v => v.unit === val);
        } else {
          const d = parseInt(val, 10);
          const start = (d - 1) * DAY_CHUNK_SIZE;
          items = items.slice(start, start + DAY_CHUNK_SIZE);
        }
      }
      if (hideMastered) {
        items = items.filter(v => !state.masteredVocab.includes(v._key));
      }
    }
    return items;
  }

  function refreshFlashcardFreqCounts() {
    updateFreqChipBar("fc-freq-bar", getFlashcardBasePool(), fcFreqFilter);
  }

  function buildFlashcardDeck(doShuffle = false) {
    const baseItems = getFlashcardBasePool();
    updateFreqChipBar("fc-freq-bar", baseItems, fcFreqFilter);
    const items = baseItems.filter(v => matchesFreqFilter(v, fcFreqFilter));
    fcList = doShuffle ? shuffle(items) : items;
    fcIndex = 0;
    updateDueBanner();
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
    const mode = document.getElementById("fc-mode-select").value;
    const masteredCount = fcList.filter(v => state.masteredVocab.includes(v._key)).length;
    document.getElementById("fc-mastered-meta").textContent = mode === "due"
      ? `今日剩餘到期：${fcList.length} 張`
      : `本區已記熟：${masteredCount} / ${fcList.length}`;
    const deckTag = document.getElementById("fc-deck-tag");
    const tierTag = document.getElementById("fc-tier-tag");
    const freqTagsEl = document.getElementById("fc-freq-tags");
    const srsTag = document.getElementById("fc-srs-tag");
    const mnemBox = document.getElementById("fc-mnemonic-box");
    const mnemText = document.getElementById("fc-mnemonic-text");
    const derivText = document.getElementById("fc-deriv-text");

    if (fcList.length === 0) {
      document.getElementById("fc-counter").textContent = "第 0 / 0 張";
      document.getElementById("fc-word").textContent = fcFreqFilter !== "all"
        ? "此詞頻篩選下無符合單字"
        : (mode === "due" ? "🎉 今日到期複習完畢！" : "🎉 本區全部記熟！");
      document.getElementById("fc-unit-tag").textContent = fcFreqFilter !== "all" ? "篩選" : "完成";
      document.getElementById("fc-pos-tag").textContent = fcFreqFilter !== "all" ? "Empty" : "Great";
      if (deckTag) deckTag.classList.add("hidden");
      tierTag.classList.add("hidden");
      if (freqTagsEl) {
        freqTagsEl.innerHTML = "";
        freqTagsEl.classList.add("hidden");
      }
      if (srsTag) srsTag.classList.add("hidden");
      mnemBox.classList.add("hidden");
      document.getElementById("fc-mastered-tag").classList.add("hidden");
      document.getElementById("fc-zh").textContent = fcFreqFilter !== "all"
        ? "請切換其他詞頻晶片、單元或取消勾選「只看未熟練」"
        : (mode === "due"
          ? "今日到期單字已全數清零，可切換其他字庫學習新卡"
          : "請取消勾選「只看未熟練」或切換其他單元");
      document.getElementById("fc-example-en").textContent = "";
      document.getElementById("fc-example-zh").textContent = "";
      return;
    }

    if (fcIndex >= fcList.length) fcIndex = 0;
    if (fcIndex < 0) fcIndex = fcList.length - 1;
    const item = fcList[fcIndex];
    const dayNum = item.day || (item._deck === "core" ? Math.floor((Number(item.id) - 1) / DAY_CHUNK_SIZE) + 1 : 1);
    const isMastered = state.masteredVocab.includes(item._key);
    const srsInfo = getSrsBadgeInfo(item._key);

    document.getElementById("fc-counter").textContent = `第 ${fcIndex + 1} / ${fcList.length} 張`;
    if (deckTag) {
      if (mode === "due") {
        deckTag.textContent = DECK_LABELS[item._deck] || "📚 單字庫";
        deckTag.classList.remove("hidden");
      } else {
        deckTag.classList.add("hidden");
      }
    }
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
    renderFreqPills(freqTagsEl, item);
    if (srsTag) {
      srsTag.textContent = srsInfo.text;
      srsTag.className = `pill ${srsInfo.cls}`;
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
    const mode = document.getElementById("fc-mode-select").value;
    markKeyMastered(item._key);
    state.wrongItems = state.wrongItems.filter(x => x.key !== item._key);
    const rec = applySrsRating(item._key, "good");
    recordActivity(1);
    showToast(`✅ 已熟記：${item.word}（${rec.interval} 天後複習）`);
    if (mode === "due" || document.getElementById("fc-hide-mastered").checked) {
      fcList.splice(fcIndex, 1);
    } else {
      fcIndex++;
    }
    refreshFlashcardFreqCounts();
    renderFlashcard(true);
  }

  function markCurrentHard() {
    const item = fcList[fcIndex];
    if (!item) return;
    const mode = document.getElementById("fc-mode-select").value;
    unmarkKeyMastered(item._key);
    applySrsRating(item._key, "hard");
    recordActivity(1);
    showToast(`🟡 標記模糊：${item.word}（1 天後複習）`);
    if (mode === "due") {
      fcList.splice(fcIndex, 1);
    } else {
      fcIndex++;
    }
    refreshFlashcardFreqCounts();
    renderFlashcard(true);
  }

  function markCurrentUnknown() {
    const item = fcList[fcIndex];
    if (!item) return;
    const mode = document.getElementById("fc-mode-select").value;
    unmarkKeyMastered(item._key);
    applySrsRating(item._key, "again");
    addWrongItem({
      key: item._key,
      source: "vocab",
      front: item.word,
      answer: `(${item.pos}) ${item.zh}`,
      detail: item.mnemonic
        ? `${item.mnemonic}｜詞塊：${item.collocation}（${item.unit}）`
        : `詞塊：${item.collocation}（${item.unit}）`,
      example: `${item.short_example}（${item.example_zh}）`
    });
    recordActivity(1);
    showToast(`🔖 已加入錯題本（今日重刷）：${item.word}`);
    if (mode === "due" && fcList.length > 1) {
      const [missed] = fcList.splice(fcIndex, 1);
      fcList.push(missed);
    } else {
      fcIndex++;
    }
    renderFlashcard(true);
  }

  function jumpToDueFlashcards() {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === "flashcards"));
    document.querySelectorAll(".tab-panel").forEach(p => p.classList.toggle("active", p.id === "tab-flashcards"));
    stopP5Timer();
    stopListeningTimer();
    const modeSel = document.getElementById("fc-mode-select");
    modeSel.value = "due";
    populateFlashcardFilters();
    const cnt = fcList.length;
    showToast(cnt > 0 ? `⏰ 已進入今日到期複習（${cnt} 張）` : "🎉 今日到期單字已全數複習完成！");
  }

  function setupFlashcards() {
    const autoSpeakEl = document.getElementById("fc-auto-speak");
    autoSpeakEl.checked = state.autoSpeakFront !== false;
    autoSpeakEl.addEventListener("change", () => {
      state.autoSpeakFront = autoSpeakEl.checked;
      saveState();
      showToast(autoSpeakEl.checked ? "🔊 已開啟：正面自動唸單字" : "🔇 已關閉自動唸單字");
    });

    document.getElementById("fc-jump-due-btn").addEventListener("click", jumpToDueFlashcards);
    document.getElementById("fc-mode-select").addEventListener("change", populateFlashcardFilters);
    document.getElementById("fc-filter-select").addEventListener("change", () => buildFlashcardDeck(false));
    document.getElementById("fc-hide-mastered").addEventListener("change", () => buildFlashcardDeck(false));
    document.getElementById("fc-shuffle-btn").addEventListener("click", () => {
      buildFlashcardDeck(true);
      showToast("🔀 已隨機洗牌！");
    });

    document.querySelectorAll("#fc-freq-bar .freq-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        fcFreqFilter = chip.dataset.freq || "all";
        buildFlashcardDeck(false);
      });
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
    document.getElementById("fc-hard-btn").addEventListener("click", markCurrentHard);
    document.getElementById("fc-unknown-btn").addEventListener("click", markCurrentUnknown);

    // 鍵盤方向鍵：← 忘記、↑ 模糊(1天)、↓ 翻面、→ 熟記
    document.addEventListener("keydown", e => {
      const isFlashcardsActive = document.getElementById("tab-flashcards")?.classList.contains("active");
      if (!isFlashcardsActive) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        toggleFlashcardFlip();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        markCurrentHard();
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
  function escapeRegex(str) {
    return String(str || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function buildWordFormRegex(word, flags = "i") {
    const w = String(word || "").trim().replace(/\s*\([^)]*\)\s*/g, " ").trim();
    if (!w) return null;
    const forms = [w];
    if (/[bcdfghjklmnpqrstvwxyz]y$/i.test(w) && w.length > 1) {
      forms.push(`${w.slice(0, -1)}ies`, `${w.slice(0, -1)}ied`);
    }
    if (/e$/i.test(w) && w.length > 2) {
      forms.push(`${w.slice(0, -1)}ing`);
    }
    forms.push(`${w}es`, `${w}s`, `${w}ed`, `${w}d`, `${w}ing`);
    const unique = [...new Set(forms)].sort((a, b) => b.length - a.length);
    return new RegExp(`\\b(?:${unique.map(escapeRegex).join("|")})\\b`, flags);
  }

  function getStemClozeSentence(q) {
    if (!q) return "";
    if (typeof q.cloze_sentence === "string" && q.cloze_sentence.includes("_____")) {
      return q.cloze_sentence;
    }
    const example = String(q.short_example || "");
    const re = buildWordFormRegex(q.word);
    if (example && re && re.test(example)) {
      return example.replace(re, "_____");
    }
    return example || "_____";
  }

  function getStemMatchedSurface(q) {
    if (!q) return "";
    const cloze = getStemClozeSentence(q);
    const example = String(q.short_example || "");
    const idx = cloze.indexOf("_____");
    if (idx !== -1 && example) {
      const prefix = cloze.slice(0, idx);
      const suffix = cloze.slice(idx + 5);
      if (example.startsWith(prefix) && example.endsWith(suffix) && example.length >= prefix.length + suffix.length) {
        const extracted = example.slice(prefix.length, example.length - suffix.length).trim();
        if (extracted) return extracted;
      }
    }
    const re = buildWordFormRegex(q.word);
    if (example && re) {
      const m = example.match(re);
      if (m && m[0]) return m[0];
    }
    return q.word || "";
  }

  function buildStemQueue() {
    const cat = document.getElementById("stem-cat-select").value;
    let pool = [];
    if (cat === "all" || cat === "A") {
      pool.push(...(stemData.category_a || []).map(x => ({ ...x, cat: "A" })));
    }
    if (cat === "all" || cat === "B") {
      pool.push(...(stemData.category_b || []).map(x => ({ ...x, cat: "B" })));
    }
    if (cat === "all" || cat === "C") {
      pool.push(...(stemData.category_c || []).map(x => ({ ...x, cat: "C" })));
    } else if (cat.startsWith("C:")) {
      const scene = cat.slice(2);
      pool.push(...(stemData.category_c || []).filter(x => x.scene === scene).map(x => ({ ...x, cat: "C" })));
    }
    updateFreqChipBar("stem-freq-bar", pool, stemFreqFilter);
    const filtered = pool.filter(x => matchesFreqFilter(x, stemFreqFilter));
    stemQueue = shuffle(filtered);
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
    const freqEl = document.getElementById("stem-freq-tags");
    if (stemQueue.length === 0) {
      document.getElementById("stem-type-tag").textContent = "目前分類無符合題目";
      document.getElementById("stem-progress-tag").textContent = "第 0 / 0 題";
      if (freqEl) {
        freqEl.innerHTML = "";
        freqEl.classList.add("hidden");
      }
      document.getElementById("stem-sentence").textContent = "目前分類與詞頻篩選下無題目，請切換其他詞頻晶片或題庫範圍。";
      document.getElementById("stem-options").innerHTML = "";
      document.getElementById("stem-feedback").classList.add("hidden");
      return;
    }
    if (stemIndex >= stemQueue.length) {
      stemQueue = shuffle(stemQueue);
      stemIndex = 0;
    }
    stemAnswered = false;
    const q = stemQueue[stemIndex];
    const pool = q.cat === "A"
      ? (stemData.category_a || [])
      : (q.cat === "B" ? (stemData.category_b || []) : (stemData.category_c || []));

    // Pick 3 distinct distractors from same category
    const distractorWords = [...new Set(pool.filter(x => x.word !== q.word).map(x => x.word))];
    const distractors = shuffle(distractorWords).slice(0, 3);
    const options = shuffle([q.word, ...distractors]);

    const typeLabel = q.cat === "A"
      ? "類別 A：連接詞與介系詞"
      : (q.cat === "B" ? "類別 B：萬用基礎動詞" : `類別 C：${q.scene || "四大場景基礎名詞"}`);
    const cloze = getStemClozeSentence(q);

    document.getElementById("stem-type-tag").textContent = typeLabel;
    document.getElementById("stem-progress-tag").textContent = `第 ${stemIndex + 1} / ${stemQueue.length} 題`;
    renderFreqPills(freqEl, q);
    document.getElementById("stem-sentence").innerHTML = cloze.replace("_____", `<span class="blank-slot" id="stem-blank">_____</span>`);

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
    const itemKey = q._key || `stem:${q.id}`;
    const cloze = getStemClozeSentence(q);
    const surfaceForm = getStemMatchedSurface(q);
    stemSessionTotal++;
    state.stemStats.total++;
    if (isCorrect) {
      stemSessionRight++;
      state.stemStats.right++;
      markKeyMastered(itemKey);
      applySrsRating(itemKey, "good");
      clickedBtn.classList.add("correct");
    } else {
      unmarkKeyMastered(itemKey);
      applySrsRating(itemKey, "again");
      clickedBtn.classList.add("wrong");
      addWrongItem({
        key: itemKey,
        source: "stem",
        front: cloze,
        answer: `${q.word} (${q.pos}) ${q.zh}`,
        detail: q.cat === "A"
          ? `${q.logic}｜${q.grammar_rule}`
          : (q.cat === "C" ? `場景：${q.scene}｜詞塊：${q.collocation}` : `詞塊：${q.collocation}`),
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
    if (blankEl) blankEl.textContent = surfaceForm || q.word;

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
    } else if (q.cat === "C") {
      badges.innerHTML = `
        <span class="pill pill-violet">🏷️ 場景：${q.scene}</span>
        <span class="pill pill-emerald">🔗 高頻詞塊：${q.collocation}</span>
      `;
      document.getElementById("stem-feedback-note").textContent = `完整例句：${q.short_example}`;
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
    document.querySelectorAll("#stem-freq-bar .freq-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        stemFreqFilter = chip.dataset.freq || "all";
        buildStemQueue();
      });
    });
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
    const itemKey = q._key || `part5:${q.id}`;
    p5SessionTotal++;
    state.part5Stats.total++;
    const correctWord = q.options[q.answer];

    if (isCorrect) {
      p5SessionRight++;
      state.part5Stats.right++;
      markKeyMastered(itemKey);
      applySrsRating(itemKey, "good");
      clickedBtn.classList.add("correct");
    } else {
      unmarkKeyMastered(itemKey);
      applySrsRating(itemKey, "again");
      if (clickedBtn) clickedBtn.classList.add("wrong");
      addWrongItem({
        key: itemKey,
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
      items = items.filter(c => !state.masteredAffixes.includes(c._key));
    }
    afList = doShuffle ? shuffle(items) : items;
    afIndex = 0;
    renderAffixCard();
  }

  function renderAffixCard() {
    const cardEl = document.getElementById("af-flashcard");
    if (!cardEl) return;
    cardEl.classList.remove("flipped");
    const masteredCnt = afList.filter(c => state.masteredAffixes.includes(c._key)).length;
    document.getElementById("af-mastered-meta").textContent = `本區已記熟：${masteredCnt} / ${afList.length}`;
    const srsTag = document.getElementById("af-srs-tag");

    if (afList.length === 0) {
      document.getElementById("af-counter").textContent = "第 0 / 0 張";
      document.getElementById("af-front-title").textContent = "All Mastered!";
      document.getElementById("af-front-hint").textContent = "Switch category or uncheck filter to review again";
      document.getElementById("af-badge-tag").textContent = "Done";
      document.getElementById("af-badge-tag").className = "pill pill-emerald";
      if (srsTag) srsTag.classList.add("hidden");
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
    const isMastered = state.masteredAffixes.includes(item._key);
    const srsInfo = getSrsBadgeInfo(item._key);

    document.getElementById("af-counter").textContent = `第 ${afIndex + 1} / ${afList.length} 張`;
    const badgeEl = document.getElementById("af-badge-tag");
    const frontBadgeMap = { overlap: "Overlap Suffix", pure: "Pure Suffix", prefix: "Prefix", rule: "Core Rule" };
    badgeEl.textContent = item.frontBadge || frontBadgeMap[item.category] || "Affix";
    badgeEl.className = `pill pill-${item.badgeColor || "indigo"}`;
    if (srsTag) {
      srsTag.textContent = srsInfo.text;
      srsTag.className = `pill ${srsInfo.cls}`;
    }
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
    markKeyMastered(item._key);
    state.wrongItems = state.wrongItems.filter(x => x.key !== item._key);
    const rec = applySrsRating(item._key, "good");
    recordActivity(1);
    showToast(`✅ 已熟記：${item.affix}（${rec.interval} 天後複習）`);
    if (document.getElementById("af-hide-mastered").checked) {
      afList.splice(afIndex, 1);
    } else {
      afIndex++;
    }
    renderAffixCard();
  }

  function markAffixHard() {
    const item = afList[afIndex];
    if (!item) return;
    unmarkKeyMastered(item._key);
    applySrsRating(item._key, "hard");
    recordActivity(1);
    showToast(`🟡 標記模糊：${item.affix}（1 天後複習）`);
    afIndex++;
    renderAffixCard();
  }

  function markAffixUnknown() {
    const item = afList[afIndex];
    if (!item) return;
    unmarkKeyMastered(item._key);
    applySrsRating(item._key, "again");
    addWrongItem({
      key: item._key,
      source: "affix",
      front: `${item.affix}（${item.badge}）`,
      answer: item.summary,
      detail: item.ruleTip,
      example: (item.examples || []).join(", ")
    });
    recordActivity(1);
    showToast(`🔖 已加入錯題本（今日重刷）：${item.affix}`);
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
    document.getElementById("af-hard-btn").addEventListener("click", markAffixHard);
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
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        markAffixHard();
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

  // ==================== Tab Listening: Blind-Test & Dictation ====================
  function getAllDeduplicatedVocab() {
    const seen = new Set();
    const out = [];
    for (const item of [...coreVocab, ...finalsVocab, ...extraVocab]) {
      const key = String(item && item.word || "").trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push(item);
    }
    return out;
  }

  function getListeningBasePool() {
    const deck = document.getElementById("ls-deck-select")?.value || "all";
    if (deck === "due") return getDueVocabItems();
    if (deck === "finals") return [...finalsVocab];
    if (deck === "core") return [...coreVocab];
    if (deck === "extra") return [...extraVocab];
    return getAllDeduplicatedVocab();
  }

  function getListeningClozeInfo(item) {
    if (!item) return { cloze: "_____", surface: "", leakedFallback: true };
    const example = String(item.short_example || "").trim();
    const reSingle = buildWordFormRegex(item.word, "i");
    const reGlobal = buildWordFormRegex(item.word, "gi");

    if (typeof item.cloze_sentence === "string" && item.cloze_sentence.includes("_____")) {
      const safeCloze = reGlobal && reGlobal.test(item.cloze_sentence)
        ? item.cloze_sentence.replace(reGlobal, "_____")
        : item.cloze_sentence;
      const surface = getStemMatchedSurface(item);
      return { cloze: safeCloze, surface, leakedFallback: false };
    }

    if (example && reSingle && reGlobal) {
      const m = example.match(reSingle);
      if (m && m[0]) {
        const cloze = example.replace(reGlobal, "_____");
        return { cloze, surface: m[0], leakedFallback: false };
      }
    }

    return {
      cloze: "（此題例句為不規則或特殊變化形，請直接聽發音並依上方中文拼出單字：_____）",
      surface: "",
      leakedFallback: true
    };
  }

  function buildSpellingHint(word) {
    const clean = String(word || "").trim().replace(/\s*\([^)]*\)\s*/g, " ").trim();
    if (!clean) return "";
    const parts = clean.split(/\s+/);
    const masked = parts.map(tok => {
      if (tok.length <= 1) return "_";
      if (tok.length === 2) return `${tok[0]} _`;
      return `${tok[0]} ${"_ ".repeat(tok.length - 2)}${tok[tok.length - 1]}`;
    });
    const letterCount = clean.replace(/[^A-Za-z]/g, "").length;
    return `${masked.join("  /  ")}（共 ${letterCount} 字母）`;
  }

  function normalizeSpellToken(str) {
    return String(str || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ")
      .replace(/^[.,!?;:'"]+|[.,!?;:'"]+$/g, "");
  }

  function isSpellAnswerCorrect(userInput, item, matchedSurface = "") {
    const user = normalizeSpellToken(userInput);
    if (!user || !item) return false;
    const rawWord = String(item.word || "").trim();
    const strippedParen = rawWord.replace(/\s*\([^)]*\)\s*/g, " ").trim();
    const accepted = new Set([
      normalizeSpellToken(rawWord),
      normalizeSpellToken(strippedParen),
      normalizeSpellToken(matchedSurface)
    ].filter(Boolean));
    return accepted.has(user);
  }

  function stopListeningTimer() {
    lsSpeakToken++;
    if (lsTimerId) {
      clearInterval(lsTimerId);
      lsTimerId = null;
    }
    const playBtn = document.getElementById("ls-play-btn");
    if (playBtn) playBtn.classList.remove("speaking");
  }

  function updateListeningTimerDisplay() {
    const textEl = document.getElementById("ls-timer-text");
    const barEl = document.getElementById("ls-timer-bar");
    if (!textEl || !barEl) return;
    textEl.textContent = `${lsTimeLeft.toFixed(1)}s`;
    const pct = lsTimerMax > 0 ? Math.max(0, Math.min(100, (lsTimeLeft / lsTimerMax) * 100)) : 100;
    barEl.style.width = `${pct}%`;
    const urgent = lsTimeLeft <= 2.0;
    textEl.classList.toggle("urgent", urgent);
    barEl.classList.toggle("urgent", urgent);
  }

  function startListeningTimer() {
    if (lsTimerId) {
      clearInterval(lsTimerId);
      lsTimerId = null;
    }
    const timerSec = Number(document.getElementById("ls-timer-select")?.value || 0);
    const wrap = document.getElementById("ls-timer-wrap");
    const shouldRun = lsMode === "mc" && timerSec > 0;
    if (wrap) wrap.classList.toggle("hidden", !shouldRun);
    if (!shouldRun || lsAnswered) return;

    lsTimerMax = timerSec;
    lsTimeLeft = timerSec;
    updateListeningTimerDisplay();
    const statusEl = document.getElementById("ls-audio-status");
    if (statusEl) statusEl.textContent = "⏱️ 倒數計時中，請快速選出正確中文！";

    lsTimerId = setInterval(() => {
      lsTimeLeft = Math.max(0, +(lsTimeLeft - 0.1).toFixed(1));
      updateListeningTimerDisplay();
      if (lsTimeLeft <= 0) {
        stopListeningTimer();
        if (!lsAnswered && lsQueue[lsIndex]) {
          handleListeningMcAnswer(null, null, lsQueue[lsIndex], document.getElementById("ls-options"), true);
        }
      }
    }, 100);
  }

  function getListeningAudioText(item, modeOverride = null) {
    if (!item) return "";
    const audioMode = modeOverride || document.getElementById("ls-audio-mode")?.value || "word";
    if (audioMode === "example" && item.short_example) {
      return item.short_example;
    }
    return item.word || "";
  }

  function playCurrentListeningPrompt(triggerTimerAfter = false, opts = {}) {
    const q = lsQueue[lsIndex];
    if (!q) return;
    const myToken = ++lsSpeakToken;
    const playBtn = document.getElementById("ls-play-btn");
    const statusEl = document.getElementById("ls-audio-status");
    const text = getListeningAudioText(q, opts.audioModeOverride || null);
    const timerSec = Number(document.getElementById("ls-timer-select")?.value || 0);

    if (playBtn) playBtn.classList.add("speaking");
    if (statusEl) {
      statusEl.textContent = triggerTimerAfter && lsMode === "mc" && timerSec > 0 && !lsAnswered
        ? "🔊 朗讀中，播畢立即開始倒數..."
        : "🔊 朗讀中...";
    }

    const onDone = () => {
      if (myToken !== lsSpeakToken) return;
      if (playBtn) playBtn.classList.remove("speaking");
      const isActiveTab = document.getElementById("tab-listening")?.classList.contains("active");
      if (triggerTimerAfter && isActiveTab && lsMode === "mc" && !lsAnswered && timerSec > 0) {
        startListeningTimer();
      } else if (statusEl && !lsAnswered) {
        statusEl.textContent = "點擊圓鈕可重播題目";
      }
    };

    speakText(text, {
      rateOverride: opts.rateOverride,
      onEnd: onDone,
      onError: onDone,
      silentFail: true
    });
  }

  function updateListeningScore() {
    const pct = lsSessionTotal ? Math.round((lsSessionRight / lsSessionTotal) * 100) : 0;
    const pill = document.getElementById("ls-score-pill");
    if (pill) pill.textContent = `本次答對：${lsSessionRight} / ${lsSessionTotal} (${pct}%)`;
  }

  function syncListeningModeUI() {
    const isMc = lsMode === "mc";
    document.querySelectorAll("[data-ls-mode]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.lsMode === lsMode);
    });
    const mcArea = document.getElementById("ls-mc-area");
    const spellArea = document.getElementById("ls-spell-area");
    const timerSelect = document.getElementById("ls-timer-select");
    const timerWrap = document.getElementById("ls-timer-wrap");
    const altBtn = document.getElementById("ls-alt-audio-btn");
    if (mcArea) mcArea.classList.toggle("hidden", !isMc);
    if (spellArea) spellArea.classList.toggle("hidden", isMc);
    if (timerSelect) timerSelect.classList.toggle("hidden", !isMc);
    if (timerWrap) {
      const timerSec = Number(timerSelect?.value || 0);
      timerWrap.classList.toggle("hidden", !isMc || timerSec <= 0);
    }
    if (altBtn) {
      const audioMode = document.getElementById("ls-audio-mode")?.value || "word";
      altBtn.textContent = audioMode === "example" ? "🔤 改聽單字" : "🗣️ 改聽例句";
    }
  }

  function buildListeningQueue() {
    stopListeningTimer();
    const basePool = getListeningBasePool();
    updateFreqChipBar("ls-freq-bar", basePool, lsFreqFilter);
    const filtered = basePool.filter(item => matchesFreqFilter(item, lsFreqFilter));
    lsQueue = shuffle(filtered);
    lsIndex = 0;
    lsSessionRight = 0;
    lsSessionTotal = 0;
    updateListeningScore();
    syncListeningModeUI();
    renderListeningQuestion();
  }

  function buildListeningDistractors(targetItem) {
    const primaryPool = getListeningBasePool();
    const fallbackPool = getAllDeduplicatedVocab();
    const seenZh = new Set([String(targetItem.zh || "").trim()]);
    const seenWord = new Set([String(targetItem.word || "").trim().toLowerCase()]);
    const picks = [];

    const collectFrom = pool => {
      for (const cand of shuffle(pool)) {
        if (picks.length >= 3) break;
        const w = String(cand.word || "").trim().toLowerCase();
        const zh = String(cand.zh || "").trim();
        if (!w || !zh || seenWord.has(w) || seenZh.has(zh)) continue;
        seenWord.add(w);
        seenZh.add(zh);
        picks.push(cand);
      }
    };
    collectFrom(primaryPool);
    if (picks.length < 3) collectFrom(fallbackPool);
    return picks;
  }

  function renderListeningQuestion() {
    stopListeningTimer();
    syncListeningModeUI();
    const emptyEl = document.getElementById("ls-empty-state");
    const activeEl = document.getElementById("ls-active-area");
    const feedbackEl = document.getElementById("ls-feedback");

    if (lsQueue.length === 0) {
      document.getElementById("ls-deck-tag").textContent = "無題目";
      document.getElementById("ls-progress-tag").textContent = "第 0 / 0 題";
      const srsTag = document.getElementById("ls-srs-tag");
      if (srsTag) srsTag.classList.add("hidden");
      const deck = document.getElementById("ls-deck-select")?.value;
      if (emptyEl) {
        emptyEl.innerHTML = deck === "due"
          ? "🎉 目前沒有今日到期的單字！<br/>可切換上方「字庫範圍」為全字庫或核心字庫開始聽力盲測。"
          : "目前字庫與詞頻篩選下無符合單字。<br/>請切換其他詞頻晶片或字庫範圍。";
        emptyEl.classList.remove("hidden");
      }
      if (activeEl) activeEl.classList.add("hidden");
      return;
    }

    if (emptyEl) emptyEl.classList.add("hidden");
    if (activeEl) activeEl.classList.remove("hidden");
    if (feedbackEl) feedbackEl.classList.add("hidden");

    if (lsIndex >= lsQueue.length) {
      lsQueue = shuffle(lsQueue);
      lsIndex = 0;
    }
    lsAnswered = false;
    const q = lsQueue[lsIndex];
    const srsInfo = getSrsBadgeInfo(q._key);

    document.getElementById("ls-deck-tag").textContent = `${DECK_LABELS[q._deck] || "📚 單字"}・${q.unit || ""}`;
    document.getElementById("ls-progress-tag").textContent = `第 ${lsIndex + 1} / ${lsQueue.length} 題`;
    const srsTag = document.getElementById("ls-srs-tag");
    if (srsTag) {
      srsTag.textContent = srsInfo.text;
      srsTag.className = `pill ${srsInfo.cls}`;
    }

    const timerSec = Number(document.getElementById("ls-timer-select")?.value || 0);
    lsTimerMax = timerSec > 0 ? timerSec : 8;
    lsTimeLeft = lsTimerMax;
    updateListeningTimerDisplay();

    if (lsMode === "mc") {
      const distractors = buildListeningDistractors(q);
      const options = shuffle([q, ...distractors]);
      const optContainer = document.getElementById("ls-options");
      optContainer.innerHTML = "";
      const letters = ["A", "B", "C", "D"];
      options.forEach((opt, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "option-btn";
        btn.dataset.itemKey = opt._key || opt.word;
        btn.innerHTML = `<span class="opt-letter">${letters[idx]}</span><span>(${escapeHtml(opt.pos || "")}) ${escapeHtml(opt.zh || "")}</span>`;
        btn.addEventListener("click", () => handleListeningMcAnswer(btn, opt, q, optContainer, false));
        optContainer.appendChild(btn);
      });
    } else {
      lsCurrentCloze = getListeningClozeInfo(q);
      document.getElementById("ls-spell-pos").textContent = q.pos || "";
      document.getElementById("ls-spell-zh").textContent = q.zh || "";
      document.getElementById("ls-spell-cloze").innerHTML = escapeHtml(lsCurrentCloze.cloze)
        .replace(/_____/g, `<span class="blank-slot" id="ls-spell-blank">_____</span>`);

      const hintText = document.getElementById("ls-hint-text");
      if (hintText) {
        hintText.textContent = "";
        hintText.classList.add("hidden");
      }
      const inputEl = document.getElementById("ls-spell-input");
      const submitBtn = document.getElementById("ls-spell-submit");
      const giveupBtn = document.getElementById("ls-spell-giveup");
      if (inputEl) {
        inputEl.value = "";
        inputEl.disabled = false;
      }
      if (submitBtn) submitBtn.disabled = false;
      if (giveupBtn) giveupBtn.disabled = false;
    }

    const isListeningActive = document.getElementById("tab-listening")?.classList.contains("active");
    if (isListeningActive) {
      playCurrentListeningPrompt(lsMode === "mc");
      if (lsMode === "spell") {
        setTimeout(() => document.getElementById("ls-spell-input")?.focus(), 50);
      }
    } else {
      const statusEl = document.getElementById("ls-audio-status");
      if (statusEl) statusEl.textContent = "點擊圓鈕重播題目";
    }
  }

  function recordListeningOutcome(item, isCorrect) {
    lsSessionTotal++;
    state.listeningStats.total++;
    if (isCorrect) {
      lsSessionRight++;
      state.listeningStats.right++;
      applySrsRating(item._key, "good");
    } else {
      unmarkKeyMastered(item._key);
      applySrsRating(item._key, "again");
      addWrongItem({
        key: item._key,
        source: "vocab",
        front: item.word,
        answer: `(${item.pos}) ${item.zh}`,
        detail: item.mnemonic
          ? `${item.mnemonic}｜詞塊：${item.collocation}（${item.unit}）`
          : `詞塊：${item.collocation}（${item.unit}）`,
        example: `${item.short_example}（${item.example_zh}）`
      });
    }
    recordActivity(1);
    updateListeningScore();
  }

  function revealListeningFeedback(item, { titleText, isCorrect, userSpellInput = null, showSpellDiff = false }) {
    const fb = document.getElementById("ls-feedback");
    const titleEl = document.getElementById("ls-feedback-title");
    titleEl.textContent = titleText;
    titleEl.className = `feedback-header ${isCorrect ? "ok" : "err"}`;

    const diffEl = document.getElementById("ls-spell-diff");
    if (diffEl) {
      if (showSpellDiff) {
        const shownInput = userSpellInput ? escapeHtml(userSpellInput) : "（未作答）";
        const correctDisplay = lsCurrentCloze.surface && lsCurrentCloze.surface.toLowerCase() !== String(item.word || "").toLowerCase()
          ? `${escapeHtml(item.word)}（句中變化形：${escapeHtml(lsCurrentCloze.surface)}）`
          : escapeHtml(item.word);
        diffEl.innerHTML = `
          <span class="ls-diff-chip ls-diff-wrong">你的拼法：${shownInput}</span>
          <span>→</span>
          <span class="ls-diff-chip ls-diff-right">正確拼法：${correctDisplay}</span>
        `;
        diffEl.classList.remove("hidden");
      } else {
        diffEl.innerHTML = "";
        diffEl.classList.add("hidden");
      }
    }

    document.getElementById("ls-reveal-word").textContent = item.word || "";
    document.getElementById("ls-reveal-pos").textContent = item.pos || "";
    renderFreqPills(document.getElementById("ls-reveal-freq-tags"), item);
    document.getElementById("ls-reveal-zh").textContent = item.zh || "";

    const collEl = document.getElementById("ls-reveal-collocation");
    if (collEl) {
      if (item.collocation) {
        collEl.textContent = `💡 高頻搭配：${item.collocation}`;
        collEl.classList.remove("hidden");
      } else {
        collEl.classList.add("hidden");
      }
    }

    document.getElementById("ls-reveal-example-en").textContent = item.short_example || "";
    document.getElementById("ls-reveal-example-zh").textContent = item.example_zh || "";
    fb.classList.remove("hidden");
  }

  function handleListeningMcAnswer(clickedBtn, chosenItem, q, container, isTimeout) {
    if (lsAnswered) return;
    lsAnswered = true;
    stopListeningTimer();

    const isCorrect = !isTimeout && chosenItem && chosenItem._key === q._key;
    if (clickedBtn) {
      clickedBtn.classList.add(isCorrect ? "correct" : "wrong");
    }
    container.querySelectorAll(".option-btn").forEach(btn => {
      btn.disabled = true;
      if (btn.dataset.itemKey === (q._key || q.word)) {
        btn.classList.add("correct");
      }
    });

    recordListeningOutcome(q, isCorrect);

    const statusEl = document.getElementById("ls-audio-status");
    if (statusEl) statusEl.textContent = isCorrect ? "✅ 聽音秒殺！" : "🔊 可點下方按鈕重聽例句加深印象";

    const titleText = isTimeout
      ? `⏱️ 時間到！正解：${q.word} (${q.pos}) ${q.zh}（已加入錯題本＋今日重刷）`
      : (isCorrect
        ? `✅ 答對！${q.word} (${q.pos}) ${q.zh}`
        : `❌ 答錯（已加入錯題本＋今日重刷）！正解：${q.word} (${q.pos}) ${q.zh}`);

    revealListeningFeedback(q, { titleText, isCorrect });
  }

  function handleListeningSpellAnswer(rawInput, isGiveUp = false) {
    if (lsAnswered) return;
    const q = lsQueue[lsIndex];
    if (!q) return;

    const trimmed = String(rawInput || "").trim();
    if (!isGiveUp && !trimmed) {
      showToast("請先輸入英文拼字，或按「看答案」");
      return;
    }

    lsAnswered = true;
    stopListeningTimer();

    const isCorrect = !isGiveUp && isSpellAnswerCorrect(trimmed, q, lsCurrentCloze.surface);
    const inputEl = document.getElementById("ls-spell-input");
    const submitBtn = document.getElementById("ls-spell-submit");
    const giveupBtn = document.getElementById("ls-spell-giveup");
    if (inputEl) inputEl.disabled = true;
    if (submitBtn) submitBtn.disabled = true;
    if (giveupBtn) giveupBtn.disabled = true;

    const blankEl = document.getElementById("ls-spell-blank");
    if (blankEl) blankEl.textContent = lsCurrentCloze.surface || q.word;

    recordListeningOutcome(q, isCorrect);

    const statusEl = document.getElementById("ls-audio-status");
    if (statusEl) statusEl.textContent = isCorrect ? "✅ 拼寫完全正確！" : "🔖 已加入錯題本並排入今日重刷";

    const titleText = isGiveUp
      ? `👀 揭曉答案：${q.word}（已加入錯題本＋今日重刷）`
      : (isCorrect
        ? `✅ 拼寫正確！${q.word}（${q.zh}）`
        : `❌ 拼寫有誤（已加入錯題本＋今日重刷）！正解：${q.word}`);

    revealListeningFeedback(q, {
      titleText,
      isCorrect,
      userSpellInput: isGiveUp ? "（放棄看答案）" : trimmed,
      showSpellDiff: !isCorrect
    });
  }

  function setupListening() {
    document.querySelectorAll("[data-ls-mode]").forEach(btn => {
      btn.addEventListener("click", () => {
        lsMode = btn.dataset.lsMode === "spell" ? "spell" : "mc";
        syncListeningModeUI();
        renderListeningQuestion();
      });
    });

    document.getElementById("ls-deck-select").addEventListener("change", buildListeningQueue);
    document.getElementById("ls-audio-mode").addEventListener("change", () => {
      syncListeningModeUI();
      if (lsQueue[lsIndex] && !lsAnswered) {
        playCurrentListeningPrompt(false);
      }
    });
    document.getElementById("ls-timer-select").addEventListener("change", () => {
      syncListeningModeUI();
      if (!lsAnswered && lsMode === "mc" && lsQueue[lsIndex]) {
        const timerSec = Number(document.getElementById("ls-timer-select").value || 0);
        if (timerSec > 0) startListeningTimer();
        else stopListeningTimer();
      }
    });

    document.getElementById("ls-accent-btn").addEventListener("click", toggleSpeechAccent);
    document.getElementById("ls-speed-btn").addEventListener("click", cycleSpeechRate);
    document.getElementById("ls-restart-btn").addEventListener("click", buildListeningQueue);

    document.querySelectorAll("#ls-freq-bar .freq-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        lsFreqFilter = chip.dataset.freq || "all";
        buildListeningQueue();
      });
    });

    document.getElementById("ls-play-btn").addEventListener("click", () => {
      if (lsQueue[lsIndex]) playCurrentListeningPrompt(false);
    });
    document.getElementById("ls-slow-btn").addEventListener("click", () => {
      if (lsQueue[lsIndex]) playCurrentListeningPrompt(false, { rateOverride: 0.85 });
    });
    document.getElementById("ls-alt-audio-btn").addEventListener("click", () => {
      const q = lsQueue[lsIndex];
      if (!q) return;
      const curMode = document.getElementById("ls-audio-mode")?.value || "word";
      const altMode = curMode === "example" ? "word" : "example";
      playCurrentListeningPrompt(false, { audioModeOverride: altMode });
    });

    document.getElementById("ls-hint-btn").addEventListener("click", () => {
      const q = lsQueue[lsIndex];
      if (!q) return;
      const hintText = document.getElementById("ls-hint-text");
      if (hintText) {
        hintText.textContent = `💡 ${buildSpellingHint(q.word)}`;
        hintText.classList.remove("hidden");
      }
    });

    document.getElementById("ls-spell-form").addEventListener("submit", e => {
      e.preventDefault();
      const inputEl = document.getElementById("ls-spell-input");
      handleListeningSpellAnswer(inputEl ? inputEl.value : "", false);
    });

    document.getElementById("ls-spell-giveup").addEventListener("click", () => {
      handleListeningSpellAnswer("", true);
    });

    document.getElementById("ls-reveal-speak-word").addEventListener("click", () => {
      const q = lsQueue[lsIndex];
      if (q) speakText(q.word);
    });
    document.getElementById("ls-reveal-speak-example").addEventListener("click", () => {
      const q = lsQueue[lsIndex];
      if (q && q.short_example) speakText(q.short_example);
    });
    document.getElementById("ls-next-btn").addEventListener("click", () => {
      lsIndex++;
      renderListeningQuestion();
    });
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
    const dueOnly = document.getElementById("wb-due-only")?.checked;
    let items = f === "all" ? [...state.wrongItems] : state.wrongItems.filter(x => x.source === f);
    if (dueOnly) {
      items = items.filter(x => isDueToday(x.key));
    }
    return items;
  }

  function renderWrongBook() {
    const listEl = document.getElementById("wb-list");
    const items = getFilteredWrongItems();
    const dueOnly = document.getElementById("wb-due-only")?.checked;
    if (items.length === 0) {
      listEl.innerHTML = dueOnly
        ? `<div class="empty-state">🎉 今日到期的錯題已全數複習完畢！<br/>可取消勾選「只看今日到期」檢視所有錯題收藏。</div>`
        : `<div class="empty-state">目前沒有錯題或收藏 🎉<br/>在單字卡按「忘記」、測驗答錯，或在左側手動新增生字，都會自動收錄在這裡！</div>`;
      return;
    }
    listEl.innerHTML = "";
    items.forEach(item => {
      const badge = SOURCE_LABELS[item.source] || SOURCE_LABELS.custom;
      const srsInfo = getSrsBadgeInfo(item.key);
      const div = document.createElement("div");
      div.className = "wb-item";
      div.innerHTML = `
        <div>
          <div class="wb-item-badges">
            <span class="pill ${badge.cls}">${badge.text}</span>
            <span class="pill ${srsInfo.cls}">${srsInfo.text}</span>
          </div>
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
      showToast("🎉 本輪錯題已全部重刷完畢！");
      return;
    }
    if (retryIndex >= retryQueue.length) retryIndex = 0;
    const item = retryQueue[retryIndex];
    const srsInfo = getSrsBadgeInfo(item.key);
    document.getElementById("wb-retry-title").textContent = `🔥 錯題快刷模式（第 ${retryIndex + 1} / ${retryQueue.length} 題）`;
    const srsTag = document.getElementById("wb-retry-srs-tag");
    if (srsTag) {
      srsTag.textContent = srsInfo.text;
      srsTag.className = `pill ${srsInfo.cls}`;
    }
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
    document.getElementById("wb-due-only").addEventListener("change", renderWrongBook);

    document.getElementById("custom-word-form").addEventListener("submit", e => {
      e.preventDefault();
      const word = document.getElementById("cw-word").value.trim();
      const zh = document.getElementById("cw-zh").value.trim();
      const ex = document.getElementById("cw-example").value.trim();
      if (!word || !zh) return;
      addWrongItem({
        key: `custom:${Date.now()}`,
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
    document.getElementById("wb-retry-again").addEventListener("click", () => {
      const item = retryQueue[retryIndex];
      if (!item) return;
      unmarkKeyMastered(item.key);
      applySrsRating(item.key, "again");
      recordActivity(1);
      if (retryQueue.length > 1) {
        const [cur] = retryQueue.splice(retryIndex, 1);
        retryQueue.push(cur);
      }
      showToast("❌ 已排入本輪尾端今日重刷");
      renderWrongBook();
      renderRetryCard();
    });
    document.getElementById("wb-retry-hard").addEventListener("click", () => {
      const item = retryQueue[retryIndex];
      if (!item) return;
      unmarkKeyMastered(item.key);
      applySrsRating(item.key, "hard");
      recordActivity(1);
      retryQueue.splice(retryIndex, 1);
      showToast("🟡 已排程 1 天後複習（保留於錯題本）");
      renderWrongBook();
      renderRetryCard();
    });
    document.getElementById("wb-retry-good").addEventListener("click", () => {
      const item = retryQueue[retryIndex];
      if (!item) return;
      const rec = applySrsRating(item.key, "good");
      markKeyMastered(item.key);
      removeWrongItem(item.key);
      retryQueue.splice(retryIndex, 1);
      recordActivity(1);
      showToast(`✅ 已熟記並移出錯題本（${rec.interval} 天後複習）`);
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

    // ==================== NotebookLM Study Guide Export (.md) ====================
    const exportNlmBtn = document.getElementById("export-notebooklm-btn");
    if (exportNlmBtn) {
      exportNlmBtn.addEventListener("click", () => {
        if (state.wrongItems.length === 0) {
          showToast("錯題本是空的，無需匯出！");
          return;
        }
        const groupBy = document.getElementById("nlm-group-by")?.value || "pos";
        const md = buildNotebookLmMarkdown(state.wrongItems, groupBy);
        downloadFile(`toeic_notebooklm_study_guide_${todayKey()}.md`, md, "text/markdown;charset=utf-8");
        const modeLabel = groupBy === "freq" ? "依詞頻分群" : "依詞性分群";
        showToast(`📘 已匯出 NotebookLM 複習講義（${state.wrongItems.length} 筆・${modeLabel}）！`);
      });
    }

    function restoreStateFromObject(parsed) {
      if (!parsed || typeof parsed !== "object") throw new Error("Invalid state");
      const upgradedFromV1 = Number(parsed.schemaVersion || 1) < 2;
      state = migrateState(parsed);
      saveState();
      populateFlashcardFilters();
      buildAffixDeck(false);
      buildListeningQueue();
      renderWrongBook();
      updateSpeedUI();
      updateAccentUI();
      return { upgradedFromV1 };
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
          const { upgradedFromV1 } = restoreStateFromObject(JSON.parse(reader.result));
          showToast(upgradedFromV1 ? "📥 舊版 v1 備份已自動無損升級並還原成功！" : "📥 備份還原成功！");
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
        const { upgradedFromV1 } = restoreStateFromObject(decodeSyncCode(raw));
        inputEl.value = "";
        showToast(upgradedFromV1 ? "📥 舊版 v1 同步代碼已自動無損升級並還原成功！" : "📥 同步代碼還原成功！");
      } catch {
        showToast("❌ 同步代碼格式無效，請確認是否完整複製");
      }
    });

    // Clear Local State (Public PC Logout)
    document.getElementById("clear-local-state-btn").addEventListener("click", () => {
      if (!confirm("確定要清除這台電腦瀏覽器裡的所有練習進度與錯題本嗎？\n（建議先按「複製同步代碼」或「匯出進度備份檔」保存！）")) {
        return;
      }
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      state = structuredClone(defaultState);
      saveState();
      populateFlashcardFilters();
      buildAffixDeck(false);
      buildListeningQueue();
      renderWrongBook();
      updateSpeedUI();
      updateAccentUI();
      showToast("🧹 已清除本機所有紀錄，可安心離開公用電腦！");
    });
  }

  // ==================== Tab 5: Dashboard ====================
  function getDashboardMetrics() {
    const daysLeft = getExamDaysLeft();
    const dueSummary = getDueSummary();

    const coreTotal = coreVocab.length;
    const coreMastered = coreVocab.filter(v => state.masteredVocab.includes(v._key)).length;

    const finalsCoreItems = finalsVocab.filter(v => v.tier === "T1" || v.tier === "T2");
    const finalsBslItems = finalsVocab.filter(v => v.tier === "BSL");
    const finalsTotal = finalsVocab.length;
    const finalsMastered = finalsVocab.filter(v => state.masteredVocab.includes(v._key)).length;
    const finalsCoreMastered = finalsCoreItems.filter(v => state.masteredVocab.includes(v._key)).length;
    const finalsBslMastered = finalsBslItems.filter(v => state.masteredVocab.includes(v._key)).length;

    const extraE1Items = extraVocab.filter(v => v.tier === "E1");
    const extraE2Items = extraVocab.filter(v => v.tier === "E2");
    const extraTotal = extraVocab.length;
    const extraMastered = extraVocab.filter(v => state.masteredVocab.includes(v._key)).length;
    const extraE1Mastered = extraE1Items.filter(v => state.masteredVocab.includes(v._key)).length;
    const extraE2Mastered = extraE2Items.filter(v => state.masteredVocab.includes(v._key)).length;

    const stemA = stemData.category_a || [];
    const stemB = stemData.category_b || [];
    const stemC = stemData.category_c || [];
    const stemAMastered = stemA.filter(q => state.masteredStem.includes(q._key)).length;
    const stemBMastered = stemB.filter(q => state.masteredStem.includes(q._key)).length;
    const stemCMastered = stemC.filter(q => state.masteredStem.includes(q._key)).length;
    const stemTotal = stemA.length + stemB.length + stemC.length;
    const stemMastered = stemAMastered + stemBMastered + stemCMastered;

    const affixCards = (window.AFFIXES_DATA && window.AFFIXES_DATA.cards) || [];
    const affixTotal = affixCards.length;
    const affixMastered = affixCards.filter(c => state.masteredAffixes.includes(c._key)).length;

    const p5Questions = (window.PART5_DATA && window.PART5_DATA.questions) || [];
    const p5Total = p5Questions.length;
    const p5Mastered = p5Questions.filter(q => state.masteredPart5.includes(q._key)).length;

    // Unmastered items across TOEIC core tracks (core + extra + stem + affixes + part5)
    const unmasteredTotal =
      (coreTotal - coreMastered) +
      (extraTotal - extraMastered) +
      (stemTotal - stemMastered) +
      (affixTotal - affixMastered) +
      (p5Total - p5Mastered);

    const dailyNewPace = Math.max(20, Math.ceil(unmasteredTotal / Math.max(1, daysLeft)));
    const dailyRecommended = dailyNewPace + dueSummary.total;

    const allLibTotal = coreTotal + finalsTotal + extraTotal + stemTotal + affixTotal + p5Total;
    const allLibMastered = coreMastered + finalsMastered + extraMastered + stemMastered + affixMastered + p5Mastered;

    return {
      daysLeft,
      dueSummary,
      unmasteredTotal,
      dailyNewPace,
      dailyRecommended,
      allLibTotal,
      allLibMastered,
      libraries: {
        core: { mastered: coreMastered, total: coreTotal },
        finals: {
          mastered: finalsMastered,
          total: finalsTotal,
          core: { mastered: finalsCoreMastered, total: finalsCoreItems.length },
          bsl: { mastered: finalsBslMastered, total: finalsBslItems.length }
        },
        extra: {
          mastered: extraMastered,
          total: extraTotal,
          e1: { mastered: extraE1Mastered, total: extraE1Items.length },
          e2: { mastered: extraE2Mastered, total: extraE2Items.length }
        },
        stem: {
          mastered: stemMastered,
          total: stemTotal,
          a: { mastered: stemAMastered, total: stemA.length },
          b: { mastered: stemBMastered, total: stemB.length },
          c: { mastered: stemCMastered, total: stemC.length }
        },
        affixes: { mastered: affixMastered, total: affixTotal },
        part5: { mastered: p5Mastered, total: p5Total }
      }
    };
  }

  function createLibBarGroup({ label, mastered, total, fillClass = "", subBars = [] }) {
    const pct = total ? Math.round((mastered / total) * 100) : 0;
    const group = document.createElement("div");
    group.className = "lib-bar-group";
    group.innerHTML = `
      <div class="lib-bar-row">
        <span>${label}</span>
        <div class="bar-track"><div class="bar-fill ${fillClass}" style="width:${pct}%"></div></div>
        <span class="lib-bar-count">${mastered} / ${total} (${pct}%)</span>
      </div>
    `;
    if (subBars.length > 0) {
      const subList = document.createElement("div");
      subList.className = "sub-bar-list";
      subBars.forEach(sb => {
        const spct = sb.total ? Math.round((sb.mastered / sb.total) * 100) : 0;
        const row = document.createElement("div");
        row.className = "sub-bar-row";
        row.innerHTML = `
          <span>└ ${sb.label}</span>
          <div class="bar-track bar-track-sm"><div class="bar-fill ${sb.fillClass || fillClass}" style="width:${spct}%"></div></div>
          <span class="lib-bar-count">${sb.mastered} / ${sb.total} (${spct}%)</span>
        `;
        subList.appendChild(row);
      });
      group.appendChild(subList);
    }
    return group;
  }

  function setupDashboard() {
    const dateInput = document.getElementById("dash-exam-date-input");
    const resetBtn = document.getElementById("dash-reset-date-btn");
    const jumpDueBtn = document.getElementById("dash-jump-due-btn");

    if (dateInput) {
      dateInput.addEventListener("change", () => {
        const val = dateInput.value;
        if (!isValidDateKey(val)) return;
        state.examDate = val;
        saveState();
        showToast(`🎯 目標日已更新為 ${val.replace(/-/g, "/")}`);
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.examDate = DEFAULT_EXAM_DATE;
        saveState();
        showToast("🎯 目標日已重設為 2027/01/31");
      });
    }
    if (jumpDueBtn) {
      jumpDueBtn.addEventListener("click", () => {
        const due = getDueSummary();
        if (due.vocab > 0 || due.wrong === 0) {
          jumpToDueFlashcards();
        } else {
          document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === "wrongbook"));
          document.querySelectorAll(".tab-panel").forEach(p => p.classList.toggle("active", p.id === "tab-wrongbook"));
          stopP5Timer();
          stopListeningTimer();
          const dueOnlyEl = document.getElementById("wb-due-only");
          if (dueOnlyEl) dueOnlyEl.checked = true;
          renderWrongBook();
          showToast(`⏰ 已切至錯題本今日到期清單（${due.wrong} 筆）`);
        }
      });
    }
  }

  function renderDashboard() {
    updateCountdown();
    const m = getDashboardMetrics();
    const { dueSummary, dailyNewPace, dailyRecommended, libraries } = m;

    // Countdown & daily recommended quota
    const quotaEl = document.getElementById("dash-daily-quota");
    if (quotaEl) {
      quotaEl.textContent = `每日建議：新進度 ${dailyNewPace} 題 ＋ 今日到期 ${dueSummary.total} 題 ＝ 共 ${dailyRecommended} 題`;
    }

    // Due review KPI card
    const dueTotalEl = document.getElementById("dash-due-total");
    const dueSubEl = document.getElementById("dash-due-sub");
    const dueBtnEl = document.getElementById("dash-jump-due-btn");
    if (dueTotalEl) dueTotalEl.textContent = `${dueSummary.total} 題`;
    if (dueSubEl) {
      if (dueSummary.total > 0) {
        const parts = [];
        if (dueSummary.vocab) parts.push(`單字 ${dueSummary.vocab}`);
        if (dueSummary.affixes) parts.push(`字首尾 ${dueSummary.affixes}`);
        if (dueSummary.stem) parts.push(`題幹 ${dueSummary.stem}`);
        if (dueSummary.part5) parts.push(`P5 ${dueSummary.part5}`);
        if (dueSummary.custom) parts.push(`收藏 ${dueSummary.custom}`);
        dueSubEl.textContent = `待複習：${parts.join("｜")}`;
      } else {
        dueSubEl.textContent = "目前全部清零 🎉 保持節奏！";
      }
    }
    if (dueBtnEl) {
      dueBtnEl.textContent = dueSummary.total > 0 ? `⏰ 立刻複習 (${dueSummary.total})` : "⏰ 查看到期佇列";
    }

    // Today's activity vs dynamic recommended target
    const todayCnt = state.dailyLogs[todayKey()] || 0;
    document.getElementById("dash-today-count").textContent = todayCnt;
    document.getElementById("dash-today-goal").textContent = todayCnt >= dailyRecommended
      ? `🎉 已達成今日建議目標（${dailyRecommended} 題）！`
      : `今日建議目標：${dailyRecommended} 題（還差 ${dailyRecommended - todayCnt}）`;

    // Core vocab KPI card
    const totalVocab = libraries.core.total || 513;
    const masteredCnt = libraries.core.mastered;
    const pct = totalVocab ? Math.round((masteredCnt / totalVocab) * 100) : 0;
    document.getElementById("dash-mastered-total").textContent = `${masteredCnt} / ${totalVocab}`;
    document.getElementById("dash-mastered-pct").textContent = `整體熟練度 ${pct}%`;
    document.getElementById("dash-wrong-total").textContent = state.wrongItems.length;

    // All-libraries mastery overview
    const allSummaryEl = document.getElementById("dash-all-lib-summary");
    if (allSummaryEl) {
      const allPct = m.allLibTotal ? Math.round((m.allLibMastered / m.allLibTotal) * 100) : 0;
      allSummaryEl.textContent = `全庫總進度：${m.allLibMastered} / ${m.allLibTotal} (${allPct}%)`;
    }

    const libBarsEl = document.getElementById("dash-library-bars");
    if (libBarsEl) {
      libBarsEl.innerHTML = "";
      libBarsEl.appendChild(createLibBarGroup({
        label: "📘 核心高頻字庫",
        mastered: libraries.core.mastered,
        total: libraries.core.total,
        fillClass: "bar-fill-indigo"
      }));
      libBarsEl.appendChild(createLibBarGroup({
        label: "🎯 重點衝刺字庫",
        mastered: libraries.finals.mastered,
        total: libraries.finals.total,
        fillClass: "bar-fill-rose",
        subBars: [
          { label: "T1+T2 核心必背", mastered: libraries.finals.core.mastered, total: libraries.finals.core.total },
          { label: "BSL 進階防雷", mastered: libraries.finals.bsl.mastered, total: libraries.finals.bsl.total }
        ]
      }));
      libBarsEl.appendChild(createLibBarGroup({
        label: "📌 教材外雙軌補遺",
        mastered: libraries.extra.mastered,
        total: libraries.extra.total,
        fillClass: "bar-fill-amber",
        subBars: [
          { label: "E1 基礎必備", mastered: libraries.extra.e1.mastered, total: libraries.extra.e1.total },
          { label: "E2 多益高頻", mastered: libraries.extra.e2.mastered, total: libraries.extra.e2.total }
        ]
      }));
      libBarsEl.appendChild(createLibBarGroup({
        label: "🧩 題幹骨架特訓",
        mastered: libraries.stem.mastered,
        total: libraries.stem.total,
        fillClass: "bar-fill-emerald",
        subBars: [
          { label: "類別 A：連接詞與介系詞", mastered: libraries.stem.a.mastered, total: libraries.stem.a.total },
          { label: "類別 B：萬用基礎動詞", mastered: libraries.stem.b.mastered, total: libraries.stem.b.total },
          { label: "類別 C：四大場景基礎名詞", mastered: libraries.stem.c.mastered, total: libraries.stem.c.total }
        ]
      }));
      libBarsEl.appendChild(createLibBarGroup({
        label: "🧠 字首字尾特訓",
        mastered: libraries.affixes.mastered,
        total: libraries.affixes.total,
        fillClass: "bar-fill-violet"
      }));
      libBarsEl.appendChild(createLibBarGroup({
        label: "⚡ Part 5 盲解題庫",
        mastered: libraries.part5.mastered,
        total: libraries.part5.total,
        fillClass: "bar-fill-indigo"
      }));
    }

    // Existing Unit 1–8 core vocab bars
    const barsEl = document.getElementById("dash-unit-bars");
    barsEl.innerHTML = "";
    for (let u = 1; u <= 8; u++) {
      const unitName = `Unit ${u}`;
      const unitItems = coreVocab.filter(v => v.unit === unitName);
      const unitMastered = unitItems.filter(v => state.masteredVocab.includes(v._key)).length;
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

    // Cumulative Stem, Part 5 & Listening accuracy stats
    const stemPct = state.stemStats.total ? Math.round((state.stemStats.right / state.stemStats.total) * 100) : 0;
    const p5Pct = state.part5Stats.total ? Math.round((state.part5Stats.right / state.part5Stats.total) * 100) : 0;
    const lsPct = state.listeningStats.total ? Math.round((state.listeningStats.right / state.listeningStats.total) * 100) : 0;
    document.getElementById("dash-quiz-stats").innerHTML = `
      <span class="stat-pill">🧩 題幹骨架累計：${state.stemStats.right} / ${state.stemStats.total}（正確率 ${stemPct}%）</span>
      <span class="stat-pill">⚡ Part 5 盲解累計：${state.part5Stats.right} / ${state.part5Stats.total}（正確率 ${p5Pct}%）</span>
      <span class="stat-pill">🎧 聽力盲測累計：${state.listeningStats.right} / ${state.listeningStats.total}（正確率 ${lsPct}%）</span>
    `;
  }

  // ==================== NotebookLM Study Guide Helpers ====================
  const NON_PREFIX_EXCEPTIONS = {
    en: new Set(["energy", "engine", "enemy", "empty", "enter", "entire", "entry", "end", "endless"]),
    em: new Set(["employee", "employ", "employment", "empty", "email", "emergency"]),
    re: new Set(["read", "ready", "real", "realize", "reason", "recent", "record", "region", "regular", "rent", "rest", "result"]),
    de: new Set(["deal", "desk", "detail", "design", "department", "depend", "demand", "deliver", "delivery"]),
    in: new Set(["index", "industry", "info", "information", "initial", "inside", "instead", "interest", "invoice", "item"]),
    ex: new Set(["exam", "example", "excel", "excellent", "except", "extra", "exit"]),
    co: new Set(["cost", "costly", "copy", "cover", "company", "coffee", "common", "contact", "contract", "control"]),
    pre: new Set(["press", "present", "price", "print", "printer", "prefer"]),
    sub: new Set(["subject", "subway"]),
    un: new Set(["unit", "under", "union", "unique", "until"])
  };

  function parseAffixTokens(rawAffix, isPrefix) {
    const cleaned = String(rawAffix || "").replace(/（[^）]*）/g, "").replace(/\([^)]*\)/g, "");
    return cleaned
      .split("/")
      .map(part => part.trim().toLowerCase())
      .map(part => (isPrefix ? part.replace(/-+$/, "") : part.replace(/^-+/, "")))
      .filter(tok => /^[a-z]{2,}$/.test(tok) || (!isPrefix && tok === "y"));
  }

  function analyzeAffixBreakdown(word) {
    const raw = String(word || "").trim();
    if (!raw) return "";
    const words = raw.toLowerCase().match(/[a-z]+(?:-[a-z]+)*/g) || [];
    if (words.length === 0) return "";
    const target = words.find(w => w.length >= 4) || words[0];
    const cards = (window.AFFIXES_DATA && window.AFFIXES_DATA.cards) || [];
    if (!cards.length || target.length < 4) return "";

    const prefixCards = cards.filter(c => c.category === "prefix");
    const suffixCards = cards.filter(c => c.category === "pure" || c.category === "overlap");

    // 1. Prefix detection (exact curated example first, then longest prefix match)
    let matchedPrefix = null;
    for (const card of prefixCards) {
      if ((card.examples || []).some(ex => String(ex).toLowerCase() === target)) {
        matchedPrefix = { token: card.affix, summary: card.summary };
        break;
      }
    }
    if (!matchedPrefix) {
      const candidates = [];
      prefixCards.forEach(card => {
        parseAffixTokens(card.affix, true).forEach(tok => {
          candidates.push({ tok, card });
        });
      });
      candidates.sort((a, b) => b.tok.length - a.tok.length);
      for (const { tok, card } of candidates) {
        if (target.startsWith(tok) && target.length - tok.length >= 3) {
          const exSet = NON_PREFIX_EXCEPTIONS[tok];
          if (exSet && exSet.has(target)) continue;
          matchedPrefix = { token: `${tok}-`, summary: card.summary };
          break;
        }
      }
    }

    // 2. Suffix detection (exact curated example first, then longest suffix match)
    let matchedSuffix = null;
    for (const card of suffixCards) {
      if ((card.examples || []).some(ex => String(ex).toLowerCase() === target)) {
        matchedSuffix = { token: card.affix, summary: card.summary };
        break;
      }
    }
    if (!matchedSuffix) {
      const candidates = [];
      suffixCards.forEach(card => {
        if (card.id === "af-03") return; // -ly 5 traps only via exact curated examples
        parseAffixTokens(card.affix, false).forEach(tok => {
          candidates.push({ tok, card });
        });
      });
      candidates.sort((a, b) => b.tok.length - a.tok.length);
      for (const { tok, card } of candidates) {
        const minRemain = tok.length === 1 ? 4 : 3;
        if (target.endsWith(tok) && target.length - tok.length >= minRemain) {
          matchedSuffix = { token: `-${tok}`, summary: card.summary };
          break;
        }
      }
    }

    const parts = [];
    if (matchedPrefix) parts.push(`字首 ${matchedPrefix.token}（${matchedPrefix.summary}）`);
    if (matchedSuffix) parts.push(`字尾 ${matchedSuffix.token}（${matchedSuffix.summary}）`);
    return parts.join(" ＋ ");
  }

  function reconstructPart5PlainSentence(q) {
    if (!q) return "";
    let beforeText = q.before || "";
    const trimmedBefore = beforeText.trimEnd();
    if (q.left && trimmedBefore.endsWith(q.left)) {
      beforeText = trimmedBefore.slice(0, trimmedBefore.length - q.left.length);
    }
    const right = q.right || "";
    const filled = (q.options && q.options[q.answer]) || "_____";
    const spaceBeforeRight = right.startsWith(".") || right.startsWith("'") || right.startsWith(",") ? "" : " ";
    return `${beforeText}${q.left || ""} ${filled}${spaceBeforeRight}${right}${q.after || ""}`.trim();
  }

  function findSourceRecordByKey(key, fallbackFront = "") {
    if (key) {
      const coreHit = coreVocab.find(v => v._key === key);
      if (coreHit) return { kind: "vocab", deckLabel: `核心字庫 ${coreHit.unit || ""}`.trim(), data: coreHit };
      const finalsHit = finalsVocab.find(v => v._key === key);
      if (finalsHit) return { kind: "vocab", deckLabel: `重點衝刺 ${finalsHit.unit || ""}`.trim(), data: finalsHit };
      const extraHit = extraVocab.find(v => v._key === key);
      if (extraHit) return { kind: "vocab", deckLabel: `教材外補遺 ${extraHit.unit || ""}`.trim(), data: extraHit };

      const stemAll = [
        ...(stemData.category_a || []).map(x => ({ ...x, _catLabel: "題幹骨架 A・連接詞與介系詞" })),
        ...(stemData.category_b || []).map(x => ({ ...x, _catLabel: "題幹骨架 B・萬用基礎動詞" })),
        ...(stemData.category_c || []).map(x => ({ ...x, _catLabel: "題幹骨架 C・四大場景名詞" }))
      ];
      const stemHit = stemAll.find(q => q._key === key);
      if (stemHit) return { kind: "stem", deckLabel: stemHit._catLabel, data: stemHit };

      const affixCards = (window.AFFIXES_DATA && window.AFFIXES_DATA.cards) || [];
      const affixHit = affixCards.find(c => c._key === key);
      if (affixHit) return { kind: "affix", deckLabel: affixHit.badge || "字首字尾", data: affixHit };

      const p5Qs = (window.PART5_DATA && window.PART5_DATA.questions) || [];
      const p5Hit = p5Qs.find(q => q._key === key);
      if (p5Hit) return { kind: "part5", deckLabel: p5Hit.typeLabel || "Part 5 盲解", data: p5Hit };
    }

    // Fallback: match plain word across vocab pools (useful for custom saved words)
    const cleanFront = String(fallbackFront || "").trim().toLowerCase();
    if (cleanFront && !cleanFront.includes("_____")) {
      const fHit = finalsVocab.find(v => String(v.word || "").toLowerCase() === cleanFront);
      if (fHit) return { kind: "vocab", deckLabel: `重點衝刺 ${fHit.unit || ""}`.trim(), data: fHit };
      const cHit = coreVocab.find(v => String(v.word || "").toLowerCase() === cleanFront);
      if (cHit) return { kind: "vocab", deckLabel: `核心字庫 ${cHit.unit || ""}`.trim(), data: cHit };
      const eHit = extraVocab.find(v => String(v.word || "").toLowerCase() === cleanFront);
      if (eHit) return { kind: "vocab", deckLabel: `教材外補遺 ${eHit.unit || ""}`.trim(), data: eHit };
      const stemAll = [
        ...(stemData.category_a || []),
        ...(stemData.category_b || []),
        ...(stemData.category_c || [])
      ];
      const sHit = stemAll.find(q => String(q.word || "").toLowerCase() === cleanFront);
      if (sHit) return { kind: "stem", deckLabel: "題幹骨架", data: sHit };
    }
    return null;
  }

  function inferPosFromText(answerText) {
    const m = String(answerText || "").match(/\(([^)]+)\)/);
    return m ? m[1].trim() : "";
  }

  function enrichWrongItem(item) {
    const safeItem = item || {};
    const hit = findSourceRecordByKey(safeItem.key, safeItem.front);
    const srsRec = (state.srs && safeItem.key && state.srs[safeItem.key]) || null;
    const srsInfo = getSrsBadgeInfo(safeItem.key);

    let word = String(safeItem.front || "").trim();
    let title = word;
    let pos = inferPosFromText(safeItem.answer);
    let zh = String(safeItem.answer || "").trim();
    let deckLabel = (SOURCE_LABELS[safeItem.source] && SOURCE_LABELS[safeItem.source].text) || "手動收藏";
    let freq_tags = [];
    let freq_ranks = {};
    let freq_level = "";
    let collocation = "";
    let mnemonic = "";
    let derivatives = "";
    let short_example = String(safeItem.example || "").trim();
    let example_zh = "";
    let grammarNote = String(safeItem.detail || "").trim();

    if (hit) {
      deckLabel = hit.deckLabel;
      const d = hit.data;
      if (hit.kind === "vocab" || hit.kind === "stem") {
        word = d.word || word;
        title = word;
        pos = d.pos || pos;
        zh = d.zh || zh;
        freq_tags = Array.isArray(d.freq_tags) ? [...d.freq_tags] : [];
        freq_ranks = d.freq_ranks && typeof d.freq_ranks === "object" ? { ...d.freq_ranks } : {};
        freq_level = d.freq_level || "";
        collocation = d.collocation || d.grammar_rule || "";
        mnemonic = d.mnemonic || "";
        derivatives = d.derivatives || "";
        short_example = d.short_example || short_example;
        example_zh = d.example_zh || "";
        if (hit.kind === "stem") {
          const stemMeta = [d.logic ? `邏輯：${d.logic}` : "", d.grammar_rule ? `規則：${d.grammar_rule}` : "", d.scene ? `場景：${d.scene}` : "", d.note || ""].filter(Boolean);
          grammarNote = stemMeta.join("｜") || grammarNote;
        }
      } else if (hit.kind === "affix") {
        word = d.affix || word;
        title = `${d.affix}（${d.badge || "字首字尾"}）`;
        pos = "字首／字尾規則";
        zh = d.summary || zh;
        mnemonic = d.ruleTip || "";
        collocation = (d.examples || []).join(", ");
        short_example = d.exampleNote || short_example;
        grammarNote = d.promptHint || grammarNote;
      } else if (hit.kind === "part5") {
        const correctWord = (d.options && d.options[d.answer]) || "";
        word = correctWord || word;
        title = `${d.id}：${correctWord}（${d.suffixId}）`;
        pos = "Part 5 語法";
        zh = `${correctWord}｜${d.suffixId}`;
        collocation = `左鄰居「${d.left}」＋ 空格 ＋ 右鄰居「${d.right}」`;
        mnemonic = d.blindTip || "";
        short_example = reconstructPart5PlainSentence(d);
        grammarNote = d.typeLabel || grammarNote;
      }
    }

    // Priority chain for root/affix breakdown:
    // 1. own mnemonic -> 2. matching word in finalsVocab -> 3. deterministic analyzeAffixBreakdown(word)
    let affixBreakdown = mnemonic;
    if (!affixBreakdown && word && (!hit || (hit.kind !== "affix" && hit.kind !== "part5"))) {
      const lowerW = word.toLowerCase();
      const finalsMatch = finalsVocab.find(v => String(v.word || "").toLowerCase() === lowerW);
      if (finalsMatch) {
        if (finalsMatch.mnemonic) affixBreakdown = finalsMatch.mnemonic;
        if (!derivatives && finalsMatch.derivatives) derivatives = finalsMatch.derivatives;
        if (!freq_tags.length && Array.isArray(finalsMatch.freq_tags)) freq_tags = [...finalsMatch.freq_tags];
        if (!Object.keys(freq_ranks).length && finalsMatch.freq_ranks) freq_ranks = { ...finalsMatch.freq_ranks };
      }
    }
    if (!affixBreakdown && word) {
      affixBreakdown = analyzeAffixBreakdown(word);
    }
    if (!affixBreakdown) {
      affixBreakdown = "核心基礎詞根（建議直接結合高頻詞塊與短例句整體記憶）";
    }

    return {
      key: safeItem.key || "",
      source: safeItem.source || "custom",
      kind: hit ? hit.kind : (safeItem.source || "custom"),
      deckLabel,
      title,
      word,
      pos: pos || "未標註",
      zh,
      freq_tags,
      freq_ranks,
      freq_level,
      collocation,
      mnemonic: affixBreakdown,
      derivatives,
      short_example,
      example_zh,
      grammarNote,
      srsLabel: srsInfo.text,
      srsBox: srsRec ? srsRec.box : 0,
      srsDueDate: srsRec ? srsRec.dueDate : todayKey()
    };
  }

  function classifyPosGroup(enriched) {
    if (enriched.kind === "part5" || enriched.kind === "affix" || enriched.source === "part5" || enriched.source === "affix") {
      return "grammar";
    }
    const rawPos = String(enriched.pos || "").toLowerCase().trim();
    const primary = rawPos.split(/[\/／,;，；]/)[0].trim();
    if (/^(v\.|vt\.|vi\.|verb|phr\.\s*v\.)/.test(primary)) return "verb";
    if (/^(n\.|noun)/.test(primary)) return "noun";
    if (/^(adj\.|adjective)/.test(primary)) return "adj";
    if (/^(adv\.|adverb)/.test(primary)) return "adv";
    if (/^(conj\.|prep\.|phr\.|pron\.|det\.|aux\.)/.test(primary)) return "func";
    if (enriched.kind === "stem") return "func";
    return "grammar";
  }

  function classifyFreqGroup(enriched) {
    const tags = Array.isArray(enriched.freq_tags) ? enriched.freq_tags : [];
    if (tags.includes("NGSL") || tags.includes("TSL") || enriched.freq_level === "bridge_core") {
      return "bridge_core";
    }
    if (tags.includes("BSL") || enriched.freq_level === "toeic_600") {
      return "toeic_600";
    }
    return "other";
  }

  function formatFreqTagsMarkdown(enriched) {
    const tags = Array.isArray(enriched.freq_tags) ? enriched.freq_tags : [];
    if (!tags.length) return "無詞頻標記（語法／字首尾／自訂）";
    const ranks = enriched.freq_ranks || {};
    return tags
      .map(t => (ranks[t] ? `\`${t} #${ranks[t]}\`` : `\`${t}\``))
      .join(" ");
  }

  function escapeMdCell(val) {
    return String(val || "—").replace(/\|/g, "／").replace(/\r?\n/g, " ").trim() || "—";
  }

  function buildNotebookLmMarkdown(items, groupBy = "pos") {
    const sourceList = Array.isArray(items) ? items : state.wrongItems;
    const enrichedList = sourceList.map(enrichWrongItem);
    const mode = groupBy === "freq" ? "freq" : "pos";
    const modeLabel = mode === "freq" ? "依詞頻分群（NGSL＋TSL / BSL / 其他）" : "依詞性分群（動詞 / 名詞 / 形容詞 / 副詞 / 功能詞 / 語法）";

    const groupDefs = mode === "freq"
      ? [
          { id: "bridge_core", title: "🔥 NGSL＋TSL 考前必刷（多益普及 84+ 核心）" },
          { id: "toeic_600", title: "💼 BSL 正式多益 600+ 進階商務" },
          { id: "other", title: "🧩 骨架語法、字首字尾與其他重點" }
        ]
      : [
          { id: "verb", title: "⚡ 動詞 (Verb)" },
          { id: "noun", title: "📦 名詞 (Noun)" },
          { id: "adj", title: "🎨 形容詞 (Adjective)" },
          { id: "adv", title: "🚀 副詞 (Adverb)" },
          { id: "func", title: "🔗 功能詞與詞塊 (Conjunction / Preposition / Phrase)" },
          { id: "grammar", title: "🧠 語法、字首字尾與自訂收藏" }
        ];

    const buckets = new Map(groupDefs.map(g => [g.id, []]));
    enrichedList.forEach(entry => {
      const gId = mode === "freq" ? classifyFreqGroup(entry) : classifyPosGroup(entry);
      if (!buckets.has(gId)) buckets.set(gId, []);
      buckets.get(gId).push(entry);
    });

    const lines = [
      "# 📘 多益普及 84+ ／ 正式多益 600+ 錯題專屬複習講義",
      "",
      `- **匯出日期**：${todayKey()}`,
      `- **目標考試日**：${state.examDate || DEFAULT_EXAM_DATE}`,
      `- **收錄錯題總數**：${enrichedList.length} 筆`,
      `- **分群方式**：${modeLabel}`,
      "",
      "> **💡 給 NotebookLM 語音導覽／心智圖的結構導讀**",
      "> 這份講義整理自學習者的多益錯題本，目標為通過多益普及（TOEIC Bridge 84+）與正式多益（TOEIC 600+）。",
      "> 請使用**繁體中文（台灣用語）**進行口語化講解：優先串聯同群組的高頻搭配詞塊、點出字首字尾詞性規則與 Part 5 易錯陷阱，並帶讀原創短例句加深語感記憶。",
      ""
    ];

    if (enrichedList.length === 0) {
      lines.push("## 目前尚無錯題", "", "錯題本目前為空，練習後答錯或收藏的項目將會自動收錄於此。", "");
    } else {
      let runningNo = 1;
      groupDefs.forEach(g => {
        const list = buckets.get(g.id) || [];
        if (!list.length) return;
        lines.push(`## ${g.title}（共 ${list.length} 筆）`, "");
        list.forEach(entry => {
          lines.push(`### ${runningNo}. ${entry.title} — ${entry.zh}`);
          lines.push(`- **詞性與來源**：\`${entry.pos}\`｜${entry.deckLabel}`);
          lines.push(`- **詞頻標記**：${formatFreqTagsMarkdown(entry)}`);
          lines.push(`- **字根／字首字尾拆解**：${entry.mnemonic}`);
          if (entry.collocation) {
            lines.push(`- **高頻搭配詞／解題線索**：${entry.collocation}`);
          }
          if (entry.derivatives) {
            lines.push(`- **常見衍生字**：${entry.derivatives}`);
          }
          if (entry.short_example) {
            const exLine = entry.example_zh ? `${entry.short_example}（${entry.example_zh}）` : entry.short_example;
            lines.push(`- **原創短例句**：${exLine}`);
          }
          lines.push(`- **SRS 記憶狀態**：${entry.srsLabel}（Box ${entry.srsBox}｜下次複習：${entry.srsDueDate}）`);
          lines.push("");
          runningNo++;
        });
      });

      lines.push("## 📊 快速複習總表（心智圖與考前快刷索引）", "");
      lines.push("| # | 單字／考點 | 詞性 | 詞頻標記 | 中文解釋 | 高頻搭配／字根提示 | SRS 狀態 |");
      lines.push("| :---: | :--- | :---: | :--- | :--- | :--- | :--- |");
      enrichedList.forEach((entry, idx) => {
        const freqShort = entry.freq_tags.length ? entry.freq_tags.join(" / ") : "—";
        const hintShort = entry.collocation || entry.mnemonic;
        lines.push(
          `| ${idx + 1} | ${escapeMdCell(entry.title)} | ${escapeMdCell(entry.pos)} | ${escapeMdCell(freqShort)} | ${escapeMdCell(entry.zh)} | ${escapeMdCell(hintShort)} | ${escapeMdCell(entry.srsLabel)} |`
        );
      });
      lines.push("");
    }

    lines.push("---");
    lines.push("> 詞頻標記係依據 Browne, Culligan, & Phillips 之 NGSL 1.2 / TSL 1.2 / BSL 1.20（CC BY-SA 4.0）資料交叉比對；所有短例句與 Part 5 練習題皆為原創編寫。");
    return lines.join("\n");
  }

  // Lightweight read-only / pure helper API for automated verification
  window.__TOEIC_TEST_API__ = {
    STORAGE_KEY,
    LEGACY_STORAGE_KEY,
    DEFAULT_EXAM_DATE,
    todayKey,
    addDays,
    diffDays,
    getExamDaysLeft,
    normalizeVocabKey,
    normalizeAffixKey,
    normalizeStemKey,
    normalizePart5Key,
    normalizeWrongKey,
    migrateState,
    applySrsRating,
    isDueToday,
    getDueVocabItems,
    getDueSummary,
    getSrsBadgeInfo,
    getStemClozeSentence,
    getStemMatchedSurface,
    getDashboardMetrics,
    matchesFreqFilter,
    pickEnglishVoice,
    speakText,
    getSpeechRateLabel,
    getSpeechAccentLabel,
    getAllDeduplicatedVocab,
    getListeningClozeInfo,
    isSpellAnswerCorrect,
    analyzeAffixBreakdown,
    enrichWrongItem,
    buildNotebookLmMarkdown,
    getCurrentListeningItem: () => lsQueue[lsIndex] || null,
    getListeningQueue: () => lsQueue,
    getFlashcardList: () => fcList,
    getStemQueue: () => stemQueue,
    getP5Queue: () => p5Queue,
    getState: () => state
  };

  // ==================== Init ====================
  async function init() {
    attachStaticNamespaceKeys();
    if ("speechSynthesis" in window) {
      refreshSpeechVoices();
      window.speechSynthesis.onvoiceschanged = refreshSpeechVoices;
    }
    updateCountdown();
    updateSpeedUI();
    updateAccentUI();
    updateWrongBadge();
    setupTabs();
    setupFlashcards();
    setupStemQuiz();
    setupPart5();
    setupAffixes();
    setupListening();
    setupWrongBook();
    setupDashboard();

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
      attachLoadedNamespaceKeys();
      updateDueBanner();
      populateFlashcardFilters();
      buildStemQueue();
      buildP5Queue();
      buildListeningQueue();
      renderWrongBook();
      renderDashboard();
      if (migratedFromV1OnBoot) {
        showToast("✨ 已自動無損升級舊版學習紀錄至 v2（含 SRS 排程）！");
      }
    } catch (err) {
      document.getElementById("fc-word").textContent = "資料載入失敗";
      showToast(err.message);
      console.error(err);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
