/**
 * ============================================================================
 * MAIN APPLICATION CONTROLLER — 繁體華語通
 * Taiwanese Traditional Chinese & TOCFL Learning Platform
 * Views: home | books | memory | practice | tocfl | calculator | dictionary
 *        | grammar | radicals | classifiers
 * ============================================================================
 */
window.App = (function () {
  "use strict";

  const DB = window.PlatformDB;
  const TW = window.TaiwanFeaturesDB;
  const Store = window.AppStore;
  const Voice = window.VoiceService;
  const Practice = window.PracticeStudio;
  const TViews = window.TaiwanViews;

  const st = {
    view: "home",
    globalSearchQuery: "",

    // Books catalog state
    booksSeries: "all",
    booksBand: "all",
    booksSelectedId: Store.state.activeBookId || "dd1",

    // Memory station state
    memoryScope: "all", // "all" | "lesson"

    // TOCFL Mock Exam configuration & live exam state
    examCfg: {
      mode: "cat", // "cat" | "quick" | "band"
      band: "A", // "A" | "B" | "C" | "ALL"
      skill: "both", // "both" | "listening" | "reading"
      script: "tc", // "tc" | "sc"
      style: "exam" // "exam" (Thi thật) | "tutor" (Ôn từng câu - giải thích ngay)
    },
    exam: null,
    examPlayingAudio: false,

    // SC-TOP Score Calculator state
    calcListen: 420,
    calcRead: 450,

    // Dictionary & Notebooks state
    dictTab: "search", // "search" | "notebooks" | "tocfl" | "topics"
    dictQuery: "",
    dictTocfl: "A1",
    dictTopicId: "factory",
    dictLimit: 48,
    notebookModalWordId: null,

    // Grammar Library state
    gramTab: "top", // "top" | "tocfl" | "book" | "saved"
    gramMode: "list", // "list" | "flashcard" | "cloze"
    gramCardIdx: 0,
    gramCardFlipped: false,
    gramClozeIdx: 0,
    gramClozePicked: null,
    gramQuery: "",
    gramTocfl: "all",
    gramBook: "all",

    // Radicals Top 50 state
    radTab: "learn", // "learn" | "write" | "quiz"
    radSelectedId: (DB.RADICALS_50[0] && DB.RADICALS_50[0].id) || "rad_1",
    radQuery: "",
    radWriteGuide: true,
    radWriteStrokes: 0,
    radWriteDrawing: false,
    radWriteLastPt: null,
    radQuiz: null,

    // Classifiers Top 30 state
    clfFilter: "all", // "all" | "noun" | "verb"
    clfQuery: "",
    clfQuizActive: false,
    clfQuiz: null
  };

  // ==========================================================================
  // HELPERS
  // ==========================================================================
  function el(id) {
    return document.getElementById(id);
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escJs(str) {
    return String(str || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'");
  }

  function fmt(zh, scriptOverride) {
    return DB.formatScript(zh || "", scriptOverride || Store.state.scriptMode);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  function stripToneSearch(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function stopExamTimer() {
    if (st.exam && st.exam.timerId) {
      clearInterval(st.exam.timerId);
      st.exam.timerId = null;
    }
    st.examPlayingAudio = false;
  }

  // ==========================================================================
  // SHELL SYNC: TOPBAR, DROPDOWNS, SIDEBAR HIGHLIGHTS, THEME
  // ==========================================================================
  function syncBookLessonDropdowns() {
    const bSel = el("global-book-select");
    const lSel = el("global-lesson-select");
    const activeBook = Store.getActiveBook();
    const activeLesson = Store.getActiveLesson();

    if (bSel) {
      bSel.innerHTML = DB.TEXTBOOKS.map(
        (b) =>
          `<option value="${esc(b.id)}" ${b.id === activeBook.id ? "selected" : ""}>${esc(b.title)} (${esc(b.tocflBand)})</option>`
      ).join("");
    }
    if (lSel) {
      lSel.innerHTML = activeBook.lessons
        .map(
          (l) =>
            `<option value="${l.num}" ${l.num === activeLesson.num ? "selected" : ""}>Bài ${l.num}: ${esc(fmt(l.titleZh))} — ${esc(l.titleVi)}</option>`
        )
        .join("");
    }
  }

  function syncTopBar() {
    syncBookLessonDropdowns();

    const scriptBtn = el("top-script-btn");
    if (scriptBtn) {
      if (Store.state.scriptMode === "tc") {
        scriptBtn.textContent = "繁體 Phồn thể";
        scriptBtn.className = "pill-btn pill-primary";
      } else {
        scriptBtn.textContent = "简体 Giản thể";
        scriptBtn.className = "pill-btn pill-jade";
      }
    }

    const voiceBtn = el("top-voice-btn");
    if (voiceBtn) {
      const g = Store.state.voiceGender;
      voiceBtn.textContent =
        g === "male" ? "👨 Nam (雲希 HD)" : g === "duet" ? "👥 Song thanh HD" : "👩 Nữ (曉臻 Đài Loan)";
    }

    const streakBtn = el("top-streak-btn");
    if (streakBtn) {
      streakBtn.textContent = `🔥 ${Store.state.streakDays} ngày • ${Store.state.xp} XP`;
    }

    const backupBtn = el("top-backup-btn");
    if (backupBtn && Store.getStorageDiagnostics) {
      const d = Store.getStorageDiagnostics();
      if (d.localStorageOk || d.indexedDBOk) {
        backupBtn.textContent = d.studiedWords > 0 ? `💾 Đã lưu (${d.studiedWords} từ)` : "💾 Đã lưu";
        backupBtn.className = "pill-btn pill-jade";
      } else {
        backupBtn.textContent = "⚠️ Bấm sao lưu";
        backupBtn.className = "pill-btn pill-amber";
      }
    }

    const dueBadge = el("nav-due-badge");
    if (dueBadge) {
      const mem = Store.getMemorySummary();
      dueBadge.textContent = String(mem.due);
    }
  }

  function syncNavHighlight() {
    document.querySelectorAll(".nav-item").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".mobile-tab").forEach((b) => b.classList.remove("active"));

    if (st.view === "practice") {
      const pTab = Practice.getTab();
      const target = el(`nav-p-${pTab}`);
      if (target) target.classList.add("active");
      const mTab = el("mnav-books");
      if (mTab) mTab.classList.add("active");
    } else {
      const target = el(`nav-${st.view}`);
      if (target) target.classList.add("active");
      const mMap = {
        home: "mnav-home",
        books: "mnav-books",
        shadowing: "mnav-shadowing",
        translate: "mnav-dictionary",
        pinyin: "mnav-dictionary",
        community: "mnav-home",
        memory: "mnav-home",
        tocfl: "mnav-tocfl",
        calculator: "mnav-tocfl",
        dictionary: "mnav-dictionary",
        grammar: "mnav-dictionary",
        radicals: "mnav-dictionary",
        classifiers: "mnav-dictionary"
      };
      const mTab = el(mMap[st.view] || "mnav-home");
      if (mTab) mTab.classList.add("active");
    }
  }

  // ==========================================================================
  // GLOBAL SMART SEARCH BAR (SHORTCUT: /)
  // ==========================================================================
  const HOT_SEARCH_KEYWORDS = ["珍珠奶茶", "微糖", "領包裹", "加班", "居留證", "請問", "捷運", "臭豆腐"];

  function renderGlobalSearchPopover() {
    const pop = el("global-search-popover");
    if (!pop) return;
    const raw = (st.globalSearchQuery || "").trim();

    if (!raw) {
      const hist = Store.state.searchHistory || [];
      pop.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong style="font-size:12px;color:var(--text-muted);text-transform:uppercase;">🔥 Từ khóa hot &amp; Lịch sử tra nhanh</strong>
          <button onclick="App.closeGlobalSearch()" class="tag">✕</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
          ${[...hist, ...HOT_SEARCH_KEYWORDS.filter((k) => !hist.includes(k))]
            .slice(0, 10)
            .map(
              (kw) =>
                `<button onclick="App.pickGlobalSearchKeyword('${escJs(kw)}')" class="tag tag-ocean hanzi">${esc(fmt(kw))}</button>`
            )
            .join("")}
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;padding-top:8px;border-top:1px solid var(--border);">
          <button onclick="App.closeGlobalSearch(); App.go('dictionary')" class="tag">📖 Mở Từ điển đầy đủ</button>
          <button onclick="App.closeGlobalSearch(); App.go('translate')" class="tag tag-primary">🌐 Dịch &amp; Đọc Ruby Pinyin</button>
        </div>
      `;
      pop.classList.remove("hidden");
      return;
    }

    const qNorm = stripToneSearch(raw);
    const qTc = DB.toTraditional(raw);
    const matches = DB.ALL_WORDS.filter(
      (w) =>
        w.hz.includes(raw) ||
        w.hz.includes(qTc) ||
        DB.toSimplified(w.hz).includes(raw) ||
        stripToneSearch(w.py).includes(qNorm) ||
        stripToneSearch(w.vi).includes(qNorm) ||
        (w.zy && w.zy.includes(raw))
    ).slice(0, 7);

    pop.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <span style="font-size:12px;font-weight:800;color:var(--text-muted);">Kết quả tra thông minh cho "${esc(raw)}"</span>
        <button onclick="App.closeGlobalSearch()" class="tag">✕</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:8px;">
        ${
          matches.length
            ? matches
                .map((w) => {
                  const zy = w.zy || (DB.pinyinToZhuyin ? DB.pinyinToZhuyin(w.py) : "");
                  return `
                  <div class="card-compact" style="padding:8px 10px;display:flex;align-items:center;justify-content:space-between;gap:8px;">
                    <div style="min-width:0;cursor:pointer;" onclick="App.inspectGlobalSearchWord('${escJs(w.hz)}')">
                      <div>
                        <b class="hanzi" style="font-size:18px;color:var(--primary);">${esc(fmt(w.hz))}</b>
                        <span style="font-size:13px;font-weight:700;margin-left:5px;">${esc(w.py)}</span>
                        ${zy ? `<span class="hanzi" style="font-size:11.5px;color:var(--ocean);margin-left:5px;">${esc(zy)}</span>` : ""}
                      </div>
                      <div style="font-size:12.5px;color:var(--text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(w.vi)}</div>
                    </div>
                    <div style="display:flex;gap:4px;flex-shrink:0;">
                      <button onclick="VoiceService.speak('${escJs(w.hz)}')" class="tag tag-primary">🔊</button>
                      <button onclick="App.inspectGlobalSearchWord('${escJs(w.hz)}')" class="tag">3 VD</button>
                    </div>
                  </div>`;
                })
                .join("")
            : `<div style="font-size:12.5px;color:var(--text-muted);padding:6px;">Không khớp từ đơn có sẵn — bấm nút bên dưới để dịch &amp; gắn Ruby Pinyin cho cả câu!</div>`
        }
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;padding-top:8px;border-top:1px solid var(--border);">
        <button onclick="App.jumpGlobalSearchToTranslate()" class="btn btn-sm btn-primary" style="flex:1;">🌐 Dịch &amp; Gắn Ruby Pinyin câu này</button>
        <button onclick="App.jumpGlobalSearchToDict()" class="btn btn-sm btn-outline">📖 Xem trong Từ điển</button>
      </div>
    `;
    pop.classList.remove("hidden");
  }

  function onGlobalSearchFocus() {
    renderGlobalSearchPopover();
  }

  function onGlobalSearchInput(val) {
    st.globalSearchQuery = val || "";
    renderGlobalSearchPopover();
  }

  function closeGlobalSearch() {
    const pop = el("global-search-popover");
    if (pop) pop.classList.add("hidden");
  }

  function pickGlobalSearchKeyword(kw) {
    st.globalSearchQuery = kw;
    const inp = el("global-smart-search");
    if (inp) inp.value = kw;
    if (Store.addSearchHistory) Store.addSearchHistory(kw);
    renderGlobalSearchPopover();
  }

  function inspectGlobalSearchWord(hz) {
    if (Store.addSearchHistory) Store.addSearchHistory(hz);
    closeGlobalSearch();
    openExamplesModal(hz);
  }

  function jumpGlobalSearchToTranslate() {
    const q = (st.globalSearchQuery || "").trim();
    if (q && Store.addSearchHistory) Store.addSearchHistory(q);
    closeGlobalSearch();
    if (TViews && TViews.openTranslatorWithText) {
      TViews.openTranslatorWithText(q);
    } else {
      go("translate");
    }
  }

  function jumpGlobalSearchToDict() {
    const q = (st.globalSearchQuery || "").trim();
    if (q && Store.addSearchHistory) Store.addSearchHistory(q);
    closeGlobalSearch();
    st.dictTab = "search";
    st.dictQuery = q;
    go("dictionary");
  }

  function applyTheme() {
    document.documentElement.classList.toggle("dark", !!Store.state.darkMode);
  }

  function toggleTheme() {
    Store.state.darkMode = !Store.state.darkMode;
    Store.save();
    applyTheme();
  }

  function toggleScriptMode() {
    Voice.playEffect("pop");
    Store.state.scriptMode = Store.state.scriptMode === "tc" ? "sc" : "tc";
    Store.save();
    syncTopBar();
    renderCurrentView();
  }

  function cycleVoiceGender() {
    Voice.playEffect("pop");
    const order = ["female", "male", "duet"];
    const next = order[(order.indexOf(Store.state.voiceGender) + 1) % order.length];
    Store.state.voiceGender = next;
    Store.save();
    syncTopBar();
  }

  function toggleMobileSidebar(force) {
    const sb = el("app-sidebar");
    const bd = el("mobile-sidebar-backdrop");
    if (!sb) return;
    const willOpen = typeof force === "boolean" ? force : !sb.classList.contains("mobile-open");
    sb.classList.toggle("mobile-open", willOpen);
    if (bd) bd.classList.toggle("hidden", !willOpen);
  }

  // ==========================================================================
  // NAVIGATION & BOOK/LESSON SWITCHING
  // ==========================================================================
  function go(view) {
    if (st.view === "practice" && view !== "practice") Practice.stopTimers();
    if (st.view === "tocfl" && view !== "tocfl") {
      Voice.stopAll();
      st.examPlayingAudio = false;
    }
    if (st.view === "shadowing" && view !== "shadowing") {
      Voice.stopAll();
    }
    closeGlobalSearch();
    st.view = view;
    if (view === "books") st.booksSelectedId = Store.state.activeBookId;
    toggleMobileSidebar(false);
    syncNavHighlight();
    syncTopBar();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goPractice(tab) {
    Voice.stopAll();
    closeGlobalSearch();
    st.view = "practice";
    toggleMobileSidebar(false);
    Practice.setTab(tab || "flashcard");
    syncNavHighlight();
    syncTopBar();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleBookSelect(bookId) {
    Store.setBookLesson(bookId, 1);
    st.booksSelectedId = bookId;
    Practice.onContextChanged();
    syncTopBar();
    renderCurrentView();
  }

  function handleLessonSelect(lessonNum) {
    Store.setBookLesson(Store.state.activeBookId, Number(lessonNum));
    Practice.onContextChanged();
    syncTopBar();
    renderCurrentView();
  }

  function openBookLesson(bookId, lessonNum, practiceTab) {
    Store.setBookLesson(bookId, Number(lessonNum));
    st.booksSelectedId = bookId;
    Practice.onContextChanged();
    syncTopBar();
    goPractice(practiceTab || "vocab");
  }

  function launchCustomDeckPractice(words, title, tab) {
    if (!words || !words.length) return;
    Practice.setCustomDeck(words, title);
    goPractice(tab || "flashcard");
  }

  function openTaiwanTopicPack(packId, autoFlashcard) {
    st.dictTab = "topics";
    st.dictTopicId = packId;
    if (autoFlashcard && TW) {
      const pack = TW.TAIWAN_TOPIC_PACKS.find((p) => p.id === packId);
      if (pack && pack.words.length) {
        launchCustomDeckPractice(pack.words, `Chủ đề Đài Loan: ${pack.shortName}`, "flashcard");
        return;
      }
    }
    go("dictionary");
  }

  function renderCurrentView() {
    if (st.view === "practice") {
      Practice.render();
      return;
    }
    const main = el("app-main");
    if (!main) return;
    if (st.view === "home") renderHome(main);
    else if (st.view === "books") renderBooks(main);
    else if (st.view === "pinyin" && TViews) TViews.renderPinyinStudio(main);
    else if (st.view === "translate" && TViews) TViews.renderTranslateStudio(main);
    else if (st.view === "shadowing" && TViews) TViews.renderVideoShadowing(main);
    else if (st.view === "community" && TViews) TViews.renderCommunityAndBlog(main);
    else if (st.view === "memory") renderMemory(main);
    else if (st.view === "tocfl") renderTocfl(main);
    else if (st.view === "calculator") renderCalculator(main);
    else if (st.view === "dictionary") renderDictionary(main);
    else if (st.view === "grammar") renderGrammar(main);
    else if (st.view === "radicals") renderRadicals(main);
    else if (st.view === "classifiers") renderClassifiers(main);
    else renderHome(main);
  }

  // ==========================================================================
  // VIEW 1: HOME DASHBOARD (zh.taiwandiary.vn Full Ecosystem)
  // ==========================================================================
  function buildWeeklyChartHTML(activity) {
    const maxVal = Math.max(5, ...activity.map((d) => d.count));
    return `
      <div class="bar-chart-7d">
        ${activity
          .map((d) => {
            const pct = Math.max(8, Math.round((d.count / maxVal) * 100));
            return `
              <div class="bar-col" title="${esc(d.key)}: ${d.count} lượt ôn">
                <span style="font-size:11px;font-weight:700;color:var(--text-muted);">${d.count}</span>
                <div class="bar-stick" style="height:${pct}%;opacity:${d.count > 0 ? "1" : "0.22"};"></div>
                <span style="font-size:11px;font-weight:700;color:var(--text-secondary);">${esc(d.label)}</span>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function renderHome(main) {
    const book = Store.getActiveBook();
    const lesson = Store.getActiveLesson();
    const lessonProg = Store.getLessonProgress(book.id, lesson.num);
    const mem = Store.getMemorySummary();
    const lv = Store.getLevelInfo();
    const checkedIn = Store.hasCheckedInToday();
    const weekly = Store.getWeeklyActivity();
    const totalLessons = DB.TEXTBOOKS.reduce((s, b) => s + b.lessons.length, 0);
    const topicPacks = (TW && TW.TAIWAN_TOPIC_PACKS) || [];
    const videos = (TW && TW.VIDEO_SHADOWING_LIBRARY) || [];

    const modes = [
      { icon: "ㄅ", title: "Pinyin & Chú âm ㄅㄆㄇㄈ", desc: "Bài giảng 404 âm, biến điệu & máy ghép âm", fn: "App.go('pinyin')", isHanzi: true },
      { icon: "🎬", title: "Video Shadowing Đài Bắc", desc: "Phụ đề Ruby 1:1, che chữ & dán link YouTube", fn: "App.go('shadowing')" },
      { icon: "🌐", title: "Dịch & Đọc Ruby Pinyin", desc: "Dịch Trung ⟷ Việt gắn Pinyin/ㄅㄆㄇㄈ từng chữ", fn: "App.go('translate')" },
      { icon: "🗂️", title: "Flashcard FSRS", desc: "Lặp lại ngắt quãng & Tự che Pinyin/Nghĩa", fn: "App.goPractice('flashcard')" },
      { icon: "💬", title: "Hội thoại Karaoke", desc: "Giọng Nữ/Nam zh-TW + Đọc hiểu nhanh", fn: "App.goPractice('dialogue')" },
      { icon: "📐", title: "Ngữ pháp & Cloze Quiz", desc: "Công thức theo bài, Flashcard 3D & Điền từ", fn: "App.goPractice('grammar')" },
      { icon: "✍️", title: "Luyện viết 米字格", desc: "Gõ trí nhớ & Tập viết ô Mễ Tự Cách", fn: "App.goPractice('writing')" },
      { icon: "🎧", title: "Chép chính tả", desc: "Nghe hội thoại ghép thẻ hoặc gõ câu", fn: "App.goPractice('dictation')" },
      { icon: "🀄", title: "Ghép thẻ thuần Hán", desc: "Hán tự ⟷ Pinyin (6/8/10 cặp + Combo)", fn: "App.goPractice('quiz')" },
      { icon: "🏆", title: "Thi thử TOCFL IRT", desc: "CAT 25', Đề Band A/B/C & Ôn bẫy từng câu", fn: "App.go('tocfl')" },
      { icon: "📖", title: "Từ điển & 8 Chủ đề Đài", desc: "Công xưởng, Trà sữa, 7-11, Thuê nhà, ARC", fn: "App.go('dictionary')" },
      { icon: "🌏", title: "Cộng đồng & Bảng vàng", desc: "Thử thách dịch câu mỗi ngày & Blog TOCFL", fn: "App.go('community')" }
    ];

    main.innerHTML = `
      <div class="home-grid">
        <!-- LEFT MAIN COLUMN -->
        <div>
          <section class="hero-banner">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
              <span style="font-size:12px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;background:rgba(255,255,255,0.18);padding:4px 10px;border-radius:99px;">
                🇹🇼 Đang học: ${esc(book.title)} • ${esc(book.tocflBand)}
              </span>
              <span style="font-size:12.5px;font-weight:700;opacity:0.92;">
                ${DB.TEXTBOOKS.length} giáo trình • ${totalLessons} bài học • ${DB.ALL_WORDS.length}+ từ Phồn thể có ㄅㄆㄇㄈ
              </span>
            </div>

            <div>
              <h1 style="font-size:24px;font-weight:900;line-height:1.25;">
                Bài ${lesson.num}: <span class="hanzi">${esc(fmt(lesson.titleZh))}</span> — ${esc(lesson.titleVi)}
              </h1>
              <p style="font-size:14px;opacity:0.92;margin-top:4px;">
                Chủ đề: ${esc(lesson.topic)} • ${lesson.vocab.length} từ vựng • ${lesson.dialogue.length} câu hội thoại • Tiến độ bài: <strong>${lessonProg.pct}%</strong>
              </p>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:4px;">
              <button onclick="App.goPractice('flashcard')" class="btn btn-white">🗂️ Tiếp tục học Bài ${lesson.num}</button>
              <button onclick="App.go('shadowing')" class="btn btn-ghost-white">🎬 Video Shadowing</button>
              <button onclick="App.go('pinyin')" class="btn btn-ghost-white">ㄅ Học Pinyin &amp; ㄅㄆㄇㄈ</button>
              <button onclick="App.go('tocfl')" class="btn btn-ghost-white">🏆 Thi thử TOCFL</button>
            </div>
          </section>

          <!-- NEW: 8 PRACTICAL TAIWAN LIFE & WORK TOPIC PACKS -->
          <div class="section-heading">
            <h3>🇹🇼 Từ Vựng Theo Chủ Đề Thực Tế Đài Loan (Có Pinyin Câu Ví Dụ &amp; ㄅㄆㄇㄈ)</h3>
            <button onclick="App.setDictTab('topics'); App.go('dictionary')" class="btn btn-sm btn-outline">Xem tất cả chủ đề ➔</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:10px;margin-bottom:20px;">
            ${topicPacks
              .map(
                (p) => `
              <div onclick="App.openTaiwanTopicPack('${escJs(p.id)}', false)" class="card-compact" style="cursor:pointer;display:flex;flex-direction:column;gap:5px;">
                <div style="display:flex;align-items:center;justify-content:space-between;">
                  <span style="font-size:22px;">${p.icon}</span>
                  <span class="tag tag-amber">${p.words.length} từ • ${esc(p.badge)}</span>
                </div>
                <strong style="font-size:14px;">${esc(p.shortName)}</strong>
                <div style="font-size:12px;color:var(--text-muted);line-height:1.4;">${esc(p.desc)}</div>
              </div>`
              )
              .join("")}
          </div>

          <!-- NEW: VIDEO SHADOWING HIGHLIGHTS -->
          <div class="section-heading">
            <h3>🎬 Luyện Nghe Nhại Giọng Đài Bắc (Video Shadowing &amp; YouTube)</h3>
            <button onclick="App.go('shadowing')" class="btn btn-sm btn-outline">Mở phòng Shadowing ➔</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;margin-bottom:20px;">
            ${videos
              .slice(0, 3)
              .map(
                (v) => `
              <div onclick="TaiwanViews.selectVideo('${escJs(v.id)}'); App.go('shadowing')" class="card-compact" style="cursor:pointer;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
                  <span class="tag tag-ocean">${esc(v.tocfl)}</span>
                  <span style="font-size:11.5px;color:var(--text-muted);">👁️ ${esc(v.views)}</span>
                </div>
                <div style="font-size:14px;font-weight:800;line-height:1.35;margin-bottom:4px;">${v.sceneEmoji || "🎬"} ${esc(v.title)}</div>
                <div style="font-size:12px;color:var(--primary);font-weight:700;">Ruby Pinyin 1:1 • Che mặt chữ ➔</div>
              </div>`
              )
              .join("")}
          </div>

          <div class="section-heading">
            <h3>📚 Lộ Trình ${DB.TEXTBOOKS.length} Giáo Trình Phồn Thể Chuẩn Đài Loan</h3>
            <button onclick="App.go('books')" class="btn btn-sm btn-outline">Xem đủ ${totalLessons} bài học ➔</button>
          </div>

          <div class="books-grid">
            ${DB.TEXTBOOKS.slice(0, 6).map((b) => {
              const prog = Store.getBookProgress(b.id);
              const isAct = b.id === book.id;
              return `
                <div onclick="App.openBookCatalog('${escJs(b.id)}')" class="book-card ${isAct ? "active-book" : ""}">
                  <div style="display:flex;align-items:flex-start;gap:12px;">
                    <div class="book-spine" style="background:${esc(b.color)};">${esc(b.seriesZh.slice(0, 1))}</div>
                    <div style="min-width:0;flex:1;">
                      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:2px;">
                        <span class="tag tag-ocean">${esc(b.tocflBand)}</span>
                        ${b.badge ? `<span class="tag tag-amber">${esc(b.badge)}</span>` : ""}
                      </div>
                      <div style="font-size:15.5px;font-weight:800;line-height:1.25;">${esc(b.title)}</div>
                      <div class="hanzi" style="font-size:13px;color:var(--text-secondary);font-weight:600;">${esc(fmt(b.titleZh))}</div>
                    </div>
                  </div>
                  <div style="font-size:12.5px;color:var(--text-muted);line-height:1.45;">${esc(b.subtitle)}</div>
                  <div>
                    <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;margin-bottom:4px;">
                      <span>${b.lessons.length} bài • ${prog.studied > 0 ? `${prog.studied}/${prog.total} đã học` : `${prog.total} từ`}</span>
                      <span style="color:var(--jade);">${prog.pct}% thuộc</span>
                    </div>
                    <div class="progress-track"><div class="progress-fill" style="width:${prog.pct}%;background:${esc(b.color)};"></div></div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>

          <div class="section-heading">
            <h3>⚡ 12 Chế Độ Học, Dịch Thuật &amp; Thi Thử Toàn Diện</h3>
          </div>

          <div class="modes-grid">
            ${modes
              .map(
                (m) => `
                <button onclick="${m.fn}" class="mode-tile">
                  <span style="font-size:22px;font-weight:900;line-height:1.1;" class="${m.isHanzi ? "hanzi" : ""}">${m.icon}</span>
                  <span style="font-size:13.5px;font-weight:800;color:var(--text);">${esc(m.title)}</span>
                  <span style="font-size:12px;color:var(--text-muted);line-height:1.4;">${esc(m.desc)}</span>
                </button>
              `
              )
              .join("")}
          </div>
        </div>

        <!-- RIGHT PERSONAL PROFILE SIDEBAR -->
        <aside style="display:flex;flex-direction:column;gap:14px;">
          <div class="card" style="padding:18px 20px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
              <div>
                <div style="font-size:12px;font-weight:800;color:var(--text-muted);text-transform:uppercase;">Hồ sơ học tập</div>
                <div style="font-size:18px;font-weight:900;">Lv.${lv.lv} • ${esc(lv.title)}</div>
              </div>
              <span class="tag tag-amber" style="font-size:13px;">🔥 ${Store.state.streakDays} ngày</span>
            </div>

            <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;color:var(--text-secondary);margin-bottom:5px;">
              <span>${lv.xp} XP</span>
              <span>Cấp tiếp: ${lv.nextLvXp} XP</span>
            </div>
            <div class="progress-track" style="margin-bottom:14px;">
              <div class="progress-fill" style="width:${lv.pct}%;background:var(--primary);"></div>
            </div>

            <button onclick="App.doCheckIn()" ${checkedIn ? "disabled" : ""} class="btn ${checkedIn ? "btn-subtle" : "btn-primary"}" style="width:100%;margin-bottom:8px;">
              ${checkedIn ? "✅ Đã điểm danh hôm nay" : "✨ Điểm danh hàng ngày (+5 XP)"}
            </button>

            <button onclick="App.openBackupModal()" class="btn btn-sm btn-outline" style="width:100%;margin-bottom:12px;">
              💾 Sao lưu &amp; Đồng bộ tiến độ
            </button>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <div class="card-compact" style="background:var(--bg-subtle);text-align:center;padding:10px;">
                <div style="font-size:20px;font-weight:900;color:var(--jade);">${mem.easy + mem.good}</div>
                <div style="font-size:11.5px;font-weight:700;color:var(--text-muted);">Từ đã nhớ (${mem.studied} đã học)</div>
              </div>
              <div class="card-compact" style="background:var(--bg-subtle);text-align:center;padding:10px;">
                <div style="font-size:20px;font-weight:900;color:var(--primary);">${mem.due}</div>
                <div style="font-size:11.5px;font-weight:700;color:var(--text-muted);">Cần ôn FSRS</div>
              </div>
            </div>
          </div>

          <!-- Daily Taiwan Translation Challenge Quick Card -->
          <div class="card" style="padding:16px 18px;background:var(--amber-soft);border-color:var(--amber-border);">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <strong style="font-size:13.5px;color:var(--amber);">🔥 Thử thách dịch câu Đài Loan</strong>
              <span class="tag tag-amber">+15 XP</span>
            </div>
            <div style="font-size:13px;font-weight:700;margin-bottom:8px;">"Cho mình 1 ly trà sữa trân châu, 30% đường, ít đá, mang về nhé!"</div>
            <button onclick="App.go('community')" class="btn btn-sm btn-primary" style="width:100%;">Thử dịch &amp; Đua Top ngay ➔</button>
          </div>

          <div class="card" style="padding:18px 20px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
              <strong style="font-size:14px;">📈 Nhịp học 7 ngày qua</strong>
              <span style="font-size:11.5px;color:var(--text-muted);font-weight:700;">Kỷ lục: ${Store.state.bestStreak}d</span>
            </div>
            ${buildWeeklyChartHTML(weekly)}
          </div>

          <div class="card" style="padding:18px 20px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
              <strong style="font-size:14px;">🏆 Thi thử TOCFL gần đây</strong>
              <button onclick="App.go('tocfl')" style="font-size:12px;font-weight:800;color:var(--primary);">Thi mới ➔</button>
            </div>
            ${
              Store.state.examHistory.length
                ? Store.state.examHistory
                    .slice(0, 3)
                    .map(
                      (ex) => `
                      <div class="card-compact" style="background:var(--bg-subtle);padding:10px 12px;margin-bottom:8px;">
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                          <span style="font-size:12.5px;font-weight:800;">${esc(ex.mode === "cat" ? "CAT IRT 25'" : "Band " + ex.band)}</span>
                          <span class="tag tag-jade">${ex.totalScore} điểm</span>
                        </div>
                        <div style="font-size:12px;color:var(--text-secondary);margin-top:3px;">${esc(ex.level)} • ${ex.correct}/${ex.total} câu (${esc(ex.date)})</div>
                      </div>
                    `
                    )
                    .join("")
                : `<div style="font-size:12.5px;color:var(--text-muted);line-height:1.5;">Chưa có bài thi thử nào. Thử ngay <strong>CAT IRT 25 phút</strong> hoặc chế độ <strong>Ôn từng câu</strong> để biết trình độ TOCFL thực tế!</div>`
            }
          </div>
        </aside>
      </div>
    `;
  }

  function doCheckIn() {
    if (Store.checkInToday()) {
      Voice.playEffect("win");
      syncTopBar();
      renderCurrentView();
    }
  }

  function openBookCatalog(bookId) {
    st.booksSelectedId = bookId;
    go("books");
  }

  // ==========================================================================
  // VIEW 2: TEXTBOOKS & FULL LESSON PICKER (10 BOOKS, A1 -> C1)
  // ==========================================================================
  function renderBooks(main) {
    const filteredBooks = DB.TEXTBOOKS.filter((b) => {
      if (st.booksSeries !== "all" && b.series !== st.booksSeries) return false;
      if (st.booksBand !== "all" && !b.tocflBand.includes(st.booksBand)) return false;
      return true;
    });

    let selectedBook = filteredBooks.find((b) => b.id === st.booksSelectedId) || filteredBooks[0] || DB.TEXTBOOKS[0];
    st.booksSelectedId = selectedBook.id;
    const activeBookId = Store.state.activeBookId;
    const activeLessonNum = Store.state.activeLessonNum;

    main.innerHTML = `
      <div class="page-header">
        <div>
          <h1>📚 Lộ Trình ${DB.TEXTBOOKS.length} Giáo Trình Tiếng Trung Phồn Thể Chuẩn Đài Loan</h1>
          <p>Trọn bộ từ Sơ cấp A1 đến Cao cấp C1 (Đương Đại 1–6, Thời Đại 1–4, Ultimate TOCFL Band A–C, Thị Thính Hoa Ngữ) với ${DB.TEXTBOOKS.reduce((s, b) => s + b.lessons.length, 0)} bài học đầy đủ Từ vựng + ㄅㄆㄇㄈ, Flashcard FSRS, Hội thoại, Ngữ pháp &amp; Viết.</p>
        </div>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:16px;">
        <div class="segmented">
          ${[
            ["all", `Tất cả (${DB.TEXTBOOKS.length})`],
            ["Đương Đại", "當代 Đương Đại (1–6)"],
            ["Thời Đại", "時代 Thời Đại (1–4)"],
            ["Ultimate & TOCFL", "TOCFL Ultimate"],
            ["Thị Thính Hoa Ngữ", "視聽 Thị Thính"]
          ]
            .map(
              ([val, lbl]) =>
                `<button onclick="App.setBooksFilter('series','${escJs(val)}')" class="seg-btn ${st.booksSeries === val ? "active" : ""}">${lbl}</button>`
            )
            .join("")}
        </div>
        <div class="segmented">
          ${[
            ["all", "Mọi cấp"],
            ["A1", "A1"],
            ["A2", "A2"],
            ["B1", "B1"],
            ["B2", "B2"],
            ["C1", "C1"]
          ]
            .map(
              ([val, lbl]) =>
                `<button onclick="App.setBooksFilter('band','${escJs(val)}')" class="seg-btn ${st.booksBand === val ? "active" : ""}">${lbl}</button>`
            )
            .join("")}
        </div>
      </div>

      <div class="books-grid" style="margin-bottom:22px;">
        ${filteredBooks
          .map((b) => {
            const prog = Store.getBookProgress(b.id);
            const isSel = b.id === selectedBook.id;
            return `
              <div onclick="App.selectCatalogBook('${escJs(b.id)}')" class="book-card ${isSel ? "active-book" : ""}">
                <div style="display:flex;align-items:flex-start;gap:12px;">
                  <div class="book-spine" style="background:${esc(b.color)};">${esc(b.seriesZh.slice(0, 1))}</div>
                  <div style="flex:1;min-width:0;">
                    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:3px;">
                      <span class="tag tag-ocean">${esc(b.tocflBand)}</span>
                      ${isSel ? `<span class="tag tag-primary">Đang mở</span>` : ""}
                    </div>
                    <div style="font-size:15.5px;font-weight:800;">${esc(b.title)}</div>
                    <div class="hanzi" style="font-size:13px;color:var(--text-secondary);">${esc(fmt(b.titleZh))}</div>
                  </div>
                </div>
                <div style="font-size:12px;color:var(--text-muted);">${esc(b.publisher)} • ${b.lessons.length} bài học</div>
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;margin-bottom:4px;">
                    <span>${prog.studied}/${prog.total} từ đã ôn</span>
                    <span style="color:var(--jade);">${prog.pct}%</span>
                  </div>
                  <div class="progress-track"><div class="progress-fill" style="width:${prog.pct}%;background:${esc(b.color)};"></div></div>
                </div>
              </div>
            `;
          })
          .join("")}
      </div>

      <div class="card">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:12px;padding-bottom:14px;border-bottom:1px solid var(--border);margin-bottom:16px;">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="tag tag-ocean">${esc(selectedBook.tocflBand)}</span>
              <span class="tag">${esc(selectedBook.publisher)}</span>
            </div>
            <h2 style="font-size:20px;font-weight:900;margin-top:6px;">
              ${esc(selectedBook.title)} — <span class="hanzi">${esc(fmt(selectedBook.titleZh))}</span>
            </h2>
            <p style="font-size:13.5px;color:var(--text-secondary);margin-top:4px;max-width:760px;">${esc(selectedBook.description)}</p>
          </div>
          <button onclick="App.openBookLesson('${escJs(selectedBook.id)}', 1, 'flashcard')" class="btn btn-primary">
            🚀 Học từ Bài 1
          </button>
        </div>

        <div class="lessons-grid">
          ${selectedBook.lessons
            .map((l) => {
              const prog = Store.getLessonProgress(selectedBook.id, l.num);
              const isCurrent = selectedBook.id === activeBookId && l.num === activeLessonNum;
              return `
                <div class="lesson-card ${isCurrent ? "is-active" : ""}">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                    <span class="tag ${isCurrent ? "tag-primary" : ""}">Bài ${l.num}</span>
                    <span style="font-size:12px;font-weight:700;color:var(--text-muted);">${l.vocab.length} từ • ${l.dialogue.length} thoại • ${l.grammar.length} NP</span>
                  </div>
                  <div>
                    <div class="hanzi" style="font-size:18px;font-weight:900;line-height:1.25;">${esc(fmt(l.titleZh))}</div>
                    <div style="font-size:13.5px;font-weight:700;color:var(--text-secondary);">${esc(l.titleVi)}</div>
                    <div style="font-size:12px;color:var(--text-muted);margin-top:2px;">Chủ đề: ${esc(l.topic)}</div>
                  </div>
                  <div>
                    <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700;margin-bottom:4px;">
                      <span style="color:var(--text-muted);">Tiến độ: ${prog.mastered}/${prog.total} thuộc${prog.studied > prog.mastered ? ` (${prog.studied} đã ôn)` : ""}</span>
                      <span style="color:var(--jade);">${prog.pct}%</span>
                    </div>
                    <div class="progress-track"><div class="progress-fill" style="width:${prog.pct}%;"></div></div>
                  </div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">
                    <button onclick="App.openBookLesson('${escJs(selectedBook.id)}', ${l.num}, 'vocab')" class="btn btn-sm btn-outline" style="flex:1;">📝 Chi tiết</button>
                    <button onclick="App.openBookLesson('${escJs(selectedBook.id)}', ${l.num}, 'flashcard')" class="btn btn-sm btn-primary" style="flex:1;">🗂️ Flashcard</button>
                    <button onclick="App.openBookLesson('${escJs(selectedBook.id)}', ${l.num}, 'dialogue')" class="btn btn-sm btn-subtle">💬</button>
                    <button onclick="App.openBookLesson('${escJs(selectedBook.id)}', ${l.num}, 'quiz')" class="btn btn-sm btn-subtle" title="Ghép thẻ Hán tự ⟷ Pinyin">🀄</button>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      </div>
    `;
  }

  function setBooksFilter(kind, val) {
    if (kind === "series") st.booksSeries = val;
    else st.booksBand = val;
    renderCurrentView();
  }

  function selectCatalogBook(bookId) {
    st.booksSelectedId = bookId;
    renderCurrentView();
  }

  // ==========================================================================
  // VIEW 3: MEMORY REVIEW STATION (TRẠM ÔN KÝ ỨC FSRS)
  // ==========================================================================
  function renderMemory(main) {
    const scopeWords = st.memoryScope === "lesson" ? Store.getActiveLessonWords() : DB.ALL_WORDS;
    const mem = Store.getMemorySummary(scopeWords);
    const dueWords = Store.getDueWords(st.memoryScope);
    const hardWords = Store.getHardWords().slice(0, 18);
    const weekly = Store.getWeeklyActivity();
    const book = Store.getActiveBook();
    const lesson = Store.getActiveLesson();

    main.innerHTML = `
      <div class="page-header">
        <div>
          <h1>🧠 Trạm Ôn Ký Ức Thông Minh (FSRS)</h1>
          <p>Thuật toán lặp lại ngắt quãng FSRS tự động nhắc lại đúng thời điểm não sắp quên để nhớ bền vững 600+ từ Phồn thể.</p>
        </div>
        <div class="segmented">
          <button onclick="App.setMemoryScope('all')" class="seg-btn ${st.memoryScope === "all" ? "active" : ""}">Toàn bộ 6 sách (${DB.ALL_WORDS.length})</button>
          <button onclick="App.setMemoryScope('lesson')" class="seg-btn ${st.memoryScope === "lesson" ? "active" : ""}">${esc(book.title)} • Bài ${lesson.num}</button>
        </div>
      </div>

      <div class="card" style="margin-bottom:18px;background:linear-gradient(135deg, var(--primary-soft), var(--surface));border-color:color-mix(in srgb, var(--primary) 30%, var(--border));">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;">
          <div>
            <span class="tag tag-primary">Sẵn sàng ôn tập FSRS</span>
            <h2 style="font-size:22px;font-weight:900;margin-top:6px;">
              ${mem.due > 0 ? `Có ${mem.due} từ đến hạn ôn ngay hôm nay` : `Tuyệt vời! Bạn đã hoàn thành các từ đến hạn`}
            </h2>
            <p style="font-size:13.5px;color:var(--text-secondary);margin-top:3px;">
              ${mem.due > 0 ? "Hệ thống ưu tiên đẩy các từ bạn bấm Quên / Khó lên trước." : `Bấm bắt đầu để ôn luyện ${dueWords.length} từ trong Bài ${lesson.num} (${esc(book.title)}).`}
            </p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button onclick="App.startDueFlashcards()" class="btn btn-lg btn-primary">🗂️ Ôn Flashcard FSRS (${dueWords.length} từ)</button>
            <button onclick="App.startDueMatch()" class="btn btn-outline">🀄 Ghép thẻ bộ từ này</button>
          </div>
        </div>
      </div>

      <div class="quick-cards-row" style="margin-bottom:18px;">
        <div class="card-compact" style="border-left:4px solid var(--jade);">
          <div style="font-size:12px;font-weight:800;color:var(--text-muted);text-transform:uppercase;">Thuộc lòng (Dễ)</div>
          <div style="font-size:28px;font-weight:900;color:var(--jade);">${mem.easy}</div>
          <div style="font-size:12px;color:var(--text-secondary);">Khoảng lặp dài hạn (4+ ngày)</div>
        </div>
        <div class="card-compact" style="border-left:4px solid var(--ocean);">
          <div style="font-size:12px;font-weight:800;color:var(--text-muted);text-transform:uppercase;">Đang nhớ (Tốt)</div>
          <div style="font-size:28px;font-weight:900;color:var(--ocean);">${mem.good}</div>
          <div style="font-size:12px;color:var(--text-secondary);">Đang củng cố ký ức (1–3 ngày)</div>
        </div>
        <div class="card-compact" style="border-left:4px solid var(--amber);">
          <div style="font-size:12px;font-weight:800;color:var(--text-muted);text-transform:uppercase;">Còn khó</div>
          <div style="font-size:28px;font-weight:900;color:var(--amber);">${mem.hard}</div>
          <div style="font-size:12px;color:var(--text-secondary);">Ưu tiên lặp lại sớm</div>
        </div>
        <div class="card-compact" style="border-left:4px solid var(--primary);">
          <div style="font-size:12px;font-weight:800;color:var(--text-muted);text-transform:uppercase;">Quên / Chưa học</div>
          <div style="font-size:28px;font-weight:900;color:var(--primary);">${mem.forgot} <span style="font-size:14px;color:var(--text-muted);font-weight:700;">/ ${mem.unseen} mới</span></div>
          <div style="font-size:12px;color:var(--text-secondary);">Cần kích hoạt lại bằng Flashcard</div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;">
        <div class="card">
          <h3 style="font-size:15.5px;font-weight:800;margin-bottom:6px;">📊 Biểu đồ lượt ôn 7 ngày gần nhất</h3>
          <p style="font-size:12.5px;color:var(--text-muted);margin-bottom:8px;">Mỗi thẻ Flashcard, bài viết, luyện nói hoặc câu kiểm tra đều cộng lượt ôn và duy trì chuỗi Streak 🔥.</p>
          ${buildWeeklyChartHTML(weekly)}
        </div>

        <div class="card">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
            <h3 style="font-size:15.5px;font-weight:800;">⚠️ Từ vựng khó nhớ cần ưu tiên</h3>
            ${hardWords.length ? `<button onclick="App.startHardWordsReview()" class="btn btn-sm btn-primary">Ôn nhóm này</button>` : ""}
          </div>
          ${
            hardWords.length
              ? `<div style="display:flex;flex-direction:column;gap:8px;max-height:260px;overflow-y:auto;">
                  ${hardWords
                    .map(
                      (w) => `
                      <div class="card-compact" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;">
                        <div>
                          <span class="hanzi" style="font-size:19px;font-weight:900;margin-right:8px;">${esc(fmt(w.hz))}</span>
                          <span style="font-size:13px;font-weight:700;color:var(--primary);">${esc(w.py)}</span>
                          <div style="font-size:12.5px;color:var(--text-secondary);">${esc(w.vi)} • <span style="color:var(--text-muted);">${esc(w.bookTitle)} B.${w.lessonNum}</span></div>
                        </div>
                        <div style="display:flex;gap:5px;">
                          <button onclick="VoiceService.speak('${escJs(w.hz)}')" class="btn btn-sm btn-outline">🔊</button>
                          <button onclick="App.openExamplesModal('${escJs(w.hz)}')" class="btn btn-sm btn-subtle">3 VD</button>
                        </div>
                      </div>
                    `
                    )
                    .join("")}
                </div>`
              : `<div style="font-size:13px;color:var(--text-muted);padding:16px 0;">Chưa có từ nào bị đánh dấu Quên/Khó. Khi bạn luyện Flashcard hoặc Trắc nghiệm, các từ cần củng cố sẽ tự động gom về đây!</div>`
          }
        </div>
      </div>
    `;
  }

  function setMemoryScope(scope) {
    st.memoryScope = scope;
    renderCurrentView();
  }

  function startDueFlashcards() {
    const due = Store.getDueWords(st.memoryScope);
    launchCustomDeckPractice(due, st.memoryScope === "lesson" ? "Ôn FSRS bài đang học" : "Trạm ôn ký ức FSRS", "flashcard");
  }

  function startDueMatch() {
    const due = Store.getDueWords(st.memoryScope);
    launchCustomDeckPractice(due, "Ghép thẻ FSRS cần ôn", "quiz");
  }

  function startHardWordsReview() {
    const hard = Store.getHardWords();
    if (hard.length) launchCustomDeckPractice(hard, "Từ vựng khó nhớ", "flashcard");
  }

  // ==========================================================================
  // VIEW 4: TOCFL MOCK EXAM CENTER (CAT IRT 25' + BAND A / B / C)
  // ==========================================================================
  function openExamConfig(mode, band, styleOverride) {
    st.examCfg.mode = mode || "cat";
    st.examCfg.band = band || "A";
    st.examCfg.script = Store.state.scriptMode || "tc";
    if (styleOverride) st.examCfg.style = styleOverride;

    const titleEl = el("tcfg-title");
    const descEl = el("tcfg-desc");
    if (titleEl) {
      titleEl.textContent =
        st.examCfg.mode === "cat"
          ? "🏆 Cấu hình Đề Thi Thử TOCFL CAT (Thích Ứng IRT)"
          : st.examCfg.mode === "quick"
          ? "⚡ Cấu hình Đề Thi Nhanh 25 Phút"
          : `📘 Cấu hình Đề Thi Thử TOCFL Band ${st.examCfg.band}`;
    }
    if (descEl) {
      descEl.textContent =
        st.examCfg.mode === "cat"
          ? "Hệ thống CAT tự động điều chỉnh độ khó (A1 → C1) theo câu trả lời đúng/sai của bạn."
          : `Chọn 'Thi thật nghiêm túc' hoặc 'Ôn từng câu (chỉ rõ bẫy đáp án ngay khi chọn)' chuẩn SC-TOP.`;
    }
    syncExamCfgButtons();
    const modal = el("modal-tocfl-config");
    if (modal) modal.classList.remove("hidden");
  }

  function syncExamCfgButtons() {
    ["exam", "tutor"].forEach((sty) => {
      const b = el(`tcfg-style-${sty}`);
      if (b) b.classList.toggle("active", (st.examCfg.style || "exam") === sty);
    });
    ["both", "listening", "reading"].forEach((s) => {
      const b = el(`tcfg-skill-${s}`);
      if (b) b.classList.toggle("active", st.examCfg.skill === s);
    });
    ["tc", "sc"].forEach((sc) => {
      const b = el(`tcfg-script-${sc}`);
      if (b) b.classList.toggle("active", st.examCfg.script === sc);
    });
  }

  function setExamCfg(key, val) {
    st.examCfg[key] = val;
    syncExamCfgButtons();
  }

  function pickNextCatQuestion(pool, targetTheta, preferSkill) {
    if (!pool.length) return null;
    let candidates = pool;
    if (preferSkill && pool.some((q) => q.skill === preferSkill)) {
      candidates = pool.filter((q) => q.skill === preferSkill);
    }
    candidates.sort((a, b) => Math.abs(a.diff - targetTheta) - Math.abs(b.diff - targetTheta));
    const topSlice = candidates.slice(0, Math.min(3, candidates.length));
    const chosen = topSlice[Math.floor(Math.random() * topSlice.length)];
    const idx = pool.findIndex((q) => q.id === chosen.id);
    if (idx >= 0) pool.splice(idx, 1);
    return chosen;
  }

  function buildBandQuestionList(band, skill) {
    const bySkill = DB.TOCFL_BANK.filter((q) => skill === "both" || q.skill === skill);
    let primary = band === "QUICK" ? shuffle(bySkill).slice(0, 12) : bySkill.filter((q) => q.band === band);
    // Ensure Band B & C always have a robust multi-question paper by supplementing adjacent difficulties
    if (band === "C" && primary.length < 8) {
      const extra = bySkill.filter((q) => q.level === "B2" || q.level === "B1");
      primary = [...primary, ...shuffle(extra)].slice(0, Math.min(10, bySkill.length));
    } else if (band === "B" && primary.length < 10) {
      const extra = bySkill.filter((q) => q.level === "A2" || q.level === "C1");
      primary = [...primary, ...shuffle(extra)].slice(0, Math.min(12, bySkill.length));
    }
    // Order: Listening first, then Reading (matches official SC-TOP exam order)
    const listen = shuffle(primary.filter((q) => q.skill === "listening"));
    const read = shuffle(primary.filter((q) => q.skill === "reading"));
    return [...listen, ...read];
  }

  function launchConfiguredExam() {
    closeModal("modal-tocfl-config");
    stopExamTimer();
    Voice.stopAll();

    const { mode, band, skill, script, style } = st.examCfg;
    const isCat = mode === "cat";

    let questions = [];
    let catPool = [];
    let catTargetCount = 0;

    if (isCat) {
      catPool = shuffle(DB.TOCFL_BANK.filter((q) => skill === "both" || q.skill === skill));
      catTargetCount = Math.min(skill === "both" ? 14 : 10, catPool.length);
      const firstSkill = skill === "both" ? "listening" : skill;
      const firstQ = pickNextCatQuestion(catPool, 2.0, firstSkill);
      if (firstQ) questions.push(firstQ);
    } else if (mode === "quick") {
      questions = buildBandQuestionList("QUICK", skill);
    } else {
      questions = buildBandQuestionList(band, skill);
    }

    st.exam = {
      phase: "taking",
      mode,
      style: style || "exam",
      band: isCat ? "CAT" : mode === "quick" ? "25P" : band,
      skill,
      script,
      questions,
      currentIdx: 0,
      answers: {},
      remainingSec: isCat || mode === "quick" ? 25 * 60 : 35 * 60,
      timerId: null,
      catTargetCount,
      catTheta: 2.0,
      catPool,
      result: null
    };

    st.exam.timerId = setInterval(() => {
      if (!st.exam || st.exam.phase !== "taking") {
        stopExamTimer();
        return;
      }
      st.exam.remainingSec--;
      const tEl = el("exam-timer-val");
      if (tEl) tEl.textContent = formatMMSS(st.exam.remainingSec);
      if (st.exam.remainingSec <= 0) {
        submitExam(true);
      }
    }, 1000);

    st.view = "tocfl";
    syncNavHighlight();
    renderCurrentView();
  }

  function renderTocfl(main) {
    if (st.exam && st.exam.phase === "taking") {
      renderExamRoom(main);
      return;
    }
    if (st.exam && st.exam.phase === "result") {
      renderExamResult(main);
      return;
    }

    const topMasters = (TW && TW.LEADERBOARD_PEERS ? TW.LEADERBOARD_PEERS : []).slice(0, 4);

    // Lobby View
    main.innerHTML = `
      <div class="page-header">
        <div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
            <span class="tag tag-primary">SC-TOP CBT · CAT IRT</span>
            <span class="tag tag-jade">Có chế độ "Ôn từng câu" giải thích bẫy tức thì</span>
          </div>
          <h1>🏆 Hệ Thống Thi Thử &amp; Luyện Đề TOCFL Chuẩn Đài Loan</h1>
          <p>Mô phỏng kỳ thi Hoa Trắc Hội (SC-TOP) với <strong>Thi Nhanh 25 Phút</strong>, <strong>CAT Thích Ứng IRT</strong> và <strong>Đề Band A / B / C</strong> kèm giọng đọc zh-TW tự động.</p>
        </div>
        <button onclick="App.go('calculator')" class="btn btn-outline">🧮 Công cụ tính điểm SC-TOP</button>
      </div>

      <!-- Top Dual Featured Cards: Quick 25m + CAT IRT -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:14px;margin-bottom:18px;">
        <div class="card" style="background:linear-gradient(135deg, var(--amber-soft), var(--surface));border-color:var(--amber-border);display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
          <div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
              <span class="tag tag-amber">⚡ 快速模擬測驗 • THI NHANH 25 PHÚT</span>
              <span class="tag">Nghe &amp; Đọc rút gọn</span>
            </div>
            <h2 style="font-size:19px;font-weight:900;">Thi Nhanh 25 Phút Mỗi Ngày</h2>
            <p style="font-size:13.5px;color:var(--text-secondary);margin-top:4px;">Đo nhanh phản xạ Nghe &amp; Đọc đa cấp độ trong 25 phút — cực hợp để luyện phản xạ hàng ngày trên điện thoại hoặc máy tính.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button onclick="App.openExamConfig('quick', 'QUICK', 'exam')" class="btn btn-sm btn-primary">🎯 Thi nhanh nghiêm túc</button>
            <button onclick="App.openExamConfig('quick', 'QUICK', 'tutor')" class="btn btn-sm btn-outline">💡 Ôn nhanh từng câu</button>
          </div>
        </div>

        <div class="card" style="background:linear-gradient(135deg, var(--ocean-soft), var(--surface));border-color:var(--ocean-border);display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
          <div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
              <span class="tag tag-ocean">⭐ CAT 電腦化適性測驗 • CEFR A1–C2</span>
              <span class="tag tag-jade">Thuật toán IRT</span>
            </div>
            <h2 style="font-size:19px;font-weight:900;">Thi Thử CAT Chuẩn Quốc Tế (A1 → C1)</h2>
            <p style="font-size:13.5px;color:var(--text-secondary);margin-top:4px;">Trả lời đúng máy tự nâng độ khó, trả lời sai tự hạ độ khó để định vị chính xác năng lực TOCFL thực tế của bạn.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button onclick="App.openExamConfig('cat', 'CAT', 'exam')" class="btn btn-sm btn-ocean">🚀 Thi CAT nghiêm túc</button>
            <button onclick="App.openExamConfig('cat', 'CAT', 'tutor')" class="btn btn-sm btn-outline">💡 Ôn CAT thích ứng</button>
          </div>
        </div>
      </div>

      <!-- Band A / B / C Mock Papers -->
      <div class="section-heading">
        <h3>📘 Thư Viện Bộ Đề Chuẩn SC-TOP Theo Band (Thi Thật hoặc Ôn Từng Câu)</h3>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(265px,1fr));gap:14px;margin-bottom:22px;">
        ${[
          {
            band: "A",
            title: "TOCFL Band A (入門 • 基礎)",
            sub: "Cấp 1–2 • CEFR A1 – A2",
            desc: "Phù hợp người học Đương Đại 1–2 hoặc Thời Đại 1–2. Chủ đề đời sống, trà sữa, MRT, thuê nhà, khám bệnh.",
            color: "#d97706",
            target: "Đạt chuẩn ≥ 710 (A1) / ≥ 885 (A2)"
          },
          {
            band: "B",
            title: "TOCFL Band B (進階 • 高階)",
            sub: "Cấp 3–4 • CEFR B1 – B2 (Du học & Học bổng)",
            desc: "Phù hợp Đương Đại 3–4 trở lên. Tập trung phỏng vấn việc làm, văn hóa xã hội, môi trường & đọc hiểu báo chí.",
            color: "#0284c7",
            target: "Đạt chuẩn ≥ 970 (B1) / ≥ 1125 (B2)"
          },
          {
            band: "C",
            title: "TOCFL Band C (流利 • 精通)",
            sub: "Cấp 5–6 • CEFR C1 – C2 (Học thuật & Chuyên gia)",
            desc: "Thử thách câu nghe & đoạn đọc học thuật về công nghệ AI, bán dẫn, chính sách xã hội và thành ngữ bốn chữ.",
            color: "#7c3aed",
            target: "Đạt chuẩn ≥ 1210 (C1) / ≥ 1345 (C2)"
          }
        ]
          .map(
            (b) => `
            <div class="card" style="display:flex;flex-direction:column;gap:10px;border-top:4px solid ${b.color};">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span class="tag" style="background:${b.color}18;color:${b.color};">Band ${b.band}</span>
                <span style="font-size:12px;font-weight:700;color:var(--text-muted);">${esc(b.target)}</span>
              </div>
              <h3 style="font-size:17px;font-weight:900;">${esc(b.title)}</h3>
              <div style="font-size:12.5px;font-weight:700;color:var(--text-secondary);">${esc(b.sub)}</div>
              <p style="font-size:13px;color:var(--text-muted);flex:1;">${esc(b.desc)}</p>
              <div style="display:flex;gap:8px;">
                <button onclick="App.openExamConfig('band', '${b.band}', 'exam')" class="btn btn-sm btn-primary" style="background:${b.color};flex:1;">
                  🎯 Thi thật
                </button>
                <button onclick="App.openExamConfig('band', '${b.band}', 'tutor')" class="btn btn-sm btn-outline" style="flex:1;">
                  💡 Ôn từng câu
                </button>
              </div>
            </div>
          `
          )
          .join("")}
      </div>

      ${
        topMasters.length
          ? `
        <div class="card" style="margin-bottom:18px;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
            <h3 style="font-size:16px;font-weight:800;">🏅 Bảng Vàng Cao Thủ TOCFL</h3>
            <button onclick="TaiwanViews.setComTab('leaderboard'); TaiwanViews.setRankMode('tocfl'); App.go('community')" class="tag tag-primary">Xem toàn bộ Bảng xếp hạng ➔</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;">
            ${topMasters
              .map(
                (m, i) => `
              <div class="card-compact" style="background:var(--bg-subtle);display:flex;align-items:center;justify-content:space-between;">
                <div>
                  <div style="font-weight:800;font-size:13.5px;">${i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : "#4"} ${esc(m.name)}</div>
                  <div style="font-size:11.5px;color:var(--text-muted);">${esc(m.band)}</div>
                </div>
                <strong style="color:var(--primary);">${m.tocflScore}/1400</strong>
              </div>`
              )
              .join("")}
          </div>
        </div>`
          : ""
      }

      <!-- Exam History -->
      <div class="card">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
          <h3 style="font-size:16px;font-weight:800;">📜 Lịch sử các lần thi thử của bạn</h3>
          <span class="tag">${Store.state.examHistory.length} bài thi</span>
        </div>
        ${
          Store.state.examHistory.length
            ? `<div style="overflow-x:auto;">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Ngày thi</th>
                      <th>Chế độ</th>
                      <th>Kỹ năng</th>
                      <th>Nghe / Đọc</th>
                      <th>Tổng điểm</th>
                      <th>Kết quả SC-TOP</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${Store.state.examHistory
                      .map(
                        (ex) => `
                        <tr>
                          <td>${esc(ex.date)}</td>
                          <td><strong>${esc(ex.mode === "cat" ? "CAT IRT 25'" : ex.mode === "quick" ? "Thi nhanh 25'" : "Band " + ex.band)}</strong></td>
                          <td>${ex.skill === "both" ? "Nghe + Đọc" : ex.skill === "listening" ? "Nghe" : "Đọc"}</td>
                          <td>${ex.listenScore} / ${ex.readScore} (${ex.correct}/${ex.total})</td>
                          <td><strong style="color:var(--primary);">${ex.totalScore}</strong></td>
                          <td><span class="tag tag-jade">${esc(ex.level)}</span></td>
                        </tr>
                      `
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>`
            : `<div style="font-size:13.5px;color:var(--text-muted);padding:10px 0;">Bạn chưa có lịch sử thi thử nào. Hãy chọn <strong>Thi Nhanh 25 Phút</strong>, <strong>CAT IRT</strong> hoặc <strong>Band A</strong> ở trên để bắt đầu!</div>`
        }
      </div>
    `;
  }

  function renderExamRoom(main) {
    const ex = st.exam;
    const q = ex.questions[ex.currentIdx];
    const totalTarget = ex.mode === "cat" ? ex.catTargetCount : ex.questions.length;
    const answeredCount = Object.keys(ex.answers).length;
    const chosen = ex.answers[q.id];
    const isLast = ex.mode === "cat" ? ex.currentIdx + 1 >= totalTarget : ex.currentIdx + 1 >= ex.questions.length;
    const letters = ["A", "B", "C", "D"];
    const isTutor = ex.style === "tutor";

    main.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="tag tag-ocean">${ex.mode === "cat" ? "🏆 TOCFL CAT IRT" : ex.mode === "quick" ? "⚡ Thi Nhanh 25'" : "📘 TOCFL Band " + esc(ex.band)}</span>
          <span class="tag ${isTutor ? "tag-jade" : "tag-primary"}">${isTutor ? "💡 Chế độ Ôn từng câu" : "🎯 Thi nghiêm túc"}</span>
          <span class="tag tag-amber">Cấp câu hỏi: ${esc(q.level)}</span>
          <span class="tag">${ex.script === "tc" ? "繁體 Phồn thể" : "简体 Giản thể"}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <span class="match-stat-pill">⏱️ <span id="exam-timer-val">${formatMMSS(ex.remainingSec)}</span></span>
          <button onclick="App.exitExam()" class="btn btn-sm btn-outline">Thoát phòng thi</button>
          <button onclick="App.submitExam(false)" class="btn btn-sm btn-primary">✓ Nộp bài (${answeredCount}/${totalTarget})</button>
        </div>
      </div>

      <div class="exam-layout">
        <!-- QUESTION CARD -->
        <div class="card">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <span style="font-size:13px;font-weight:800;color:var(--text-muted);text-transform:uppercase;">
              Câu ${ex.currentIdx + 1} / ${totalTarget} • ${esc(q.part)}
            </span>
            ${
              ex.mode === "cat"
                ? `<span class="tag tag-primary">IRT θ = ${ex.catTheta.toFixed(1)} / 5.0</span>`
                : ""
            }
          </div>

          ${
            q.skill === "listening"
              ? `
                <div class="card-compact" style="background:var(--bg-subtle);text-align:center;margin-bottom:16px;padding:18px;">
                  <div style="font-size:12.5px;font-weight:800;color:var(--text-muted);text-transform:uppercase;margin-bottom:10px;">
                    🎧 PHẦN NGHE HIỂU — BẤM NGHE ĐOẠN HỘI THOẠI GIỌNG ĐÀI LOAN (zh-TW)
                  </div>
                  <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
                    <button onclick="App.playExamAudio(1.0)" class="btn btn-primary">🔊 Phát đoạn nghe (1.0x)</button>
                    <button onclick="App.playExamAudio(0.8)" class="btn btn-outline">🐢 Nghe chậm (0.8x)</button>
                    <button onclick="VoiceService.stopAll()" class="btn btn-subtle">⏹ Dừng</button>
                  </div>
                  <div id="exam-audio-status" style="font-size:12.5px;color:var(--text-secondary);margin-top:8px;">
                    ${st.examPlayingAudio ? "🔊 Đang phát hội thoại giọng zh-TW..." : isTutor ? "Chọn 1 đáp án bên dưới để mở ngay lời thoại & giải thích bẫy!" : "Lưu ý: Bản chép lời (Transcript) sẽ được mở sau khi bạn nộp bài."}
                  </div>
                </div>
              `
              : `
                <div class="card-compact hanzi" style="background:var(--bg-subtle);font-size:18px;line-height:1.75;padding:18px 20px;margin-bottom:16px;font-weight:500;">
                  ${esc(fmt(q.passage, ex.script))}
                </div>
              `
          }

          <div class="hanzi" style="font-size:19px;font-weight:800;margin-bottom:14px;line-height:1.45;">
            ${esc(fmt(q.question, ex.script))}
          </div>

          <div style="display:flex;flex-direction:column;gap:10px;">
            ${q.options
              .map((opt, i) => {
                let extraStyle = "";
                if (isTutor && chosen !== undefined) {
                  if (i === q.correctIdx) extraStyle = "border-color:var(--jade);background:var(--jade-soft);";
                  else if (chosen === i && i !== q.correctIdx) extraStyle = "border-color:var(--primary);background:var(--primary-soft);";
                }
                return `
                <button onclick="App.selectExamOption(${i})" class="choice-row ${chosen === i ? "is-selected" : ""}" style="${extraStyle}">
                  <span class="tag ${chosen === i ? "tag-primary" : ""}" style="min-width:28px;justify-content:center;">${letters[i]}</span>
                  <span class="hanzi" style="font-size:16px;">${esc(fmt(opt, ex.script))}</span>
                </button>
              `;
              })
              .join("")}
          </div>

          ${
            isTutor && chosen !== undefined
              ? `
            <div class="card-compact" style="margin-top:14px;background:${chosen === q.correctIdx ? "var(--jade-soft)" : "var(--amber-soft)"};border-color:${chosen === q.correctIdx ? "var(--jade-border)" : "var(--amber-border)"};">
              <div style="font-weight:800;color:${chosen === q.correctIdx ? "var(--jade)" : "var(--primary)"};margin-bottom:4px;">
                ${chosen === q.correctIdx ? "✅ Chính xác tuyệt đối!" : `❌ Bẫy đề thi! Đáp án đúng là ${letters[q.correctIdx]}: ${esc(fmt(q.options[q.correctIdx], ex.script))}`}
              </div>
              <div style="font-size:13.5px;line-height:1.55;">💡 <b>Giải thích chi tiết:</b> ${esc(q.explain)}</div>
              ${
                q.audioTurns
                  ? `<div style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--border);font-size:13px;">
                      <b>📜 Lời thoại băng nghe:</b>
                      ${q.audioTurns.map((t) => `<div class="hanzi" style="margin-top:2px;">• (${t[0] === "F" ? "Nữ" : "Nam"}): ${esc(fmt(t[1], ex.script))}</div>`).join("")}
                    </div>`
                  : ""
              }
            </div>`
              : ""
          }

          <div style="display:flex;align-items:center;justify-content:space-between;margin-top:18px;padding-top:14px;border-top:1px solid var(--border);">
            <button onclick="App.stepExam(-1)" ${ex.currentIdx === 0 ? "disabled" : ""} class="btn btn-outline">⬅ Câu trước</button>
            ${
              isLast
                ? `<button onclick="App.submitExam(false)" class="btn btn-jade">🏆 Hoàn thành &amp; Chấm điểm SC-TOP</button>`
                : `<button onclick="App.stepExam(1)" class="btn btn-primary">${ex.mode === "cat" && ex.currentIdx === ex.questions.length - 1 ? "Câu tiếp (IRT Thích ứng) ➔" : "Câu tiếp ➔"}</button>`
            }
          </div>
        </div>

        <!-- RIGHT NAVIGATOR PANEL -->
        <aside class="card" style="padding:16px;">
          <div style="font-size:13px;font-weight:800;margin-bottom:8px;">📋 Danh sách câu hỏi</div>
          <div style="font-size:12px;color:var(--text-muted);margin-bottom:10px;">
            Đã trả lời: <strong>${answeredCount} / ${totalTarget}</strong>
          </div>
          <div class="progress-track" style="margin-bottom:14px;">
            <div class="progress-fill" style="width:${Math.round((answeredCount / Math.max(1, totalTarget)) * 100)}%;"></div>
          </div>

          <div class="exam-q-grid">
            ${Array.from({ length: totalTarget })
              .map((_, i) => {
                const item = ex.questions[i];
                const isCur = i === ex.currentIdx;
                const isAns = item && ex.answers[item.id] !== undefined;
                const disabled = !item;
                return `<button onclick="App.jumpExamQ(${i})" ${disabled ? "disabled" : ""} class="exam-q-dot ${isCur ? "is-current" : isAns ? "is-answered" : ""}">${i + 1}</button>`;
              })
              .join("")}
          </div>

          <div style="margin-top:14px;font-size:12px;color:var(--text-muted);line-height:1.5;">
            ${
              ex.mode === "cat"
                ? "💡 Trong chế độ <strong>CAT IRT</strong>, các câu tiếp theo sẽ được sinh động dựa trên kết quả câu hiện tại."
                : "💡 Bạn có thể bấm số bất kỳ để quay lại kiểm tra đáp án trước khi nộp bài."
            }
          </div>
        </aside>
      </div>
    `;
  }

  function playExamAudio(rate) {
    if (!st.exam) return;
    const q = st.exam.questions[st.exam.currentIdx];
    if (!q || !q.audioTurns) return;
    const lines = q.audioTurns.map((t) => ({ gender: t[0], zh: t[1] }));
    st.examPlayingAudio = true;
    const statusEl = el("exam-audio-status");
    if (statusEl) statusEl.textContent = "🔊 Đang phát hội thoại giọng zh-TW...";
    Voice.playDialogueSequence(
      lines,
      0,
      rate || 1.0,
      (idx) => {
        const s = el("exam-audio-status");
        if (s) s.textContent = `🔊 Đang phát lượt thoại ${idx + 1}/${lines.length}...`;
      },
      () => {
        st.examPlayingAudio = false;
        const s = el("exam-audio-status");
        if (s) s.textContent = "✅ Đã phát xong đoạn nghe — bạn có thể bấm phát lại.";
      }
    );
  }

  function selectExamOption(optIdx) {
    if (!st.exam || st.exam.phase !== "taking") return;
    const q = st.exam.questions[st.exam.currentIdx];
    Voice.playEffect("pop");
    st.exam.answers[q.id] = optIdx;
    renderCurrentView();
  }

  function stepExam(delta) {
    if (!st.exam || st.exam.phase !== "taking") return;
    Voice.stopAll();
    st.examPlayingAudio = false;

    const ex = st.exam;
    if (delta > 0 && ex.mode === "cat" && ex.currentIdx === ex.questions.length - 1 && ex.questions.length < ex.catTargetCount) {
      const curQ = ex.questions[ex.currentIdx];
      const chosen = ex.answers[curQ.id];
      if (chosen === curQ.correctIdx) {
        ex.catTheta = Math.min(5.0, ex.catTheta + 0.85);
      } else {
        ex.catTheta = Math.max(1.0, ex.catTheta - 0.7);
      }
      const preferSkill =
        ex.skill === "both"
          ? ex.questions.length < Math.ceil(ex.catTargetCount / 2)
            ? "listening"
            : "reading"
          : ex.skill;
      const nextQ = pickNextCatQuestion(ex.catPool, ex.catTheta, preferSkill);
      if (nextQ) {
        ex.questions.push(nextQ);
        ex.currentIdx++;
        renderCurrentView();
        return;
      }
    }

    const nextIdx = ex.currentIdx + delta;
    if (nextIdx >= 0 && nextIdx < ex.questions.length) {
      ex.currentIdx = nextIdx;
      renderCurrentView();
    }
  }

  function jumpExamQ(idx) {
    if (!st.exam || !st.exam.questions[idx]) return;
    Voice.stopAll();
    st.examPlayingAudio = false;
    st.exam.currentIdx = idx;
    renderCurrentView();
  }

  function computeSkillScaledScore(qs, answers, mode, band) {
    if (!qs.length) return null;
    let earnedWeight = 0;
    let maxWeight = 0;
    qs.forEach((q) => {
      const w = 1 + q.diff * 0.45;
      maxWeight += w;
      if (answers[q.id] === q.correctIdx) earnedWeight += w;
    });
    const ratio = maxWeight ? earnedWeight / maxWeight : 0;
    let ceilScore = 760;
    let floorScore = 180;
    if (mode === "band") {
      if (band === "A") { ceilScore = 495; floorScore = 160; }
      else if (band === "B") { ceilScore = 625; floorScore = 240; }
      else if (band === "C") { ceilScore = 780; floorScore = 300; }
    } else {
      // CAT adaptive ceiling depends on highest difficulty questions answered correctly
      const maxDiffRight = qs.reduce((m, q) => (answers[q.id] === q.correctIdx ? Math.max(m, q.diff) : m), 1);
      ceilScore = [360, 445, 540, 630, 745][Math.min(4, Math.max(0, maxDiffRight - 1))];
      floorScore = 165;
    }
    if (earnedWeight === 0) return 120;
    return Math.round(floorScore + ratio * (ceilScore - floorScore));
  }

  function submitExam(autoTimeout) {
    if (!st.exam) return;
    const ex = st.exam;
    stopExamTimer();
    Voice.stopAll();

    const listenQs = ex.questions.filter((q) => q.skill === "listening");
    const readQs = ex.questions.filter((q) => q.skill === "reading");

    let lScore = computeSkillScaledScore(listenQs, ex.answers, ex.mode, ex.band);
    let rScore = computeSkillScaledScore(readQs, ex.answers, ex.mode, ex.band);
    if (lScore === null) lScore = rScore || 0;
    if (rScore === null) rScore = lScore || 0;

    const correct = ex.questions.filter((q) => ex.answers[q.id] === q.correctIdx).length;
    const evalRes = DB.evaluateTOCFLScore(lScore, rScore);

    ex.result = {
      listenScore: lScore,
      readScore: rScore,
      totalScore: evalRes.total,
      level: evalRes.level,
      color: evalRes.color,
      correct,
      total: ex.questions.length,
      autoTimeout: !!autoTimeout
    };
    ex.phase = "result";

    Store.saveExamResult({
      mode: ex.mode,
      band: ex.band,
      skill: ex.skill,
      listenScore: lScore,
      readScore: rScore,
      totalScore: evalRes.total,
      level: evalRes.level,
      correct,
      total: ex.questions.length
    });
    Voice.playEffect("complete");
    syncTopBar();
    renderCurrentView();
  }

  function exitExam() {
    stopExamTimer();
    Voice.stopAll();
    st.exam = null;
    renderCurrentView();
  }

  function renderExamResult(main) {
    const ex = st.exam;
    const res = ex.result;
    const letters = ["A", "B", "C", "D"];

    main.innerHTML = `
      <div class="page-header">
        <div>
          <h1>🏆 Kết Quả Thi Thử TOCFL (Chuẩn SC-TOP)</h1>
          <p>${res.autoTimeout ? "⏰ Hết giờ làm bài — hệ thống đã tự động thu bài và chấm điểm." : "Đã lưu kết quả vào lịch sử thi thử và cộng +25 XP."}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button onclick="App.exitExam()" class="btn btn-outline">⬅ Về sảnh Thi TOCFL</button>
          <button onclick="App.openExamConfig('${escJs(ex.mode)}','${escJs(ex.band)}')" class="btn btn-primary">🔄 Thi đề mới</button>
        </div>
      </div>

      <div class="card" style="margin-bottom:18px;border-top:5px solid ${esc(res.color)};">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;">
          <div>
            <span class="tag" style="background:${esc(res.color)}18;color:${esc(res.color)};">CHỨNG CHỈ QUY ĐỔI SC-TOP</span>
            <h2 style="font-size:26px;font-weight:900;margin-top:6px;color:${esc(res.color)};">${esc(res.level)}</h2>
            <p style="font-size:13.5px;color:var(--text-secondary);margin-top:4px;">
              Trả lời đúng <strong>${res.correct}/${res.total} câu</strong> (${Math.round((res.correct / Math.max(1, res.total)) * 100)}%) •
              ${ex.skill === "both" ? "Đánh giá đủ 2 kỹ năng Nghe & Đọc." : "Thi 1 kỹ năng (kỹ năng còn lại ước lượng tương đương để quy đổi tổng điểm)."}
            </p>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <div class="card-compact" style="background:var(--bg-subtle);text-align:center;min-width:96px;">
              <div style="font-size:11.5px;font-weight:800;color:var(--text-muted);">NGHE HIỂU</div>
              <div style="font-size:24px;font-weight:900;">${res.listenScore}</div>
            </div>
            <div class="card-compact" style="background:var(--bg-subtle);text-align:center;min-width:96px;">
              <div style="font-size:11.5px;font-weight:800;color:var(--text-muted);">ĐỌC HIỂU</div>
              <div style="font-size:24px;font-weight:900;">${res.readScore}</div>
            </div>
            <div class="card-compact" style="background:var(--primary-soft);border-color:var(--primary);text-align:center;min-width:110px;">
              <div style="font-size:11.5px;font-weight:800;color:var(--primary-text);">TỔNG SC-TOP</div>
              <div style="font-size:24px;font-weight:900;color:var(--primary);">${res.totalScore}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="section-heading">
        <h3>📝 Chi Tiết Đáp Án, Bản Chép Lời &amp; Giải Thích Từng Câu</h3>
      </div>

      <div style="display:flex;flex-direction:column;gap:12px;">
        ${ex.questions
          .map((q, idx) => {
            const chosen = ex.answers[q.id];
            const isRight = chosen === q.correctIdx;
            return `
              <div class="card" style="padding:18px 20px;border-left:4px solid ${isRight ? "var(--jade)" : "var(--primary)"};">
                <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <span class="tag ${isRight ? "tag-jade" : "tag-primary"}">${isRight ? "✅ Đúng" : "❌ Sai"} • Câu ${idx + 1}</span>
                    <span class="tag tag-ocean">${esc(q.level)} • ${q.skill === "listening" ? "🎧 Nghe" : "📖 Đọc"}</span>
                  </div>
                  ${
                    q.audioTurns
                      ? `<button onclick="App.replayResultAudio(${idx})" class="btn btn-sm btn-outline">🔊 Nghe lại</button>`
                      : ""
                  }
                </div>

                ${
                  q.audioTurns
                    ? `<div class="card-compact" style="background:var(--bg-subtle);margin-bottom:10px;font-size:13.5px;">
                        <div style="font-size:11.5px;font-weight:800;color:var(--text-muted);margin-bottom:4px;">BẢN CHÉP LỜI HỘI THOẠI (TRANSCRIPT):</div>
                        ${q.audioTurns
                          .map(
                            (t) =>
                              `<div class="hanzi"><strong>${t[0] === "F" ? "👩 Nữ:" : "👨 Nam:"}</strong> ${esc(fmt(t[1], ex.script))}</div>`
                          )
                          .join("")}
                      </div>`
                    : `<div class="card-compact hanzi" style="background:var(--bg-subtle);margin-bottom:10px;font-size:14.5px;">${esc(fmt(q.passage, ex.script))}</div>`
                }

                <div class="hanzi" style="font-size:16px;font-weight:800;margin-bottom:8px;">${esc(fmt(q.question, ex.script))}</div>

                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:6px;margin-bottom:10px;">
                  ${q.options
                    .map((opt, oi) => {
                      const cls =
                        oi === q.correctIdx
                          ? "is-correct"
                          : oi === chosen
                          ? "is-wrong"
                          : "";
                      return `<div class="choice-row ${cls}" style="padding:8px 12px;cursor:default;">
                        <strong>${letters[oi]}.</strong> <span class="hanzi">${esc(fmt(opt, ex.script))}</span>
                      </div>`;
                    })
                    .join("")}
                </div>

                <div style="font-size:13px;color:var(--text-secondary);background:var(--amber-soft);border:1px solid var(--amber-border);border-radius:var(--radius-sm);padding:10px 12px;">
                  <strong>💡 Giải thích:</strong> ${esc(q.explain)}
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function replayResultAudio(qIdx) {
    if (!st.exam || !st.exam.questions[qIdx]) return;
    const turns = st.exam.questions[qIdx].audioTurns || [];
    Voice.playDialogueSequence(
      turns.map((t) => ({ gender: t[0], zh: t[1] })),
      0,
      1.0
    );
  }

  // ==========================================================================
  // VIEW 5: SC-TOP TOCFL SCORE CALCULATOR
  // ==========================================================================
  function buildCalcResultHTML() {
    const res = DB.evaluateTOCFLScore(st.calcListen, st.calcRead);
    const levelsAsc = DB.TOCFL_LEVELS.slice().reverse();
    const nextLv = levelsAsc.find(
      (lv) => res.total < lv.minTotal || res.listen < lv.minListen || res.read < lv.minRead
    );

    return `
      <div class="card-compact" style="background:${esc(res.color)}12;border:1.5px solid ${esc(res.color)};padding:18px;text-align:center;">
        <div style="font-size:12px;font-weight:800;color:var(--text-muted);text-transform:uppercase;">KẾT QUẢ QUY ĐỔI CHỨNG CHỈ SC-TOP</div>
        <div style="font-size:26px;font-weight:900;color:${esc(res.color)};margin:6px 0;">${esc(res.level)}</div>
        <div style="display:flex;justify-content:center;gap:14px;flex-wrap:wrap;font-size:14px;font-weight:800;margin-top:6px;">
          <span>🎧 Nghe: ${res.listen}/800</span>
          <span>📖 Đọc: ${res.read}/800</span>
          <span style="color:var(--primary);">Σ Tổng: ${res.total}/1600</span>
        </div>
        ${
          nextLv
            ? `<div style="margin-top:10px;font-size:13px;color:var(--text-secondary);">
                🎯 Mục tiêu tiếp theo <strong>${esc(nextLv.level)}</strong>: cần thêm
                ${Math.max(0, nextLv.minTotal - res.total)} tổng điểm
                ${nextLv.minListen > res.listen ? `• +${nextLv.minListen - res.listen} Nghe` : ""}
                ${nextLv.minRead > res.read ? `• +${nextLv.minRead - res.read} Đọc` : ""}
              </div>`
            : `<div style="margin-top:10px;font-size:13px;font-weight:800;color:var(--jade);">🏅 Bạn đã đạt mức tối đa TOCFL 6 (C2 Tinh Thông)!</div>`
        }
      </div>
    `;
  }

  function renderCalculator(main) {
    main.innerHTML = `
      <div class="page-header">
        <div>
          <h1>🧮 Công Cụ Tính Điểm &amp; Quy Đổi Chứng Chỉ TOCFL (SC-TOP)</h1>
          <p>Tra cứu chuẩn quy đổi điểm chính thức của Ủy ban Công tác Thúc đẩy Kỳ thi Năng lực Hoa ngữ Quốc gia Đài Loan (SC-TOP).</p>
        </div>
        <button onclick="App.go('tocfl')" class="btn btn-primary">🏆 Thi thử TOCFL ngay</button>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:18px;margin-bottom:20px;">
        <div class="card">
          <h3 style="font-size:16px;font-weight:800;margin-bottom:14px;">Nhập điểm thi Nghe &amp; Đọc (Thang 0 – 800)</h3>

          <div style="margin-bottom:16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <label style="font-size:13.5px;font-weight:800;">🎧 Điểm Nghe hiểu (Listening)</label>
              <input id="calc-listen-num" type="number" min="0" max="800" value="${st.calcListen}" oninput="App.updateCalcScore('listen', this.value)" class="input-field" style="width:96px;padding:6px 10px;text-align:center;font-weight:800;" />
            </div>
            <input id="calc-listen-range" type="range" min="0" max="800" step="5" value="${st.calcListen}" oninput="App.updateCalcScore('listen', this.value)" style="width:100%;accent-color:var(--primary);" />
          </div>

          <div style="margin-bottom:16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <label style="font-size:13.5px;font-weight:800;">📖 Điểm Đọc hiểu (Reading)</label>
              <input id="calc-read-num" type="number" min="0" max="800" value="${st.calcRead}" oninput="App.updateCalcScore('read', this.value)" class="input-field" style="width:96px;padding:6px 10px;text-align:center;font-weight:800;" />
            </div>
            <input id="calc-read-range" type="range" min="0" max="800" step="5" value="${st.calcRead}" oninput="App.updateCalcScore('read', this.value)" style="width:100%;accent-color:var(--ocean);" />
          </div>

          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <span style="font-size:12px;color:var(--text-muted);font-weight:700;align-self:center;">Mức mẫu:</span>
            <button onclick="App.setCalcPreset(350,360)" class="btn btn-sm btn-outline">A1 (710)</button>
            <button onclick="App.setCalcPreset(440,450)" class="btn btn-sm btn-outline">A2 (890)</button>
            <button onclick="App.setCalcPreset(485,495)" class="btn btn-sm btn-outline">B1 (980)</button>
            <button onclick="App.setCalcPreset(560,570)" class="btn btn-sm btn-outline">B2 (1130)</button>
            <button onclick="App.setCalcPreset(610,610)" class="btn btn-sm btn-outline">C1 (1220)</button>
          </div>
        </div>

        <div class="card" style="display:flex;flex-direction:column;justify-content:center;">
          <div id="calc-result-panel">${buildCalcResultHTML()}</div>
        </div>
      </div>

      <div class="card">
        <h3 style="font-size:16px;font-weight:800;margin-bottom:12px;">📋 Bảng Chuẩn Điểm Đậu Chứng Chỉ TOCFL Chính Thức (SC-TOP)</h3>
        <div style="overflow-x:auto;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Cấp độ chứng chỉ</th>
                <th>Nhóm Band</th>
                <th>Nghe tối thiểu</th>
                <th>Đọc tối thiểu</th>
                <th>Tổng điểm đậu</th>
              </tr>
            </thead>
            <tbody>
              ${DB.TOCFL_LEVELS.map(
                (lv) => `
                <tr>
                  <td><strong style="color:${esc(lv.color)};">${esc(lv.level)}</strong></td>
                  <td><span class="tag">${esc(lv.band)}</span></td>
                  <td>${lv.minListen > 0 ? lv.minListen : "Không yêu cầu sàn"}</td>
                  <td>${lv.minRead > 0 ? lv.minRead : "Không yêu cầu sàn"}</td>
                  <td><strong>≥ ${lv.minTotal}</strong></td>
                </tr>
              `
              ).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function updateCalcScore(which, rawVal) {
    const v = Math.max(0, Math.min(800, Number(rawVal) || 0));
    if (which === "listen") {
      st.calcListen = v;
      const n = el("calc-listen-num");
      const r = el("calc-listen-range");
      if (n && Number(n.value) !== v) n.value = v;
      if (r && Number(r.value) !== v) r.value = v;
    } else {
      st.calcRead = v;
      const n = el("calc-read-num");
      const r = el("calc-read-range");
      if (n && Number(n.value) !== v) n.value = v;
      if (r && Number(r.value) !== v) r.value = v;
    }
    const panel = el("calc-result-panel");
    if (panel) panel.innerHTML = buildCalcResultHTML();
  }

  function setCalcPreset(l, r) {
    st.calcListen = l;
    st.calcRead = r;
    renderCurrentView();
  }

  // ==========================================================================
  // VIEW 6: DICTIONARY, PERSONAL NOTEBOOKS & LIFE TOPICS
  // ==========================================================================
  function buildWordCardRow(w) {
    const saved = Store.isWordSavedAnywhere(w.id);
    const showZy = Store.state.showZhuyin !== false;
    const zy = w.zy || (DB.pinyinToZhuyin ? DB.pinyinToZhuyin(w.py) : "");
    return `
      <div class="card-compact" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <div style="min-width:0;flex:1;">
          <div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;">
            <span class="hanzi" style="font-size:24px;font-weight:900;cursor:pointer;" onclick="VoiceService.speak('${escJs(w.hz)}')">${esc(fmt(w.hz))}</span>
            <span style="font-size:14.5px;font-weight:800;color:var(--primary);">${esc(w.py)}</span>
            ${showZy && zy ? `<span class="hanzi" style="font-size:13px;font-weight:800;color:var(--ocean);">${esc(zy)}</span>` : ""}
            ${w.hv ? `<span class="tag">[${esc(w.hv)}]</span>` : ""}
            <span class="tag tag-ocean">${esc(w.tocfl || "A1")}</span>
            <span style="font-size:12px;color:var(--text-muted);font-weight:700;">${esc(w.bookTitle)}${w.bookId !== "tw_topics" ? ` • Bài ${w.lessonNum}` : ""}</span>
          </div>
          <div style="font-size:14px;font-weight:700;margin-top:3px;">${esc(w.vi)}</div>
          ${
            w.exZh
              ? `<div style="font-size:12.5px;margin-top:4px;padding:6px 10px;border-radius:8px;background:var(--bg-subtle);">
                  <div class="hanzi" style="font-weight:700;cursor:pointer;" onclick="VoiceService.speak('${escJs(w.exZh)}')">🔊 ${esc(fmt(w.exZh))}</div>
                  ${w.exPy ? `<div style="color:var(--primary);font-size:12px;font-weight:600;">${esc(w.exPy)}</div>` : ""}
                  <div style="color:var(--text-secondary);">${esc(w.exVi)}</div>
                </div>`
              : ""
          }
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button onclick="VoiceService.speak('${escJs(w.hz)}')" class="btn btn-sm btn-outline" title="Nghe phát âm">🔊</button>
          <button onclick="App.openExamplesModal('${escJs(w.hz)}')" class="btn btn-sm btn-subtle">📖 3 VD</button>
          <button onclick="App.openNotebookModal('${escJs(w.id)}')" class="btn btn-sm ${saved ? "btn-jade" : "btn-outline"}">${saved ? "★ Đã lưu" : "☆ Sổ tay"}</button>
        </div>
      </div>
    `;
  }

  function filterDictWords() {
    const raw = (st.dictQuery || "").trim();
    if (!raw) return DB.ALL_WORDS;
    const qNorm = stripToneSearch(raw);
    const qTc = DB.toTraditional(raw);
    return DB.ALL_WORDS.filter((w) => {
      return (
        w.hz.includes(raw) ||
        w.hz.includes(qTc) ||
        DB.toSimplified(w.hz).includes(raw) ||
        stripToneSearch(w.py).includes(qNorm) ||
        stripToneSearch(w.vi).includes(qNorm) ||
        stripToneSearch(w.hv || "").includes(qNorm) ||
        (w.zy && w.zy.includes(raw))
      );
    });
  }

  function buildDictBodyHTML() {
    if (st.dictTab === "search") {
      const list = filterDictWords();
      const shown = list.slice(0, st.dictLimit);
      return `
        <div style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">
          Tìm thấy <strong>${list.length}</strong> từ vựng Phồn thể trong ${DB.TEXTBOOKS.length} giáo trình &amp; 8 bộ chủ đề Đài Loan.
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${shown.map(buildWordCardRow).join("") || `<div class="card-compact" style="color:var(--text-muted);">Không tìm thấy từ khớp với "${esc(st.dictQuery)}". Thử tra bằng chữ Hán, Pinyin không dấu, Chú âm ㄅㄆㄇㄈ hoặc nghĩa tiếng Việt!</div>`}
        </div>
        ${
          list.length > st.dictLimit
            ? `<div style="text-align:center;margin-top:14px;">
                <button onclick="App.loadMoreDict()" class="btn btn-outline">Xem thêm từ vựng (${list.length - st.dictLimit} từ còn lại)</button>
              </div>`
            : ""
        }
      `;
    }

    if (st.dictTab === "notebooks") {
      return `
        <div class="card" style="margin-bottom:14px;padding:16px 18px;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input id="dict-new-nb-input" type="text" class="input-field" style="flex:1;min-width:220px;" placeholder="Tạo sổ tay mới (VD: Từ vựng Công xưởng, Trà sữa, Ôn thi TOCFL B1)..." onkeydown="if(event.key==='Enter') App.createNotebookFromPage()" />
            <button onclick="App.createNotebookFromPage()" class="btn btn-primary">+ Tạo sổ tay</button>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:14px;">
          ${Store.state.notebooks
            .map((nb) => {
              const words = nb.wordIds.map((id) => DB.WORD_BY_ID[id]).filter(Boolean);
              return `
                <div class="card">
                  <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
                    <div>
                      <h3 style="font-size:16.5px;font-weight:800;">📒 ${esc(nb.name)}</h3>
                      <div style="font-size:12.5px;color:var(--text-muted);">${words.length} từ vựng đã lưu (có đầy đủ Pinyin câu ví dụ &amp; ㄅㄆㄇㄈ)</div>
                    </div>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;">
                      <button onclick="App.studyNotebook('${escJs(nb.id)}','flashcard')" ${!words.length ? "disabled" : ""} class="btn btn-sm btn-primary">🗂️ Ôn Flashcard</button>
                      <button onclick="App.studyNotebook('${escJs(nb.id)}','quiz')" ${words.length < 4 ? "disabled" : ""} class="btn btn-sm btn-outline">🀄 Ghép thẻ</button>
                      ${
                        Store.state.notebooks.length > 1
                          ? `<button onclick="App.deleteNotebookById('${escJs(nb.id)}')" class="btn btn-sm btn-subtle">🗑 Xóa</button>`
                          : ""
                      }
                    </div>
                  </div>
                  ${
                    words.length
                      ? `<div style="display:flex;flex-direction:column;gap:8px;">${words.map(buildWordCardRow).join("")}</div>`
                      : `<div style="font-size:13px;color:var(--text-muted);">Sổ tay đang trống — hãy bấm <strong>☆ Sổ tay</strong> ở bất kỳ từ vựng nào hoặc lưu nguyên 1 bộ từ chủ đề Đài Loan!</div>`
                  }
                </div>
              `;
            })
            .join("")}
        </div>
      `;
    }

    if (st.dictTab === "tocfl") {
      const list = DB.ALL_WORDS.filter((w) => (w.tocfl || "A1") === st.dictTocfl);
      return `
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <div class="segmented">
            ${["A1", "A2", "B1", "B2", "C1"]
              .map(
                (lv) =>
                  `<button onclick="App.setDictTocfl('${lv}')" class="seg-btn ${st.dictTocfl === lv ? "active" : ""}">TOCFL ${lv} (${DB.ALL_WORDS.filter((w) => (w.tocfl || "A1") === lv).length})</button>`
              )
              .join("")}
          </div>
          <button onclick="App.studyTocflLevel('${escJs(st.dictTocfl)}')" class="btn btn-sm btn-primary">🗂️ Luyện Flashcard cấp ${esc(st.dictTocfl)}</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${list.slice(0, st.dictLimit).map(buildWordCardRow).join("")}
        </div>
        ${
          list.length > st.dictLimit
            ? `<div style="text-align:center;margin-top:14px;"><button onclick="App.loadMoreDict()" class="btn btn-outline">Xem thêm (${list.length - st.dictLimit} từ)</button></div>`
            : ""
        }
      `;
    }

    // 8 Practical Taiwan Topic Packs (Công xưởng, Trà sữa, 7-11, Thuê nhà, Y tế, Chợ đêm, Du học, Làm thêm & MRT)
    const packs = (TW && TW.TAIWAN_TOPIC_PACKS) || [];
    const activePack = packs.find((p) => p.id === st.dictTopicId) || packs[0];
    if (!activePack) return "";
    const packWords = activePack.words || [];

    return `
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(225px,1fr));gap:10px;margin-bottom:16px;">
        ${packs
          .map((p) => {
            const active = p.id === activePack.id;
            return `
            <button onclick="App.setDictTopic('${escJs(p.id)}')" class="card-compact" style="text-align:left;${active ? "border-color:var(--primary);background:var(--primary-soft);" : ""}">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:22px;">${p.icon}</span>
                <span class="tag ${active ? "tag-primary" : "tag-amber"}">${p.words.length} từ • ${esc(p.badge)}</span>
              </div>
              <div style="font-size:14px;font-weight:800;margin-top:6px;">${esc(p.name)}</div>
              <div style="font-size:12px;color:var(--text-muted);margin-top:2px;">${esc(p.desc)}</div>
            </button>
          `;
          })
          .join("")}
      </div>

      <div class="card">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div>
            <h3 style="font-size:16.5px;font-weight:800;">${activePack.icon} ${esc(activePack.name)} (${packWords.length} từ thực chiến)</h3>
            <p style="font-size:13px;color:var(--text-secondary);">${esc(activePack.desc)} — Đầy đủ Chú âm ㄅㄆㄇㄈ &amp; Pinyin câu ví dụ.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button onclick="App.studyLifeTopic('${escJs(activePack.id)}', 'flashcard')" class="btn btn-sm btn-primary">🗂️ Ôn Flashcard bộ này</button>
            <button onclick="App.studyLifeTopic('${escJs(activePack.id)}', 'quiz')" class="btn btn-sm btn-outline">🀄 Ghép thẻ bộ này</button>
            <button onclick="App.saveTopicPack('${escJs(activePack.id)}')" class="btn btn-sm btn-jade">📒 Lưu cả bộ vào Sổ tay</button>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${packWords.map(buildWordCardRow).join("")}
        </div>
      </div>
    `;
  }

  function renderDictionary(main) {
    const showZy = Store.state.showZhuyin !== false;
    main.innerHTML = `
      <div class="page-header">
        <div>
          <h1>📖 Từ Điển Phồn Thể, Sổ Tay &amp; 8 Chủ Đề Thực Tế Đài Loan</h1>
          <p>Tra nhanh ${DB.ALL_WORDS.length}+ từ vựng chuẩn Đài Loan (kèm Pinyin, Chú âm ㄅㄆㄇㄈ, âm Hán Việt &amp; câu ví dụ có sẵn Pinyin).</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button onclick="PracticeStudio.toggleVocabZhuyin(); App.syncTopBar(); App.go('dictionary')" class="btn btn-sm btn-outline">ㄅㄆㄇㄈ: ${showZy ? "Đang bật" : "Đang tắt"}</button>
          <button onclick="App.go('translate')" class="btn btn-sm btn-primary">🌐 Dịch &amp; Đọc Ruby Pinyin</button>
        </div>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
        <div class="segmented">
          ${[
            ["topics", "🇹🇼 8 Chủ đề thực tế Đài Loan"],
            ["search", "🔍 Tra cứu toàn bộ"],
            ["notebooks", `📒 Sổ tay cá nhân (${Store.state.notebooks.length})`],
            ["tocfl", "🏷️ Theo cấp TOCFL (A1–C1)"]
          ]
            .map(
              ([id, lbl]) =>
                `<button onclick="App.setDictTab('${id}')" class="seg-btn ${st.dictTab === id ? "active" : ""}">${lbl}</button>`
            )
            .join("")}
        </div>
      </div>

      ${
        st.dictTab === "search"
          ? `<div style="margin-bottom:14px;">
              <input id="dict-search-input" type="text" value="${esc(st.dictQuery)}" oninput="App.onDictSearch(this.value)" class="input-field" placeholder="🔍 Gõ chữ Phồn/Giản (VD: 珍珠奶茶, 領班), Pinyin (weitang), Chú âm (ㄨㄟˊ) hoặc nghĩa Việt..." />
            </div>`
          : ""
      }

      <div id="dict-results-body">${buildDictBodyHTML()}</div>
    `;
  }

  function setDictTab(tab) {
    st.dictTab = tab;
    st.dictLimit = 48;
    renderCurrentView();
  }

  function onDictSearch(val) {
    st.dictQuery = val || "";
    st.dictLimit = 48;
    const body = el("dict-results-body");
    if (body) body.innerHTML = buildDictBodyHTML();
  }

  function loadMoreDict() {
    st.dictLimit += 48;
    const body = el("dict-results-body");
    if (body) body.innerHTML = buildDictBodyHTML();
  }

  function setDictTocfl(lv) {
    st.dictTocfl = lv;
    st.dictLimit = 48;
    renderCurrentView();
  }

  function setDictTopic(topicId) {
    st.dictTopicId = topicId;
    renderCurrentView();
  }

  function createNotebookFromPage() {
    const inp = el("dict-new-nb-input");
    if (!inp) return;
    if (Store.createNotebook(inp.value)) {
      Voice.playEffect("win");
      renderCurrentView();
    }
  }

  function deleteNotebookById(nbId) {
    Store.deleteNotebook(nbId);
    renderCurrentView();
  }

  function studyNotebook(nbId, tab) {
    const nb = Store.state.notebooks.find((n) => n.id === nbId);
    if (!nb) return;
    const words = nb.wordIds.map((id) => DB.WORD_BY_ID[id]).filter(Boolean);
    launchCustomDeckPractice(words, `Sổ tay: ${nb.name}`, tab);
  }

  function studyTocflLevel(lv) {
    const words = shuffle(DB.ALL_WORDS.filter((w) => (w.tocfl || "A1") === lv)).slice(0, 25);
    launchCustomDeckPractice(words, `Từ vựng TOCFL ${lv}`, "flashcard");
  }

  function studyLifeTopic(topicId, modeTab) {
    const packs = (TW && TW.TAIWAN_TOPIC_PACKS) || [];
    const pack = packs.find((p) => p.id === topicId);
    if (pack && pack.words.length) {
      launchCustomDeckPractice(pack.words, `Chủ đề: ${pack.shortName}`, modeTab || "flashcard");
      return;
    }
    const topic = DB.LIFE_TOPICS.find((t) => t.id === topicId);
    const words = DB.getTopicWords(topicId);
    if (topic && words.length) launchCustomDeckPractice(words, `Chủ đề: ${topic.name}`, modeTab || "flashcard");
  }

  function saveTopicPack(packId) {
    const packs = (TW && TW.TAIWAN_TOPIC_PACKS) || [];
    const pack = packs.find((p) => p.id === packId);
    if (!pack || !Store.saveTopicPackToNotebook) return;
    Store.saveTopicPackToNotebook(`${pack.icon} ${pack.shortName}`, pack.words.map((w) => w.id));
    Voice.playEffect("complete");
    syncTopBar();
    st.dictTab = "notebooks";
    renderCurrentView();
  }

  // ==========================================================================
  // VIEW 7: GRAMMAR LIBRARY (PATTERNS + 3D FLASHCARD + CLOZE QUIZ)
  // ==========================================================================
  function filterGrammarList() {
    const q = stripToneSearch((st.gramQuery || "").trim());
    return DB.ALL_GRAMMAR.filter((g) => {
      if (st.gramTab === "saved" && !Store.state.savedGrammarIds.includes(g.id)) return false;
      if (st.gramTab === "mastered" && !(Store.state.masteredGrammarIds || []).includes(g.id)) return false;
      if (st.gramTab === "tocfl" && st.gramTocfl !== "all" && g.tocfl !== st.gramTocfl) return false;
      if (st.gramTab === "book" && st.gramBook !== "all" && g.bookId !== st.gramBook) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        stripToneSearch(g.title).includes(q) ||
        g.formula.toLowerCase().includes(q) ||
        stripToneSearch(g.note).includes(q)
      );
    });
  }

  function extractGlobalGramKeyword(gr) {
    const m = String(gr.title || "").match(/[\u4e00-\u9fff]{1,4}/);
    return m ? m[0] : "";
  }

  function buildGrammarListHTML() {
    const list = filterGrammarList();
    if (!list.length) {
      return `<div class="card" style="color:var(--text-muted);text-align:center;padding:28px;">
        Không tìm thấy cấu trúc ngữ pháp phù hợp với bộ lọc hiện tại.
      </div>`;
    }

    if (st.gramMode === "flashcard") {
      if (st.gramCardIdx >= list.length) st.gramCardIdx = 0;
      const g = list[st.gramCardIdx];
      const ex = (g.examples && g.examples[0]) || { zh: "", py: "", vi: "" };
      const mastered = (Store.state.masteredGrammarIds || []).includes(g.id);
      return `
        <div class="fc-stage">
          <div class="fc-card" onclick="App.flipGlobalGramCard()">
            <div style="position:absolute;top:14px;left:16px;display:flex;gap:6px;">
              <span class="tag tag-ocean">TOCFL ${esc(g.tocfl)}</span>
              <span class="tag">${esc(g.bookTitle)} • Bài ${g.lessonNum}</span>
              <span class="tag tag-primary">${st.gramCardIdx + 1}/${list.length}</span>
            </div>
            ${
              !st.gramCardFlipped
                ? `
                  <div class="hanzi" style="font-size:28px;font-weight:900;color:var(--primary);margin-bottom:10px;">${esc(fmt(g.title))}</div>
                  <div style="font-size:15px;color:var(--text-secondary);max-width:540px;">${esc(g.note)}</div>
                  ${ex.vi ? `<div class="card-compact" style="margin-top:14px;background:var(--bg-subtle);">🇻🇳 Thử đặt câu cho nghĩa:<br /><b>"${esc(ex.vi)}"</b></div>` : ""}
                  <div style="font-size:12px;color:var(--text-muted);margin-top:16px;">👆 Nhấn thẻ để lật xem Công thức &amp; Câu ví dụ chuẩn</div>
                `
                : `
                  <div class="card-compact hanzi" style="background:var(--primary-soft);color:var(--primary-text);font-size:17px;font-weight:900;margin-bottom:12px;">
                    📐 ${esc(fmt(g.formula))}
                  </div>
                  ${
                    ex.zh
                      ? `<div class="card-compact" style="background:var(--bg-subtle);width:100%;">
                          <div class="hanzi" style="font-size:21px;font-weight:900;">${esc(fmt(ex.zh))}</div>
                          <div style="font-size:13.5px;color:var(--primary);font-weight:700;margin:3px 0;">${esc(ex.py)}</div>
                          <div style="font-size:13.5px;color:var(--text-secondary);">${esc(ex.vi)}</div>
                          <button onclick="event.stopPropagation(); VoiceService.speak('${escJs(ex.zh)}')" class="btn btn-sm btn-primary" style="margin-top:8px;">🔊 Nghe câu mẫu</button>
                        </div>`
                      : ""
                  }
                `
            }
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;flex-wrap:wrap;gap:8px;">
            <button onclick="App.stepGlobalGramCard(-1)" class="btn btn-outline">⬅ Cấu trúc trước</button>
            <button onclick="App.toggleMasterGrammar('${escJs(g.id)}')" class="btn ${mastered ? "btn-jade" : "btn-outline"}">${mastered ? "✅ Đã thuộc" : "✓ Đánh dấu thuộc"}</button>
            <button onclick="App.stepGlobalGramCard(1)" class="btn btn-primary">Cấu trúc tiếp ➔</button>
          </div>
        </div>
      `;
    }

    if (st.gramMode === "cloze") {
      const curGr = list[st.gramClozeIdx % list.length];
      const ex = (curGr.examples && curGr.examples[0]) || { zh: "", py: "", vi: "" };
      const kw = extractGlobalGramKeyword(curGr);
      const blanked = kw && ex.zh.includes(kw) ? fmt(ex.zh).replace(fmt(kw), "（＿＿＿）") : fmt(ex.zh);
      const answerVal = kw || curGr.title;
      const distractors = DB.ALL_GRAMMAR.map((x) => (kw ? extractGlobalGramKeyword(x) : x.title))
        .filter((x) => x && x !== answerVal)
        .filter((v, i, a) => a.indexOf(v) === i)
        .slice(0, 3);
      const opts = [answerVal, ...distractors];
      const rot = st.gramClozeIdx % Math.max(1, opts.length);
      const ordered = [...opts.slice(rot), ...opts.slice(0, rot)];
      const ansIdx = ordered.indexOf(answerVal);

      return `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span class="tag tag-ocean">🧩 Luyện Cloze Ngữ Pháp • Câu ${(st.gramClozeIdx % list.length) + 1}/${list.length}</span>
            <span class="tag">${esc(curGr.bookTitle)} • TOCFL ${esc(curGr.tocfl)}</span>
          </div>
          <div class="card-compact" style="background:var(--bg-subtle);margin-bottom:14px;">
            <div class="hanzi" style="font-size:22px;font-weight:900;margin-bottom:4px;">${esc(blanked)}</div>
            <div style="font-size:14px;color:var(--text-secondary);">🇻🇳 Nghĩa câu: "${esc(ex.vi)}"</div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;">
            ${ordered
              .map((opt, idx) => {
                const picked = st.gramClozePicked !== null;
                let bg = "var(--surface)";
                if (picked && idx === ansIdx) bg = "var(--jade-soft)";
                else if (picked && st.gramClozePicked === idx && idx !== ansIdx) bg = "var(--primary-soft)";
                return `<button onclick="App.answerGlobalGramCloze(${idx}, ${ansIdx}, '${escJs(curGr.id)}', '${escJs(ex.zh)}')" class="card-compact hanzi" style="font-weight:800;font-size:16px;background:${bg};">${esc(fmt(opt))}</button>`;
              })
              .join("")}
          </div>
          ${
            st.gramClozePicked !== null
              ? `<div class="card-compact" style="margin-top:14px;background:var(--bg-subtle);">
                  <div style="font-weight:800;color:${st.gramClozePicked === ansIdx ? "var(--jade)" : "var(--primary)"};">
                    ${st.gramClozePicked === ansIdx ? "✅ Chính xác!" : "❌ Chưa đúng!"} Cấu trúc đúng: <span class="hanzi">${esc(fmt(curGr.title))}</span>
                  </div>
                  <div style="font-size:13px;color:var(--text-secondary);margin-top:4px;">📐 ${esc(fmt(curGr.formula))} — ${esc(curGr.note)}</div>
                  <button onclick="App.nextGlobalGramCloze()" class="btn btn-sm btn-primary" style="margin-top:8px;">Câu Cloze tiếp theo ➔</button>
                </div>`
              : ""
          }
        </div>
      `;
    }

    return `
      <div style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">Hiển thị <strong>${list.length}</strong> cấu trúc ngữ pháp</div>
      <div style="display:flex;flex-direction:column;gap:12px;">
        ${list
          .map((g) => {
            const isSaved = Store.state.savedGrammarIds.includes(g.id);
            const isMastered = (Store.state.masteredGrammarIds || []).includes(g.id);
            return `
              <div class="card" style="padding:18px 20px;${isMastered ? "border-color:var(--jade-border);" : ""}">
                <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:8px;">
                  <div>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:5px;">
                      <span class="tag tag-ocean">TOCFL ${esc(g.tocfl)}</span>
                      <span class="tag">${esc(g.bookTitle)} • Bài ${g.lessonNum}</span>
                      ${isMastered ? `<span class="tag tag-jade">✓ Đã thuộc</span>` : ""}
                    </div>
                    <h3 style="font-size:16.5px;font-weight:800;">${esc(g.title)}</h3>
                  </div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button onclick="App.toggleMasterGrammar('${escJs(g.id)}')" class="btn btn-sm ${isMastered ? "btn-jade" : "btn-outline"}">
                      ${isMastered ? "✅ Đã thuộc" : "✓ Thuộc"}
                    </button>
                    <button onclick="App.toggleSaveGrammar('${escJs(g.id)}')" class="btn btn-sm ${isSaved ? "btn-primary" : "btn-outline"}">
                      ${isSaved ? "★ Đã lưu" : "☆ Lưu"}
                    </button>
                    <button onclick="App.openBookLesson('${escJs(g.bookId)}', ${g.lessonNum}, 'grammar')" class="btn btn-sm btn-subtle">Vào bài học ➔</button>
                  </div>
                </div>

                <div class="card-compact hanzi" style="background:var(--primary-soft);border-color:color-mix(in srgb, var(--primary) 26%, var(--border));color:var(--primary-text);font-size:15px;font-weight:800;margin-bottom:8px;">
                  📐 ${esc(fmt(g.formula))}
                </div>

                <p style="font-size:13.5px;color:var(--text-secondary);margin-bottom:10px;">${esc(g.note)}</p>

                <div style="display:flex;flex-direction:column;gap:6px;">
                  ${g.examples
                    .map(
                      (ex) => `
                      <div class="card-compact" style="background:var(--bg-subtle);padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
                        <div>
                          <div class="hanzi" style="font-size:15.5px;font-weight:700;">${esc(fmt(ex.zh))}</div>
                          <div style="font-size:12.5px;color:var(--primary);font-weight:600;">${esc(ex.py)}</div>
                          <div style="font-size:12.5px;color:var(--text-secondary);">${esc(ex.vi)}</div>
                        </div>
                        <button onclick="VoiceService.speak('${escJs(ex.zh)}')" class="btn btn-sm btn-outline">🔊</button>
                      </div>
                    `
                    )
                    .join("")}
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function renderGrammar(main) {
    main.innerHTML = `
      <div class="page-header">
        <div>
          <h1>📐 Hệ Thống Ngữ Pháp Tiếng Trung Đài Loan (${DB.ALL_GRAMMAR.length} Cấu Trúc)</h1>
          <p>Học ngữ pháp theo ${DB.TEXTBOOKS.length} giáo trình &amp; cấp TOCFL A1–C1 với công thức trực quan, <strong>Flashcard 3D</strong> và <strong>Luyện điền khuyết Cloze Quiz</strong>.</p>
        </div>
        <div class="segmented">
          <button onclick="App.setGlobalGramMode('list')" class="seg-btn ${st.gramMode === "list" ? "active" : ""}">📋 Danh sách</button>
          <button onclick="App.setGlobalGramMode('flashcard')" class="seg-btn ${st.gramMode === "flashcard" ? "active" : ""}">🗂️ Flashcard 3D</button>
          <button onclick="App.setGlobalGramMode('cloze')" class="seg-btn ${st.gramMode === "cloze" ? "active" : ""}">🧩 Luyện Cloze</button>
        </div>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
        <div class="segmented">
          ${[
            ["top", `⭐ Tất cả (${DB.ALL_GRAMMAR.length})`],
            ["tocfl", "🏷️ Theo cấp TOCFL"],
            ["book", "📚 Theo giáo trình"],
            ["saved", `★ Đã lưu (${Store.state.savedGrammarIds.length})`],
            ["mastered", `✓ Đã thuộc (${(Store.state.masteredGrammarIds || []).length})`]
          ]
            .map(
              ([id, lbl]) =>
                `<button onclick="App.setGramTab('${id}')" class="seg-btn ${st.gramTab === id ? "active" : ""}">${lbl}</button>`
            )
            .join("")}
        </div>

        ${
          st.gramTab === "tocfl"
            ? `<div class="segmented">
                ${["all", "A1", "A2", "B1", "B2", "C1"]
                  .map(
                    (lv) =>
                      `<button onclick="App.setGramFilter('tocfl','${lv}')" class="seg-btn ${st.gramTocfl === lv ? "active" : ""}">${lv === "all" ? "Tất cả" : "TOCFL " + lv}</button>`
                  )
                  .join("")}
              </div>`
            : st.gramTab === "book"
            ? `<select class="select-pill" onchange="App.setGramFilter('book', this.value)">
                <option value="all" ${st.gramBook === "all" ? "selected" : ""}>Tất cả ${DB.TEXTBOOKS.length} giáo trình</option>
                ${DB.TEXTBOOKS.map((b) => `<option value="${esc(b.id)}" ${st.gramBook === b.id ? "selected" : ""}>${esc(b.title)}</option>`).join("")}
              </select>`
            : ""
        }
      </div>

      <div style="margin-bottom:14px;">
        <input type="text" value="${esc(st.gramQuery)}" oninput="App.onGramSearch(this.value)" class="input-field" placeholder="🔍 Tìm cấu trúc ngữ pháp (VD: 把, 與其...不如, 儘管, 順便, 自從)..." />
      </div>

      <div id="gram-results-body">${buildGrammarListHTML()}</div>
    `;
  }

  function setGramTab(tab) {
    st.gramTab = tab;
    st.gramCardIdx = 0;
    st.gramClozePicked = null;
    renderCurrentView();
  }
  function setGlobalGramMode(m) {
    st.gramMode = m;
    st.gramCardFlipped = false;
    st.gramClozePicked = null;
    renderCurrentView();
  }
  function flipGlobalGramCard() {
    Voice.playEffect("pop");
    st.gramCardFlipped = !st.gramCardFlipped;
    renderCurrentView();
  }
  function stepGlobalGramCard(delta) {
    const list = filterGrammarList();
    if (!list.length) return;
    st.gramCardIdx = (st.gramCardIdx + delta + list.length) % list.length;
    st.gramCardFlipped = false;
    renderCurrentView();
  }
  function answerGlobalGramCloze(pickedIdx, ansIdx, grId, exZh) {
    if (st.gramClozePicked !== null) return;
    st.gramClozePicked = pickedIdx;
    const ok = pickedIdx === ansIdx;
    if (ok) {
      if (Store.toggleMasteredGrammar && !(Store.state.masteredGrammarIds || []).includes(grId)) {
        Store.toggleMasteredGrammar(grId);
      } else {
        Store.recordActivity(1, 4);
      }
      if (exZh) Store.creditWordsInSentence(exZh);
    }
    Voice.playEffect(ok ? "win" : "wrong");
    if (exZh) Voice.speak(exZh);
    syncTopBar();
    renderCurrentView();
  }
  function nextGlobalGramCloze() {
    st.gramClozeIdx++;
    st.gramClozePicked = null;
    renderCurrentView();
  }
  function setGramFilter(kind, val) {
    if (kind === "tocfl") st.gramTocfl = val;
    else st.gramBook = val;
    renderCurrentView();
  }
  function onGramSearch(val) {
    st.gramQuery = val || "";
    const body = el("gram-results-body");
    if (body) body.innerHTML = buildGrammarListHTML();
  }
  function toggleSaveGrammar(gId) {
    Store.toggleSavedGrammar(gId);
    Voice.playEffect("pop");
    renderCurrentView();
  }
  function toggleMasterGrammar(gId) {
    if (Store.toggleMasteredGrammar) Store.toggleMasteredGrammar(gId);
    Voice.playEffect("win");
    syncTopBar();
    renderCurrentView();
  }

  // ==========================================================================
  // VIEW 8: TOP 50 CHINESE RADICALS (LEARN + MIZIGE WRITING + 10-Q QUIZ)
  // ==========================================================================
  function renderRadicals(main) {
    const masteredCount = Store.state.masteredRadicals.length;
    const pct = Math.round((masteredCount / DB.RADICALS_50.length) * 100);
    const sel = DB.RADICALS_50.find((r) => r.id === st.radSelectedId) || DB.RADICALS_50[0];

    main.innerHTML = `
      <div class="page-header">
        <div>
          <h1><span class="hanzi">部</span> 50 Bộ Thủ Hán Tự Phồn Thể Thông Dụng Nhất</h1>
          <p>Nắm vững 50 bộ thủ cốt lõi giúp bạn đoán nghĩa và nhớ mặt hơn 80% chữ Hán Phồn thể thông dụng ở Đài Loan.</p>
        </div>
        <div class="segmented">
          <button onclick="App.setRadTab('learn')" class="seg-btn ${st.radTab === "learn" ? "active" : ""}">📖 Học 50 bộ thủ</button>
          <button onclick="App.setRadTab('write')" class="seg-btn ${st.radTab === "write" ? "active" : ""}">✍️ Luyện viết 米字格</button>
          <button onclick="App.setRadTab('quiz')" class="seg-btn ${st.radTab === "quiz" ? "active" : ""}">🎯 Trắc nghiệm 10 câu</button>
        </div>
      </div>

      <div class="card-compact" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:800;margin-bottom:6px;">
          <span>Tiến độ chinh phục 50 Bộ thủ</span>
          <span style="color:var(--jade);">${masteredCount} / ${DB.RADICALS_50.length} bộ đã thuộc (${pct}%)</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
      </div>

      ${st.radTab === "learn" ? buildRadicalsLearnHTML(sel) : st.radTab === "write" ? buildRadicalsWriteHTML(sel) : buildRadicalsQuizHTML()}
    `;

    if (st.radTab === "write") {
      setTimeout(initRadWriteCanvas, 0);
    }
  }

  function buildRadicalsLearnHTML(sel) {
    const isMastered = Store.state.masteredRadicals.includes(sel.id);
    const q = stripToneSearch((st.radQuery || "").trim());
    const list = DB.RADICALS_50.filter(
      (r) =>
        !q ||
        r.char.includes(st.radQuery) ||
        r.variants.includes(st.radQuery) ||
        stripToneSearch(r.hv).includes(q) ||
        stripToneSearch(r.vi).includes(q) ||
        stripToneSearch(r.py).includes(q)
    );

    return `
      <!-- Selected Radical Detail Card -->
      <div class="card" style="margin-bottom:16px;">
        <div style="display:flex;align-items:flex-start;gap:18px;flex-wrap:wrap;">
          <div style="width:92px;height:92px;border-radius:16px;background:var(--primary-soft);border:2px solid var(--primary);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            <span class="hanzi" style="font-size:52px;font-weight:900;color:var(--primary);line-height:1;">${esc(sel.char)}</span>
          </div>
          <div style="flex:1;min-width:240px;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
              <span class="tag tag-primary">#${sel.rank} • ${sel.strokes} nét</span>
              <span class="tag tag-ocean">Biến thể: <span class="hanzi">${esc(sel.variants)}</span></span>
              <span class="tag">${esc(sel.freqNote)}</span>
            </div>
            <h2 style="font-size:20px;font-weight:900;">Bộ ${esc(sel.hv)} (${esc(sel.py)}) — ${esc(sel.vi)}</h2>
            <p style="font-size:13.5px;color:var(--text-secondary);margin-top:4px;">💡 ${esc(sel.tip)}</p>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:10px;">
              <span style="font-size:12.5px;font-weight:800;color:var(--text-muted);">Chữ tiêu biểu:</span>
              ${sel.examples
                .map(
                  (ex) =>
                    `<button onclick="App.openExamplesModal('${escJs(ex)}')" class="pill-btn hanzi" style="font-size:16px;font-weight:800;">${esc(ex)}</button>`
                )
                .join("")}
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:7px;">
            <button onclick="App.toggleMasteredRadical('${escJs(sel.id)}')" class="btn ${isMastered ? "btn-jade" : "btn-primary"}">
              ${isMastered ? "✅ Đã thuộc bộ này" : "✓ Đánh dấu đã thuộc"}
            </button>
            <button onclick="App.practiceWriteRadical('${escJs(sel.id)}')" class="btn btn-outline">✍️ Tập viết 米字格</button>
          </div>
        </div>
      </div>

      <div style="margin-bottom:12px;">
        <input type="text" value="${esc(st.radQuery)}" oninput="App.onRadSearch(this.value)" class="input-field" placeholder="🔍 Lọc nhanh bộ thủ (VD: thủy, ngôn, tâm, 氵, 言)..." />
      </div>

      <div id="rad-grid-wrap" class="radical-grid">
        ${list
          .map((r) => {
            const m = Store.state.masteredRadicals.includes(r.id);
            const active = r.id === sel.id;
            return `
              <button onclick="App.selectRadical('${escJs(r.id)}')" class="radical-tile ${m ? "is-mastered" : ""}" style="${active ? "border-color:var(--primary);box-shadow:0 0 0 2px var(--primary-soft);" : ""}">
                <span style="font-size:10.5px;font-weight:800;color:var(--text-muted);">#${r.rank} • ${r.strokes} nét</span>
                <span class="hanzi" style="font-size:32px;font-weight:900;line-height:1.15;">${esc(r.char)}</span>
                <span style="font-size:12px;font-weight:800;color:var(--primary);">${esc(r.hv)}</span>
                <span style="font-size:11.5px;color:var(--text-secondary);line-height:1.25;">${esc(r.vi.split(",")[0])}</span>
              </button>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function buildRadicalsWriteHTML(sel) {
    const idx = DB.RADICALS_50.findIndex((r) => r.id === sel.id);
    return `
      <div class="card" style="text-align:center;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <button onclick="App.stepRadical(-1)" class="btn btn-sm btn-outline">⬅ Bộ trước</button>
          <div>
            <span class="tag tag-primary">#${sel.rank}/50 • ${sel.strokes} nét</span>
            <strong style="margin-left:6px;font-size:16px;">Bộ ${esc(sel.hv)} (${esc(sel.py)}) — ${esc(sel.vi)}</strong>
          </div>
          <button onclick="App.stepRadical(1)" class="btn btn-sm btn-outline">Bộ tiếp ➔</button>
        </div>

        <div class="mizige-canvas-wrap" style="margin-bottom:14px;">
          <canvas id="rad-canvas" class="mizige-canvas" width="240" height="240"></canvas>
        </div>

        <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
          <button onclick="App.toggleRadGuide()" class="btn btn-sm btn-outline">${st.radWriteGuide ? "🙈 Ẩn chữ mẫu mờ" : "👁️ Hiện chữ mẫu mờ"}</button>
          <button onclick="App.clearRadCanvas()" class="btn btn-sm btn-outline">🧹 Xóa nét</button>
          <button onclick="App.gradeRadCanvas()" class="btn btn-sm btn-jade">✓ Chấm &amp; Đánh dấu thuộc</button>
        </div>
        <div id="rad-write-fb" style="font-size:13.5px;font-weight:700;color:var(--text-secondary);">
          Dùng chuột hoặc ngón tay tô theo bộ <strong class="hanzi">${esc(sel.char)}</strong> trên ô Mễ Tự Cách.
        </div>
      </div>
    `;
  }

  function drawRadCanvasBase() {
    const canvas = el("rad-canvas");
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.strokeStyle = "rgba(200, 62, 43, 0.25)";
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h);
    ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2);
    ctx.moveTo(0, 0); ctx.lineTo(w, h);
    ctx.moveTo(w, 0); ctx.lineTo(0, h);
    ctx.stroke();
    ctx.restore();

    if (st.radWriteGuide) {
      const sel = DB.RADICALS_50.find((r) => r.id === st.radSelectedId) || DB.RADICALS_50[0];
      ctx.save();
      ctx.font = `900 162px "Noto Sans TC", "PingFang TC", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(155, 160, 170, 0.26)";
      ctx.fillText(sel.char, w / 2, h / 2 + 6);
      ctx.restore();
    }
  }

  function initRadWriteCanvas() {
    const canvas = el("rad-canvas");
    if (!canvas) return;
    st.radWriteStrokes = 0;
    drawRadCanvasBase();
    if (canvas.dataset.bound === "1") return;
    canvas.dataset.bound = "1";

    function pos(e) {
      const rect = canvas.getBoundingClientRect();
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      const cy = e.touches ? e.touches[0].clientY : e.clientY;
      return { x: ((cx - rect.left) / rect.width) * canvas.width, y: ((cy - rect.top) / rect.height) * canvas.height };
    }
    function start(e) {
      e.preventDefault();
      st.radWriteDrawing = true;
      st.radWriteStrokes++;
      st.radWriteLastPt = pos(e);
    }
    function move(e) {
      if (!st.radWriteDrawing) return;
      e.preventDefault();
      const p = pos(e);
      const ctx = canvas.getContext("2d");
      ctx.save();
      ctx.strokeStyle = "#c83e2b";
      ctx.lineWidth = 11;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(st.radWriteLastPt.x, st.radWriteLastPt.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.restore();
      st.radWriteLastPt = p;
    }
    function end() {
      st.radWriteDrawing = false;
    }
    canvas.addEventListener("mousedown", start);
    canvas.addEventListener("mousemove", move);
    window.addEventListener("mouseup", end);
    canvas.addEventListener("touchstart", start, { passive: false });
    canvas.addEventListener("touchmove", move, { passive: false });
    canvas.addEventListener("touchend", end);
  }

  function startRadQuiz() {
    const picked = shuffle(DB.RADICALS_50).slice(0, 10);
    const items = picked.map((r) => {
      const wrongs = shuffle(DB.RADICALS_50.filter((x) => x.id !== r.id)).slice(0, 3);
      const opts = shuffle([r, ...wrongs]);
      return { target: r, opts, chosenId: null };
    });
    st.radQuiz = { idx: 0, score: 0, items, done: false };
  }

  function buildRadicalsQuizHTML() {
    if (!st.radQuiz) startRadQuiz();
    const qz = st.radQuiz;
    if (qz.done) {
      return `
        <div class="card" style="text-align:center;padding:30px;">
          <div style="font-size:44px;margin-bottom:8px;">🏆</div>
          <h2 style="font-size:22px;font-weight:900;">Hoàn thành Trắc nghiệm Bộ thủ!</h2>
          <div style="font-size:32px;font-weight:900;color:var(--jade);margin:8px 0;">${qz.score} / ${qz.items.length} câu đúng</div>
          <p style="font-size:13.5px;color:var(--text-secondary);margin-bottom:16px;">Bạn nhận được +${qz.score * 2} XP vào hồ sơ học tập.</p>
          <button onclick="App.restartRadQuiz()" class="btn btn-primary">🔄 Làm lượt mới (10 bộ ngẫu nhiên)</button>
        </div>
      `;
    }
    const cur = qz.items[qz.idx];
    const t = cur.target;
    return `
      <div class="card" style="max-width:680px;margin:0 auto;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <span class="tag tag-primary">Câu ${qz.idx + 1} / ${qz.items.length}</span>
          <span class="tag tag-jade">Đúng: ${qz.score}</span>
        </div>
        <div class="card-compact" style="background:var(--bg-subtle);text-align:center;padding:22px;margin-bottom:14px;">
          <div style="font-size:12px;font-weight:800;color:var(--text-muted);text-transform:uppercase;">Bộ thủ này có tên Hán Việt &amp; nghĩa là gì?</div>
          <div class="hanzi" style="font-size:66px;font-weight:900;color:var(--primary);line-height:1.15;margin:8px 0;">${esc(t.char)}</div>
          <div style="font-size:13px;color:var(--text-secondary);">Chữ ví dụ: <span class="hanzi" style="font-weight:800;">${esc(t.examples.slice(0, 4).join(" • "))}</span></div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;">
          ${cur.opts
            .map((opt) => {
              let cls = "";
              if (cur.chosenId) {
                if (opt.id === t.id) cls = "is-correct";
                else if (opt.id === cur.chosenId) cls = "is-wrong";
              }
              return `
                <button onclick="App.answerRadQuiz('${escJs(opt.id)}')" ${cur.chosenId ? "disabled" : ""} class="choice-row ${cls}">
                  <div>
                    <div style="font-weight:800;">Bộ ${esc(opt.hv)} (${esc(opt.py)})</div>
                    <div style="font-size:12.5px;color:var(--text-secondary);">${esc(opt.vi)}</div>
                  </div>
                </button>
              `;
            })
            .join("")}
        </div>
        ${
          cur.chosenId
            ? `<div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding-top:12px;border-top:1px solid var(--border);gap:10px;flex-wrap:wrap;">
                <span style="font-size:13px;color:var(--text-secondary);">💡 ${esc(t.tip)}</span>
                <button onclick="App.nextRadQuiz()" class="btn btn-primary">${qz.idx + 1 >= qz.items.length ? "Xem kết quả ➔" : "Câu tiếp ➔"}</button>
              </div>`
            : ""
        }
      </div>
    `;
  }

  function setRadTab(tab) {
    st.radTab = tab;
    if (tab === "quiz" && !st.radQuiz) startRadQuiz();
    renderCurrentView();
  }
  function selectRadical(id) { st.radSelectedId = id; renderCurrentView(); }
  function onRadSearch(val) {
    st.radQuery = val || "";
    const wrap = el("rad-grid-wrap");
    if (!wrap) { renderCurrentView(); return; }
    // Lightweight re-render
    renderCurrentView();
    const inp = document.querySelector("#app-main input.input-field");
    if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  }
  function toggleMasteredRadical(id) {
    Store.toggleMasteredRadical(id);
    Voice.playEffect("win");
    syncTopBar();
    renderCurrentView();
  }
  function practiceWriteRadical(id) {
    st.radSelectedId = id;
    st.radTab = "write";
    renderCurrentView();
  }
  function stepRadical(delta) {
    const idx = DB.RADICALS_50.findIndex((r) => r.id === st.radSelectedId);
    const next = (idx + delta + DB.RADICALS_50.length) % DB.RADICALS_50.length;
    st.radSelectedId = DB.RADICALS_50[next].id;
    renderCurrentView();
  }
  function toggleRadGuide() { st.radWriteGuide = !st.radWriteGuide; renderCurrentView(); }
  function clearRadCanvas() { st.radWriteStrokes = 0; drawRadCanvasBase(); }
  function gradeRadCanvas() {
    const sel = DB.RADICALS_50.find((r) => r.id === st.radSelectedId);
    const fb = el("rad-write-fb");
    if (st.radWriteStrokes < 1) {
      Voice.playEffect("wrong");
      if (fb) fb.textContent = "⚠️ Hãy viết ít nhất 1 nét lên ô Mễ Tự Cách trước khi chấm!";
      return;
    }
    Voice.playEffect("win");
    if (sel && !Store.state.masteredRadicals.includes(sel.id)) {
      Store.toggleMasteredRadical(sel.id);
      syncTopBar();
    }
    if (fb) fb.innerHTML = `<span style="color:var(--jade);">✅ Tuyệt vời! Đã ghi nhận bạn viết thành thạo bộ 『${esc(sel.char)}』 (${esc(sel.hv)}).</span>`;
  }
  function answerRadQuiz(optId) {
    const qz = st.radQuiz;
    if (!qz) return;
    const cur = qz.items[qz.idx];
    if (cur.chosenId) return;
    cur.chosenId = optId;
    const ok = optId === cur.target.id;
    if (ok) {
      qz.score++;
      Voice.playEffect("win");
      Store.recordActivity(1, 2);
    } else {
      Voice.playEffect("wrong");
    }
    syncTopBar();
    renderCurrentView();
  }
  function nextRadQuiz() {
    const qz = st.radQuiz;
    if (!qz) return;
    if (qz.idx + 1 >= qz.items.length) {
      qz.done = true;
      Voice.playEffect("complete");
    } else {
      qz.idx++;
    }
    renderCurrentView();
  }
  function restartRadQuiz() { startRadQuiz(); renderCurrentView(); }

  // ==========================================================================
  // VIEW 9: TOP 30 MEASURE WORDS / CLASSIFIERS (量詞) + INTERACTIVE MINI-QUIZ
  // ==========================================================================
  function startClfQuiz() {
    const eligible = DB.CLASSIFIERS_30.filter((c) => c.phrases && c.phrases.length);
    const picked = shuffle(eligible).slice(0, 8);
    const items = picked.map((c) => {
      const mainChar = c.hz.split("/")[0].trim();
      const phrase = c.phrases[0];
      const blanked = phrase.zh.includes(mainChar)
        ? phrase.zh.replace(mainChar, " [ ___ ] ")
        : `${phrase.zh} (chọn lượng từ đúng)`;
      const wrongs = shuffle(DB.CLASSIFIERS_30.filter((x) => x.id !== c.id)).slice(0, 3);
      return {
        target: c,
        phrase,
        blanked,
        opts: shuffle([c, ...wrongs]),
        chosenId: null
      };
    });
    st.clfQuiz = { idx: 0, score: 0, items, done: false };
  }

  function buildClfListHTML() {
    const q = stripToneSearch((st.clfQuery || "").trim());
    const list = DB.CLASSIFIERS_30.filter((c) => {
      if (st.clfFilter !== "all" && c.type !== st.clfFilter) return false;
      if (!q) return true;
      return (
        c.hz.includes(st.clfQuery) ||
        stripToneSearch(c.py).includes(q) ||
        stripToneSearch(c.hv).includes(q) ||
        stripToneSearch(c.vi).includes(q) ||
        stripToneSearch(c.usage).includes(q)
      );
    });
    return `
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:12px;">
        ${list
          .map(
            (c) => `
            <div class="card" style="padding:16px 18px;display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <div style="display:flex;align-items:baseline;gap:8px;">
                  <span class="hanzi" style="font-size:32px;font-weight:900;color:var(--primary);line-height:1;">${esc(fmt(c.hz))}</span>
                  <span style="font-size:14px;font-weight:800;">${esc(c.py)}</span>
                  <span class="tag">${esc(c.hv)}</span>
                </div>
                <span class="tag ${c.type === "noun" ? "tag-ocean" : "tag-amber"}">${c.type === "noun" ? "Danh lượng từ" : "Động lượng từ"}</span>
              </div>
              <div style="font-size:14px;font-weight:800;">${esc(c.vi)}</div>
              <div style="font-size:12.5px;color:var(--text-secondary);line-height:1.45;">${esc(c.usage)}</div>
              <div style="display:flex;flex-direction:column;gap:5px;margin-top:4px;">
                ${c.phrases
                  .map(
                    (p) => `
                    <button onclick="VoiceService.speak('${escJs(p.zh)}')" class="card-compact" style="background:var(--bg-subtle);padding:7px 10px;text-align:left;display:flex;justify-content:space-between;align-items:center;gap:8px;">
                      <span><strong class="hanzi">${esc(fmt(p.zh))}</strong> <span style="font-size:12px;color:var(--primary);">${esc(p.py)}</span> — <span style="font-size:12px;color:var(--text-secondary);">${esc(p.vi)}</span></span>
                      <span>🔊</span>
                    </button>
                  `
                  )
                  .join("")}
              </div>
            </div>
          `
          )
          .join("")}
      </div>
    `;
  }

  function buildClfQuizHTML() {
    if (!st.clfQuiz) startClfQuiz();
    const qz = st.clfQuiz;
    if (qz.done) {
      return `
        <div class="card" style="text-align:center;padding:28px;">
          <div style="font-size:42px;margin-bottom:6px;">🎯</div>
          <h2 style="font-size:21px;font-weight:900;">Hoàn thành Mini-Quiz Lượng Từ!</h2>
          <div style="font-size:30px;font-weight:900;color:var(--jade);margin:8px 0;">${qz.score} / ${qz.items.length} câu đúng</div>
          <div style="display:flex;justify-content:center;gap:10px;">
            <button onclick="App.restartClfQuiz()" class="btn btn-primary">🔄 Làm lại lượt mới</button>
            <button onclick="App.toggleClfQuiz(false)" class="btn btn-outline">⬅ Xem lại 30 lượng từ</button>
          </div>
        </div>
      `;
    }
    const cur = qz.items[qz.idx];
    return `
      <div class="card" style="max-width:640px;margin:0 auto;">
        <div style="display:flex;justify-content:space-between;margin-bottom:12px;">
          <span class="tag tag-primary">Câu ${qz.idx + 1} / ${qz.items.length}</span>
          <span class="tag tag-jade">Đúng: ${qz.score}</span>
        </div>
        <div class="card-compact" style="background:var(--bg-subtle);text-align:center;padding:20px;margin-bottom:14px;">
          <div style="font-size:12px;font-weight:800;color:var(--text-muted);text-transform:uppercase;">Chọn lượng từ thích hợp điền vào chỗ trống</div>
          <div class="hanzi" style="font-size:34px;font-weight:900;margin:10px 0;">${esc(fmt(cur.blanked))}</div>
          <div style="font-size:14px;font-weight:700;color:var(--text-secondary);">Nghĩa: "${esc(cur.phrase.vi)}"</div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          ${cur.opts
            .map((opt) => {
              let cls = "";
              if (cur.chosenId) {
                if (opt.id === cur.target.id) cls = "is-correct";
                else if (opt.id === cur.chosenId) cls = "is-wrong";
              }
              return `
                <button onclick="App.answerClfQuiz('${escJs(opt.id)}')" ${cur.chosenId ? "disabled" : ""} class="choice-row ${cls}" style="justify-content:center;">
                  <span class="hanzi" style="font-size:26px;font-weight:900;">${esc(fmt(opt.hz))}</span>
                  <span style="font-size:13.5px;color:var(--primary);font-weight:700;">${esc(opt.py)}</span>
                </button>
              `;
            })
            .join("")}
        </div>
        ${
          cur.chosenId
            ? `<div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding-top:12px;border-top:1px solid var(--border);gap:10px;flex-wrap:wrap;">
                <span style="font-size:13px;">✅ Cụm chuẩn: <strong class="hanzi">${esc(fmt(cur.phrase.zh))}</strong> (${esc(cur.phrase.py)})</span>
                <button onclick="App.nextClfQuiz()" class="btn btn-primary">${qz.idx + 1 >= qz.items.length ? "Xem điểm ➔" : "Câu tiếp ➔"}</button>
              </div>`
            : ""
        }
      </div>
    `;
  }

  function renderClassifiers(main) {
    main.innerHTML = `
      <div class="page-header">
        <div>
          <h1><span class="hanzi">個</span> 30 Lượng Từ Tiếng Trung Phồn Thể Thông Dụng (量詞)</h1>
          <p>Công thức vàng: <strong>Số từ / Đại từ chỉ định (這/那/幾) + Lượng từ + Danh từ</strong> — lưu ý đặc thù Đài Loan (一支手機, 一顆鳳梨, 一間咖啡店).</p>
        </div>
        <button onclick="App.toggleClfQuiz(!${st.clfQuizActive})" class="btn ${st.clfQuizActive ? "btn-outline" : "btn-primary"}">
          ${st.clfQuizActive ? "📖 Quay lại danh sách 30 lượng từ" : "🎯 Mini-Quiz chọn lượng từ"}
        </button>
      </div>

      ${
        st.clfQuizActive
          ? buildClfQuizHTML()
          : `
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
              <div class="segmented">
                <button onclick="App.setClfFilter('all')" class="seg-btn ${st.clfFilter === "all" ? "active" : ""}">Tất cả (${DB.CLASSIFIERS_30.length})</button>
                <button onclick="App.setClfFilter('noun')" class="seg-btn ${st.clfFilter === "noun" ? "active" : ""}">Danh lượng từ (${DB.CLASSIFIERS_30.filter((c) => c.type === "noun").length})</button>
                <button onclick="App.setClfFilter('verb')" class="seg-btn ${st.clfFilter === "verb" ? "active" : ""}">Động lượng từ (${DB.CLASSIFIERS_30.filter((c) => c.type === "verb").length})</button>
              </div>
              <input type="text" value="${esc(st.clfQuery)}" oninput="App.onClfSearch(this.value)" class="input-field" style="max-width:300px;" placeholder="🔍 Tìm lượng từ (VD: ly, sách, 张, 次)..." />
            </div>
            <div id="clf-list-body">${buildClfListHTML()}</div>
          `
      }
    `;
  }

  function setClfFilter(f) { st.clfFilter = f; renderCurrentView(); }
  function onClfSearch(val) {
    st.clfQuery = val || "";
    const body = el("clf-list-body");
    if (body) body.innerHTML = buildClfListHTML();
  }
  function toggleClfQuiz(active) {
    st.clfQuizActive = !!active;
    if (st.clfQuizActive) startClfQuiz();
    renderCurrentView();
  }
  function answerClfQuiz(optId) {
    const qz = st.clfQuiz;
    if (!qz) return;
    const cur = qz.items[qz.idx];
    if (cur.chosenId) return;
    cur.chosenId = optId;
    const ok = optId === cur.target.id;
    if (ok) {
      qz.score++;
      Voice.playEffect("win");
      Voice.speak(cur.phrase.zh);
      Store.recordActivity(1, 2);
    } else {
      Voice.playEffect("wrong");
    }
    syncTopBar();
    renderCurrentView();
  }
  function nextClfQuiz() {
    const qz = st.clfQuiz;
    if (!qz) return;
    if (qz.idx + 1 >= qz.items.length) {
      qz.done = true;
      Voice.playEffect("complete");
    } else {
      qz.idx++;
    }
    renderCurrentView();
  }
  function restartClfQuiz() { startClfQuiz(); renderCurrentView(); }

  // ==========================================================================
  // MODALS: 3 EXAMPLES + ETYMOLOGY, NOTEBOOK SAVE
  // ==========================================================================
  function closeModal(modalId) {
    const m = el(modalId);
    if (m) m.classList.add("hidden");
  }

  function openExamplesModal(queryStr) {
    const data = DB.getThreeExamplesFor(queryStr);
    if (!data.query) return;
    Voice.playEffect("pop");

    const hzEl = el("exm-query-hanzi");
    const subEl = el("exm-query-sub");
    const etyEl = el("exm-etymology");
    const compEl = el("exm-compounds");
    const listEl = el("exm-examples-list");

    const exactWord = DB.ALL_WORDS.find((w) => w.hz === data.query);
    if (hzEl) hzEl.textContent = fmt(data.query);
    if (subEl) {
      subEl.innerHTML = exactWord
        ? `<strong>${esc(exactWord.py)}</strong> • [${esc(exactWord.hv || "—")}] — ${esc(exactWord.vi)}`
        : `Pinyin: <strong>${esc(DB.generateSentencePinyin(data.query))}</strong>`;
    }

    const etyNotes = DB.getWordEtymology(data.query);
    if (etyEl) {
      etyEl.innerHTML = `<strong>🧩 Chiết tự &amp; Mẹo nhớ Phồn thể:</strong><ul style="margin:6px 0 0 18px;">${etyNotes
        .map((n) => `<li>${esc(n)}</li>`)
        .join("")}</ul>`;
    }

    if (compEl) {
      compEl.innerHTML = data.compounds.length
        ? data.compounds
            .map(
              (c) =>
                `<button onclick="VoiceService.speak('${escJs(c.hz)}')" class="pill-btn"><span class="hanzi" style="font-weight:800;">${esc(fmt(c.hz))}</span> <span style="font-size:11.5px;color:var(--text-muted);">${esc(c.vi)}</span></button>`
            )
            .join("")
        : `<span style="font-size:12.5px;color:var(--text-muted);">Chưa có từ ghép khác trong 6 sách.</span>`;
    }

    if (listEl) {
      listEl.innerHTML = data.examples
        .map(
          (ex, idx) => `
          <div class="card-compact" style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div>
              <span class="tag tag-ocean" style="margin-bottom:4px;">VD ${idx + 1} • ${esc(ex.level)}</span>
              <div class="hanzi" style="font-size:16.5px;font-weight:800;">${esc(fmt(ex.zh))}</div>
              <div style="font-size:12.5px;color:var(--primary);font-weight:600;">${esc(ex.py)}</div>
              <div style="font-size:13px;color:var(--text-secondary);">${esc(ex.vi)}</div>
            </div>
            <button onclick="VoiceService.speak('${escJs(ex.zh)}')" class="btn btn-sm btn-outline">🔊</button>
          </div>
        `
        )
        .join("");
    }

    const modal = el("modal-examples");
    if (modal) modal.classList.remove("hidden");
  }

  function renderNotebookModalList() {
    const wordId = st.notebookModalWordId;
    const listEl = el("nbm-list");
    if (!listEl || !wordId) return;
    listEl.innerHTML = Store.state.notebooks
      .map((nb) => {
        const has = nb.wordIds.includes(wordId);
        return `
          <button onclick="App.toggleNotebookWord('${escJs(nb.id)}')" class="choice-row ${has ? "is-correct" : ""}" style="justify-content:space-between;">
            <span>📒 ${esc(nb.name)} <small style="color:var(--text-muted);">(${nb.wordIds.length} từ)</small></span>
            <strong>${has ? "✓ Đã lưu" : "+ Lưu"}</strong>
          </button>
        `;
      })
      .join("");
  }

  function openNotebookModal(wordId) {
    const w = DB.WORD_BY_ID[wordId];
    if (!w) return;
    st.notebookModalWordId = wordId;
    const lbl = el("nbm-word-label");
    if (lbl) lbl.innerHTML = `<strong class="hanzi">${esc(fmt(w.hz))}</strong> (${esc(w.py)}) — ${esc(w.vi)}`;
    renderNotebookModalList();
    const modal = el("modal-notebook");
    if (modal) modal.classList.remove("hidden");
  }

  function toggleNotebookWord(nbId) {
    if (!st.notebookModalWordId) return;
    Store.toggleWordInNotebook(nbId, st.notebookModalWordId);
    Voice.playEffect("pop");
    renderNotebookModalList();
    if (st.view === "practice" || st.view === "dictionary") renderCurrentView();
  }

  function createNotebookFromModal() {
    const inp = el("nbm-new-name");
    if (!inp) return;
    const nb = Store.createNotebook(inp.value);
    if (!nb) return;
    if (st.notebookModalWordId) Store.toggleWordInNotebook(nb.id, st.notebookModalWordId);
    inp.value = "";
    Voice.playEffect("win");
    renderNotebookModalList();
    if (st.view === "practice" || st.view === "dictionary") renderCurrentView();
  }

  // ==========================================================================
  // MODAL 4: VOICE SETTINGS, MALE/FEMALE PICKER & DIAGNOSTIC TOAST
  // ==========================================================================
  let toastTimer = null;

  function hideToast() {
    const t = el("app-toast");
    if (t) t.classList.add("hidden");
  }

  function showToast(msg, withVoiceBtn) {
    const t = el("app-toast");
    if (!t) return;
    t.innerHTML = `
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;">
        <div>
          <strong style="color:var(--amber);">🔊 Lưu ý giọng đọc Nam</strong>
          <div style="margin-top:3px;color:var(--text-secondary);">${esc(msg)}</div>
          ${withVoiceBtn ? `<button onclick="App.hideToast(); App.openVoiceModal()" class="btn btn-sm btn-primary" style="margin-top:8px;">⚙️ Mở Cài đặt Giọng đọc</button>` : ""}
        </div>
        <button onclick="App.hideToast()" class="btn btn-sm btn-subtle">✕</button>
      </div>
    `;
    t.classList.remove("hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 9000);
  }

  function renderVoiceModalBody() {
    const body = el("voice-modal-body");
    if (!body) return;
    const diag = Voice.getDiagnostics();
    const curMode = Store.state.voiceGender || "male";
    const curRate = Store.state.voiceRate || 1.0;

    const voiceOptionsHtml = (selectedURI, isMaleSlot) => {
      const autoLabel =
        isMaleSlot && diag.builtInMaleCount > 0
          ? `✨ Cài sẵn HD 24kHz: 👨 雲希 YunxiNeural sáng rõ (${diag.builtInMaleCount} âm thanh)`
          : !isMaleSlot && diag.builtInFemaleCount > 0
          ? `✨ Cài sẵn HD 24kHz: 👩 曉臻 Đài Loan (${diag.builtInFemaleCount} âm thanh)`
          : "✨ Tự động chọn tốt nhất";
      const autoOpt = `<option value="" ${!selectedURI ? "selected" : ""}>${autoLabel}</option>`;
      const list = diag.mandarinVoices
        .map((v) => {
          const badge =
            v.genderHint === "male"
              ? "👨 Nam"
              : v.genderHint === "female"
              ? "👩 Nữ"
              : "🗣️ Trung tính";
          const region = v.isTaiwan ? "Đài Loan" : v.lang || "Hoa Ngữ";
          const src = v.localService ? "Máy" : "Online";
          return `<option value="${esc(v.uri)}" ${selectedURI === v.uri ? "selected" : ""}>${badge} • ${esc(v.name)} (${esc(region)} / ${src})</option>`;
        })
        .join("");
      return autoOpt + list;
    };

    const maleStatusColor =
      diag.male.isRealGender
        ? "var(--jade)"
        : diag.male.quality === "local-pitch-shifted"
        ? "var(--amber)"
        : "var(--primary)";

    const builtInBanner =
      diag.hasBuiltInTaiwanMale
        ? `
          <div class="card-compact" style="background:var(--jade-soft);border-color:var(--jade-border);font-size:12.5px;line-height:1.5;margin-top:10px;">
            <strong style="color:var(--jade);">✅ Đã nâng cấp giọng Nam HD 24kHz sáng rõ, nhẹ nhàng (雲希 Neural)!</strong><br />
            Toàn bộ từ vựng, ví dụ, hội thoại, ngữ pháp, lượng từ &amp; đề nghe TOCFL phát trực tiếp ở chất lượng phòng thu <strong>24kHz 48kbps</strong> — nhẹ, tự nhiên, cực dễ nghe trên Chrome, Safari, iPhone &amp; Android (kèm giọng Nữ chuẩn Đài Loan <strong>曉臻 HsiaoChenNeural</strong>).
          </div>
        `
        : !diag.male.isRealGender
        ? `
          <div class="card-compact" style="background:var(--amber-soft);border-color:var(--amber-border);font-size:12.5px;line-height:1.5;margin-top:10px;">
            <strong style="color:var(--amber);">💡 Lưu ý giọng trình duyệt:</strong>
            Chọn lại mục đầu tiên <strong>✨ Cài sẵn HD 24kHz: 👨 雲希 YunxiNeural</strong> để nghe giọng Nam sáng rõ tự nhiên ngay trên mọi trình duyệt!
          </div>
        `
        : "";

    body.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:14px;">
        <div>
          <label style="font-size:13px;font-weight:800;display:block;margin-bottom:6px;">1. Chế độ giọng mặc định khi bấm loa 🔊</label>
          <div class="segmented" style="width:100%;">
            <button onclick="App.setVoiceMode('male')" class="seg-btn ${curMode === "male" ? "active" : ""}" style="flex:1;">👨 Giọng Nam HD</button>
            <button onclick="App.setVoiceMode('female')" class="seg-btn ${curMode === "female" ? "active" : ""}" style="flex:1;">👩 Nữ Đài Loan HD</button>
            <button onclick="App.setVoiceMode('duet')" class="seg-btn ${curMode === "duet" ? "active" : ""}" style="flex:1;">👥 Song thanh</button>
          </div>
        </div>

        <div>
          <label style="font-size:13px;font-weight:800;display:block;margin-bottom:6px;">2. Tốc độ đọc mặc định</label>
          <div class="segmented" style="width:100%;">
            ${[0.7, 0.85, 1.0, 1.15]
              .map(
                (r) =>
                  `<button onclick="App.setVoiceRate(${r})" class="seg-btn ${Math.abs(curRate - r) < 0.03 ? "active" : ""}" style="flex:1;">${r}x</button>`
              )
              .join("")}
          </div>
        </div>

        <div class="card-compact" style="background:var(--bg-subtle);">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <strong style="font-size:13px;">👨 Giọng Nam đang dùng</strong>
            <button onclick="App.previewVoice('male')" class="btn btn-sm btn-primary">🔊 Nghe thử Nam (雲希 HD)</button>
          </div>
          <div style="font-size:12px;color:${maleStatusColor};font-weight:700;margin-bottom:6px;">
            ${diag.male.isRealGender ? "✓" : "⚠️"} ${esc(diag.male.reason)}
          </div>
          <select class="select-pill" style="width:100%;max-width:none;" onchange="App.setCustomVoice('male', this.value)">
            ${voiceOptionsHtml(Store.state.customMaleVoiceURI, true)}
          </select>
          ${builtInBanner}
        </div>

        <div class="card-compact" style="background:var(--bg-subtle);">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <strong style="font-size:13px;">👩 Giọng Nữ Đài Loan đang dùng</strong>
            <button onclick="App.previewVoice('female')" class="btn btn-sm btn-outline">🔊 Nghe thử Nữ (曉臻 Đài Loan)</button>
          </div>
          <div style="font-size:12px;color:var(--jade);font-weight:700;margin-bottom:6px;">✓ ${esc(diag.female.reason)}</div>
          <select class="select-pill" style="width:100%;max-width:none;" onchange="App.setCustomVoice('female', this.value)">
            ${voiceOptionsHtml(Store.state.customFemaleVoiceURI, false)}
          </select>
        </div>

        <div style="font-size:12px;color:var(--text-muted);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
          <span>Kho âm thanh HD 24kHz: ${diag.builtInMaleCount} tệp Nam 雲希 • ${diag.builtInFemaleCount} tệp Nữ 曉臻 Đài Loan • ${diag.totalMandarin} giọng trình duyệt.</span>
          <button onclick="App.openVoiceModal()" class="btn btn-sm btn-subtle">🔄 Làm mới</button>
        </div>
      </div>
    `;
  }

  function openVoiceModal() {
    renderVoiceModalBody();
    const m = el("modal-voice");
    if (m) m.classList.remove("hidden");
  }

  function setVoiceMode(mode) {
    Store.state.voiceGender = mode;
    Store.save();
    syncTopBar();
    renderVoiceModalBody();
    Voice.speak("你好，歡迎來臺灣學中文！", mode);
  }

  function setVoiceRate(rate) {
    Store.state.voiceRate = Number(rate) || 1.0;
    Store.save();
    renderVoiceModalBody();
    Voice.speak("請問你喜歡喝烏龍茶嗎？", Store.state.voiceGender, Store.state.voiceRate);
  }

  function setCustomVoice(gender, uri) {
    if (gender === "male") Store.state.customMaleVoiceURI = uri || "";
    else Store.state.customFemaleVoiceURI = uri || "";
    Store.save();
    renderVoiceModalBody();
    previewVoice(gender);
  }

  function previewVoice(gender) {
    Voice.speak(
      gender === "male"
        ? "你好！我是臺灣男聲雲哲，歡迎一起學習繁體中文。"
        : "你好！我是女聲，歡迎一起學繁體中文。",
      gender
    );
  }

  // ==========================================================================
  // MODAL 5: BACKUP, RESTORE & CROSS-DEVICE SYNC CENTER
  // ==========================================================================
  let saveFlashTimer = null;

  function flashTopSaveBadge() {
    const btn = el("top-backup-btn");
    if (!btn) return;
    btn.textContent = "💾 Vừa lưu ✓";
    btn.className = "pill-btn pill-jade";
    if (saveFlashTimer) clearTimeout(saveFlashTimer);
    saveFlashTimer = setTimeout(() => {
      syncTopBar();
    }, 1800);
  }

  function renderBackupModalBody(feedbackHtml) {
    const body = el("backup-modal-body");
    if (!body) return;
    const diag = Store.getStorageDiagnostics();
    const syncCode = Store.exportSyncCode();
    const lastSavedStr = diag.lastSavedAt
      ? new Date(diag.lastSavedAt).toLocaleTimeString("vi-VN") + " • " + new Date(diag.lastSavedAt).toLocaleDateString("vi-VN")
      : "Chưa có thao tác mới";

    const storageOk = diag.localStorageOk || diag.indexedDBOk;

    body.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:14px;">
        <div class="card-compact" style="background:${storageOk ? "var(--jade-soft)" : "var(--amber-soft)"};border-color:${storageOk ? "var(--jade-border)" : "var(--amber-border)"};font-size:13px;line-height:1.5;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:4px;">
            <strong style="color:${storageOk ? "var(--jade)" : "var(--amber)"};">
              ${storageOk ? "✅ Đang bật Lưu Kép Tự Động (localStorage + IndexedDB)" : "⚠️ Trình duyệt đang chặn lưu cục bộ (Ẩn danh / Iframe)"}
            </strong>
            <span class="tag">${esc(lastSavedStr)}</span>
          </div>
          <div style="color:var(--text-secondary);">
            Đang lưu trên trình duyệt này: <strong>${diag.studiedWords} từ đã học</strong> (${diag.masteredWords} từ thuộc) • <strong>${diag.xp} XP</strong> • Chuỗi <strong>${diag.streakDays} ngày</strong>.
            ${diag.recoveredFrom ? `<br /><span style="color:var(--jade);font-weight:700;">🔄 Đã tự động khôi phục dữ liệu từ ${esc(diag.recoveredFrom)}!</span>` : ""}
          </div>
          <div style="font-size:12px;color:var(--text-muted);margin-top:6px;">
            💡 <em>Lưu ý:</em> Dữ liệu được lưu riêng trên từng trình duyệt/thiết bị (không cần tài khoản). Nếu bạn đổi sang điện thoại, máy tính khác, hoặc xóa dữ liệu duyệt web, hãy dùng <strong>Tệp sao lưu</strong> hoặc <strong>Mã đồng bộ</strong> bên dưới.
          </div>
        </div>

        ${feedbackHtml || ""}

        <!-- 1. File Backup / Restore -->
        <div class="card-compact" style="background:var(--bg-subtle);">
          <strong style="font-size:13.5px;display:block;margin-bottom:8px;">1. Sao lưu &amp; Khôi phục bằng Tệp (.json)</strong>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button onclick="App.downloadBackupFile()" class="btn btn-sm btn-primary" style="flex:1;">📥 Tải tệp Sao lưu (.json)</button>
            <button onclick="App.triggerRestoreFile()" class="btn btn-sm btn-outline" style="flex:1;">📤 Chọn tệp Khôi phục (.json)</button>
            <input id="backup-file-input" type="file" accept=".json,application/json" class="hidden" onchange="App.handleRestoreFileInput(this)" />
          </div>
        </div>

        <!-- 2. Quick Copy/Paste Sync Code -->
        <div class="card-compact" style="background:var(--bg-subtle);">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
            <strong style="font-size:13.5px;">2. Mã đồng bộ nhanh (Máy tính ⟷ Điện thoại / Trình duyệt khác)</strong>
            <button onclick="App.copySyncCode()" class="btn btn-sm btn-jade">📋 Sao chép mã hiện tại</button>
          </div>
          <input id="backup-sync-out" type="text" readonly class="input-field" style="font-size:12px;font-family:monospace;margin-bottom:10px;background:var(--surface);" value="${esc(syncCode)}" onclick="this.select()" />

          <label style="font-size:12.5px;font-weight:700;color:var(--text-secondary);display:block;margin-bottom:5px;">Dán mã đồng bộ từ thiết bị/trình duyệt khác vào đây để khôi phục:</label>
          <textarea id="backup-sync-in" rows="2" class="input-field" style="font-size:12.5px;font-family:monospace;margin-bottom:8px;" placeholder="Dán mã bắt đầu bằng TW4-... hoặc nội dung JSON vào đây"></textarea>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button onclick="App.applySyncCode('merge')" class="btn btn-sm btn-primary" style="flex:1;">🔄 Gộp tiến độ thông minh (Giữ mức cao nhất)</button>
            <button onclick="App.applySyncCode('overwrite')" class="btn btn-sm btn-outline">Ghi đè toàn bộ</button>
          </div>
        </div>
      </div>
    `;
  }

  function openBackupModal() {
    renderBackupModalBody("");
    const m = el("modal-backup");
    if (m) m.classList.remove("hidden");
  }

  function downloadBackupFile() {
    const json = Store.exportBackupJSON();
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const d = new Date();
    const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    a.href = url;
    a.download = `tien-do-tieng-trung-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    Voice.playEffect("win");
    renderBackupModalBody(`<div class="card-compact" style="background:var(--jade-soft);border-color:var(--jade-border);color:var(--jade);font-weight:800;font-size:13px;">✅ Đã tải xuống tệp sao lưu <code>tien-do-tieng-trung-${stamp}.json</code>!</div>`);
  }

  function triggerRestoreFile() {
    const inp = el("backup-file-input");
    if (inp) inp.click();
  }

  function handleRestoreFileInput(inputEl) {
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (e) {
      const res = Store.importBackupData(e.target.result, "merge");
      if (res.ok) {
        Voice.playEffect("complete");
        syncTopBar();
        renderCurrentView();
        renderBackupModalBody(`<div class="card-compact" style="background:var(--jade-soft);border-color:var(--jade-border);color:var(--jade);font-weight:800;font-size:13px;">🎉 Khôi phục thành công! Hiện có ${res.studied} từ đã học (${res.mastered} thuộc) • ${res.xp} XP.</div>`);
      } else {
        Voice.playEffect("wrong");
        renderBackupModalBody(`<div class="card-compact" style="background:var(--primary-soft);border-color:var(--primary);color:var(--primary-text);font-weight:800;font-size:13px;">❌ ${esc(res.error)}</div>`);
      }
    };
    reader.readAsText(file, "utf-8");
  }

  function copySyncCode() {
    const code = Store.exportSyncCode();
    const out = el("backup-sync-out");
    if (out) {
      out.value = code;
      out.select();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    } else {
      try { document.execCommand("copy"); } catch (e) {}
    }
    Voice.playEffect("win");
    renderBackupModalBody(`<div class="card-compact" style="background:var(--jade-soft);border-color:var(--jade-border);color:var(--jade);font-weight:800;font-size:13px;">📋 Đã sao chép Mã đồng bộ vào bộ nhớ tạm! Bạn có thể dán sang trình duyệt/thiết bị khác.</div>`);
  }

  function applySyncCode(mode) {
    const inp = el("backup-sync-in");
    const raw = inp ? inp.value : "";
    const res = Store.importBackupData(raw, mode || "merge");
    if (res.ok) {
      Voice.playEffect("complete");
      syncTopBar();
      renderCurrentView();
      renderBackupModalBody(`<div class="card-compact" style="background:var(--jade-soft);border-color:var(--jade-border);color:var(--jade);font-weight:800;font-size:13px;">🎉 Đồng bộ thành công! Hiện có ${res.studied} từ đã học (${res.mastered} thuộc) • ${res.xp} XP.</div>`);
    } else {
      Voice.playEffect("wrong");
      renderBackupModalBody(`<div class="card-compact" style="background:var(--primary-soft);border-color:var(--primary);color:var(--primary-text);font-weight:800;font-size:13px;">❌ ${esc(res.error)}</div>`);
    }
  }

  // ==========================================================================
  // INITIALIZATION & GLOBAL KEYBOARD SHORTCUTS
  // ==========================================================================
  function init() {
    applyTheme();
    syncTopBar();
    syncNavHighlight();
    renderCurrentView();

    if (Store && typeof Store.onSave === "function") {
      Store.onSave(() => {
        flashTopSaveBadge();
      });
    }
    if (Store && typeof Store.onHydrate === "function") {
      Store.onHydrate(() => {
        applyTheme();
        syncTopBar();
        renderCurrentView();
      });
    }

    if (Voice && typeof Voice.setDiagnosticHandler === "function") {
      Voice.setDiagnosticHandler((msg) => showToast(msg, true));
    }

    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
        const sInp = el("global-smart-search");
        if (sInp) {
          e.preventDefault();
          sInp.focus();
          renderGlobalSearchPopover();
          return;
        }
      }
      if (e.key === "Escape") {
        closeGlobalSearch();
        closeModal("modal-examples");
        closeModal("modal-tocfl-config");
        closeModal("modal-notebook");
        closeModal("modal-voice");
        closeModal("modal-backup");
        toggleMobileSidebar(false);
        return;
      }
      if (st.view === "practice") {
        Practice.handleKeydown(e);
      }
    });

    document.addEventListener("click", (e) => {
      const wrap = el("global-search-wrap");
      if (wrap && typeof wrap.contains === "function" && e.target && !wrap.contains(e.target)) {
        closeGlobalSearch();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  return {
    go,
    goPractice,
    renderCurrentView,
    syncTopBar,
    syncNavHighlight,
    onGlobalSearchFocus,
    onGlobalSearchInput,
    closeGlobalSearch,
    pickGlobalSearchKeyword,
    inspectGlobalSearchWord,
    jumpGlobalSearchToTranslate,
    jumpGlobalSearchToDict,
    openTaiwanTopicPack,
    handleBookSelect,
    handleLessonSelect,
    openBookLesson,
    openBookCatalog,
    toggleScriptMode,
    cycleVoiceGender,
    openVoiceModal,
    setVoiceMode,
    setVoiceRate,
    setCustomVoice,
    previewVoice,
    openBackupModal,
    downloadBackupFile,
    triggerRestoreFile,
    handleRestoreFileInput,
    copySyncCode,
    applySyncCode,
    hideToast,
    toggleTheme,
    toggleMobileSidebar,
    doCheckIn,
    setBooksFilter,
    selectCatalogBook,
    setMemoryScope,
    startDueFlashcards,
    startDueMatch,
    startHardWordsReview,
    openExamConfig,
    setExamCfg,
    launchConfiguredExam,
    playExamAudio,
    selectExamOption,
    stepExam,
    jumpExamQ,
    submitExam,
    exitExam,
    replayResultAudio,
    updateCalcScore,
    setCalcPreset,
    setDictTab,
    onDictSearch,
    loadMoreDict,
    setDictTocfl,
    setDictTopic,
    createNotebookFromPage,
    deleteNotebookById,
    studyNotebook,
    studyTocflLevel,
    studyLifeTopic,
    saveTopicPack,
    setGramTab,
    setGlobalGramMode,
    flipGlobalGramCard,
    stepGlobalGramCard,
    answerGlobalGramCloze,
    nextGlobalGramCloze,
    setGramFilter,
    onGramSearch,
    toggleSaveGrammar,
    toggleMasterGrammar,
    setRadTab,
    selectRadical,
    onRadSearch,
    toggleMasteredRadical,
    practiceWriteRadical,
    stepRadical,
    toggleRadGuide,
    clearRadCanvas,
    gradeRadCanvas,
    answerRadQuiz,
    nextRadQuiz,
    restartRadQuiz,
    setClfFilter,
    onClfSearch,
    toggleClfQuiz,
    answerClfQuiz,
    nextClfQuiz,
    restartClfQuiz,
    openExamplesModal,
    openNotebookModal,
    toggleNotebookWord,
    createNotebookFromModal,
    closeModal
  };
})();
