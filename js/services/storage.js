/**
 * ============================================================================
 * SERVICE 1: UNIFIED LEARNING STATE & FSRS MEMORY STORE
 * Manages active textbook/lesson, Traditional/Simplified script mode,
 * FSRS spaced-repetition intervals, custom vocabulary notebooks,
 * saved grammar, mastered radicals, daily streak, XP & TOCFL exam history.
 * ============================================================================
 */
window.AppStore = (function () {
  "use strict";

  const STORAGE_KEY = "taiwan_chinese_platform_v4";
  const DB = window.PlatformDB;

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
    voiceGender: "male", // "male" (雲哲 Đài Loan AI) | "female" (曉臻 Đài Loan AI) | "duet"
    voiceRate: 1.0,
    customFemaleVoiceURI: "",
    customMaleVoiceURI: "",
    darkMode: false,

    // FSRS per-word memory map: id -> { rating: 'forgot'|'hard'|'good'|'easy', reps, intervalDays, nextDue, wrongCount, lastReviewed }
    wordFSRS: {},
    // Custom user notebooks
    notebooks: [
      { id: "nb_default", name: "Từ hay quên cần ôn kỹ", wordIds: [] }
    ],
    savedGrammarIds: [],
    masteredRadicals: [],
    completedLessons: {}, // "dd1_1": true

    // Gamification & Activity
    xp: 0,
    streakDays: 0,
    bestStreak: 0,
    lastCheckInDate: "",
    dailyActivity: {}, // "YYYY-MM-DD": count of reviewed items

    // TOCFL Mock Exam History
    examHistory: [], // [{ id, date, mode, band, skill, listenScore, readScore, totalScore, level, correct, total }]

    // Session stats
    stats: {
      speakScores: [],
      quizRight: 0,
      quizTotal: 0
    }
  };

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const p = JSON.parse(raw);
      if (p.activeBookId && DB.getBook(p.activeBookId)) state.activeBookId = p.activeBookId;
      if (p.activeLessonNum) state.activeLessonNum = Number(p.activeLessonNum) || 1;
      if (p.scriptMode === "tc" || p.scriptMode === "sc") state.scriptMode = p.scriptMode;
      if (p.voiceGender) state.voiceGender = p.voiceGender;
      if (typeof p.voiceRate === "number") state.voiceRate = p.voiceRate;
      if (typeof p.customFemaleVoiceURI === "string") state.customFemaleVoiceURI = p.customFemaleVoiceURI;
      if (typeof p.customMaleVoiceURI === "string") state.customMaleVoiceURI = p.customMaleVoiceURI;
      if (typeof p.darkMode === "boolean") state.darkMode = p.darkMode;
      if (p.wordFSRS && typeof p.wordFSRS === "object") state.wordFSRS = p.wordFSRS;
      if (Array.isArray(p.notebooks) && p.notebooks.length) state.notebooks = p.notebooks;
      if (Array.isArray(p.savedGrammarIds)) state.savedGrammarIds = p.savedGrammarIds;
      if (Array.isArray(p.masteredRadicals)) state.masteredRadicals = p.masteredRadicals;
      if (p.completedLessons && typeof p.completedLessons === "object") state.completedLessons = p.completedLessons;
      if (typeof p.xp === "number") state.xp = p.xp;
      if (typeof p.streakDays === "number") state.streakDays = p.streakDays;
      if (typeof p.bestStreak === "number") state.bestStreak = p.bestStreak;
      if (p.lastCheckInDate) state.lastCheckInDate = p.lastCheckInDate;
      if (p.dailyActivity && typeof p.dailyActivity === "object") state.dailyActivity = p.dailyActivity;
      if (Array.isArray(p.examHistory)) state.examHistory = p.examHistory;
    } catch (e) {}
  }

  function save() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          activeBookId: state.activeBookId,
          activeLessonNum: state.activeLessonNum,
          scriptMode: state.scriptMode,
          voiceGender: state.voiceGender,
          voiceRate: state.voiceRate,
          customFemaleVoiceURI: state.customFemaleVoiceURI,
          customMaleVoiceURI: state.customMaleVoiceURI,
          darkMode: state.darkMode,
          wordFSRS: state.wordFSRS,
          notebooks: state.notebooks,
          savedGrammarIds: state.savedGrammarIds,
          masteredRadicals: state.masteredRadicals,
          completedLessons: state.completedLessons,
          xp: state.xp,
          streakDays: state.streakDays,
          bestStreak: state.bestStreak,
          lastCheckInDate: state.lastCheckInDate,
          dailyActivity: state.dailyActivity,
          examHistory: state.examHistory
        })
      );
    } catch (e) {}
  }

  function recordActivity(amount = 1, xpDelta = 2) {
    const tk = todayKey();
    state.dailyActivity[tk] = (state.dailyActivity[tk] || 0) + amount;
    state.xp += xpDelta;
    if (state.lastCheckInDate !== tk) {
      // Auto increment streak on first activity of the day
      const yesterday = new Date(Date.now() - 86400000);
      const yk = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;
      if (state.lastCheckInDate === yk) {
        state.streakDays += 1;
      } else if (!state.lastCheckInDate) {
        state.streakDays = 1;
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
    return {
      total: list.length,
      studied,
      unseen,
      easy,
      good,
      hard,
      forgot,
      due
    };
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
    // Fallback to current lesson words so review is never empty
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
    const pct = words.length ? Math.round(((summary.good + summary.easy) / words.length) * 100) : 0;
    return { ...summary, pct };
  }

  function getLessonProgress(bookId, lessonNum) {
    const lesson = DB.getLesson(bookId, lessonNum);
    const summary = getMemorySummary(lesson.vocab);
    const pct = lesson.vocab.length ? Math.round(((summary.good + summary.easy) / lesson.vocab.length) * 100) : 0;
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
    const titles = ["Tân Sinh", "Học Viên", "Tinh Thông", "Học Bá", "Kiện Tướng", "Cao Thủ", "Chuyên Gia"];
    const title = titles[Math.min(titles.length - 1, Math.floor((lv - 1) / 3))];
    return { lv, title, xp, nextLvXp: lv * 100, pct: xp % 100 };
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
    toggleMasteredRadical,
    saveExamResult,
    getWeeklyActivity,
    getLevelInfo
  };
})();
