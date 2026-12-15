/**
 * ============================================================================
 * SERVICE 1: UNIFIED LEARNING STATE, FSRS MEMORY & MULTI-LAYER BACKUP STORE
 * - Redundant persistence across localStorage + IndexedDB + window.name fallback
 * - Requests browser persistent storage (navigator.storage.persist) against eviction
 * - Auto-saves on every study action, tab hide, and syncs across open tabs
 * - Supports 1-click JSON file Backup/Restore and UTF-8 Sync Code (Merge/Overwrite)
 * ============================================================================
 */
window.AppStore = (function () {
  "use strict";

  const STORAGE_KEY = "taiwan_chinese_platform_v4";
  const LEGACY_V3_KEY = "tocfl_dangdai1_clean_state_v3";
  const IDB_NAME = "TaiwanChinesePlatformDB";
  const IDB_STORE = "kv";
  const IDB_KEY = "state_v4";
  const WIN_NAME_PREFIX = "TW_CHINESE_STATE_V4:";
  const DB = window.PlatformDB;

  const RATING_RANK = {
    new: 0,
    forgot: 1,
    hard: 2,
    good: 3,
    easy: 4
  };

  let saveListeners = [];
  let hydrateListeners = [];
  let idbInstance = null;
  let storageDiag = {
    localStorageOk: false,
    indexedDBOk: false,
    persistedGranted: false,
    lastSavedAt: 0,
    recoveredFrom: ""
  };

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function last7DayKeys() {
    const keys = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400000);
      keys.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
    }
    return keys;
  }

  const state = {
    activeBookId: "dd1",
    activeLessonNum: 1,
    scriptMode: "tc", // "tc" (繁體 Phồn thể) | "sc" (简体 Giản thể)
    voiceGender: "male", // "male" (雲希 HD) | "female" (曉臻 Đài Loan HD) | "duet"
    voiceRate: 1.0,
    customFemaleVoiceURI: "",
    customMaleVoiceURI: "",
    darkMode: false,
    showZhuyin: true,
    learnerName: "Bạn (Học viên)",

    // FSRS per-word memory map: id -> { rating: 'forgot'|'hard'|'good'|'easy', reps, intervalDays, nextDue, wrongCount, lastReviewed }
    wordFSRS: {},
    // Custom user notebooks
    notebooks: [
      { id: "nb_default", name: "Từ hay quên cần ôn kỹ", wordIds: [] }
    ],
    savedGrammarIds: [],
    masteredGrammarIds: [],
    masteredRadicals: [],
    completedLessons: {}, // "dd1_1": true
    lessonSkills: {}, // "dd1_1": { dlgQuizAnswers: {}, dictationDone: 0, speakDone: 0, matchWins: 0 }
    matchBestTimes: {}, // "6": seconds, "8": seconds, "10": seconds

    // New zh.taiwandiary.vn feature persistence
    customVideos: [], // [{ id, title, youtubeId, category, tocfl, lines }]
    communityUserPosts: [],
    communityComments: {}, // postId -> [{ author, text, time }]
    likedPostIds: [],
    completedChallenges: {}, // chalId -> { zh, score, date }
    searchHistory: [],

    // Gamification & Activity
    xp: 0,
    streakDays: 0,
    bestStreak: 0,
    lastCheckInDate: "",
    dailyActivity: {}, // "YYYY-MM-DD": count of reviewed items

    // TOCFL Mock Exam History
    examHistory: [], // [{ id, date, mode, band, skill, listenScore, readScore, totalScore, level, correct, total }]

    updatedAt: 0,

    // Session stats
    stats: {
      speakScores: [],
      quizRight: 0,
      quizTotal: 0
    }
  };

  function serializeState() {
    return {
      version: 4,
      updatedAt: state.updatedAt || Date.now(),
      activeBookId: state.activeBookId,
      activeLessonNum: state.activeLessonNum,
      scriptMode: state.scriptMode,
      voiceGender: state.voiceGender,
      voiceRate: state.voiceRate,
      customFemaleVoiceURI: state.customFemaleVoiceURI,
      customMaleVoiceURI: state.customMaleVoiceURI,
      darkMode: state.darkMode,
      showZhuyin: state.showZhuyin,
      learnerName: state.learnerName,
      wordFSRS: state.wordFSRS,
      notebooks: state.notebooks,
      savedGrammarIds: state.savedGrammarIds,
      masteredGrammarIds: state.masteredGrammarIds,
      masteredRadicals: state.masteredRadicals,
      completedLessons: state.completedLessons,
      lessonSkills: state.lessonSkills,
      matchBestTimes: state.matchBestTimes,
      customVideos: state.customVideos,
      communityUserPosts: state.communityUserPosts,
      communityComments: state.communityComments,
      likedPostIds: state.likedPostIds,
      completedChallenges: state.completedChallenges,
      searchHistory: state.searchHistory,
      xp: state.xp,
      streakDays: state.streakDays,
      bestStreak: state.bestStreak,
      lastCheckInDate: state.lastCheckInDate,
      dailyActivity: state.dailyActivity,
      examHistory: state.examHistory
    };
  }

  function countProgressWeight(obj) {
    if (!obj || typeof obj !== "object") return 0;
    const words = obj.wordFSRS ? Object.keys(obj.wordFSRS).length : 0;
    const xp = Number(obj.xp) || 0;
    const exams = Array.isArray(obj.examHistory) ? obj.examHistory.length : 0;
    const rads = Array.isArray(obj.masteredRadicals) ? obj.masteredRadicals.length : 0;
    const vids = Array.isArray(obj.customVideos) ? obj.customVideos.length : 0;
    return words * 100 + xp + exams * 50 + rads * 20 + vids * 30;
  }

  function applyParsedState(p) {
    if (!p || typeof p !== "object") return false;
    if (p.activeBookId && DB && DB.getBook(p.activeBookId)) state.activeBookId = p.activeBookId;
    if (p.activeLessonNum) state.activeLessonNum = Number(p.activeLessonNum) || 1;
    if (p.scriptMode === "tc" || p.scriptMode === "sc") state.scriptMode = p.scriptMode;
    if (p.voiceGender) state.voiceGender = p.voiceGender;
    if (typeof p.voiceRate === "number") state.voiceRate = p.voiceRate;
    if (typeof p.customFemaleVoiceURI === "string") state.customFemaleVoiceURI = p.customFemaleVoiceURI;
    if (typeof p.customMaleVoiceURI === "string") state.customMaleVoiceURI = p.customMaleVoiceURI;
    if (typeof p.darkMode === "boolean") state.darkMode = p.darkMode;
    if (typeof p.showZhuyin === "boolean") state.showZhuyin = p.showZhuyin;
    if (typeof p.learnerName === "string" && p.learnerName.trim()) state.learnerName = p.learnerName.trim();
    if (p.wordFSRS && typeof p.wordFSRS === "object") state.wordFSRS = p.wordFSRS;
    if (Array.isArray(p.notebooks) && p.notebooks.length) state.notebooks = p.notebooks;
    if (Array.isArray(p.savedGrammarIds)) state.savedGrammarIds = p.savedGrammarIds;
    if (Array.isArray(p.masteredGrammarIds)) state.masteredGrammarIds = p.masteredGrammarIds;
    if (Array.isArray(p.masteredRadicals)) state.masteredRadicals = p.masteredRadicals;
    if (p.completedLessons && typeof p.completedLessons === "object") state.completedLessons = p.completedLessons;
    if (p.lessonSkills && typeof p.lessonSkills === "object") state.lessonSkills = p.lessonSkills;
    if (p.matchBestTimes && typeof p.matchBestTimes === "object") state.matchBestTimes = p.matchBestTimes;
    if (Array.isArray(p.customVideos)) state.customVideos = p.customVideos;
    if (Array.isArray(p.communityUserPosts)) state.communityUserPosts = p.communityUserPosts;
    if (p.communityComments && typeof p.communityComments === "object") state.communityComments = p.communityComments;
    if (Array.isArray(p.likedPostIds)) state.likedPostIds = p.likedPostIds;
    if (p.completedChallenges && typeof p.completedChallenges === "object") state.completedChallenges = p.completedChallenges;
    if (Array.isArray(p.searchHistory)) state.searchHistory = p.searchHistory.slice(0, 12);
    if (typeof p.xp === "number") state.xp = p.xp;
    if (typeof p.streakDays === "number") state.streakDays = p.streakDays;
    if (typeof p.bestStreak === "number") state.bestStreak = p.bestStreak;
    if (p.lastCheckInDate) state.lastCheckInDate = p.lastCheckInDate;
    if (p.dailyActivity && typeof p.dailyActivity === "object") state.dailyActivity = p.dailyActivity;
    if (Array.isArray(p.examHistory)) state.examHistory = p.examHistory;
    if (typeof p.updatedAt === "number") state.updatedAt = p.updatedAt;
    return true;
  }

  // Merge incoming backup object into current state without losing higher progress
  function mergeParsedState(p) {
    if (!p || typeof p !== "object") return false;
    if (p.wordFSRS && typeof p.wordFSRS === "object") {
      Object.keys(p.wordFSRS).forEach((wid) => {
        const inc = p.wordFSRS[wid];
        if (!inc || !inc.rating) return;
        const cur = state.wordFSRS[wid];
        if (
          !cur ||
          (RATING_RANK[inc.rating] || 0) > (RATING_RANK[cur.rating] || 0) ||
          ((RATING_RANK[inc.rating] || 0) === (RATING_RANK[cur.rating] || 0) &&
            (inc.lastReviewed || 0) > (cur.lastReviewed || 0))
        ) {
          state.wordFSRS[wid] = { ...inc };
        }
      });
    }

    if (Array.isArray(p.notebooks)) {
      p.notebooks.forEach((incNb) => {
        if (!incNb || !incNb.name) return;
        const match = state.notebooks.find((n) => n.id === incNb.id || n.name === incNb.name);
        if (match) {
          (incNb.wordIds || []).forEach((wid) => {
            if (!match.wordIds.includes(wid)) match.wordIds.push(wid);
          });
        } else {
          state.notebooks.push({
            id: incNb.id || "nb_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
            name: incNb.name,
            wordIds: Array.isArray(incNb.wordIds) ? incNb.wordIds.slice() : []
          });
        }
      });
    }

    if (Array.isArray(p.savedGrammarIds)) {
      p.savedGrammarIds.forEach((id) => {
        if (!state.savedGrammarIds.includes(id)) state.savedGrammarIds.push(id);
      });
    }
    if (Array.isArray(p.masteredGrammarIds)) {
      p.masteredGrammarIds.forEach((id) => {
        if (!state.masteredGrammarIds.includes(id)) state.masteredGrammarIds.push(id);
      });
    }
    if (Array.isArray(p.masteredRadicals)) {
      p.masteredRadicals.forEach((id) => {
        if (!state.masteredRadicals.includes(id)) state.masteredRadicals.push(id);
      });
    }
    if (Array.isArray(p.customVideos)) {
      const seenVids = new Set(state.customVideos.map((v) => v.id));
      p.customVideos.forEach((v) => {
        if (v && v.id && !seenVids.has(v.id)) {
          seenVids.add(v.id);
          state.customVideos.push(v);
        }
      });
    }
    if (Array.isArray(p.communityUserPosts)) {
      const seenPosts = new Set(state.communityUserPosts.map((x) => x.id));
      p.communityUserPosts.forEach((x) => {
        if (x && x.id && !seenPosts.has(x.id)) {
          seenPosts.add(x.id);
          state.communityUserPosts.push(x);
        }
      });
    }
    if (p.completedChallenges && typeof p.completedChallenges === "object") {
      Object.assign(state.completedChallenges, p.completedChallenges);
    }
    if (p.completedLessons && typeof p.completedLessons === "object") {
      Object.assign(state.completedLessons, p.completedLessons);
    }
    if (p.lessonSkills && typeof p.lessonSkills === "object") {
      Object.keys(p.lessonSkills).forEach((k) => {
        state.lessonSkills[k] = {
          ...(state.lessonSkills[k] || {}),
          ...p.lessonSkills[k],
          dlgQuizAnswers: {
            ...((state.lessonSkills[k] && state.lessonSkills[k].dlgQuizAnswers) || {}),
            ...((p.lessonSkills[k] && p.lessonSkills[k].dlgQuizAnswers) || {})
          }
        };
      });
    }
    if (p.matchBestTimes && typeof p.matchBestTimes === "object") {
      Object.keys(p.matchBestTimes).forEach((k) => {
        const v = Number(p.matchBestTimes[k]);
        if (v > 0 && (!state.matchBestTimes[k] || v < state.matchBestTimes[k])) {
          state.matchBestTimes[k] = v;
        }
      });
    }
    if (p.dailyActivity && typeof p.dailyActivity === "object") {
      Object.keys(p.dailyActivity).forEach((day) => {
        state.dailyActivity[day] = Math.max(state.dailyActivity[day] || 0, Number(p.dailyActivity[day]) || 0);
      });
    }
    if (Array.isArray(p.examHistory)) {
      const seenIds = new Set(state.examHistory.map((e) => e.id));
      p.examHistory.forEach((ex) => {
        if (ex && ex.id && !seenIds.has(ex.id)) {
          seenIds.add(ex.id);
          state.examHistory.push(ex);
        }
      });
      state.examHistory = state.examHistory.slice(0, 30);
    }

    state.xp = Math.max(state.xp || 0, Number(p.xp) || 0);
    state.streakDays = Math.max(state.streakDays || 0, Number(p.streakDays) || 0);
    state.bestStreak = Math.max(state.bestStreak || 0, Number(p.bestStreak) || 0, state.streakDays);
    if (p.lastCheckInDate && p.lastCheckInDate > (state.lastCheckInDate || "")) {
      state.lastCheckInDate = p.lastCheckInDate;
    }
    if (p.activeBookId && DB && DB.getBook(p.activeBookId)) {
      state.activeBookId = p.activeBookId;
      if (p.activeLessonNum) state.activeLessonNum = Number(p.activeLessonNum) || 1;
    }
    return true;
  }

  // ==========================================================================
  // INDEXEDDB MIRROR & PERSISTENT STORAGE PROTECTION
  // ==========================================================================
  function openIDB() {
    if (idbInstance) return Promise.resolve(idbInstance);
    if (typeof indexedDB === "undefined" || !indexedDB) return Promise.resolve(null);
    return new Promise((resolve) => {
      try {
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = function (e) {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
        };
        req.onsuccess = function (e) {
          idbInstance = e.target.result;
          storageDiag.indexedDBOk = true;
          resolve(idbInstance);
        };
        req.onerror = function () {
          resolve(null);
        };
      } catch (e) {
        resolve(null);
      }
    });
  }

  function writeToIDB(jsonStr) {
    openIDB().then((db) => {
      if (!db) return;
      try {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).put(jsonStr, IDB_KEY);
        storageDiag.indexedDBOk = true;
      } catch (e) {}
    });
  }

  function recoverFromIDBIfRicher() {
    openIDB().then((db) => {
      if (!db) return;
      try {
        const tx = db.transaction(IDB_STORE, "readonly");
        const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
        req.onsuccess = function () {
          const raw = req.result;
          if (!raw || typeof raw !== "string") return;
          try {
            const idbObj = JSON.parse(raw);
            const curWeight = countProgressWeight(state);
            const idbWeight = countProgressWeight(idbObj);
            if (idbWeight > curWeight) {
              mergeParsedState(idbObj);
              storageDiag.recoveredFrom = "IndexedDB";
              save(true);
              hydrateListeners.forEach((fn) => {
                try { fn(); } catch (e) {}
              });
            } else if (curWeight > 0 && idbWeight === 0) {
              // Ensure existing localStorage progress is immediately mirrored into IndexedDB
              writeToIDB(JSON.stringify(serializeState()));
            }
          } catch (e) {}
        };
      } catch (e) {}
    });
  }

  function requestDurableStorage() {
    try {
      if (typeof navigator !== "undefined" && navigator.storage && typeof navigator.storage.persist === "function") {
        navigator.storage.persist().then((granted) => {
          storageDiag.persistedGranted = !!granted;
        }).catch(() => {});
      }
    } catch (e) {}
  }

  function probeLocalStorage() {
    try {
      const k = "__tw_storage_probe__";
      localStorage.setItem(k, "1");
      const ok = localStorage.getItem(k) === "1";
      localStorage.removeItem(k);
      storageDiag.localStorageOk = ok;
      return ok;
    } catch (e) {
      storageDiag.localStorageOk = false;
      return false;
    }
  }

  function migrateLegacyV3IfPresent() {
    try {
      const rawV3 = localStorage.getItem(LEGACY_V3_KEY);
      if (!rawV3) return;
      const v3 = JSON.parse(rawV3);
      let migrated = false;
      if (v3 && v3.wordMastery && typeof v3.wordMastery === "object") {
        Object.keys(v3.wordMastery).forEach((oldId) => {
          const rating = v3.wordMastery[oldId];
          const m = /^v(\d+)_(\d+)$/.exec(oldId);
          if (!m) return;
          const newId = `dd1_l${m[1]}_w${m[2]}`;
          if (DB && DB.WORD_BY_ID && DB.WORD_BY_ID[newId] && !state.wordFSRS[newId]) {
            state.wordFSRS[newId] = {
              rating: rating === "easy" || rating === "good" || rating === "hard" ? rating : "good",
              reps: rating === "easy" ? 2 : 1,
              intervalDays: rating === "easy" ? 4 : 1,
              nextDue: Date.now() + (rating === "easy" ? 4 : 1) * 86400000,
              wrongCount: rating === "hard" ? 1 : 0,
              lastReviewed: Date.now()
            };
            migrated = true;
          }
        });
      }
      if (migrated) {
        storageDiag.recoveredFrom = "Legacy v3";
        save(true);
      }
    } catch (e) {}
  }

  function load() {
    probeLocalStorage();
    let loaded = false;

    // 1. Primary: localStorage
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        loaded = applyParsedState(p);
        if (loaded) storageDiag.lastSavedAt = p.updatedAt || Date.now();
      }
    } catch (e) {}

    // 2. Fallback: window.name bridge (helps sandboxed iframes / strict private tabs across reloads)
    if (!loaded || countProgressWeight(state) === 0) {
      try {
        if (typeof window !== "undefined" && typeof window.name === "string" && window.name.startsWith(WIN_NAME_PREFIX)) {
          const p = JSON.parse(window.name.slice(WIN_NAME_PREFIX.length));
          if (countProgressWeight(p) > countProgressWeight(state)) {
            applyParsedState(p);
            storageDiag.recoveredFrom = "Session Bridge";
          }
        }
      } catch (e) {}
    }

    // 3. Migrate legacy v3 data if present
    migrateLegacyV3IfPresent();

    // 4. Async IndexedDB mirror check (restores automatically if localStorage was wiped)
    recoverFromIDBIfRicher();

    // 5. Request persistent storage quota from browser
    requestDurableStorage();
  }

  function save(silent) {
    state.updatedAt = Date.now();
    const payloadObj = serializeState();
    const jsonStr = JSON.stringify(payloadObj);

    try {
      localStorage.setItem(STORAGE_KEY, jsonStr);
      storageDiag.localStorageOk = true;
    } catch (e) {
      storageDiag.localStorageOk = false;
    }

    // Mirror to IndexedDB
    writeToIDB(jsonStr);

    // Mirror compact state to window.name when under 250KB
    try {
      if (typeof window !== "undefined" && jsonStr.length < 250000) {
        window.name = WIN_NAME_PREFIX + jsonStr;
      }
    } catch (e) {}

    storageDiag.lastSavedAt = state.updatedAt;
    if (!silent) {
      saveListeners.forEach((fn) => {
        try { fn(storageDiag); } catch (e) {}
      });
    }
  }

  // Lifecycle hooks: flush on tab hide & sync across multiple open tabs
  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("pagehide", () => save(true));
    window.addEventListener("storage", (e) => {
      if (e && e.key === STORAGE_KEY && e.newValue) {
        try {
          const incoming = JSON.parse(e.newValue);
          if ((incoming.updatedAt || 0) > (state.updatedAt || 0)) {
            mergeParsedState(incoming);
            hydrateListeners.forEach((fn) => {
              try { fn(); } catch (err) {}
            });
          }
        } catch (err) {}
      }
    });
  }
  if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") save(true);
    });
  }

  // ==========================================================================
  // CORE LEARNING & FSRS PROGRESS METHODS
  // ==========================================================================
  function recordActivity(amount = 1, xpDelta = 2) {
    const tk = todayKey();
    state.dailyActivity[tk] = (state.dailyActivity[tk] || 0) + amount;
    state.xp += xpDelta;
    if (state.lastCheckInDate !== tk) {
      const yesterday = new Date(Date.now() - 86400000);
      const yk = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;
      if (state.lastCheckInDate === yk) {
        state.streakDays += 1;
      } else {
        state.streakDays = 1;
      }
      if (state.streakDays > state.bestStreak) state.bestStreak = state.streakDays;
      state.lastCheckInDate = tk;
    }
    save();
  }

  function checkInToday() {
    const tk = todayKey();
    if (state.lastCheckInDate === tk) return false;
    recordActivity(1, 5);
    return true;
  }

  function hasCheckedInToday() {
    return state.lastCheckInDate === todayKey();
  }

  function getActiveBook() {
    return DB.getBook(state.activeBookId);
  }

  function getActiveLesson() {
    return DB.getLesson(state.activeBookId, state.activeLessonNum);
  }

  function setBookLesson(bookId, lessonNum) {
    const book = DB.getBook(bookId);
    state.activeBookId = book.id;
    const targetNum = lessonNum ? Number(lessonNum) : 1;
    const exists = book.lessons.some((l) => l.num === targetNum);
    state.activeLessonNum = exists ? targetNum : book.lessons[0].num;
    save();
  }

  function getActiveLessonWords() {
    const book = getActiveBook();
    const lesson = getActiveLesson();
    return lesson.vocab.map((w) => ({
      ...w,
      bookId: book.id,
      bookTitle: book.title,
      lessonNum: lesson.num
    }));
  }

  // FSRS 4-level rating: "forgot" (1) | "hard" (2) | "good" (3) | "easy" (4)
  function rateWordFSRS(wordId, rating) {
    if (!wordId) return;
    const now = Date.now();
    const prev = state.wordFSRS[wordId] || {
      rating: "new",
      reps: 0,
      intervalDays: 0,
      nextDue: 0,
      wrongCount: 0
    };
    let nextIntervalDays = 1;
    let reps = prev.reps || 0;
    let wrongCount = prev.wrongCount || 0;

    if (rating === "forgot") {
      reps = 0;
      wrongCount += 1;
      nextIntervalDays = 0.01; // due again in ~15 mins
    } else if (rating === "hard") {
      reps = Math.max(1, reps);
      wrongCount += 1;
      nextIntervalDays = Math.max(0.5, (prev.intervalDays || 0.5) * 1.2);
    } else if (rating === "good") {
      reps += 1;
      nextIntervalDays = reps === 1 ? 1 : reps === 2 ? 3 : Math.round((prev.intervalDays || 3) * 2.1);
    } else if (rating === "easy") {
      reps += 2;
      nextIntervalDays = reps <= 2 ? 4 : Math.round((prev.intervalDays || 4) * 2.8);
    }

    state.wordFSRS[wordId] = {
      rating,
      reps,
      intervalDays: nextIntervalDays,
      nextDue: now + nextIntervalDays * 86400000,
      wrongCount,
      lastReviewed: now
    };
    recordActivity(1, rating === "easy" ? 5 : rating === "good" ? 3 : 2);
    checkLessonCompletion();
    save();
  }

  // Promotes a word when mastered via Match Game, MiZiGe Writing, Speaking, or Dictation
  // Never downgrades an already higher rating (e.g. won't downgrade "easy" to "good")
  function promoteWordFromPractice(wordId, minRating) {
    if (!wordId) return false;
    const target = minRating || "good";
    const cur = state.wordFSRS[wordId];
    const curRank = cur ? RATING_RANK[cur.rating] || 0 : 0;
    const targetRank = RATING_RANK[target] || 3;
    if (curRank >= targetRank) {
      // Refresh review timestamp without downgrading
      cur.lastReviewed = Date.now();
      save();
      return false;
    }
    rateWordFSRS(wordId, target);
    return true;
  }

  // 1-click toggle in Vocabulary List: toggles word to "easy" (Thuộc) or resets if already "easy"
  function toggleWordMastered(wordId) {
    if (!wordId) return false;
    const cur = state.wordFSRS[wordId];
    if (cur && cur.rating === "easy") {
      delete state.wordFSRS[wordId];
      save();
      return false;
    }
    rateWordFSRS(wordId, "easy");
    return true;
  }

  function markAllLessonWords(bookId, lessonNum, rating) {
    const lesson = DB.getLesson(bookId || state.activeBookId, lessonNum || state.activeLessonNum);
    if (!lesson) return 0;
    const r = rating || "easy";
    const now = Date.now();
    lesson.vocab.forEach((w) => {
      state.wordFSRS[w.id] = {
        rating: r,
        reps: r === "easy" ? 2 : 1,
        intervalDays: r === "easy" ? 4 : 2,
        nextDue: now + (r === "easy" ? 4 : 2) * 86400000,
        wrongCount: state.wordFSRS[w.id]?.wrongCount || 0,
        lastReviewed: now
      };
    });
    recordActivity(lesson.vocab.length, lesson.vocab.length * 2);
    checkLessonCompletion();
    save();
    return lesson.vocab.length;
  }

  // Credits lesson vocabulary words appearing inside a mastered sentence (Dictation / Speaking / Dialogue Quiz)
  function creditWordsInSentence(zhText, bookId, lessonNum) {
    if (!zhText || !DB) return 0;
    const trad = DB.toTraditional(String(zhText));
    const lesson = DB.getLesson(bookId || state.activeBookId, lessonNum || state.activeLessonNum);
    if (!lesson || !lesson.vocab) return 0;
    let credited = 0;
    lesson.vocab.forEach((w) => {
      if (w.hz && trad.includes(w.hz)) {
        if (promoteWordFromPractice(w.id, "good")) credited++;
      }
    });
    return credited;
  }

  function getLessonSkillState(bookId, lessonNum) {
    const key = `${bookId || state.activeBookId}_${lessonNum || state.activeLessonNum}`;
    if (!state.lessonSkills[key]) {
      state.lessonSkills[key] = {
        dlgQuizAnswers: {},
        dictationDone: 0,
        speakDone: 0,
        matchWins: 0
      };
    }
    return state.lessonSkills[key];
  }

  function recordLessonSkill(skillKey, payload) {
    const sk = getLessonSkillState(state.activeBookId, state.activeLessonNum);
    if (skillKey === "dlgQuiz" && payload) {
      sk.dlgQuizAnswers = { ...(sk.dlgQuizAnswers || {}), ...payload };
    } else if (skillKey === "dictation") {
      sk.dictationDone = (sk.dictationDone || 0) + 1;
    } else if (skillKey === "speak") {
      sk.speakDone = (sk.speakDone || 0) + 1;
    } else if (skillKey === "matchWin") {
      sk.matchWins = (sk.matchWins || 0) + 1;
      if (payload && payload.pairs && payload.seconds) {
        const p = String(payload.pairs);
        if (!state.matchBestTimes[p] || payload.seconds < state.matchBestTimes[p]) {
          state.matchBestTimes[p] = payload.seconds;
        }
      }
    }
    save();
  }

  function checkLessonCompletion() {
    const lesson = getActiveLesson();
    const allReviewed = lesson.vocab.every((w) => {
      const st = state.wordFSRS[w.id];
      return st && (st.rating === "good" || st.rating === "easy");
    });
    if (allReviewed) {
      state.completedLessons[`${state.activeBookId}_${lesson.num}`] = true;
    }
  }

  function getMemorySummary(wordList) {
    const list = wordList || DB.ALL_WORDS;
    const now = Date.now();
    let easy = 0;
    let good = 0;
    let hard = 0;
    let forgot = 0;
    let unseen = 0;
    let due = 0;

    list.forEach((w) => {
      const st = state.wordFSRS[w.id];
      if (!st) {
        unseen++;
        return;
      }
      if (st.rating === "easy") easy++;
      else if (st.rating === "good") good++;
      else if (st.rating === "hard") hard++;
      else if (st.rating === "forgot") forgot++;
      if (!st.nextDue || st.nextDue <= now || st.rating === "forgot" || st.rating === "hard") {
        due++;
      }
    });

    const studied = easy + good + hard + forgot;
    const mastered = easy + good;
    return {
      total: list.length,
      studied,
      mastered,
      unseen,
      easy,
      good,
      hard,
      forgot,
      due
    };
  }

  function computeProgressPct(summary) {
    if (!summary || !summary.total) return 0;
    const weighted = summary.easy + summary.good + summary.hard * 0.4 + summary.forgot * 0.15;
    let pct = Math.round((weighted / summary.total) * 100);
    // Guarantee non-zero % as soon as the learner has studied at least 1 word
    if (summary.studied > 0 && pct === 0) pct = 1;
    return Math.min(100, pct);
  }

  function getDueWords(scope) {
    const list = scope === "lesson" ? getActiveLessonWords() : DB.ALL_WORDS;
    const now = Date.now();
    const due = list.filter((w) => {
      const st = state.wordFSRS[w.id];
      if (!st) return false;
      return st.rating === "forgot" || st.rating === "hard" || (st.nextDue && st.nextDue <= now);
    });
    if (due.length > 0) return due;
    return getActiveLessonWords();
  }

  function getHardWords() {
    return DB.ALL_WORDS.filter((w) => {
      const st = state.wordFSRS[w.id];
      return st && (st.rating === "forgot" || st.rating === "hard" || st.wrongCount >= 1);
    }).sort((a, b) => (state.wordFSRS[b.id]?.wrongCount || 0) - (state.wordFSRS[a.id]?.wrongCount || 0));
  }

  function getBookProgress(bookId) {
    const book = DB.getBook(bookId);
    const words = [];
    book.lessons.forEach((l) => l.vocab.forEach((w) => words.push(w)));
    const summary = getMemorySummary(words);
    const pct = computeProgressPct(summary);
    return { ...summary, pct };
  }

  function getLessonProgress(bookId, lessonNum) {
    const lesson = DB.getLesson(bookId, lessonNum);
    const summary = getMemorySummary(lesson.vocab);
    const pct = computeProgressPct(summary);
    return { ...summary, pct };
  }

  // Personal Notebooks
  function createNotebook(name) {
    const clean = (name || "").trim();
    if (!clean) return null;
    const nb = { id: "nb_" + Date.now(), name: clean, wordIds: [] };
    state.notebooks.push(nb);
    save();
    return nb;
  }

  function deleteNotebook(nbId) {
    if (state.notebooks.length <= 1) return;
    state.notebooks = state.notebooks.filter((n) => n.id !== nbId);
    save();
  }

  function toggleWordInNotebook(nbId, wordId) {
    const nb = state.notebooks.find((n) => n.id === nbId) || state.notebooks[0];
    if (!nb) return false;
    const idx = nb.wordIds.indexOf(wordId);
    if (idx >= 0) {
      nb.wordIds.splice(idx, 1);
      save();
      return false;
    }
    nb.wordIds.push(wordId);
    save();
    return true;
  }

  function isWordSavedAnywhere(wordId) {
    return state.notebooks.some((n) => n.wordIds.includes(wordId));
  }

  function toggleSavedGrammar(grammarId) {
    const idx = state.savedGrammarIds.indexOf(grammarId);
    if (idx >= 0) state.savedGrammarIds.splice(idx, 1);
    else state.savedGrammarIds.push(grammarId);
    save();
  }

  function toggleMasteredGrammar(grammarId) {
    const idx = state.masteredGrammarIds.indexOf(grammarId);
    if (idx >= 0) state.masteredGrammarIds.splice(idx, 1);
    else {
      state.masteredGrammarIds.push(grammarId);
      recordActivity(1, 4);
    }
    save();
  }

  function saveTopicPackToNotebook(packName, wordIds) {
    if (!packName || !Array.isArray(wordIds) || !wordIds.length) return null;
    let nb = state.notebooks.find((n) => n.name === packName);
    if (!nb) {
      nb = { id: "nb_topic_" + Date.now(), name: packName, wordIds: [] };
      state.notebooks.push(nb);
    }
    wordIds.forEach((wid) => {
      if (!nb.wordIds.includes(wid)) nb.wordIds.push(wid);
    });
    recordActivity(2, 5);
    save();
    return nb;
  }

  function addSearchHistory(queryStr) {
    const q = String(queryStr || "").trim();
    if (!q || q.length > 32) return;
    state.searchHistory = [q, ...state.searchHistory.filter((x) => x !== q)].slice(0, 12);
    save(true);
  }

  function saveCustomVideo(vidObj) {
    if (!vidObj || !vidObj.title || !Array.isArray(vidObj.lines) || !vidObj.lines.length) return null;
    const entry = {
      id: "vid_custom_" + Date.now(),
      category: "Tự tạo từ YouTube",
      tocfl: vidObj.tocfl || "Tùy chọn",
      views: "Bài của bạn",
      duration: `${vidObj.lines.length} câu`,
      bannerTag: "Bài học tự tạo",
      sceneEmoji: "🎬✨",
      ...vidObj
    };
    state.customVideos.unshift(entry);
    recordActivity(2, 10);
    save();
    return entry;
  }

  function deleteCustomVideo(vidId) {
    state.customVideos = state.customVideos.filter((v) => v.id !== vidId);
    save();
  }

  function addCommunityPost(postObj) {
    if (!postObj || !postObj.title || !postObj.body) return null;
    const lv = getLevelInfo();
    const entry = {
      id: "upost_" + Date.now(),
      author: state.learnerName || "Bạn (Học viên)",
      badge: `Lv${lv.lv} · ${lv.title}`,
      category: postObj.category || "Học tiếng Trung",
      time: "Vừa xong",
      pinned: false,
      title: postObj.title.trim(),
      body: postObj.body.trim(),
      likes: 1,
      comments: []
    };
    state.communityUserPosts.unshift(entry);
    recordActivity(1, 8);
    save();
    return entry;
  }

  function addCommunityComment(postId, text) {
    const clean = String(text || "").trim();
    if (!postId || !clean) return false;
    if (!Array.isArray(state.communityComments[postId])) {
      state.communityComments[postId] = [];
    }
    state.communityComments[postId].push({
      author: state.learnerName || "Bạn (Học viên)",
      text: clean
    });
    recordActivity(1, 3);
    save();
    return true;
  }

  function toggleLikePost(postId) {
    const idx = state.likedPostIds.indexOf(postId);
    if (idx >= 0) {
      state.likedPostIds.splice(idx, 1);
      save();
      return false;
    }
    state.likedPostIds.push(postId);
    save();
    return true;
  }

  function saveChallengeResult(chalId, answerZh, score) {
    if (!chalId) return;
    const isFirst = !state.completedChallenges[chalId];
    state.completedChallenges[chalId] = {
      zh: answerZh,
      score,
      date: new Date().toLocaleDateString("vi-VN")
    };
    recordActivity(2, isFirst ? 15 : 4);
    save();
  }

  function toggleShowZhuyin() {
    state.showZhuyin = !state.showZhuyin;
    save();
    return state.showZhuyin;
  }

  function setLearnerName(name) {
    const clean = String(name || "").trim();
    if (!clean) return;
    state.learnerName = clean.slice(0, 32);
    save();
  }

  function toggleMasteredRadical(radId) {
    const idx = state.masteredRadicals.indexOf(radId);
    if (idx >= 0) state.masteredRadicals.splice(idx, 1);
    else {
      state.masteredRadicals.push(radId);
      recordActivity(1, 3);
    }
    save();
  }

  function saveExamResult(entry) {
    state.examHistory.unshift({
      id: "exam_" + Date.now(),
      date: new Date().toLocaleDateString("vi-VN"),
      ...entry
    });
    state.examHistory = state.examHistory.slice(0, 20);
    recordActivity(5, 25);
    save();
  }

  function getWeeklyActivity() {
    const days = last7DayKeys();
    const dayLabels = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
    return days.map((key) => {
      const [y, m, d] = key.split("-").map(Number);
      const dt = new Date(y, m - 1, d);
      return {
        key,
        label: dayLabels[dt.getDay()],
        count: state.dailyActivity[key] || 0
      };
    });
  }

  function getLevelInfo() {
    const xp = state.xp || 0;
    const lv = Math.floor(xp / 100) + 1;
    const titles = ["Tân Sinh", "Chăm Học", "Cần Mẫn", "Tinh Tấn", "Tinh Thông", "Học Bá", "Kiện Tướng", "Cao Thủ", "Chuyên Gia"];
    const title = titles[Math.min(titles.length - 1, Math.floor((lv - 1) / 3))];
    return { lv, title, xp, nextLvXp: lv * 100, pct: xp % 100 };
  }

  // ==========================================================================
  // EXPORT / IMPORT BACKUP FILE (.JSON) & UTF-8 SYNC CODE
  // ==========================================================================
  function utf8ToBase64(str) {
    if (typeof TextEncoder !== "undefined" && typeof btoa === "function") {
      const bytes = new TextEncoder().encode(str);
      let bin = "";
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return btoa(bin);
    }
    if (typeof Buffer !== "undefined") {
      return Buffer.from(str, "utf8").toString("base64");
    }
    return btoa(unescape(encodeURIComponent(str)));
  }

  function base64ToUtf8(b64) {
    if (typeof TextDecoder !== "undefined" && typeof atob === "function") {
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder().decode(bytes);
    }
    if (typeof Buffer !== "undefined") {
      return Buffer.from(b64, "base64").toString("utf8");
    }
    return decodeURIComponent(escape(atob(b64)));
  }

  function exportBackupJSON() {
    const payload = {
      app: "繁體華語通",
      exportedAt: new Date().toISOString(),
      ...serializeState()
    };
    return JSON.stringify(payload, null, 2);
  }

  function exportSyncCode() {
    const compact = JSON.stringify(serializeState());
    return "TW4-" + utf8ToBase64(compact);
  }

  function importBackupData(rawInput, mode) {
    const clean = String(rawInput || "").trim();
    if (!clean) return { ok: false, error: "Dữ liệu sao lưu đang trống." };

    let parsed = null;
    try {
      if (clean.startsWith("TW4-")) {
        const jsonStr = base64ToUtf8(clean.slice(4).replace(/\s+/g, ""));
        parsed = JSON.parse(jsonStr);
      } else {
        parsed = JSON.parse(clean);
      }
    } catch (e) {
      return { ok: false, error: "Mã đồng bộ hoặc tệp JSON không hợp lệ. Hãy kiểm tra lại!" };
    }

    if (!parsed || typeof parsed !== "object" || (!parsed.wordFSRS && typeof parsed.xp !== "number")) {
      return { ok: false, error: "Không tìm thấy dữ liệu tiến độ học tập hợp lệ trong bản sao lưu." };
    }

    if (mode === "overwrite") {
      state.wordFSRS = {};
      state.completedLessons = {};
      state.lessonSkills = {};
      applyParsedState(parsed);
    } else {
      mergeParsedState(parsed);
    }
    checkLessonCompletion();
    save();
    const mem = getMemorySummary();
    return {
      ok: true,
      studied: mem.studied,
      mastered: mem.mastered,
      xp: state.xp
    };
  }

  function getStorageDiagnostics() {
    const mem = getMemorySummary();
    return {
      ...storageDiag,
      studiedWords: mem.studied,
      masteredWords: mem.mastered,
      xp: state.xp,
      streakDays: state.streakDays
    };
  }

  function onSave(fn) {
    if (typeof fn === "function") saveListeners.push(fn);
  }

  function onHydrate(fn) {
    if (typeof fn === "function") hydrateListeners.push(fn);
  }

  load();

  return {
    state,
    save,
    recordActivity,
    checkInToday,
    hasCheckedInToday,
    getActiveBook,
    getActiveLesson,
    setBookLesson,
    getActiveLessonWords,
    rateWordFSRS,
    promoteWordFromPractice,
    toggleWordMastered,
    markAllLessonWords,
    creditWordsInSentence,
    getLessonSkillState,
    recordLessonSkill,
    getMemorySummary,
    getDueWords,
    getHardWords,
    getBookProgress,
    getLessonProgress,
    createNotebook,
    deleteNotebook,
    toggleWordInNotebook,
    isWordSavedAnywhere,
    toggleSavedGrammar,
    toggleMasteredGrammar,
    saveTopicPackToNotebook,
    addSearchHistory,
    saveCustomVideo,
    deleteCustomVideo,
    addCommunityPost,
    addCommunityComment,
    toggleLikePost,
    saveChallengeResult,
    toggleShowZhuyin,
    setLearnerName,
    toggleMasteredRadical,
    saveExamResult,
    getWeeklyActivity,
    getLevelInfo,
    exportBackupJSON,
    exportSyncCode,
    importBackupData,
    getStorageDiagnostics,
    onSave,
    onHydrate
  };
})();
