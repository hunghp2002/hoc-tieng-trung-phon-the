/**
 * ============================================================================
 * VIEW MODULE: LESSON PRACTICE STUDIO (7 INTEGRATED MODES)
 * 1. vocab     — Lesson vocabulary list, search, notebook save, 3 examples
 * 2. flashcard — 3D FSRS Flashcard (Space flip, 1-4 rate, auto-read, mask Pinyin/Vi)
 * 3. dialogue  — Contextual Dialogue Karaoke Mode (F/M TTS + Comprehension + Quick Review)
 * 4. writing   — Memory Hanzi Typing + MiZiGe (米字格) Canvas Stroke Pad
 * 5. dictation — Listening Dictation from lesson dialogue (Tile Bank + Keyboard)
 * 6. speak     — AI Speaking Studio & Shadowing (Lesson / Word / Custom Sentence + Tone Sandhi)
 * 7. quiz      — Pure Hanzi <-> Pinyin Match (6/8/10, Timer, Combo) + Tone Quiz + Quick Quiz
 * ============================================================================
 */
window.PracticeStudio = (function () {
  "use strict";

  const DB = window.PlatformDB;
  const Store = window.AppStore;
  const Voice = window.VoiceService;
  const Speech = window.SpeechService;

  const TONE_LABELS = {
    1: "T1 ˉ",
    2: "T2 ˊ",
    3: "T3 ˇ",
    4: "T4 ˋ",
    0: "T0 ·"
  };

  const st = {
    tab: "flashcard", // vocab | flashcard | dialogue | writing | dictation | speak | quiz
    customWordPool: null, // optional custom deck (from FSRS due review or notebook)
    customDeckTitle: "",

    // Vocab list filter
    vocabSearch: "",

    // Flashcard FSRS state
    fcIdx: 0,
    fcFlipped: false,
    fcAutoRead: false,
    fcMaskPy: false,
    fcMaskVi: false,
    fcRevealPyOnce: false,
    fcRevealViOnce: false,

    // Dialogue Karaoke state
    dlgShowPy: true,
    dlgShowVi: true,
    dlgRate: 1.0,
    dlgPlayingIdx: -1,
    dlgQuizAnswers: {},

    // Lesson Grammar Studio state
    grMode: "list", // "list" | "flashcard" | "cloze"
    grCardIdx: 0,
    grCardFlipped: false,
    grClozeIdx: 0,
    grClozePicked: null,

    // Writing state
    writeMode: "type", // "type" (Gõ trí nhớ) | "canvas" (米字格)
    writeIdx: 0,
    writeAutoNext: true,
    writeTypedFeedback: "",
    writeCharIdx: 0,
    writeShowGuide: true,
    writeStrokeCount: 0,
    writeIsDrawing: false,
    writeLastPt: null,

    // Dictation state
    dictIdx: 0,
    dictMode: "tiles", // "tiles" | "type"
    dictShowVi: false,
    dictTiles: [],
    dictPicked: [],
    dictFeedback: "",

    // Speak & Shadowing state
    speakMode: "dialogue", // "dialogue" | "word" | "custom"
    speakIdx: 0,
    customSpeakText: "",
    customSpeakVi: "",
    customHistory: [
      { zh: "我想去臺北夜市吃臺灣菜，喝珍珠奶茶！", vi: "Tôi muốn đi chợ đêm Đài Bắc ăn món Đài Loan và uống trà sữa!" },
      { zh: "請問到臺北車站怎麼走？要換捷運嗎？", vi: "Xin hỏi đi tới Ga Đài Bắc thế nào? Có cần đổi tuyến MRT không?" }
    ],
    speakOverrides: {},
    speakLastEval: null,
    speakLiveText: "",
    speakStatus: "Sẵn sàng thu âm — bấm Bấm để nói hoặc Đọc đuổi Shadowing",
    speakDiag: "",
    waveTimer: null,
    dictationDebounce: null,

    // Quiz / Match / Tone state
    quizMode: "match", // "match" | "tone" | "quick"
    matchPairCount: 6,
    matchCards: [],
    matchFirstIdx: null,
    matchWrongPair: [],
    matchMatched: new Set(),
    matchCombo: 0,
    matchMaxCombo: 0,
    matchMoves: 0,
    matchSeconds: 0,
    matchTimer: null,
    matchBestTimes: {},

    toneMode: "word", // "word" | "listen" | "sandhi"
    toneItem: null,
    toneAnswered: false,
    toneFeedback: "",
    toneRight: 0,
    toneTotal: 0,
    toneCombo: 0,
    sandhiIdx: 0,

    quickItem: null,
    quickOptions: [],
    quickFeedback: ""
  };

  function el(id) {
    return document.getElementById(id);
  }

  function fmt(zh) {
    return DB.formatScript(zh || "", Store.state.scriptMode);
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

  function getWordDeck() {
    if (st.customWordPool && st.customWordPool.length) return st.customWordPool;
    return Store.getActiveLessonWords();
  }

  function setCustomDeck(words, title) {
    st.customWordPool = words && words.length ? words : null;
    st.customDeckTitle = title || "";
    st.fcIdx = 0;
    st.fcFlipped = false;
  }

  function clearCustomDeck() {
    st.customWordPool = null;
    st.customDeckTitle = "";
    st.fcIdx = 0;
    st.fcFlipped = false;
    render();
  }

  function stopTimers() {
    if (st.matchTimer) {
      clearInterval(st.matchTimer);
      st.matchTimer = null;
    }
    if (st.waveTimer) {
      clearInterval(st.waveTimer);
      st.waveTimer = null;
    }
    Voice.stopAll();
    st.dlgPlayingIdx = -1;
    if (Speech && Speech.getIsRecording()) Speech.stopRecording(false);
  }

  function onContextChanged() {
    stopTimers();
    st.customWordPool = null;
    st.customDeckTitle = "";
    st.fcIdx = 0;
    st.fcFlipped = false;
    st.dlgQuizAnswers = {};
    st.writeIdx = 0;
    st.writeCharIdx = 0;
    st.writeTypedFeedback = "";
    st.dictIdx = 0;
    st.dictTiles = [];
    st.dictPicked = [];
    st.dictFeedback = "";
    st.speakIdx = 0;
    st.speakLastEval = null;
    st.matchCards = [];
    st.toneItem = null;
    st.quickItem = null;
  }

  function setTab(tab) {
    Voice.playEffect("pop");
    stopTimers();
    st.tab = tab;
    if (tab === "dictation") prepareDictation();
    if (tab === "quiz") {
      if (st.quizMode === "match") initMatchGame();
      else if (st.quizMode === "tone" && !st.toneItem) nextToneQuiz();
      else if (st.quizMode === "quick" && !st.quickItem) nextQuickQuiz();
    }
    render();
  }

  function render() {
    const container = el("app-main");
    if (!container) return;

    const book = Store.getActiveBook();
    const lesson = Store.getActiveLesson();
    const prog = Store.getLessonProgress(book.id, lesson.num);

    const tabs = [
      ["vocab", `📝 Từ vựng (${(lesson.vocab || []).length})`],
      ["flashcard", "🗂️ Flashcard FSRS"],
      ["dialogue", "💬 Hội thoại ngữ cảnh"],
      ["grammar", `📐 Ngữ pháp (${(lesson.grammar || []).length})`],
      ["writing", "✍️ Luyện viết"],
      ["dictation", "🎧 Chép chính tả"],
      ["speak", "🎙️ Luyện nói & Shadowing"],
      ["quiz", "🀄 Ghép thẻ & Kiểm tra"]
    ];

    let bodyHtml = "";
    if (st.tab === "vocab") bodyHtml = buildVocabHTML(lesson);
    else if (st.tab === "flashcard") bodyHtml = buildFlashcardHTML(lesson);
    else if (st.tab === "dialogue") bodyHtml = buildDialogueHTML(lesson);
    else if (st.tab === "grammar") bodyHtml = buildLessonGrammarHTML(lesson);
    else if (st.tab === "writing") bodyHtml = buildWritingHTML();
    else if (st.tab === "dictation") bodyHtml = buildDictationHTML(lesson);
    else if (st.tab === "speak") bodyHtml = buildSpeakHTML(lesson);
    else if (st.tab === "quiz") bodyHtml = buildQuizHTML();

    const prevNum = lesson.num > 1 ? lesson.num - 1 : null;
    const nextNum = lesson.num < book.lessons.length ? lesson.num + 1 : null;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
            <span class="tag tag-primary">${esc(book.title)} • ${esc(book.tocflBand)}</span>
            <span id="practice-prog-badge" class="tag tag-jade">Tiến độ bài ${lesson.num}: ${prog.pct}% (${prog.mastered}/${prog.total} thuộc${prog.studied > prog.mastered ? ` • ${prog.studied} đã ôn` : ""})</span>
          </div>
          <h1 class="hanzi">Bài ${lesson.num}: ${esc(fmt(lesson.titleZh))} — <span style="font-family:var(--font-sans);font-weight:700;font-size:18px;color:var(--text-secondary);">${esc(lesson.titleVi)}</span></h1>
          <p>${esc(lesson.topic)}</p>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${prevNum ? `<button onclick="App.handleLessonSelect(${prevNum})" class="btn btn-sm btn-outline">⬅ Bài ${prevNum}</button>` : ""}
          ${nextNum ? `<button onclick="App.handleLessonSelect(${nextNum})" class="btn btn-sm btn-primary">Bài ${nextNum} ➔</button>` : ""}
        </div>
      </div>

      ${
        st.customWordPool
          ? `<div class="card-compact" style="margin-bottom:14px;background:var(--amber-soft);border-color:var(--amber-border);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
              <div><strong>🧠 Đang ôn bộ thẻ tùy chọn:</strong> ${esc(st.customDeckTitle)} (${st.customWordPool.length} từ)</div>
              <button onclick="PracticeStudio.clearCustomDeck()" class="btn btn-sm btn-outline">Quay lại từ vựng Bài ${lesson.num}</button>
            </div>`
          : ""
      }

      <div class="practice-tabs">
        ${tabs
          .map(
            ([id, label]) =>
              `<button onclick="PracticeStudio.setTab('${id}')" class="ptab ${st.tab === id ? "active" : ""}">${label}</button>`
          )
          .join("")}
      </div>

      ${bodyHtml}
    `;

    // Post-render bindings (Canvas for MiZiGe writing)
    if (st.tab === "writing" && st.writeMode === "canvas") {
      initWritingCanvas();
    }
    if (window.App && window.App.syncNavHighlight) {
      window.App.syncNavHighlight();
    }
  }

  // ==========================================================================
  // TAB 1: VOCABULARY LIST FOR ACTIVE LESSON
  // ==========================================================================
  function buildVocabHTML(lesson) {
    const words = Store.getActiveLessonWords();
    const q = (st.vocabSearch || "").trim().toLowerCase();
    const filtered = q
      ? words.filter(
          (w) =>
            w.hz.includes(q) ||
            DB.toSimplified(w.hz).includes(q) ||
            w.py.toLowerCase().includes(q) ||
            w.vi.toLowerCase().includes(q) ||
            (w.hv || "").toLowerCase().includes(q)
        )
      : words;

    const showZy = Store.state.showZhuyin !== false;

    return `
      <div class="card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
          <input type="text" class="input-field" style="max-width:320px;" value="${esc(st.vocabSearch)}" placeholder="🔍 Lọc từ trong Bài ${lesson.num}..." oninput="PracticeStudio.setVocabSearch(this.value)" />
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button onclick="PracticeStudio.toggleVocabZhuyin()" class="btn btn-sm ${showZy ? "btn-outline" : "btn-subtle"}" title="Bật / Tắt hiển thị Chú âm Đài Loan ㄅㄆㄇㄈ">ㄅㄆㄇㄈ: ${showZy ? "Bật" : "Tắt"}</button>
            <button onclick="PracticeStudio.setTab('flashcard')" class="btn btn-sm btn-primary">🗂️ Học Flashcard bài này</button>
            <button onclick="PracticeStudio.setTab('quiz')" class="btn btn-sm btn-outline">🀄 Ghép thẻ Hán tự ⟷ Pinyin</button>
            <button onclick="PracticeStudio.markLessonMastered()" class="btn btn-sm btn-subtle" title="Đánh dấu đã thuộc toàn bộ từ trong bài này">✓ Thuộc cả bài</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px;">
          ${filtered
            .map((w) => {
              const fs = Store.state.wordFSRS[w.id];
              const isEasy = fs?.rating === "easy";
              const isGood = fs?.rating === "good";
              const badge =
                isEasy
                  ? `<span class="tag tag-jade">✓ Thuộc</span>`
                  : isGood
                  ? `<span class="tag tag-ocean">✓ Đang nhớ</span>`
                  : fs?.rating === "hard" || fs?.rating === "forgot"
                  ? `<span class="tag tag-amber">Cần ôn</span>`
                  : `<span class="tag">Mới</span>`;
              const saved = Store.isWordSavedAnywhere(w.id);
              const zy = w.zy || (DB.pinyinToZhuyin ? DB.pinyinToZhuyin(w.py) : "");
              return `
              <div class="card-compact" style="display:flex;flex-direction:column;gap:6px;${isEasy || isGood ? "border-color:var(--jade-border);" : ""}">
                <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
                  <div>
                    <span class="hanzi" style="font-size:24px;font-weight:900;cursor:pointer;" onclick="VoiceService.speak('${escJs(w.hz)}')" title="Bấm để nghe">${esc(fmt(w.hz))}</span>
                    <span style="font-size:14px;font-weight:700;color:var(--primary);margin-left:6px;">${esc(w.py)}</span>
                    ${showZy && zy ? `<span class="hanzi" style="font-size:12.5px;font-weight:700;color:var(--ocean);margin-left:6px;">${esc(zy)}</span>` : ""}
                  </div>
                  <div style="display:flex;gap:5px;align-items:center;">
                    <span class="tag">${esc(w.tocfl)}</span>
                    ${badge}
                  </div>
                </div>
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <span class="tag tag-amber" style="font-size:11px;">${esc(w.hv || "—")}</span>
                  <span style="font-size:12px;color:var(--text-muted);">${esc(w.pos)}</span>
                </div>
                <div style="font-size:14.5px;font-weight:700;">${esc(w.vi)}</div>
                ${
                  w.exZh
                    ? `<div style="font-size:12.5px;padding:7px 10px;border-radius:8px;background:var(--bg-subtle);">
                        <div class="hanzi" style="font-weight:700;cursor:pointer;" onclick="VoiceService.speak('${escJs(w.exZh)}')" title="Bấm nghe câu ví dụ">🔊 ${esc(fmt(w.exZh))}</div>
                        ${w.exPy ? `<div style="color:var(--primary);font-size:12px;font-weight:600;margin-top:1px;">${esc(w.exPy)}</div>` : ""}
                        <div style="color:var(--text-secondary);">${esc(w.exVi)}</div>
                      </div>`
                    : ""
                }
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:2px;">
                  <button onclick="VoiceService.speak('${escJs(w.hz)}')" class="tag tag-primary">🔊 Nghe</button>
                  <button onclick="PracticeStudio.toggleVocabMastered('${escJs(w.id)}')" class="tag ${isEasy ? "tag-jade" : ""}">${isEasy ? "✅ Đã thuộc" : "✓ Đánh dấu thuộc"}</button>
                  <button onclick="App.openExamplesModal('${escJs(w.hz)}')" class="tag">📖 3 VD</button>
                  <button onclick="App.openNotebookModal('${escJs(w.id)}')" class="tag ${saved ? "tag-amber" : ""}">${saved ? "⭐ Đã lưu" : "☆ Sổ tay"}</button>
                </div>
              </div>`;
            })
            .join("")}
        </div>
      </div>
    `;
  }

  function setVocabSearch(val) {
    st.vocabSearch = val || "";
    render();
  }

  function toggleVocabZhuyin() {
    if (Store.toggleShowZhuyin) Store.toggleShowZhuyin();
    Voice.playEffect("pop");
    render();
  }

  function toggleVocabMastered(wordId) {
    const marked = Store.toggleWordMastered(wordId);
    Voice.playEffect(marked ? "win" : "pop");
    if (window.App && window.App.syncTopBar) window.App.syncTopBar();
    render();
  }

  function markLessonMastered() {
    const b = Store.getActiveBook();
    const l = Store.getActiveLesson();
    Store.markAllLessonWords(b.id, l.num, "easy");
    Voice.playEffect("complete");
    if (window.App && window.App.syncTopBar) window.App.syncTopBar();
    render();
  }

  // ==========================================================================
  // TAB 2: 3D FSRS FLASHCARD (Taiwan Diary style + Self-Masking Pinyin/Vi)
  // ==========================================================================
  function buildFlashcardHTML(lesson) {
    const deck = getWordDeck();
    if (!deck.length) return `<div class="card">Không có từ vựng nào trong bộ thẻ.</div>`;
    if (st.fcIdx >= deck.length) st.fcIdx = 0;
    if (st.fcIdx < 0) st.fcIdx = deck.length - 1;
    const item = deck[st.fcIdx];
    const summary = Store.getMemorySummary(deck);
    const saved = Store.isWordSavedAnywhere(item.id);
    const curFsrs = Store.state.wordFSRS[item.id];
    const curRating = curFsrs ? curFsrs.rating : "";
    const showZy = Store.state.showZhuyin !== false;
    const itemZy = item.zy || (DB.pinyinToZhuyin ? DB.pinyinToZhuyin(item.py) : "");

    const curStatusBadge =
      curRating === "easy"
        ? `<span class="tag tag-jade">✅ Đã lưu: Thuộc</span>`
        : curRating === "good"
        ? `<span class="tag tag-ocean">✓ Đã lưu: Nhớ</span>`
        : curRating === "hard"
        ? `<span class="tag tag-amber">⚠️ Đã lưu: Khó</span>`
        : curRating === "forgot"
        ? `<span class="tag tag-primary">↻ Đã lưu: Quên</span>`
        : `<span class="tag">○ Chưa lưu mức nhớ</span>`;

    // Find sentence containing this word in lesson dialogue
    const dlgMatch = (lesson.dialogue || []).find((l) => l.zh.includes(item.hz));

    const pyContent =
      st.fcMaskPy && !st.fcRevealPyOnce
        ? `<div onclick="event.stopPropagation(); PracticeStudio.revealMask('py')" class="masked-reveal-box">🔒 Đang che Pinyin${showZy ? " &amp; ㄅㄆㄇㄈ" : ""} • Bấm để xem &amp; nghe</div>`
        : `<div style="font-size:20px;font-weight:800;color:var(--primary);">${esc(item.py)}${showZy && itemZy ? ` <span class="hanzi" style="font-size:16px;color:var(--ocean);margin-left:8px;">${esc(itemZy)}</span>` : ""}</div>`;

    const viContent =
      st.fcMaskVi && !st.fcRevealViOnce
        ? `<div onclick="event.stopPropagation(); PracticeStudio.revealMask('vi')" class="masked-reveal-box">🔒 Đang che Hán-Việt &amp; Nghĩa • Bấm để xem</div>`
        : `<div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
            <span class="tag tag-amber">Âm Hán-Việt: ${esc(item.hv || "—")} • ${esc(item.pos)}</span>
            <div style="font-size:21px;font-weight:800;margin-top:4px;">${esc(item.vi)}</div>
           </div>`;

    return `
      <div class="fc-stage">
        <!-- Top Controls -->
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="tag tag-primary">${st.fcIdx + 1} / ${deck.length}</span>
            <span class="tag tag-jade">Thuộc: ${summary.easy}</span>
            <span class="tag tag-ocean">Nhớ: ${summary.good}</span>
            <span class="tag tag-amber">Khó/Quên: ${summary.hard + summary.forgot}</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <button onclick="PracticeStudio.toggleFcAutoRead()" class="tag ${st.fcAutoRead ? "tag-primary" : ""}">${st.fcAutoRead ? "🔊 Tự đọc: BẬT" : "🔇 Tự đọc: TẮT"}</button>
            <button onclick="PracticeStudio.toggleFcMask('py')" class="tag ${st.fcMaskPy ? "tag-amber" : ""}">🙈 ${st.fcMaskPy ? "Đang che Pinyin" : "Che Pinyin"}</button>
            <button onclick="PracticeStudio.toggleFcMask('vi')" class="tag ${st.fcMaskVi ? "tag-amber" : ""}">🙈 ${st.fcMaskVi ? "Đang che Nghĩa" : "Che Nghĩa"}</button>
            <button onclick="App.openNotebookModal('${escJs(item.id)}')" class="tag ${saved ? "tag-amber" : ""}">${saved ? "⭐ Đã lưu" : "☆ Sổ tay"}</button>
          </div>
        </div>

        <!-- Flip Card -->
        <div class="fc-card" onclick="PracticeStudio.flipCard()">
          <div style="position:absolute;top:14px;left:16px;display:flex;gap:6px;flex-wrap:wrap;">
            <span class="tag">${esc(item.tocfl || "A1")}</span>
            ${curStatusBadge}
          </div>
          <div style="position:absolute;top:14px;right:16px;display:flex;gap:6px;">
            <button onclick="event.stopPropagation(); VoiceService.speak('${escJs(item.hz)}', 'female')" class="btn btn-sm btn-outline">👩 Nữ</button>
            <button onclick="event.stopPropagation(); VoiceService.speak('${escJs(item.hz)}', 'male')" class="btn btn-sm btn-outline">👨 Nam</button>
          </div>

          ${
            !st.fcFlipped
              ? `
                <div class="fc-hanzi">
                  ${Array.from(fmt(item.hz))
                    .map(
                      (c) =>
                        `<span class="speak-char" onclick="event.stopPropagation(); App.openExamplesModal('${escJs(c)}')" title="Xem 3 ví dụ & bộ thủ chữ ${esc(c)}">${esc(c)}</span>`
                    )
                    .join("")}
                </div>
                ${pyContent}
                <div style="margin-top:8px;">${viContent}</div>
                <div style="font-size:12px;color:var(--text-muted);margin-top:16px;">👆 Nhấn thẻ (<kbd style="padding:1px 5px;border:1px solid var(--border-strong);border-radius:4px;">Space</kbd>) để xem ví dụ • Bấm <b>1–4</b> bên dưới để lưu tiến độ nhớ FSRS</div>
              `
              : `
                <div class="hanzi" style="font-size:36px;font-weight:900;margin-top:16px;">${esc(fmt(item.hz))} <span style="font-size:18px;color:var(--primary);font-family:var(--font-sans);">(${esc(item.py)})</span></div>
                <div style="font-size:19px;font-weight:800;margin:6px 0;">${esc(item.vi)} <span class="tag tag-amber" style="margin-left:6px;">${esc(item.hv || "")}</span></div>
                ${
                  item.exZh
                    ? `<div class="card-compact" style="width:100%;text-align:left;background:var(--bg-subtle);margin-top:10px;">
                        <div style="display:flex;justify-content:space-between;align-items:center;">
                          <span style="font-size:11.5px;font-weight:800;color:var(--text-muted);text-transform:uppercase;">📖 Ví dụ minh họa</span>
                          <button onclick="event.stopPropagation(); VoiceService.speak('${escJs(item.exZh)}')" class="tag tag-primary">🔊 Nghe câu</button>
                        </div>
                        <div class="hanzi" style="font-size:18px;font-weight:800;margin-top:4px;">${esc(fmt(item.exZh))}</div>
                        <div style="font-size:13px;color:var(--primary);font-weight:700;">${esc(item.exPy)}</div>
                        <div style="font-size:13px;color:var(--text-secondary);">${esc(item.exVi)}</div>
                      </div>`
                    : ""
                }
                ${
                  dlgMatch
                    ? `<div class="card-compact" style="width:100%;text-align:left;background:var(--ocean-soft);border-color:var(--ocean-border);margin-top:8px;">
                        <div style="display:flex;justify-content:space-between;align-items:center;">
                          <span style="font-size:11.5px;font-weight:800;color:var(--ocean);text-transform:uppercase;">💬 Từ này trong hội thoại bài học</span>
                          <button onclick="event.stopPropagation(); VoiceService.speak('${escJs(dlgMatch.zh)}')" class="tag tag-ocean">🔊 Nghe thoại</button>
                        </div>
                        <div class="hanzi" style="font-size:16px;font-weight:800;margin-top:3px;">${esc(dlgMatch.speaker)}: ${esc(fmt(dlgMatch.zh))}</div>
                        <div style="font-size:12.5px;color:var(--text-secondary);">${esc(dlgMatch.vi)}</div>
                      </div>`
                    : ""
                }
                <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
                  <button onclick="event.stopPropagation(); App.openExamplesModal('${escJs(item.hz)}')" class="btn btn-sm btn-outline">📖 Xem 3 ví dụ &amp; Bộ thủ</button>
                  <button onclick="event.stopPropagation(); PracticeStudio.jumpToWriteWord('${escJs(item.id)}')" class="btn btn-sm btn-outline">✍️ Tập viết từ này</button>
                </div>
              `
          }
        </div>

        <!-- FSRS 4-Level Rating Bar (1 Quên • 2 Khó • 3 Nhớ • 4 Thuộc) -->
        <div class="fc-fsrs-bar">
          <button onclick="PracticeStudio.rateCard('forgot')" class="fsrs-btn r-forgot" style="${curRating === "forgot" ? "border-color:var(--primary);background:var(--primary-soft);" : ""}">
            <span>1 • Quên</span><small>Ôn lại ngay</small>
          </button>
          <button onclick="PracticeStudio.rateCard('hard')" class="fsrs-btn r-hard" style="${curRating === "hard" ? "border-color:var(--amber);background:var(--amber-soft);" : ""}">
            <span>2 • Khó</span><small>~12 giờ</small>
          </button>
          <button onclick="PracticeStudio.rateCard('good')" class="fsrs-btn r-good" style="${curRating === "good" ? "border-color:var(--ocean);background:var(--ocean-soft);" : ""}">
            <span>3 • Nhớ</span><small>Lưu tiến độ ✓</small>
          </button>
          <button onclick="PracticeStudio.rateCard('easy')" class="fsrs-btn r-easy" style="${curRating === "easy" ? "border-color:var(--jade);background:var(--jade-soft);" : ""}">
            <span>4 • Thuộc</span><small>Đã thuộc lòng ✓</small>
          </button>
        </div>

        <!-- Navigation & Shortcuts -->
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:14px;">
          <button onclick="PracticeStudio.stepCard(-1)" class="btn btn-outline">⬅ Thẻ trước</button>
          <span style="font-size:12px;color:var(--text-muted);">Phím tắt: <b>Space</b> lật • <b>← →</b> xem • <b>1-4</b> lưu mức nhớ FSRS</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button onclick="PracticeStudio.stepCard(1)" class="btn btn-outline">Xem tiếp ➔</button>
            <button onclick="PracticeStudio.rateCard('easy')" class="btn btn-jade">✅ Đã thuộc &amp; Tiếp ➔</button>
          </div>
        </div>
      </div>
    `;
  }

  function flipCard() {
    Voice.playEffect("pop");
    st.fcFlipped = !st.fcFlipped;
    render();
  }

  function stepCard(delta) {
    const deck = getWordDeck();
    if (!deck.length) return;
    st.fcIdx = (st.fcIdx + delta + deck.length) % deck.length;
    st.fcFlipped = false;
    st.fcRevealPyOnce = false;
    st.fcRevealViOnce = false;
    render();
    if (st.fcAutoRead && deck[st.fcIdx]) Voice.speak(deck[st.fcIdx].hz);
  }

  function rateCard(rating) {
    const deck = getWordDeck();
    const item = deck[st.fcIdx];
    if (!item) return;
    Store.rateWordFSRS(item.id, rating);
    Voice.playEffect(rating === "easy" || rating === "good" ? "win" : "pop");
    if (window.App && window.App.syncTopBar) window.App.syncTopBar();
    stepCard(1);
  }

  function toggleFcAutoRead() {
    st.fcAutoRead = !st.fcAutoRead;
    render();
  }

  function toggleFcMask(which) {
    if (which === "py") {
      st.fcMaskPy = !st.fcMaskPy;
      st.fcRevealPyOnce = false;
    } else {
      st.fcMaskVi = !st.fcMaskVi;
      st.fcRevealViOnce = false;
    }
    render();
  }

  function revealMask(which) {
    const deck = getWordDeck();
    const item = deck[st.fcIdx];
    if (which === "py") {
      st.fcRevealPyOnce = true;
      if (item) Voice.speak(item.hz);
    } else {
      st.fcRevealViOnce = true;
    }
    render();
  }

  function jumpToWriteWord(wordId) {
    const words = Store.getActiveLessonWords();
    const idx = words.findIndex((w) => w.id === wordId);
    st.writeIdx = idx >= 0 ? idx : 0;
    st.writeMode = "canvas";
    st.writeCharIdx = 0;
    setTab("writing");
  }

  // ==========================================================================
  // TAB 3: CONTEXTUAL DIALOGUE (KARAOKE MODE + COMPREHENSION + QUICK REVIEW)
  // ==========================================================================
  function buildDialogueHTML(lesson) {
    const lines = lesson.dialogue || [];
    const qs = lesson.questions || [];
    const grs = lesson.grammar || [];

    return `
      <div style="display:flex;flex-direction:column;gap:16px;">
        <!-- Karaoke Player Toolbar -->
        <div class="card">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;padding-bottom:14px;border-bottom:1px solid var(--border);margin-bottom:14px;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              ${
                st.dlgPlayingIdx >= 0
                  ? `<button onclick="PracticeStudio.stopDialogue()" class="btn btn-primary">⏹️ Dừng phát Karaoke</button>`
                  : `<button onclick="PracticeStudio.playDialogue(0)" class="btn btn-primary">▶️ Phát cả đoạn (Karaoke Nữ/Nam)</button>`
              }
              <div class="segmented">
                <button onclick="PracticeStudio.setDlgRate(0.75)" class="seg-btn ${st.dlgRate === 0.75 ? "active" : ""}">0.75x</button>
                <button onclick="PracticeStudio.setDlgRate(1.0)" class="seg-btn ${st.dlgRate === 1.0 ? "active" : ""}">1.0x</button>
                <button onclick="PracticeStudio.setDlgRate(1.15)" class="seg-btn ${st.dlgRate === 1.15 ? "active" : ""}">1.15x</button>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <button onclick="PracticeStudio.toggleDlgDisplay('py')" class="tag ${st.dlgShowPy ? "tag-primary" : ""}">${st.dlgShowPy ? "👁️ Hiện Pinyin" : "🙈 Ẩn Pinyin"}</button>
              <button onclick="PracticeStudio.toggleDlgDisplay('vi')" class="tag ${st.dlgShowVi ? "tag-primary" : ""}">${st.dlgShowVi ? "👁️ Hiện Dịch nghĩa" : "🙈 Ẩn Dịch nghĩa"}</button>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px;">
            ${lines
              .map(
                (l, i) => `
              <div class="dialogue-line ${st.dlgPlayingIdx === i ? "karaoke-active" : ""}">
                <div class="speaker-avatar ${l.gender === "M" ? "is-m" : "is-f"}" title="${esc(l.speaker)}">${l.gender === "M" ? "👨" : "👩"}</div>
                <div style="flex:1;min-width:0;">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                    <strong style="font-size:12.5px;color:${l.gender === "M" ? "var(--ocean)" : "var(--primary-text)"};">${esc(fmt(l.speaker))}</strong>
                    <div style="display:flex;gap:6px;">
                      <button onclick="PracticeStudio.playSingleDlgLine(${i})" class="tag tag-primary">🔊 Nghe câu</button>
                      <button onclick="PracticeStudio.practiceDlgLineInSpeak(${i})" class="tag">🎙️ Shadowing</button>
                    </div>
                  </div>
                  <div class="hanzi" style="font-size:20px;font-weight:800;margin-top:3px;line-height:1.45;">
                    ${Array.from(fmt(l.zh))
                      .map((ch) =>
                        /[，。？！、；：「」\s,.?!]/.test(ch)
                          ? ch
                          : `<span class="speak-char" style="padding:0 1px;" onclick="App.openExamplesModal('${escJs(ch)}')">${esc(ch)}</span>`
                      )
                      .join("")}
                  </div>
                  ${st.dlgShowPy ? `<div style="font-size:13.5px;color:var(--primary);font-weight:700;margin-top:2px;">${esc(l.py)}</div>` : ""}
                  ${st.dlgShowVi ? `<div style="font-size:13.5px;color:var(--text-secondary);margin-top:2px;">${esc(l.vi)}</div>` : ""}
                </div>
              </div>`
              )
              .join("")}
          </div>
        </div>

        <!-- Listening Comprehension Check -->
        ${
          qs.length
            ? `<div class="card">
                <h3 style="font-size:16px;font-weight:800;margin-bottom:12px;">🎯 Kiểm tra nghe hiểu hội thoại</h3>
                <div style="display:flex;flex-direction:column;gap:14px;">
                  ${qs
                    .map((item, qIdx) => {
                      const savedQuiz = (Store.getLessonSkillState().dlgQuizAnswers || {});
                      const picked = savedQuiz[qIdx] !== undefined ? savedQuiz[qIdx] : st.dlgQuizAnswers[qIdx];
                      const answered = picked !== undefined;
                      return `
                      <div class="card-compact" style="background:var(--bg-subtle);">
                        <div class="hanzi" style="font-size:16px;font-weight:800;">Câu ${qIdx + 1}: ${esc(fmt(item.qZh))}</div>
                        <div style="font-size:13px;color:var(--text-secondary);margin-bottom:8px;">${esc(item.qVi)}</div>
                        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;">
                          ${item.options
                            .map((opt, oIdx) => {
                              let cls = "";
                              if (answered) {
                                if (oIdx === item.correctIdx) cls = "is-correct";
                                else if (oIdx === picked) cls = "is-wrong";
                              }
                              return `<button onclick="PracticeStudio.answerDlgQuiz(${qIdx}, ${oIdx})" class="choice-row ${cls}" style="padding:10px 12px;font-size:13.5px;">
                                <span class="hanzi">${String.fromCharCode(65 + oIdx)}. ${esc(fmt(opt))}</span>
                              </button>`;
                            })
                            .join("")}
                        </div>
                        ${
                          answered
                            ? `<div style="margin-top:8px;font-size:13px;font-weight:700;color:${picked === item.correctIdx ? "var(--jade)" : "var(--primary-text)"};">
                                ${picked === item.correctIdx ? "✅ Chính xác! Đã lưu kết quả." : "❌ Chưa đúng."} ${esc(item.explain)}
                              </div>`
                            : ""
                        }
                      </div>`;
                    })
                    .join("")}
                </div>
              </div>`
            : ""
        }

        <!-- Quick Post-Dialogue Grammar Review -->
        ${
          grs.length
            ? `<div class="card">
                <h3 style="font-size:16px;font-weight:800;margin-bottom:10px;">📐 Điểm ngữ pháp trong bài</h3>
                <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px;">
                  ${grs
                    .map(
                      (gr) => `
                    <div class="card-compact">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
                        <strong style="font-size:14.5px;">${esc(gr.title)}</strong>
                        <span class="tag tag-ocean">${esc(gr.tocfl)}</span>
                      </div>
                      <div style="padding:7px 10px;border-radius:8px;background:var(--primary-soft);color:var(--primary-text);font-weight:800;font-size:13px;margin-bottom:6px;">${esc(fmt(gr.formula))}</div>
                      <p style="font-size:13px;color:var(--text-secondary);margin-bottom:6px;">${esc(gr.note)}</p>
                      ${gr.examples
                        .map(
                          (e) => `
                        <div style="padding-top:6px;border-top:1px solid var(--border);font-size:13px;">
                          <div class="hanzi" style="font-weight:800;cursor:pointer;" onclick="VoiceService.speak('${escJs(e.zh)}')">🔊 ${esc(fmt(e.zh))}</div>
                          <div style="color:var(--text-secondary);">${esc(e.vi)}</div>
                        </div>`
                        )
                        .join("")}
                    </div>`
                    )
                    .join("")}
                </div>
              </div>`
            : ""
        }
      </div>
    `;
  }

  function playDialogue(startIdx) {
    const lesson = Store.getActiveLesson();
    Voice.playDialogueSequence(
      lesson.dialogue || [],
      startIdx || 0,
      st.dlgRate,
      (idx) => {
        st.dlgPlayingIdx = idx;
        render();
      },
      () => {
        st.dlgPlayingIdx = -1;
        render();
      }
    );
  }

  function stopDialogue() {
    Voice.stopAll();
    st.dlgPlayingIdx = -1;
    render();
  }

  function playSingleDlgLine(idx) {
    const l = (Store.getActiveLesson().dialogue || [])[idx];
    if (!l) return;
    st.dlgPlayingIdx = idx;
    render();
    Voice.speak(l.zh, l.gender === "M" ? "male" : "female", st.dlgRate, () => {
      st.dlgPlayingIdx = -1;
      render();
    });
  }

  function setDlgRate(rate) {
    st.dlgRate = rate;
    render();
  }

  function toggleDlgDisplay(k) {
    if (k === "py") st.dlgShowPy = !st.dlgShowPy;
    else st.dlgShowVi = !st.dlgShowVi;
    render();
  }

  function answerDlgQuiz(qIdx, oIdx) {
    const item = (Store.getActiveLesson().questions || [])[qIdx];
    if (!item) return;
    st.dlgQuizAnswers[qIdx] = oIdx;
    Store.recordLessonSkill("dlgQuiz", { [qIdx]: oIdx });
    const ok = oIdx === item.correctIdx;
    Voice.playEffect(ok ? "win" : "wrong");
    if (ok) {
      Store.creditWordsInSentence(`${item.qZh || ""} ${(item.options && item.options[item.correctIdx]) || ""}`);
    }
    Store.recordActivity(1, ok ? 4 : 1);
    if (window.App && window.App.syncTopBar) window.App.syncTopBar();
    render();
  }

  function practiceDlgLineInSpeak(idx) {
    st.speakMode = "dialogue";
    st.speakIdx = idx;
    setTab("speak");
  }

  // ==========================================================================
  // TAB 3.5: LESSON GRAMMAR STUDIO (LIST + 3D FLASHCARD + CLOZE QUIZ)
  // ==========================================================================
  function extractGrammarKeyword(gr) {
    const m = String(gr.title || "").match(/[\u4e00-\u9fff]{1,4}/);
    return m ? m[0] : "";
  }

  function buildLessonGrammarHTML(lesson) {
    const grs = lesson.grammar || [];
    if (!grs.length) {
      return `<div class="card">Bài học này chưa có mục ngữ pháp riêng. Bạn có thể mở <button onclick="App.go('grammar')" class="tag tag-primary">📐 Kho ngữ pháp tổng hợp</button> để tra cứu!</div>`;
    }
    if (st.grCardIdx >= grs.length) st.grCardIdx = 0;

    let innerHtml = "";
    if (st.grMode === "list") {
      innerHtml = `
        <div style="display:flex;flex-direction:column;gap:12px;">
          ${grs
            .map((gr, idx) => {
              const saved = Store.state.savedGrammarIds.includes(gr.id);
              const mastered = (Store.state.masteredGrammarIds || []).includes(gr.id);
              return `
              <div class="card-compact" style="${mastered ? "border-color:var(--jade-border);" : ""}">
                <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
                  <div>
                    <span class="tag tag-ocean">${esc(gr.tocfl || "Band A")}</span>
                    <span class="tag">Điểm #${idx + 1}</span>
                    <strong class="hanzi" style="font-size:16.5px;margin-left:6px;">${esc(fmt(gr.title))}</strong>
                  </div>
                  <div style="display:flex;gap:6px;">
                    <button onclick="PracticeStudio.toggleLessonGramMastered('${escJs(gr.id)}')" class="tag ${mastered ? "tag-jade" : ""}">${mastered ? "✅ Đã thuộc" : "✓ Đánh dấu thuộc"}</button>
                    <button onclick="PracticeStudio.toggleLessonGramSaved('${escJs(gr.id)}')" class="tag ${saved ? "tag-amber" : ""}">${saved ? "⭐ Đã lưu" : "☆ Lưu ngữ pháp"}</button>
                  </div>
                </div>
                <div style="padding:8px 12px;border-radius:8px;background:var(--ocean-soft);border:1px solid var(--ocean-border);font-weight:800;color:var(--ocean);margin-bottom:8px;">
                  📐 Công thức: <span class="hanzi">${esc(fmt(gr.formula))}</span>
                </div>
                <div style="font-size:13.5px;color:var(--text-secondary);margin-bottom:8px;">💡 ${esc(gr.note)}</div>
                <div style="display:flex;flex-direction:column;gap:6px;">
                  ${(gr.examples || [])
                    .map(
                      (ex) => `
                    <div style="padding:8px 10px;border-radius:8px;background:var(--bg-subtle);display:flex;align-items:center;justify-content:space-between;gap:8px;">
                      <div>
                        <div class="hanzi" style="font-size:15.5px;font-weight:800;">${esc(fmt(ex.zh))}</div>
                        <div style="font-size:12.5px;color:var(--primary);font-weight:600;">${esc(ex.py)}</div>
                        <div style="font-size:12.5px;color:var(--text-secondary);">${esc(ex.vi)}</div>
                      </div>
                      <button onclick="VoiceService.speak('${escJs(ex.zh)}')" class="btn btn-sm btn-outline">🔊 Nghe</button>
                    </div>`
                    )
                    .join("")}
                </div>
              </div>`;
            })
            .join("")}
        </div>`;
    } else if (st.grMode === "flashcard") {
      const gr = grs[st.grCardIdx];
      const ex = (gr.examples && gr.examples[0]) || { zh: "", py: "", vi: "" };
      const mastered = (Store.state.masteredGrammarIds || []).includes(gr.id);
      innerHtml = `
        <div class="fc-stage">
          <div class="fc-card" onclick="PracticeStudio.flipLessonGramCard()">
            <div style="position:absolute;top:14px;left:16px;display:flex;gap:6px;">
              <span class="tag tag-ocean">${esc(gr.tocfl || "Band A")}</span>
              <span class="tag">${st.grCardIdx + 1}/${grs.length}</span>
            </div>
            ${
              !st.grCardFlipped
                ? `
                  <div class="hanzi" style="font-size:26px;font-weight:900;color:var(--primary);margin-bottom:10px;">${esc(fmt(gr.title))}</div>
                  <div style="font-size:15px;color:var(--text-secondary);max-width:520px;">${esc(gr.note)}</div>
                  ${ex.vi ? `<div class="card-compact" style="margin-top:14px;background:var(--bg-subtle);">🇻🇳 Dịch sang tiếng Trung bằng cấu trúc này:<br /><b>"${esc(ex.vi)}"</b></div>` : ""}
                  <div style="font-size:12px;color:var(--text-muted);margin-top:16px;">👆 Bấm vào thẻ để lật xem Công thức chuẩn &amp; Câu mẫu</div>
                `
                : `
                  <div style="padding:10px 14px;border-radius:10px;background:var(--ocean-soft);border:1px solid var(--ocean-border);font-size:17px;font-weight:900;color:var(--ocean);margin-bottom:12px;">
                    📐 <span class="hanzi">${esc(fmt(gr.formula))}</span>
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
            <button onclick="PracticeStudio.stepLessonGramCard(-1)" class="btn btn-outline">⬅ Cấu trúc trước</button>
            <button onclick="PracticeStudio.toggleLessonGramMastered('${escJs(gr.id)}')" class="btn ${mastered ? "btn-jade" : "btn-outline"}">${mastered ? "✅ Đã thuộc cấu trúc này" : "✓ Đánh dấu thuộc"}</button>
            <button onclick="PracticeStudio.stepLessonGramCard(1)" class="btn btn-primary">Cấu trúc tiếp ➔</button>
          </div>
        </div>`;
    } else {
      // Cloze fill-in-the-blank quiz across active lesson + book grammar
      const pool = DB.ALL_GRAMMAR.filter((g) => g.examples && g.examples.length);
      const curGr = grs[st.grClozeIdx % grs.length];
      const ex = (curGr.examples && curGr.examples[0]) || { zh: "", py: "", vi: "" };
      const kw = extractGrammarKeyword(curGr);
      const blankedZh = kw && ex.zh.includes(kw) ? fmt(ex.zh).replace(fmt(kw), "（＿＿＿）") : fmt(ex.zh);
      const distractors = pool
        .map((g) => (kw ? extractGrammarKeyword(g) : g.title))
        .filter((x) => x && x !== (kw || curGr.title))
        .filter((v, i, a) => a.indexOf(v) === i)
        .slice(0, 3);
      const answerVal = kw || curGr.title;
      const opts = [answerVal, ...distractors];
      // Deterministic rotation by grClozeIdx so options don't jump on re-render
      const rot = st.grClozeIdx % Math.max(1, opts.length);
      const orderedOpts = [...opts.slice(rot), ...opts.slice(0, rot)];
      const ansIdx = orderedOpts.indexOf(answerVal);

      innerHtml = `
        <div class="card-compact" style="background:var(--bg-subtle);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span class="tag tag-ocean">🧩 Câu Cloze ${(st.grClozeIdx % grs.length) + 1}/${grs.length}</span>
            <span style="font-size:12.5px;color:var(--text-secondary);">Chọn cấu trúc phù hợp với ngữ cảnh</span>
          </div>
          <div class="card-compact" style="background:var(--surface);margin-bottom:12px;">
            <div class="hanzi" style="font-size:21px;font-weight:900;margin-bottom:4px;">${esc(blankedZh)}</div>
            <div style="font-size:14px;color:var(--text-secondary);">🇻🇳 Nghĩa: "${esc(ex.vi)}"</div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;">
            ${orderedOpts
              .map((opt, idx) => {
                const picked = st.grClozePicked !== null;
                let bg = "var(--surface)";
                if (picked && idx === ansIdx) bg = "var(--jade-soft)";
                else if (picked && st.grClozePicked === idx && idx !== ansIdx) bg = "var(--primary-soft)";
                return `<button onclick="PracticeStudio.answerLessonGramCloze(${idx}, ${ansIdx}, '${escJs(curGr.id)}', '${escJs(ex.zh)}')" class="card-compact hanzi" style="font-weight:800;font-size:15px;background:${bg};">${esc(fmt(opt))}</button>`;
              })
              .join("")}
          </div>
          ${
            st.grClozePicked !== null
              ? `<div class="card-compact" style="margin-top:12px;background:var(--surface);">
                  <div style="font-weight:800;color:${st.grClozePicked === ansIdx ? "var(--jade)" : "var(--primary)"};">
                    ${st.grClozePicked === ansIdx ? "✅ Chính xác! Đã lưu tiến độ nắm vững ngữ pháp." : "❌ Chưa đúng!"} Đáp án: <span class="hanzi">${esc(fmt(curGr.title))}</span>
                  </div>
                  <div style="font-size:13px;color:var(--text-secondary);margin-top:4px;">📐 ${esc(fmt(curGr.formula))} — ${esc(curGr.note)}</div>
                  <button onclick="PracticeStudio.nextLessonGramCloze()" class="btn btn-sm btn-primary" style="margin-top:8px;">Câu tiếp theo ➔</button>
                </div>`
              : ""
          }
        </div>`;
    }

    return `
      <div class="card">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <div>
            <strong style="font-size:16px;">📐 Ngữ pháp Bài ${lesson.num} (${grs.length} cấu trúc trọng tâm)</strong>
            <div style="font-size:12.5px;color:var(--text-secondary);">Học công thức trực quan, lật Flashcard 3D hoặc làm bài điền khuyết Cloze chuẩn TOCFL.</div>
          </div>
          <div class="segmented">
            <button onclick="PracticeStudio.setLessonGramMode('list')" class="seg-btn ${st.grMode === "list" ? "active" : ""}">📋 Danh sách (${grs.length})</button>
            <button onclick="PracticeStudio.setLessonGramMode('flashcard')" class="seg-btn ${st.grMode === "flashcard" ? "active" : ""}">🗂️ Flashcard 3D</button>
            <button onclick="PracticeStudio.setLessonGramMode('cloze')" class="seg-btn ${st.grMode === "cloze" ? "active" : ""}">🧩 Luyện Cloze</button>
          </div>
        </div>
        ${innerHtml}
      </div>
    `;
  }

  function setLessonGramMode(m) {
    st.grMode = m;
    st.grCardFlipped = false;
    st.grClozePicked = null;
    render();
  }
  function flipLessonGramCard() {
    Voice.playEffect("pop");
    st.grCardFlipped = !st.grCardFlipped;
    render();
  }
  function stepLessonGramCard(delta) {
    const grs = Store.getActiveLesson().grammar || [];
    if (!grs.length) return;
    st.grCardIdx = (st.grCardIdx + delta + grs.length) % grs.length;
    st.grCardFlipped = false;
    render();
  }
  function toggleLessonGramMastered(grId) {
    if (Store.toggleMasteredGrammar) Store.toggleMasteredGrammar(grId);
    Voice.playEffect("win");
    if (window.App && window.App.syncTopBar) window.App.syncTopBar();
    render();
  }
  function toggleLessonGramSaved(grId) {
    Store.toggleSavedGrammar(grId);
    Voice.playEffect("pop");
    render();
  }
  function answerLessonGramCloze(pickedIdx, ansIdx, grId, exZh) {
    if (st.grClozePicked !== null) return;
    st.grClozePicked = pickedIdx;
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
    if (window.App && window.App.syncTopBar) window.App.syncTopBar();
    render();
  }
  function nextLessonGramCloze() {
    st.grClozeIdx++;
    st.grClozePicked = null;
    render();
  }

  // ==========================================================================
  // TAB 4: WRITING (MEMORY TYPING + MIZIGE CANVAS STROKE PAD)
  // ==========================================================================
  function buildWritingHTML() {
    const words = Store.getActiveLessonWords();
    if (!words.length) return `<div class="card">Chưa có từ vựng để luyện viết.</div>`;
    if (st.writeIdx >= words.length) st.writeIdx = 0;
    if (st.writeIdx < 0) st.writeIdx = words.length - 1;
    const item = words[st.writeIdx];
    const chars = Array.from(fmt(item.hz));
    if (st.writeCharIdx >= chars.length) st.writeCharIdx = 0;
    const curChar = chars[st.writeCharIdx] || chars[0];

    return `
      <div class="card">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:16px;">
          <div class="segmented">
            <button onclick="PracticeStudio.setWriteMode('type')" class="seg-btn ${st.writeMode === "type" ? "active" : ""}">⌨️ Gõ Hán tự trí nhớ</button>
            <button onclick="PracticeStudio.setWriteMode('canvas')" class="seg-btn ${st.writeMode === "canvas" ? "active" : ""}">🖌️ Tập viết nét (米字格)</button>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button onclick="PracticeStudio.stepWrite(-1)" class="btn btn-sm btn-outline">⬅ Từ trước</button>
            <span class="tag tag-primary">${st.writeIdx + 1} / ${words.length}</span>
            <button onclick="PracticeStudio.stepWrite(1)" class="btn btn-sm btn-outline">Từ tiếp ➔</button>
          </div>
        </div>

        ${
          st.writeMode === "type"
            ? `
            <div style="max-width:560px;margin:0 auto;text-align:center;">
              <div style="font-size:12px;font-weight:800;color:var(--text-muted);text-transform:uppercase;">GÕ CHỮ HÁN PHỒN THỂ CỦA TỪ SAU</div>
              <div style="font-size:26px;font-weight:900;margin:10px 0 4px;">${esc(item.vi)}</div>
              <div style="font-size:16px;font-weight:700;color:var(--primary);margin-bottom:8px;">${esc(item.py)} • [${esc(item.hv || "—")}]</div>
              <div style="margin-bottom:14px;">
                <button onclick="VoiceService.speak('${escJs(item.hz)}')" class="btn btn-sm btn-outline">🔊 Nghe phát âm</button>
                <button onclick="PracticeStudio.revealWriteAnswer()" class="btn btn-sm btn-subtle">👁️ Xem đáp án</button>
              </div>
              <div style="display:flex;gap:8px;">
                <input id="write-type-input" type="text" class="input-field hanzi" style="font-size:22px;text-align:center;font-weight:800;" placeholder="Gõ chữ Hán vào đây rồi bấm Enter..." onkeydown="if(event.key==='Enter') PracticeStudio.checkTypedWrite()" />
                <button onclick="PracticeStudio.checkTypedWrite()" class="btn btn-primary">KIỂM TRA</button>
              </div>
              ${st.writeTypedFeedback ? `<div style="margin-top:12px;">${st.writeTypedFeedback}</div>` : ""}
            </div>`
            : `
            <div style="display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;">
              <div class="hanzi" style="font-size:22px;font-weight:900;">${esc(fmt(item.hz))} <span style="font-family:var(--font-sans);font-size:15px;color:var(--primary);">(${esc(item.py)})</span> — ${esc(item.vi)}</div>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center;">
                <span style="font-size:13px;color:var(--text-secondary);font-weight:700;">Chọn chữ tập viết:</span>
                ${chars
                  .map(
                    (c, idx) =>
                      `<button onclick="PracticeStudio.selectWriteChar(${idx})" class="btn btn-sm ${idx === st.writeCharIdx ? "btn-primary" : "btn-outline"} hanzi" style="font-size:18px;font-weight:900;">${esc(c)}</button>`
                  )
                  .join("")}
              </div>
              <div class="mizige-canvas-wrap">
                <canvas id="wp-canvas" width="240" height="240" class="mizige-canvas"></canvas>
              </div>
              <div id="wp-feedback" style="font-size:13px;font-weight:700;color:var(--text-secondary);">Dùng chuột hoặc ngón tay viết theo chữ mờ 『${esc(curChar)}』 trong ô Mễ Tự Cách.</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
                <button onclick="PracticeStudio.toggleWriteGuide()" class="btn btn-sm btn-outline">${st.writeShowGuide ? "👁️ Ẩn chữ mẫu" : "👁️ Hiện chữ mẫu"}</button>
                <button onclick="PracticeStudio.clearWriteCanvas()" class="btn btn-sm btn-outline">↺ Xóa viết lại</button>
                <button onclick="VoiceService.speak('${escJs(curChar)}')" class="btn btn-sm btn-subtle">🔊 Nghe chữ này</button>
                <button onclick="PracticeStudio.gradeWriteCanvas()" class="btn btn-sm btn-primary">✓ Chấm nét chữ</button>
              </div>
            </div>`
        }
      </div>
    `;
  }

  function setWriteMode(m) {
    st.writeMode = m;
    st.writeTypedFeedback = "";
    render();
  }

  function stepWrite(delta) {
    const words = Store.getActiveLessonWords();
    st.writeIdx = (st.writeIdx + delta + words.length) % words.length;
    st.writeCharIdx = 0;
    st.writeTypedFeedback = "";
    render();
  }

  function checkTypedWrite() {
    const words = Store.getActiveLessonWords();
    const item = words[st.writeIdx];
    const inp = el("write-type-input");
    if (!item || !inp) return;
    const val = DB.toTraditional(inp.value.trim());
    if (!val) return;
    if (val === item.hz) {
      Voice.playEffect("win");
      Voice.speak(item.hz);
      Store.promoteWordFromPractice(item.id, "good");
      if (window.App && window.App.syncTopBar) window.App.syncTopBar();
      st.writeTypedFeedback = `<div class="card-compact" style="background:var(--jade-soft);border-color:var(--jade-border);color:var(--jade);font-weight:800;">✅ Chính xác tuyệt đối: <span class="hanzi">${esc(fmt(item.hz))}</span> (${esc(item.py)}) — đã lưu tiến độ nhớ!</div>`;
      render();
      setTimeout(() => {
        if (st.tab === "writing" && st.writeMode === "type") stepWrite(1);
      }, 950);
    } else {
      Voice.playEffect("wrong");
      Store.rateWordFSRS(item.id, "hard");
      if (window.App && window.App.syncTopBar) window.App.syncTopBar();
      st.writeTypedFeedback = `<div class="card-compact" style="background:var(--primary-soft);border-color:var(--primary);color:var(--primary-text);font-weight:800;">❌ Bạn gõ 「${esc(val)}」 — Đáp án đúng là: <span class="hanzi" style="font-size:18px;">${esc(fmt(item.hz))}</span></div>`;
      render();
    }
  }

  function revealWriteAnswer() {
    const item = Store.getActiveLessonWords()[st.writeIdx];
    if (!item) return;
    Voice.speak(item.hz);
    st.writeTypedFeedback = `<div class="card-compact" style="background:var(--amber-soft);border-color:var(--amber-border);font-weight:800;">💡 Đáp án: <span class="hanzi" style="font-size:22px;color:var(--primary);">${esc(fmt(item.hz))}</span> (${esc(item.py)})</div>`;
    render();
  }

  function selectWriteChar(idx) {
    st.writeCharIdx = idx;
    render();
  }

  function toggleWriteGuide() {
    st.writeShowGuide = !st.writeShowGuide;
    render();
  }

  function clearWriteCanvas() {
    st.writeStrokeCount = 0;
    drawWritingCanvasBase();
  }

  function drawWritingCanvasBase() {
    const canvas = el("wp-canvas");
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

    if (st.writeShowGuide) {
      const item = Store.getActiveLessonWords()[st.writeIdx];
      const chars = Array.from(fmt(item ? item.hz : "華"));
      const ch = chars[st.writeCharIdx] || chars[0];
      ctx.save();
      ctx.font = `900 166px "Noto Sans TC", "PingFang TC", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(155, 160, 170, 0.25)";
      ctx.fillText(ch, w / 2, h / 2 + 6);
      ctx.restore();
    }
  }

  function initWritingCanvas() {
    const canvas = el("wp-canvas");
    if (!canvas) return;
    st.writeStrokeCount = 0;
    drawWritingCanvasBase();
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
      st.writeIsDrawing = true;
      st.writeStrokeCount++;
      st.writeLastPt = pos(e);
    }
    function move(e) {
      if (!st.writeIsDrawing) return;
      e.preventDefault();
      const p = pos(e);
      const ctx = canvas.getContext("2d");
      ctx.save();
      ctx.strokeStyle = "#c83e2b";
      ctx.lineWidth = 11;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(st.writeLastPt.x, st.writeLastPt.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.restore();
      st.writeLastPt = p;
    }
    function end() {
      if (!st.writeIsDrawing) return;
      st.writeIsDrawing = false;
      const fb = el("wp-feedback");
      if (fb) fb.textContent = `Đã viết ${st.writeStrokeCount} nét — bấm "Chấm nét chữ" để kiểm tra.`;
    }
    canvas.addEventListener("mousedown", start);
    canvas.addEventListener("mousemove", move);
    window.addEventListener("mouseup", end);
    canvas.addEventListener("touchstart", start, { passive: false });
    canvas.addEventListener("touchmove", move, { passive: false });
    canvas.addEventListener("touchend", end);
  }

  function gradeWriteCanvas() {
    const item = Store.getActiveLessonWords()[st.writeIdx];
    const chars = Array.from(fmt(item ? item.hz : "華"));
    const ch = chars[st.writeCharIdx] || chars[0];
    const fb = el("wp-feedback");
    if (st.writeStrokeCount < 2) {
      Voice.playEffect("wrong");
      if (fb) fb.textContent = `⚠️ Bạn mới viết ${st.writeStrokeCount} nét — hãy viết đủ chữ 『${ch}』 rồi bấm chấm!`;
      return;
    }
    Voice.playEffect("win");
    Voice.speak(ch);
    if (item && item.id) {
      Store.promoteWordFromPractice(item.id, "good");
    } else {
      Store.recordActivity(1, 3);
    }
    const book = Store.getActiveBook();
    const lesson = Store.getActiveLesson();
    const prog = Store.getLessonProgress(book.id, lesson.num);
    const progBadge = el("practice-prog-badge");
    if (progBadge) {
      progBadge.textContent = `Tiến độ bài ${lesson.num}: ${prog.pct}% (${prog.mastered}/${prog.total} thuộc${prog.studied > prog.mastered ? ` • ${prog.studied} đã ôn` : ""})`;
    }
    if (window.App && window.App.syncTopBar) window.App.syncTopBar();
    const score = Math.min(99, 80 + Math.min(18, st.writeStrokeCount * 3));
    if (fb) fb.innerHTML = `<span style="color:var(--jade);">✅ Xuất sắc! Chữ 『${esc(ch)}』 (${st.writeStrokeCount} nét) đạt độ cân đối ${score}% — đã lưu tiến độ nhớ từ vựng!</span>`;
  }

  // ==========================================================================
  // TAB 5: LISTENING DICTATION (CHÉP CHÍNH TẢ ĐOẠN HỘI THOẠI)
  // ==========================================================================
  function splitToTiles(zh) {
    const clean = fmt(zh || "").replace(/\s+/g, "");
    const chars = Array.from(clean);
    const tiles = [];
    let i = 0;
    while (i < chars.length) {
      if (/[，。？！、；：]/.test(chars[i])) {
        tiles.push(chars[i]);
        i++;
      } else {
        const len = i + 2 <= chars.length && !/[，。？！、；：]/.test(chars[i + 1]) ? 2 : 1;
        tiles.push(chars.slice(i, i + len).join(""));
        i += len;
      }
    }
    return tiles;
  }

  function prepareDictation() {
    const lines = Store.getActiveLesson().dialogue || [];
    if (!lines.length) return;
    if (st.dictIdx >= lines.length) st.dictIdx = 0;
    if (st.dictIdx < 0) st.dictIdx = lines.length - 1;
    const line = lines[st.dictIdx];
    st.dictTiles = shuffle(splitToTiles(line.zh));
    st.dictPicked = [];
    st.dictFeedback = "";
  }

  function buildDictationHTML(lesson) {
    const lines = lesson.dialogue || [];
    if (!lines.length) return `<div class="card">Chưa có câu hội thoại cho bài này.</div>`;
    if (!st.dictTiles.length) prepareDictation();
    const line = lines[st.dictIdx];

    return `
      <div class="card">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <div class="segmented">
              <button onclick="PracticeStudio.setDictMode('tiles')" class="seg-btn ${st.dictMode === "tiles" ? "active" : ""}">🧩 Ghép từ</button>
              <button onclick="PracticeStudio.setDictMode('type')" class="seg-btn ${st.dictMode === "type" ? "active" : ""}">⌨️ Gõ phím</button>
            </div>
            <button onclick="PracticeStudio.toggleDictVi()" class="tag ${st.dictShowVi ? "tag-primary" : ""}">${st.dictShowVi ? "👁️ Đang hiện nghĩa Việt" : "🙈 Ẩn nghĩa (mặc định)"}</button>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <button onclick="PracticeStudio.stepDict(-1)" class="btn btn-sm btn-outline">⬅ Câu trước</button>
            <span class="tag tag-primary">Câu ${st.dictIdx + 1} / ${lines.length}</span>
            <button onclick="PracticeStudio.stepDict(1)" class="btn btn-sm btn-outline">Câu tiếp ➔</button>
          </div>
        </div>

        <div class="card-compact" style="background:var(--bg-subtle);text-align:center;margin-bottom:14px;">
          <div style="font-size:12px;font-weight:800;color:var(--text-muted);text-transform:uppercase;margin-bottom:8px;">🎧 NGHE CÂU THOẠI (${esc(line.speaker)}) RỒI ${st.dictMode === "tiles" ? "GHÉP LẠI" : "GÕ LẠI"} CHỮ HÁN</div>
          <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
            <button onclick="VoiceService.speak('${escJs(line.zh)}', '${line.gender === "M" ? "male" : "female"}', 1.0)" class="btn btn-primary">🔊 Nghe chuẩn (1.0x)</button>
            <button onclick="VoiceService.speak('${escJs(line.zh)}', '${line.gender === "M" ? "male" : "female"}', 0.72)" class="btn btn-outline">🐢 Nghe chậm (0.72x)</button>
          </div>
          ${st.dictShowVi ? `<div style="margin-top:8px;font-size:14px;color:var(--text-secondary);font-weight:600;">Nghĩa tham khảo: "${esc(line.vi)}"</div>` : ""}
        </div>

        ${
          st.dictMode === "tiles"
            ? `
              <div class="answer-well ${st.dictPicked.length ? "filled" : ""}">
                ${
                  st.dictPicked.length
                    ? st.dictPicked
                        .map(
                          (tIdx, pos) =>
                            `<button onclick="PracticeStudio.removeDictTile(${pos})" class="word-tile tile-picked hanzi">${esc(st.dictTiles[tIdx])}</button>`
                        )
                        .join("")
                    : `<span style="font-size:13px;color:var(--text-muted);">Chạm vào các mảnh chữ Hán bên dưới để ghép câu bạn vừa nghe...</span>`
                }
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
                ${st.dictTiles
                  .map(
                    (word, idx) =>
                      `<button onclick="PracticeStudio.pickDictTile(${idx})" ${st.dictPicked.includes(idx) ? "disabled" : ""} class="word-tile hanzi">${esc(word)}</button>`
                  )
                  .join("")}
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button onclick="PracticeStudio.hintDictNext()" class="btn btn-outline">💡 Gợi ý mảnh tiếp</button>
                <button onclick="PracticeStudio.resetDict()" class="btn btn-outline">↺ Làm lại</button>
                <button onclick="PracticeStudio.checkDictation()" class="btn btn-primary">✓ Kiểm tra đáp án</button>
              </div>
            `
            : `
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <input id="dict-type-input" type="text" class="input-field hanzi" style="flex:1;min-width:240px;font-size:18px;font-weight:700;" placeholder="Nghe rồi gõ lại toàn bộ câu chữ Hán vào đây..." onkeydown="if(event.key==='Enter') PracticeStudio.checkDictation()" />
                <button onclick="PracticeStudio.checkDictation()" class="btn btn-primary">✓ Kiểm tra đáp án</button>
              </div>
            `
        }

        ${st.dictFeedback ? `<div style="margin-top:14px;">${st.dictFeedback}</div>` : ""}
      </div>
    `;
  }

  function setDictMode(m) { st.dictMode = m; st.dictFeedback = ""; render(); }
  function toggleDictVi() { st.dictShowVi = !st.dictShowVi; render(); }
  function stepDict(delta) { st.dictIdx += delta; prepareDictation(); render(); }
  function resetDict() { st.dictPicked = []; st.dictFeedback = ""; render(); }

  function pickDictTile(idx) {
    if (st.dictPicked.includes(idx)) return;
    Voice.playEffect("pop");
    st.dictPicked.push(idx);
    render();
  }

  function removeDictTile(pos) {
    Voice.playEffect("pop");
    st.dictPicked.splice(pos, 1);
    render();
  }

  function hintDictNext() {
    const line = (Store.getActiveLesson().dialogue || [])[st.dictIdx];
    if (!line) return;
    const expected = splitToTiles(line.zh);
    const nextPos = st.dictPicked.length;
    if (nextPos >= expected.length) return;
    const idx = st.dictTiles.findIndex((w, i) => w === expected[nextPos] && !st.dictPicked.includes(i));
    if (idx >= 0) pickDictTile(idx);
  }

  function checkDictation() {
    const line = (Store.getActiveLesson().dialogue || [])[st.dictIdx];
    if (!line) return;
    const built =
      st.dictMode === "tiles"
        ? st.dictPicked.map((i) => st.dictTiles[i]).join("")
        : (el("dict-type-input")?.value || "").trim();
    const cleanBuilt = Speech.cleanHanzi(built);
    const cleanTarget = Speech.cleanHanzi(line.zh);
    if (cleanBuilt && cleanBuilt === cleanTarget) {
      Voice.playEffect("win");
      Voice.speak(line.zh);
      Store.creditWordsInSentence(line.zh);
      Store.recordLessonSkill("dictation");
      Store.recordActivity(1, 5);
      if (window.App && window.App.syncTopBar) window.App.syncTopBar();
      st.dictFeedback = `<div class="card-compact" style="background:var(--jade-soft);border-color:var(--jade-border);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div>
          <strong style="color:var(--jade);">✅ Chính xác 100% — Đã lưu tiến độ từ vựng trong câu!</strong>
          <div class="hanzi" style="font-size:18px;font-weight:800;margin-top:2px;">${esc(fmt(line.zh))}</div>
          <div style="font-size:13px;color:var(--text-secondary);">${esc(line.py)} — "${esc(line.vi)}"</div>
        </div>
        <button onclick="PracticeStudio.stepDict(1)" class="btn btn-sm btn-jade">Câu tiếp ➔</button>
      </div>`;
    } else {
      Voice.playEffect("wrong");
      st.dictFeedback = `<div class="card-compact" style="background:var(--primary-soft);border-color:var(--primary);">
        <strong style="color:var(--primary-text);">⚠️ Chưa khớp hoàn toàn!</strong>
        <div style="font-size:13px;margin-top:3px;">Câu của bạn: <b class="hanzi">${esc(built || "(trống)")}</b></div>
        <div style="font-size:13px;margin-top:3px;">Đáp án chuẩn: <b class="hanzi" style="color:var(--jade);">${esc(fmt(line.zh))}</b> (${esc(line.py)})</div>
      </div>`;
    }
    render();
  }

  // ==========================================================================
  // TAB 6: SPEAKING STUDIO & SHADOWING (DIALOGUE / WORD / CUSTOM FREE INPUT)
  // ==========================================================================
  function getSpeakList(lesson) {
    if (st.speakMode === "word") {
      return Store.getActiveLessonWords().map((w) => ({
        tag: `Từ vựng Bài ${lesson.num}`,
        zh: w.hz,
        py: w.py,
        vi: `${w.vi} [${w.hv || ""}]`
      }));
    }
    if (st.speakMode === "custom") {
      return st.customHistory.map((c, idx) => ({
        tag: `✍️ Câu tự nhập #${idx + 1}`,
        zh: c.zh,
        py: DB.generateSentencePinyin(c.zh),
        vi: c.vi || "Câu tiếng Trung tự nhập luyện phát âm"
      }));
    }
    return (lesson.dialogue || []).map((l, idx) => ({
      tag: `Hội thoại Bài ${lesson.num} • Câu #${idx + 1} (${l.speaker})`,
      zh: l.zh,
      py: l.py,
      vi: l.vi
    }));
  }

  function buildSpeakHTML(lesson) {
    const list = getSpeakList(lesson);
    if (!list.length) return `<div class="card">Chưa có câu để luyện nói.</div>`;
    if (st.speakIdx >= list.length) st.speakIdx = 0;
    if (st.speakIdx < 0) st.speakIdx = list.length - 1;
    const item = list[st.speakIdx];
    const analysis = DB.analyzeSentenceTones(item.zh);
    const isRec = Speech.getIsRecording();

    return `
      <div class="card">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <div class="segmented">
            <button onclick="PracticeStudio.setSpeakMode('dialogue')" class="seg-btn ${st.speakMode === "dialogue" ? "active" : ""}">💬 Hội thoại bài</button>
            <button onclick="PracticeStudio.setSpeakMode('word')" class="seg-btn ${st.speakMode === "word" ? "active" : ""}">🔤 Từ vựng bài</button>
            <button onclick="PracticeStudio.setSpeakMode('custom')" class="seg-btn ${st.speakMode === "custom" ? "active" : ""}">✍️ Tự nhập câu bất kỳ</button>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <button onclick="PracticeStudio.stepSpeak(-1)" class="btn btn-sm btn-outline">⬅ Trước</button>
            <span class="tag tag-primary">${st.speakIdx + 1} / ${list.length}</span>
            <button onclick="PracticeStudio.stepSpeak(1)" class="btn btn-sm btn-outline">Tiếp ➔</button>
          </div>
        </div>

        ${
          st.speakMode === "custom"
            ? `<div class="card-compact" style="background:var(--primary-soft);border-color:color-mix(in srgb,var(--primary) 28%, var(--border));margin-bottom:14px;">
                <div style="font-size:13px;font-weight:800;color:var(--primary-text);margin-bottom:8px;">✍️ Nhập câu tiếng Trung bất kỳ để phân tích 4 thanh điệu, biến điệu &amp; luyện nói (zh-TW):</div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                  <input id="spk-custom-zh" type="text" class="input-field hanzi" style="flex:1.6;min-width:220px;font-weight:700;" value="${esc(st.customSpeakText)}" placeholder="VD: 老闆，我要一杯烏龍茶，微糖去冰，謝謝！" onkeydown="if(event.key==='Enter') PracticeStudio.applyCustomSpeak()" />
                  <input id="spk-custom-vi" type="text" class="input-field" style="flex:1;min-width:160px;" value="${esc(st.customSpeakVi)}" placeholder="Nghĩa tiếng Việt (tùy chọn)..." onkeydown="if(event.key==='Enter') PracticeStudio.applyCustomSpeak()" />
                  <button onclick="PracticeStudio.applyCustomSpeak()" class="btn btn-primary">🎯 Luyện câu này</button>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  ${st.customHistory
                    .map(
                      (c, i) =>
                        `<button onclick="PracticeStudio.pickCustomHistory(${i})" class="tag hanzi">${i + 1}. ${esc(fmt(c.zh))}</button>`
                    )
                    .join("")}
                </div>
              </div>`
            : ""
        }

        <!-- Target Sentence + Tone Contour Map + Tone Sandhi Alerts -->
        <div class="card-compact" style="background:var(--bg-subtle);text-align:center;margin-bottom:14px;">
          <span class="tag tag-primary">${esc(item.tag)}</span>
          <div class="hanzi" style="font-size:32px;font-weight:900;margin:10px 0 4px;line-height:1.35;">
            ${Array.from(fmt(item.zh))
              .map((c) =>
                /[，。？！、；：\s,.?!]/.test(c)
                  ? `<span style="opacity:0.5;">${esc(c)}</span>`
                  : `<span class="speak-char" onclick="VoiceService.speak('${escJs(c)}')" title="Bấm nghe riêng chữ ${esc(c)}">${esc(c)}</span>`
              )
              .join("")}
          </div>
          <div style="font-size:16px;font-weight:700;color:var(--primary);">${esc(item.py)}</div>
          <div style="font-size:14px;color:var(--text-secondary);margin-top:2px;">"${esc(item.vi)}"</div>

          <div class="tone-contour-row">
            ${analysis.items
              .map(
                (it) => `
              <button onclick="VoiceService.speak('${escJs(it.ch)}')" class="tone-chip ${it.sandhiRule ? "sandhi-changed" : ""}" title="${esc(it.sandhiRule || "Nghe riêng chữ " + it.ch)}">
                <span class="hanzi" style="font-size:15px;font-weight:900;">${esc(fmt(it.ch))}</span>
                <span style="font-size:11.5px;color:var(--primary);font-weight:700;">${esc(it.py || "—")}</span>
                <span style="font-size:11px;color:var(--text-secondary);">${TONE_LABELS[it.spokenTone] || "T0 ·"}</span>
              </button>`
              )
              .join("")}
          </div>

          ${
            analysis.sandhiAlerts.length
              ? `<div class="card-compact" style="background:var(--amber-soft);border-color:var(--amber-border);color:var(--amber);font-size:12.5px;font-weight:700;text-align:left;max-width:660px;margin:8px auto;">
                  ${analysis.sandhiAlerts.map((a) => `<div>${esc(a)}</div>`).join("")}
                </div>`
              : ""
          }

          <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:10px;">
            <button onclick="VoiceService.speak('${escJs(item.zh)}', 'female')" class="btn btn-sm btn-outline">👩 Mẫu Nữ (雅婷)</button>
            <button onclick="VoiceService.speak('${escJs(item.zh)}', 'male')" class="btn btn-sm btn-outline">👨 Mẫu Nam (雲哲)</button>
            <button onclick="VoiceService.speak('${escJs(item.zh)}', null, 0.72)" class="btn btn-sm btn-subtle">🐢 Đọc chậm (0.72x)</button>
            <button onclick="PracticeStudio.startShadowing()" class="btn btn-sm btn-jade">🎧🎙️ Đọc đuổi Shadowing</button>
          </div>
        </div>

        <!-- Mic Bar -->
        <div class="card-compact" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <button id="spk-mic-btn" onclick="PracticeStudio.toggleMic()" class="btn btn-lg btn-primary ${isRec ? "btn-mic-recording" : ""}">
              ${isRec ? "⏹️ Dừng &amp; Chấm điểm" : "🎙️ Bấm để nói (zh-TW)"}
            </button>
            <button onclick="SpeechService.playLastRecording()" class="btn btn-outline">▶️ Nghe lại giọng</button>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            <div id="spk-waveform" class="waveform"><span></span><span></span><span></span><span></span><span></span><span></span></div>
            <span id="spk-status" style="font-size:13px;font-weight:700;color:var(--text-secondary);">${esc(st.speakStatus)}</span>
          </div>
        </div>

        ${
          st.speakDiag
            ? `<div class="card-compact" style="background:var(--amber-soft);border-color:var(--amber-border);margin-bottom:12px;font-size:13px;">
                <div>${esc(st.speakDiag)}</div>
                ${
                  !Speech.onPublicSite()
                    ? `<a href="https://hunghp2002.github.io/hoc-tieng-trung-phon-the/" target="_blank" rel="noopener" class="btn btn-sm btn-primary" style="margin-top:8px;">🔗 Mở trang HTTPS riêng để cấp quyền Micro</a>`
                    : ""
                }
              </div>`
            : ""
        }

        <!-- Recognized Speech Input + Demo triggers -->
        <div style="display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;font-size:12.5px;color:var(--text-secondary);">
            <span>📝 Câu chữ Hán nhận diện từ giọng nói (hoặc dùng phím 🎤 trên bàn phím):</span>
            <div style="display:flex;gap:5px;align-items:center;">
              <span>Thử mẫu chấm:</span>
              <button onclick="PracticeStudio.demoSpeech('perfect')" class="tag tag-jade">Chuẩn</button>
              <button onclick="PracticeStudio.demoSpeech('near')" class="tag tag-amber">Lệch thanh</button>
              <button onclick="PracticeStudio.demoSpeech('wrong')" class="tag tag-primary">Thiếu chữ</button>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input id="spk-input" type="text" class="input-field hanzi" style="flex:1;min-width:220px;font-weight:700;" value="${esc(st.speakLiveText)}" placeholder="Chữ Hán máy nghe được sẽ hiện ở đây..." onkeydown="if(event.key==='Enter') PracticeStudio.evaluateSpeech(this.value)" />
            <button onclick="PracticeStudio.evaluateSpeech()" class="btn btn-jade">🔍 Chấm phát âm</button>
          </div>
        </div>

        ${st.speakLastEval ? buildSpeakEvalCard(st.speakLastEval, item) : ""}
      </div>
    `;
  }

  function buildSpeakEvalCard(res, item) {
    const color = res.totalScore >= 85 ? "var(--jade)" : res.totalScore >= 65 ? "var(--amber)" : "var(--primary)";
    return `
      <div class="card-compact" style="margin-top:16px;background:var(--bg-subtle);">
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding-bottom:10px;border-bottom:1px solid var(--border);">
          <div style="width:54px;height:54px;border-radius:12px;background:${color};color:#fff;font-size:17px;font-weight:900;display:flex;align-items:center;justify-content:center;">${res.totalScore}%</div>
          <div>
            <div style="font-size:15.5px;font-weight:800;">${res.totalScore >= 88 ? "🏆 Phát âm rất chuẩn Đài Loan!" : res.totalScore >= 65 ? "👍 Khá tốt! Chỉnh nhẹ thanh điệu vài chữ" : "💪 Đọc chậm và rõ từng chữ Hán hơn nhé"}</div>
            <div style="font-size:13px;color:var(--text-secondary);">Khớp ${res.exactCount}/${res.totalTarget} chữ • Thanh điệu: ${res.toneScore}% • Trôi chảy: ${res.fluencyScore}%</div>
          </div>
        </div>
        <div class="char-eval-grid">
          ${res.charResults
            .map(
              (cr) => `
            <button onclick="VoiceService.speak('${escJs(cr.target)}')" class="char-eval-card status-${cr.status}">
              <span style="font-size:11.5px;color:var(--text-secondary);font-weight:700;">${esc(cr.py || "—")}</span>
              <span class="hanzi" style="font-size:22px;font-weight:900;">${esc(fmt(cr.target))}</span>
              <span style="font-size:11px;font-weight:700;">${cr.status === "exact" ? "✅ Chuẩn" : cr.status === "near" ? "⚠️ Lệch" : "❌ Thiếu"}</span>
            </button>`
            )
            .join("")}
        </div>
        <div style="margin-top:10px;font-size:13px;">
          <div>• Thu nhận: <b class="hanzi">「${esc(fmt(res.spokenTrad))}」</b> — Chuẩn: <b class="hanzi" style="color:var(--jade);">「${esc(fmt(item.zh))}」</b></div>
          ${res.nearNotes.length ? `<div style="color:var(--amber);">⚠️ Lệch âm/thanh: ${esc(res.nearNotes.join("; "))}</div>` : ""}
          ${res.missingNotes.length ? `<div style="color:var(--primary-text);">❌ Chưa rõ/thiếu: ${esc(res.missingNotes.join(", "))}</div>` : ""}
        </div>
      </div>
    `;
  }

  function setSpeakMode(m) {
    st.speakMode = m;
    st.speakIdx = 0;
    st.speakLastEval = null;
    st.speakLiveText = "";
    render();
  }

  function stepSpeak(delta) {
    const list = getSpeakList(Store.getActiveLesson());
    st.speakIdx = (st.speakIdx + delta + list.length) % list.length;
    st.speakLastEval = null;
    st.speakLiveText = "";
    render();
  }

  function applyCustomSpeak() {
    const zh = DB.toTraditional((el("spk-custom-zh")?.value || "").trim());
    const vi = (el("spk-custom-vi")?.value || "").trim();
    if (!zh) {
      Voice.playEffect("wrong");
      return;
    }
    st.customSpeakText = zh;
    st.customSpeakVi = vi;
    st.customHistory = [{ zh, vi: vi || "Câu tự nhập luyện nói" }, ...st.customHistory.filter((x) => x.zh !== zh)].slice(0, 6);
    st.speakMode = "custom";
    st.speakIdx = 0;
    st.speakLastEval = null;
    render();
    Voice.speak(zh);
  }

  function pickCustomHistory(idx) {
    const c = st.customHistory[idx];
    if (!c) return;
    st.speakIdx = idx;
    st.customSpeakText = c.zh;
    st.customSpeakVi = c.vi;
    st.speakLastEval = null;
    render();
    Voice.speak(c.zh);
  }

  function startShadowing() {
    const item = getSpeakList(Store.getActiveLesson())[st.speakIdx];
    if (!item) return;
    st.speakStatus = "🎧 Đang phát mẫu... Chuẩn bị đọc đuổi theo ngay!";
    render();
    Voice.speak(item.zh, Store.state.voiceGender, 0.85, () => {
      st.speakStatus = "🎙️ Đến lượt bạn! Đọc to câu vừa nghe...";
      toggleMic();
    });
  }

  function toggleMic() {
    if (Speech.getIsRecording()) {
      Speech.stopRecording(true);
      return;
    }
    const item = getSpeakList(Store.getActiveLesson())[st.speakIdx];
    if (!item) return;
    st.speakDiag = "";
    st.speakLastEval = null;
    st.speakLiveText = "";

    Speech.startRecording({
      targetZh: item.zh,
      onStateChange(phase, remainSec) {
        const btn = el("spk-mic-btn");
        const status = el("spk-status");
        if (btn) {
          btn.classList.add("btn-mic-recording");
          btn.textContent = phase === "starting" ? "⏳ Đang mở Micro..." : `⏹️ Đang thu (${remainSec}s) • Bấm chấm`;
        }
        if (status && phase === "listening") {
          status.textContent = "🔴 Đang thu âm zh-TW — đọc to rõ câu ở trên!";
        }
      },
      onLevel(level) {
        const wave = el("spk-waveform");
        if (!wave) return;
        wave.querySelectorAll("span").forEach((b, i) => {
          b.style.height = `${Math.max(5, 6 + Math.round(level * 20 * (0.6 + 0.4 * Math.sin(Date.now() / 80 + i))))}px`;
        });
      },
      onLiveUpdate(txt) {
        st.speakLiveText = txt;
        if (el("spk-input")) el("spk-input").value = txt;
        if (el("spk-status")) el("spk-status").textContent = `🗣️ Nghe được: 「${txt}」`;
      },
      onError(errMsg) {
        st.speakDiag = errMsg;
        render();
      },
      onFinish({ shouldGrade, transcript, error }) {
        if (!shouldGrade) {
          st.speakStatus = "Đã dừng thu âm";
          render();
          return;
        }
        const finalSpoken = transcript || (el("spk-input")?.value || "").trim();
        if (!finalSpoken) {
          st.speakDiag = error || "Chưa thu được giọng nói. Hãy mở trang HTTPS riêng hoặc dùng phím 🎤 trên bàn phím.";
          st.speakStatus = "⚠️ Chưa thu được giọng nói";
          render();
          return;
        }
        st.speakLiveText = finalSpoken;
        evaluateSpeech(finalSpoken);
      }
    });
  }

  function demoSpeech(preset) {
    const item = getSpeakList(Store.getActiveLesson())[st.speakIdx];
    if (!item) return;
    let sample = item.zh;
    if (preset === "near") {
      const chars = Array.from(item.zh);
      for (let i = 0; i < chars.length; i++) {
        const grp = DB.HOMOPHONE_GROUPS.find((g) => g.includes(chars[i]));
        if (grp) {
          chars[i] = grp.find((c) => c !== chars[i]) || chars[i];
          break;
        }
      }
      sample = chars.join("");
    } else if (preset === "wrong") {
      sample = item.zh.slice(0, Math.max(2, Math.floor(item.zh.length / 2)));
    }
    st.speakLiveText = sample;
    evaluateSpeech(sample);
  }

  function evaluateSpeech(override) {
    const lesson = Store.getActiveLesson();
    const list = getSpeakList(lesson);
    const item = list[st.speakIdx];
    if (!item) return;
    const raw = override !== undefined ? override : el("spk-input")?.value || st.speakLiveText;
    const res = Speech.gradeSpeech(item.zh, raw, {});
    if (!res) return;
    st.speakLastEval = res;
    st.speakStatus = `✅ Đã chấm xong: ${res.totalScore}%`;
    Store.state.stats.speakScores.push(res.totalScore);
    if (res.totalScore >= 75) {
      if (st.speakMode === "word") {
        const w = Store.getActiveLessonWords()[st.speakIdx];
        if (w && w.id) Store.promoteWordFromPractice(w.id, res.totalScore >= 90 ? "easy" : "good");
      } else if (st.speakMode === "dialogue") {
        Store.creditWordsInSentence(item.zh);
      }
      Store.recordLessonSkill("speak");
    }
    Store.recordActivity(1, res.totalScore >= 80 ? 5 : 2);
    if (window.App && window.App.syncTopBar) window.App.syncTopBar();
    Voice.playEffect(res.totalScore >= 80 ? "win" : "wrong");
    render();
  }

  // ==========================================================================
  // TAB 7: QUIZ & MATCH GAME (PURE HANZI <-> PINYIN + TONE TEST + QUICK QUIZ)
  // ==========================================================================
  function buildQuizHTML() {
    let inner = "";
    if (st.quizMode === "match") inner = buildMatchHTML();
    else if (st.quizMode === "tone") inner = buildToneQuizHTML();
    else inner = buildQuickQuizHTML();

    return `
      <div class="card">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:16px;">
          <div class="segmented">
            <button onclick="PracticeStudio.setQuizMode('match')" class="seg-btn ${st.quizMode === "match" ? "active" : ""}">🀄 Ghép thẻ Hán tự ⟷ Pinyin</button>
            <button onclick="PracticeStudio.setQuizMode('tone')" class="seg-btn ${st.quizMode === "tone" ? "active" : ""}">🎵 Thanh điệu &amp; Pinyin</button>
            <button onclick="PracticeStudio.setQuizMode('quick')" class="seg-btn ${st.quizMode === "quick" ? "active" : ""}">⚡ Trắc nghiệm nhanh</button>
          </div>
        </div>
        ${inner}
      </div>
    `;
  }

  function setQuizMode(m) {
    stopTimers();
    st.quizMode = m;
    if (m === "match") initMatchGame();
    else if (m === "tone") nextToneQuiz();
    else nextQuickQuiz();
    render();
  }

  // 7A. Pure Traditional Hanzi <-> Pinyin Match Game (6/8/10 pairs, Stopwatch, Combo)
  function setMatchDifficulty(n) {
    st.matchPairCount = [6, 8, 10].includes(Number(n)) ? Number(n) : 6;
    initMatchGame();
    render();
  }

  function initMatchGame() {
    if (st.matchTimer) clearInterval(st.matchTimer);
    const pairTarget = st.matchPairCount || 6;
    let pool = shuffle(getWordDeck());
    if (pool.length < pairTarget) {
      // Supplement from same book first, then all words
      const book = Store.getActiveBook();
      const seen = new Set(pool.map((w) => w.hz));
      const sameBook = [];
      book.lessons.forEach((l) => l.vocab.forEach((w) => { if (!seen.has(w.hz)) { seen.add(w.hz); sameBook.push(w); } }));
      pool = pool.concat(shuffle(sameBook));
    }
    pool = pool.slice(0, pairTarget);

    // Pure Hanzi <-> Pinyin cards ONLY (NO Vietnamese, NO lesson number)
    const cards = [];
    pool.forEach((w) => {
      cards.push({ id: w.id, type: "hz", label: fmt(w.hz), hz: w.hz });
      cards.push({ id: w.id, type: "py", label: w.py, hz: w.hz });
    });

    st.matchCards = shuffle(cards);
    st.matchFirstIdx = null;
    st.matchWrongPair = [];
    st.matchMatched = new Set();
    st.matchCombo = 0;
    st.matchMaxCombo = 0;
    st.matchMoves = 0;
    st.matchSeconds = 0;

    st.matchTimer = setInterval(() => {
      if (st.tab === "quiz" && st.quizMode === "match" && st.matchMatched.size < st.matchCards.length) {
        st.matchSeconds++;
        const tEl = el("match-timer");
        if (tEl) tEl.textContent = `⏱️ ${formatMMSS(st.matchSeconds)}`;
      }
    }, 1000);
  }

  function buildMatchHTML() {
    if (!st.matchCards.length) initMatchGame();
    const totalPairs = Math.floor(st.matchCards.length / 2);
    const donePairs = Math.floor(st.matchMatched.size / 2);
    const allDone = st.matchCards.length > 0 && st.matchMatched.size === st.matchCards.length;
    const best =
      (Store.state.matchBestTimes && Store.state.matchBestTimes[String(st.matchPairCount)]) ||
      st.matchBestTimes[st.matchPairCount];

    return `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
        <div>
          <strong style="font-size:15.5px;">Ghép cặp thuần Hán tự Phồn thể ⟷ Pinyin</strong>
          <div style="font-size:13px;color:var(--text-secondary);">Bỏ hoàn toàn dịch nghĩa tiếng Việt và số bài • Mỗi cặp ghép đúng tự động lưu tiến độ nhớ từ vựng.</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <div class="segmented">
            <button onclick="PracticeStudio.setMatchDifficulty(6)" class="seg-btn ${st.matchPairCount === 6 ? "active" : ""}">6 cặp</button>
            <button onclick="PracticeStudio.setMatchDifficulty(8)" class="seg-btn ${st.matchPairCount === 8 ? "active" : ""}">8 cặp</button>
            <button onclick="PracticeStudio.setMatchDifficulty(10)" class="seg-btn ${st.matchPairCount === 10 ? "active" : ""}">10 cặp</button>
          </div>
          <button onclick="PracticeStudio.restartMatch()" class="btn btn-sm btn-outline">🔄 Đổi bộ thẻ</button>
        </div>
      </div>

      <div class="match-toolbar">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span id="match-timer" class="match-stat-pill">⏱️ ${formatMMSS(st.matchSeconds)}</span>
          <span class="match-stat-pill ${st.matchCombo >= 2 ? "combo-hot" : ""}">🔥 Combo: x${st.matchCombo}</span>
          <span class="tag">Max Combo: x${st.matchMaxCombo}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="tag tag-primary">Đã ghép: ${donePairs} / ${totalPairs} cặp</span>
          <span class="tag tag-jade">🏆 Kỷ lục: ${best ? formatMMSS(best) : "—"}</span>
        </div>
      </div>

      ${
        allDone
          ? `<div class="card-compact" style="text-align:center;padding:24px;background:var(--jade-soft);border-color:var(--jade-border);">
              <div style="font-size:20px;font-weight:900;color:var(--jade);margin-bottom:6px;">🎉 Hoàn thành ${totalPairs} cặp Hán tự ⟷ Pinyin — Đã lưu tiến độ từ vựng!</div>
              <div style="font-size:14px;color:var(--text-secondary);margin-bottom:14px;">
                ⏱️ Thời gian: <b>${formatMMSS(st.matchSeconds)}</b> • 🔥 Max Combo: <b>x${st.matchMaxCombo}</b> • 🎯 Độ chính xác: <b>${st.matchMoves ? Math.round((totalPairs / st.matchMoves) * 100) : 100}%</b>
              </div>
              <button onclick="PracticeStudio.restartMatch()" class="btn btn-primary">🔄 Chơi ván mới</button>
            </div>`
          : `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px;">
              ${st.matchCards
                .map((c, idx) => {
                  const done = st.matchMatched.has(idx);
                  const picked = st.matchFirstIdx === idx;
                  const wrong = st.matchWrongPair.includes(idx);
                  const cls = done ? "is-matched" : wrong ? "is-wrong" : picked ? "is-picked" : "";
                  return `
                  <button onclick="PracticeStudio.pickMatchCard(${idx})" ${done ? "disabled" : ""} class="match-card-btn ${cls}">
                    <span class="${c.type === "hz" ? "hanzi" : ""}" style="font-size:${c.type === "hz" ? "26px" : "16.5px"};font-weight:${c.type === "hz" ? "900" : "800"};color:${c.type === "py" && !picked && !done ? "var(--primary)" : "inherit"};">${esc(c.label)}</span>
                  </button>`;
                })
                .join("")}
            </div>`
      }
    `;
  }

  function restartMatch() {
    initMatchGame();
    render();
  }

  function pickMatchCard(idx) {
    if (st.matchMatched.has(idx) || st.matchFirstIdx === idx) return;
    st.matchWrongPair = [];
    const card = st.matchCards[idx];
    if (card.type === "hz") Voice.speak(card.hz);
    else Voice.playEffect("pop");

    if (st.matchFirstIdx === null) {
      st.matchFirstIdx = idx;
      render();
      return;
    }

    const fIdx = st.matchFirstIdx;
    const first = st.matchCards[fIdx];
    st.matchFirstIdx = null;
    st.matchMoves++;

    if (first.id === card.id && first.type !== card.type) {
      st.matchCombo++;
      if (st.matchCombo > st.matchMaxCombo) st.matchMaxCombo = st.matchCombo;
      Voice.playEffect("win");
      Voice.speak(card.hz);
      st.matchMatched.add(fIdx);
      st.matchMatched.add(idx);
      // Save word FSRS mastery automatically when pair is matched!
      Store.promoteWordFromPractice(card.id, "good");
      if (st.matchMatched.size === st.matchCards.length) {
        if (st.matchTimer) clearInterval(st.matchTimer);
        const totalPairs = Math.floor(st.matchCards.length / 2);
        if (!st.matchBestTimes[totalPairs] || st.matchSeconds < st.matchBestTimes[totalPairs]) {
          st.matchBestTimes[totalPairs] = st.matchSeconds;
        }
        Store.recordLessonSkill("matchWin", { pairs: totalPairs, seconds: st.matchSeconds });
        Voice.playEffect("complete");
      }
      if (window.App && window.App.syncTopBar) window.App.syncTopBar();
      render();
    } else {
      st.matchCombo = 0;
      Voice.playEffect("wrong");
      st.matchWrongPair = [fIdx, idx];
      render();
      setTimeout(() => {
        st.matchWrongPair = [];
        if (st.tab === "quiz" && st.quizMode === "match") render();
      }, 380);
    }
  }

  // 7B. Tone & Pinyin Test (3 modes)
  function setToneMode(m) {
    st.toneMode = m;
    nextToneQuiz();
    render();
  }

  function nextToneQuiz() {
    st.toneAnswered = false;
    st.toneFeedback = "";
    if (st.toneMode === "sandhi") {
      const raw = DB.SANDHI_QUIZ_DB[st.sandhiIdx % DB.SANDHI_QUIZ_DB.length];
      st.sandhiIdx++;
      st.toneItem = {
        mode: "sandhi",
        hz: raw.hz,
        vi: raw.vi,
        basePy: raw.basePy,
        correctOpt: raw.options[raw.correctIdx],
        options: shuffle(raw.options),
        explain: raw.rule
      };
      return;
    }
    const pool = Store.getActiveLessonWords();
    const word = pool[Math.floor(Math.random() * pool.length)] || DB.ALL_WORDS[0];
    st.toneItem = {
      mode: st.toneMode,
      wordId: word.id,
      hz: word.hz,
      py: word.py,
      hv: word.hv || "",
      vi: word.vi,
      correctOpt: word.py,
      options: shuffle([word.py, ...DB.makePinyinToneDistractors(word.py)]),
      explain: `${fmt(word.hz)} (${word.py}) [${word.hv || ""}] — "${word.vi}"`
    };
    if (st.toneMode === "listen") Voice.speak(word.hz);
  }

  function buildToneQuizHTML() {
    if (!st.toneItem) nextToneQuiz();
    const q = st.toneItem;
    return `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
        <div class="segmented">
          <button onclick="PracticeStudio.setToneMode('word')" class="seg-btn ${st.toneMode === "word" ? "active" : ""}">🔤 Hán tự ➔ Pinyin</button>
          <button onclick="PracticeStudio.setToneMode('listen')" class="seg-btn ${st.toneMode === "listen" ? "active" : ""}">🎧 Nghe ➔ Thanh điệu</button>
          <button onclick="PracticeStudio.setToneMode('sandhi')" class="seg-btn ${st.toneMode === "sandhi" ? "active" : ""}">🔄 Biến điệu (3+3, 一, 不)</button>
        </div>
        <div style="display:flex;gap:6px;align-items:center;">
          <span class="tag tag-jade">Đúng ${st.toneRight}/${st.toneTotal}</span>
          <span class="tag tag-amber">🔥 Chuỗi: ${st.toneCombo}</span>
          <button onclick="PracticeStudio.nextToneAndRender()" class="btn btn-sm btn-outline">Câu khác ➔</button>
        </div>
      </div>

      <div class="card-compact" style="background:var(--bg-subtle);text-align:center;margin-bottom:14px;">
        <div class="hanzi" style="font-size:42px;font-weight:900;">${q.mode === "listen" && !st.toneAnswered ? "🎧 ？？？" : esc(fmt(q.hz))}</div>
        <div style="font-size:14px;color:var(--text-secondary);margin-top:4px;">${q.mode === "sandhi" ? `Thanh gốc: ${esc(q.basePy)} • "${esc(q.vi)}"` : `Nghĩa: "${esc(q.vi)}"`}</div>
        <div style="display:flex;justify-content:center;gap:8px;margin-top:10px;">
          <button onclick="VoiceService.speak('${escJs(q.hz)}', 'female')" class="btn btn-sm btn-primary">👩 Nghe Nữ</button>
          <button onclick="VoiceService.speak('${escJs(q.hz)}', 'male')" class="btn btn-sm btn-outline">👨 Nghe Nam</button>
          <button onclick="VoiceService.speak('${escJs(q.hz)}', null, 0.7)" class="btn btn-sm btn-subtle">🐢 Chậm</button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;">
        ${q.options
          .map(
            (opt, i) => `
          <button onclick="PracticeStudio.answerTone(${i})" class="choice-row">
            <strong style="color:var(--primary);font-size:16px;">${i + 1}. ${esc(opt)}</strong>
          </button>`
          )
          .join("")}
      </div>
      ${st.toneFeedback ? `<div style="margin-top:12px;">${st.toneFeedback}</div>` : ""}
    `;
  }

  function nextToneAndRender() { nextToneQuiz(); render(); }

  function answerTone(idx) {
    const q = st.toneItem;
    if (!q) return;
    const ok = q.options[idx] === q.correctOpt;
    st.toneAnswered = true;
    st.toneTotal++;
    if (ok) {
      st.toneRight++;
      st.toneCombo++;
      if (q.wordId) Store.promoteWordFromPractice(q.wordId, "good");
      Voice.playEffect("win");
      Voice.speak(q.hz);
      st.toneFeedback = `<div class="card-compact" style="background:var(--jade-soft);border-color:var(--jade-border);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <div><strong style="color:var(--jade);">✅ Chính xác! (🔥 x${st.toneCombo})</strong><div style="font-size:13px;">${esc(q.explain)}</div></div>
        <button onclick="PracticeStudio.nextToneAndRender()" class="btn btn-sm btn-jade">Câu tiếp ➔</button>
      </div>`;
    } else {
      st.toneCombo = 0;
      if (q.wordId) Store.rateWordFSRS(q.wordId, "hard");
      Voice.playEffect("wrong");
      Voice.speak(q.hz);
      st.toneFeedback = `<div class="card-compact" style="background:var(--primary-soft);border-color:var(--primary);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <div><strong style="color:var(--primary-text);">❌ Đáp án đúng: ${esc(q.correctOpt)}</strong><div style="font-size:13px;">${esc(q.explain)}</div></div>
        <button onclick="PracticeStudio.nextToneAndRender()" class="btn btn-sm btn-outline">Câu tiếp ➔</button>
      </div>`;
    }
    if (window.App && window.App.syncTopBar) window.App.syncTopBar();
    render();
  }

  // 7C. Quick Meaning Quiz
  function nextQuickQuiz() {
    const pool = Store.getActiveLessonWords();
    const item = pool[Math.floor(Math.random() * pool.length)] || DB.ALL_WORDS[0];
    const distractors = shuffle(DB.ALL_WORDS.filter((w) => w.id !== item.id && w.vi !== item.vi)).slice(0, 3).map((w) => w.vi);
    st.quickItem = item;
    st.quickOptions = shuffle([item.vi, ...distractors]);
    st.quickFeedback = "";
  }

  function buildQuickQuizHTML() {
    if (!st.quickItem) nextQuickQuiz();
    const item = st.quickItem;
    return `
      <div class="card-compact" style="background:var(--bg-subtle);text-align:center;margin-bottom:14px;">
        <div class="hanzi" style="font-size:44px;font-weight:900;">${esc(fmt(item.hz))}</div>
        <div style="font-size:16px;font-weight:700;color:var(--primary);">${esc(item.py)} • [${esc(item.hv || "—")}]</div>
        <button onclick="VoiceService.speak('${escJs(item.hz)}')" class="btn btn-sm btn-outline" style="margin-top:8px;">🔊 Nghe phát âm</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;">
        ${st.quickOptions
          .map(
            (opt, i) => `<button onclick="PracticeStudio.answerQuick(${i})" class="choice-row"><span>${i + 1}. ${esc(opt)}</span></button>`
          )
          .join("")}
      </div>
      ${st.quickFeedback ? `<div style="margin-top:12px;">${st.quickFeedback}</div>` : ""}
    `;
  }

  function answerQuick(idx) {
    const item = st.quickItem;
    if (!item) return;
    const ok = st.quickOptions[idx] === item.vi;
    Store.rateWordFSRS(item.id, ok ? "easy" : "hard");
    if (window.App && window.App.syncTopBar) window.App.syncTopBar();
    Voice.playEffect(ok ? "win" : "wrong");
    Voice.speak(item.hz);
    st.quickFeedback = ok
      ? `<div class="card-compact" style="background:var(--jade-soft);border-color:var(--jade-border);display:flex;justify-content:space-between;align-items:center;">
          <strong style="color:var(--jade);">✅ Chính xác: ${esc(fmt(item.hz))} = ${esc(item.vi)}</strong>
          <button onclick="PracticeStudio.nextQuickAndRender()" class="btn btn-sm btn-jade">Câu tiếp ➔</button>
        </div>`
      : `<div class="card-compact" style="background:var(--primary-soft);border-color:var(--primary);display:flex;justify-content:space-between;align-items:center;">
          <strong style="color:var(--primary-text);">❌ Chưa đúng — đã đưa từ này vào danh sách Cần ôn FSRS!</strong>
          <button onclick="PracticeStudio.nextQuickAndRender()" class="btn btn-sm btn-outline">Câu tiếp ➔</button>
        </div>`;
    render();
  }

  function nextQuickAndRender() { nextQuickQuiz(); render(); }

  function handleKeydown(e) {
    if (st.tab !== "flashcard") return;
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.code === "Space") { e.preventDefault(); flipCard(); }
    else if (e.key === "ArrowRight") stepCard(1);
    else if (e.key === "ArrowLeft") stepCard(-1);
    else if (e.key === "Enter") {
      const item = getWordDeck()[st.fcIdx];
      if (item) Voice.speak(item.hz);
    } else if (e.key === "1") rateCard("forgot");
    else if (e.key === "2") rateCard("hard");
    else if (e.key === "3") rateCard("good");
    else if (e.key === "4") rateCard("easy");
  }

  return {
    getTab: () => st.tab,
    setTab,
    setCustomDeck,
    clearCustomDeck,
    onContextChanged,
    stopTimers,
    render,
    setVocabSearch,
    toggleVocabZhuyin,
    toggleVocabMastered,
    markLessonMastered,
    flipCard,
    stepCard,
    rateCard,
    toggleFcAutoRead,
    toggleFcMask,
    revealMask,
    jumpToWriteWord,
    playDialogue,
    stopDialogue,
    playSingleDlgLine,
    setDlgRate,
    toggleDlgDisplay,
    answerDlgQuiz,
    practiceDlgLineInSpeak,
    setLessonGramMode,
    flipLessonGramCard,
    stepLessonGramCard,
    toggleLessonGramMastered,
    toggleLessonGramSaved,
    answerLessonGramCloze,
    nextLessonGramCloze,
    setWriteMode,
    stepWrite,
    checkTypedWrite,
    revealWriteAnswer,
    selectWriteChar,
    toggleWriteGuide,
    clearWriteCanvas,
    gradeWriteCanvas,
    setDictMode,
    toggleDictVi,
    stepDict,
    resetDict,
    pickDictTile,
    removeDictTile,
    hintDictNext,
    checkDictation,
    setSpeakMode,
    stepSpeak,
    applyCustomSpeak,
    pickCustomHistory,
    startShadowing,
    toggleMic,
    demoSpeech,
    evaluateSpeech,
    setQuizMode,
    setMatchDifficulty,
    restartMatch,
    pickMatchCard,
    setToneMode,
    nextToneAndRender,
    answerTone,
    answerQuick,
    nextQuickAndRender,
    handleKeydown
  };
})();
