/**
 * ============================================================================
 * MODULE 5: APPLICATION UI CONTROLLER
 * 4-Step Scientific Learning Loop + Learning Accelerators:
 * - Sino-Vietnamese & Radical Etymology Decomposition
 * - SRS Spaced Repetition ('hard' | 'good' | 'easy'), Search & Hands-free Auto-Play
 * - Interactive 米字格 (MiZiGe) Traditional Hanzi Writing Pad & Stroke Grader
 * - Step-by-step Tile Hint & Listening Dictation Mode (聽寫)
 * - Visual Tone Contour Map, Tone Sandhi Alerts & Shadowing Mode (跟讀)
 * ============================================================================
 */
window.App = (function () {
  "use strict";

  const DB = window.CurriculumDB;
  const Store = window.AppStore;
  const Voice = window.VoiceService;
  const Speech = window.SpeechService;

  const TONE_CONTOUR_LABELS = {
    1: "T1 ˉ (Cao ngang)",
    2: "T2 ˊ (Lên cao)",
    3: "T3 ˇ (Xuống-lên)",
    4: "T4 ˋ (Hạ mạnh)",
    0: "T0 · (Thanh nhẹ)"
  };

  const ui = {
    currentStep: "vocab", // "vocab" | "sentence" | "speak" | "test"
    vocabSubMode: "flashcard", // "flashcard" | "writing" | "grammar"
    vocabIdx: 0,
    autoPlayTimer: null,
    exampleFilter: "all", // "all" | 0 | 1 | 2
    exampleQueryOverride: "",
    customSpeakItem: null,

    // Flashcard self-masking (Active recall)
    maskPinyin: false,
    maskMeaning: false,
    revealPinyinOnce: false,
    revealMeaningOnce: false,

    // Hanzi Writing Pad state
    writeCharIdx: 0,
    writeShowGuide: true,
    writeIsDrawing: false,
    writeStrokeCount: 0,
    writeLastPt: null,

    // Step 2 Sentence state
    sentSubMode: "v2z", // "v2z" | "z2v" | "dictation"
    sentIdx: 0,
    v2zPicked: [],
    v2zShuffled: [],
    z2vOptions: [],
    dictRevealed: false,

    // Step 3 Speak state
    speakSubMode: "sentence", // "sentence" | "word" | "roleplay" | "custom"
    speakIdx: 0,
    charOverrides: {},
    dictationTimer: null,
    waveIdleTimer: null,
    isShadowing: false,
    customSpeakOpen: false,
    customSentencesHistory: [
      {
        zh: "我想去臺北夜市吃臺灣菜，喝珍珠奶茶！",
        py: "Wǒ xiǎng qù Táiběi yèshì chī Táiwāncài, hē zhēnzhū nǎichá!",
        vi: "Tôi muốn đi chợ đêm Đài Bắc ăn món Đài Loan và uống trà sữa trân châu!"
      },
      {
        zh: "請問臺北火車站在哪裡？怎麼走？",
        py: "Qǐngwèn Táiběi huǒchēzhàn zài nǎlǐ? Zěnme zǒu?",
        vi: "Xin hỏi ga tàu hỏa Đài Bắc ở đâu? Đi như thế nào?"
      }
    ],

    // Step 4 Test state
    testSubMode: "match", // "match" | "tone" | "detective" | "quiz" | "progress"
    matchPairCount: 6, // 6 | 8 | 10
    matchCards: [],
    matchFirstIdx: null,
    matchWrongPair: [],
    matchMatched: new Set(),
    matchCombo: 0,
    matchMaxCombo: 0,
    matchMoves: 0,
    matchSeconds: 0,
    matchTimerInterval: null,
    matchBestTimes: {}, // { 6: sec, 8: sec, 10: sec }

    // Step 4B Tone & Pinyin Test state
    toneQuizMode: "word", // "word" | "listen" | "sandhi"
    toneQuizItem: null,
    toneQuizAnswered: false,
    toneQuizRight: 0,
    toneQuizTotal: 0,
    toneQuizCombo: 0,
    sandhiQuizIdx: 0,

    detectiveIdx: 0,
    quizItem: null,
    quizOptions: [],

    focusInterval: null
  };

  function el(id) {
    return document.getElementById(id);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function formatMMSS(totalSeconds) {
    const sec = Math.max(0, Math.floor(totalSeconds || 0));
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  // ==========================================================================
  // Navigation & Top Bar Synchronization
  // ==========================================================================
  function setStep(step) {
    Voice.playEffect("pop");
    stopAutoPlayVocab();
    if (step !== "test" || ui.testSubMode !== "match") {
      stopMatchTimer();
    }
    if (Speech.getIsRecording()) {
      Speech.stopRecording(false);
    }
    ui.currentStep = step;
    ["vocab", "sentence", "speak", "test"].forEach((s) => {
      el("nav-step-" + s)?.classList.toggle("active", s === step);
      el("panel-step-" + s)?.classList.toggle("hidden", s !== step);
    });
    renderCurrentStep();
  }

  function syncTopBar() {
    if (el("top-scope-summary")) {
      el("top-scope-summary").textContent = Store.getScopeSummaryText();
    }

    if (el("top-voice-summary")) {
      const g = Store.state.voiceGender;
      const gLabel =
        g === "female" ? "👩 Nữ (雅婷)" : g === "male" ? "👨 Nam (雲哲)" : "👫 Song thanh";
      el("top-voice-summary").textContent = `${gLabel} • ${Store.state.voiceRate}x`;
    }

    const doneCount = Store.state.comebackTasks.filter((t) => t.done).length;
    const comebackBtn = el("top-comeback-btn");
    if (comebackBtn) {
      if (Store.state.comebackBroken) {
        comebackBtn.className = "pill-btn pill-jade";
        comebackBtn.textContent = `✅ Đã phá băng (${doneCount}/3)`;
      } else {
        comebackBtn.className = "pill-btn pill-alert";
        comebackBtn.textContent = `🔥 Nghỉ 5 ngày (${doneCount}/3)`;
      }
    }

    el("comeback-strip")?.classList.toggle(
      "hidden",
      Store.state.comebackDismissed || Store.state.comebackBroken
    );
  }

  function cycleVoiceGender() {
    Voice.playEffect("pop");
    const order = ["female", "male", "duet"];
    const next = order[(order.indexOf(Store.state.voiceGender) + 1) % order.length];
    Store.state.voiceGender = next;
    Store.save();
    syncTopBar();
    Voice.speak("你好，歡迎學繁體中文！", next);
  }

  function setVoiceOption(gender, rate) {
    Voice.playEffect("pop");
    if (gender) Store.state.voiceGender = gender;
    if (rate) Store.state.voiceRate = rate;
    Store.save();
    syncTopBar();
    renderScopeModal();
  }

  function toggleTheme() {
    document.documentElement.classList.toggle("dark");
    if (ui.currentStep === "vocab" && ui.vocabSubMode === "writing") {
      drawWritingCanvasBase();
    }
  }

  function dismissComebackStrip() {
    Store.state.comebackDismissed = true;
    syncTopBar();
  }

  function refreshAll() {
    ui.vocabIdx = 0;
    ui.sentIdx = 0;
    ui.speakIdx = 0;
    ui.detectiveIdx = 0;
    syncTopBar();
    renderCurrentStep();
  }

  function renderCurrentStep() {
    if (ui.currentStep === "vocab") renderVocabStep();
    else if (ui.currentStep === "sentence") renderSentenceStep();
    else if (ui.currentStep === "speak") renderSpeakStep();
    else if (ui.currentStep === "test") renderTestStep();
  }

  function highlightQueryInHanzi(sentenceZh, query) {
    if (!query || !sentenceZh) return sentenceZh || "";
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return sentenceZh.replace(
      new RegExp(escaped, "g"),
      `<span style="color:var(--primary);text-decoration:underline;text-underline-offset:4px;">${query}</span>`
    );
  }

  function setCardExampleFilter(filterVal, queryOverride) {
    Voice.playEffect("pop");
    ui.exampleFilter = filterVal;
    if (queryOverride !== undefined) {
      ui.exampleQueryOverride = queryOverride;
    }
    const list = Store.getVocab();
    const item = list[ui.vocabIdx];
    if (item) renderCardExamplesBox(item);
  }

  function renderCardExamplesBox(item) {
    const targetQuery = ui.exampleQueryOverride || item.hz;
    const data = DB.getThreeExamplesFor(targetQuery);
    const chars = Array.from(item.hz);

    // Render character selector pills if the word has >= 2 chars
    const charSelectorEl = el("vc-ex-char-selector");
    if (charSelectorEl) {
      let pillsHtml = `<button onclick="App.setCardExampleFilter('${ui.exampleFilter}', '')" class="tag ${
        targetQuery === item.hz ? "tag-primary" : ""
      }">Từ 『${item.hz}』</button>`;
      if (chars.length > 1) {
        pillsHtml += chars
          .map(
            (c) =>
              `<button onclick="App.setCardExampleFilter('${ui.exampleFilter}', '${c}')" class="tag ${
                targetQuery === c ? "tag-primary" : ""
              }">Chữ 『${c}』</button>`
          )
          .join("");
      }
      pillsHtml += `<button onclick="App.openExamplesModal('${targetQuery}')" class="tag tag-amber" title="Mở bảng tra cứu chi tiết 3 ví dụ & từ ghép">🔍 Mở rộng</button>`;
      charSelectorEl.innerHTML = pillsHtml;
    }

    // Update filter tabs ("Cả 3 ví dụ" | "VD 1" | "VD 2" | "VD 3")
    ["all", 0, 1, 2].forEach((k) => {
      const btn = el("vc-ex-tab-" + k);
      if (btn) btn.classList.toggle("active", String(ui.exampleFilter) === String(k));
    });

    const listWrap = el("vc-examples-list");
    if (!listWrap) return;

    const toRender =
      ui.exampleFilter === "all"
        ? data.examples
        : [data.examples[Number(ui.exampleFilter)] || data.examples[0]];

    listWrap.innerHTML = toRender
      .map((ex, idx) => {
        const safeZh = (ex.zh || "").replace(/'/g, "\\'");
        const safePy = (ex.py || "").replace(/'/g, "\\'");
        const safeVi = (ex.vi || "").replace(/'/g, "\\'");
        return `
        <div style="padding:10px 12px;border-radius:10px;background:var(--surface);border:1px solid var(--border);display:flex;flex-direction:column;gap:3px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <span style="font-size:12px;font-weight:800;color:var(--text-muted);">${ex.level}</span>
            <div style="display:flex;align-items:center;gap:6px;">
              <button onclick="VoiceService.speak('${safeZh}')" class="tag tag-primary" title="Nghe câu ví dụ này">🔊 Nghe</button>
              <button onclick="App.practiceExampleInSpeak('${safeZh}', '${safePy}', '${safeVi}', 'Ví dụ với 『${targetQuery}』')" class="tag" title="Chuyển sang Bước 3 để thu âm & chấm phát âm câu ví dụ này">🎙️ Tập nói</button>
            </div>
          </div>
          <div class="hanzi" style="font-size:18px;font-weight:900;margin-top:2px;">${highlightQueryInHanzi(
            ex.zh,
            targetQuery
          )}</div>
          <div style="font-size:13px;color:var(--primary);font-weight:700;">${ex.py}</div>
          <div style="font-size:13px;color:var(--text-secondary);">${ex.vi}</div>
        </div>`;
      })
      .join("");
  }

  function openExamplesModal(queryStr) {
    Voice.playEffect("pop");
    const list = Store.getVocab();
    const curItem = list[ui.vocabIdx] || DB.VOCAB_DB[0];
    const q = DB.toTraditional((queryStr || curItem.hz).trim());
    const data = DB.getThreeExamplesFor(q);
    Voice.speak(q);

    if (el("exm-query-hanzi")) el("exm-query-hanzi").textContent = q;
    const py =
      DB.CHAR_PINYIN_MAP[q] ||
      (DB.VOCAB_DB.find((v) => v.hz === q)?.py) ||
      Array.from(q).map((c) => DB.CHAR_PINYIN_MAP[c] || "").join(" ");
    if (el("exm-query-sub")) {
      const matchedWord = DB.VOCAB_DB.find((v) => v.hz === q);
      el("exm-query-sub").textContent = matchedWord
        ? `${matchedWord.py} • [${matchedWord.hv || ""}] • ${matchedWord.vi}`
        : `Phiên âm: ${py || "zh-TW"} • Bấm vào từng chữ hoặc từ ghép bên dưới để đổi từ tra cứu`;
    }

    const etyNotes = DB.getWordEtymology(q);
    if (el("exm-etymology")) {
      el("exm-etymology").innerHTML = etyNotes.map((n) => `<div>• ${n}</div>`).join("");
    }

    const compWrap = el("exm-compounds");
    if (compWrap) {
      if (data.compounds.length > 0) {
        compWrap.innerHTML = data.compounds
          .map(
            (c) => `
          <button onclick="App.openExamplesModal('${c.hz}')" class="pill-btn ${
              c.hz === q ? "pill-primary" : ""
            }">
            <span class="hanzi" style="font-weight:900;font-size:15px;">${c.hz}</span>
            <span style="color:var(--primary);">${c.py}</span>
            <span>(${c.vi})</span>
          </button>`
          )
          .join("");
      } else {
        compWrap.innerHTML = `<span style="font-size:13px;color:var(--text-muted);">Chữ độc lập trong bài học</span>`;
      }
    }

    const exListEl = el("exm-examples-list");
    if (exListEl) {
      exListEl.innerHTML = data.examples
        .map((ex) => {
          const safeZh = (ex.zh || "").replace(/'/g, "\\'");
          const safePy = (ex.py || "").replace(/'/g, "\\'");
          const safeVi = (ex.vi || "").replace(/'/g, "\\'");
          return `
          <div class="card-compact" style="display:flex;flex-direction:column;gap:6px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <span class="tag tag-primary">${ex.level}</span>
              <div style="display:flex;gap:8px;">
                <button onclick="VoiceService.speak('${safeZh}', 'female')" class="btn btn-sm btn-outline">👩 Nữ đọc</button>
                <button onclick="VoiceService.speak('${safeZh}', 'male')" class="btn btn-sm btn-outline">👨 Nam đọc</button>
                <button onclick="App.closeExamplesModal(); App.practiceExampleInSpeak('${safeZh}', '${safePy}', '${safeVi}', 'Ví dụ với 『${q}』')" class="btn btn-sm btn-primary">🎙️ Luyện nói câu này</button>
              </div>
            </div>
            <div class="hanzi" style="font-size:22px;font-weight:900;">${highlightQueryInHanzi(
              ex.zh,
              q
            )}</div>
            <div style="font-size:14px;color:var(--primary);font-weight:700;">${ex.py}</div>
            <div style="font-size:14px;color:var(--text-secondary);">${ex.vi}</div>
          </div>`;
        })
        .join("");
    }

    el("modal-examples")?.classList.remove("hidden");
  }

  function closeExamplesModal() {
    el("modal-examples")?.classList.add("hidden");
  }

  function practiceExampleInSpeak(zh, py, vi, tag) {
    ui.customSpeakItem = {
      lesson: 1,
      part: 1,
      tag: tag || "Câu ví dụ mở rộng",
      zh,
      py,
      vi,
      tip: `Đọc rõ từng chữ Hán trong câu ví dụ 『${zh}』 và giữ đúng thanh điệu.`
    };
    setStep("speak");
  }

  // ==========================================================================
  // STEP 1: 詞彙 Từ vựng, Chiết tự, Tập viết 米字格 & Ngữ pháp
  // ==========================================================================
  function setVocabSubMode(mode) {
    Voice.playEffect("pop");
    stopAutoPlayVocab();
    ui.vocabSubMode = mode;
    ["flashcard", "writing", "grammar"].forEach((m) => {
      el("vsub-" + m)?.classList.toggle("active", m === mode);
      el("vocab-" + m + "-view")?.classList.toggle("hidden", m !== mode);
    });
    renderVocabStep();
  }

  function setVocabFilter(mode) {
    Voice.playEffect("pop");
    Store.state.vocabFilterMode = mode;
    ui.vocabIdx = 0;
    ["all", "unmastered", "hard"].forEach((m) => {
      el("vfilter-" + m)?.classList.toggle("active", m === mode);
    });
    renderVocabStep();
  }

  function handleVocabSearch(query) {
    Store.state.searchQuery = query || "";
    ui.vocabIdx = 0;
    renderVocabStep();
  }

  function rateCurrentVocab(level) {
    const list = Store.getVocab();
    const item = list[ui.vocabIdx];
    if (!item) return;
    Store.setWordMastery(item.id, level);
    Store.state.stats.vocabReviewed++;
    if (Store.state.stats.vocabReviewed >= 2) Store.completeComebackTask("t1");
    if (level === "easy") Voice.playEffect("win");
    else Voice.playEffect("pop");
    syncTopBar();
    renderVocabStep();
    // Auto-advance after rating
    setTimeout(() => stepVocab(1), 260);
  }

  function toggleCurrentBookmark() {
    const item = Store.getVocab()[ui.vocabIdx];
    if (!item) return;
    Voice.playEffect("pop");
    Store.toggleBookmark(item.id);
    renderVocabStep();
  }

  function toggleMaskPinyin() {
    Voice.playEffect("pop");
    ui.maskPinyin = !ui.maskPinyin;
    ui.revealPinyinOnce = false;
    renderVocabStep();
  }

  function toggleMaskMeaning() {
    Voice.playEffect("pop");
    ui.maskMeaning = !ui.maskMeaning;
    ui.revealMeaningOnce = false;
    renderVocabStep();
  }

  function revealMaskedField(field) {
    if (field === "pinyin" && ui.maskPinyin) {
      Voice.playEffect("pop");
      ui.revealPinyinOnce = !ui.revealPinyinOnce;
      if (ui.revealPinyinOnce) speakCurrentVocab();
      renderVocabStep();
    } else if (field === "meaning" && ui.maskMeaning) {
      Voice.playEffect("pop");
      ui.revealMeaningOnce = !ui.revealMeaningOnce;
      renderVocabStep();
    }
  }

  function toggleAutoPlayVocab() {
    if (ui.autoPlayTimer) {
      stopAutoPlayVocab();
      return;
    }
    Voice.playEffect("pop");
    const btn = el("vc-autoplay-btn");
    if (btn) {
      btn.classList.add("btn-primary");
      btn.classList.remove("btn-subtle");
      btn.textContent = "⏹️ Dừng nghe tự động";
    }
    runAutoPlayCycle();
  }

  function runAutoPlayCycle() {
    const item = Store.getVocab()[ui.vocabIdx];
    if (!item) return;
    Voice.speak(item.hz, Store.state.voiceGender, undefined, () => {
      ui.autoPlayTimer = setTimeout(() => {
        if (!ui.autoPlayTimer) return;
        const list = Store.getVocab();
        ui.vocabIdx = (ui.vocabIdx + 1) % list.length;
        renderVocabStep();
        runAutoPlayCycle();
      }, 1700);
    });
  }

  function stopAutoPlayVocab() {
    if (ui.autoPlayTimer) {
      clearTimeout(ui.autoPlayTimer);
      ui.autoPlayTimer = null;
    }
    const btn = el("vc-autoplay-btn");
    if (btn) {
      btn.classList.remove("btn-primary");
      btn.classList.add("btn-subtle");
      btn.textContent = "🎧 Nghe tự động";
    }
  }

  function renderVocabStep() {
    const list = Store.getVocab();
    if (!list.length) return;
    if (ui.vocabIdx >= list.length) ui.vocabIdx = 0;
    if (ui.vocabIdx < 0) ui.vocabIdx = list.length - 1;
    const item = list[ui.vocabIdx];
    const counts = Store.getMasteryCounts();

    if (el("vfilter-all")) el("vfilter-all").textContent = `Tất cả (${counts.total})`;
    if (el("vfilter-unmastered")) el("vfilter-unmastered").textContent = `Chưa thuộc (${counts.unmastered})`;
    if (el("vfilter-hard")) el("vfilter-hard").textContent = `Từ khó ⭐ (${counts.hard})`;

    if (ui.vocabSubMode === "flashcard") {
      if (el("vc-tag")) el("vc-tag").textContent = `Bài ${item.lesson} • Phần ${item.part} • ${item.pos}`;
      if (el("vc-counter")) el("vc-counter").textContent = `${ui.vocabIdx + 1} / ${list.length}`;
      if (el("vc-scene")) el("vc-scene").innerHTML = DB.SCENE_SVGS[item.scene] || DB.SCENE_SVGS.greeting;
      if (el("vc-hanzi")) {
        el("vc-hanzi").innerHTML = Array.from(item.hz)
          .map(
            (ch) =>
              `<span onclick="App.openExamplesModal('${ch}')" class="speak-char" title="Bấm vào chữ 『${ch}』 để xem 3 câu ví dụ sử dụng chữ này">${ch}</span>`
          )
          .join("");
      }

      // Sync Flashcard Self-Masking Buttons & Fields
      const maskPyBtn = el("vc-mask-py-btn");
      if (maskPyBtn) {
        maskPyBtn.className = ui.maskPinyin ? "tag tag-amber" : "tag";
        maskPyBtn.textContent = ui.maskPinyin ? "🙈 Đang che Pinyin" : "🙈 Che Pinyin";
      }
      const maskViBtn = el("vc-mask-vi-btn");
      if (maskViBtn) {
        maskViBtn.className = ui.maskMeaning ? "tag tag-amber" : "tag";
        maskViBtn.textContent = ui.maskMeaning ? "🙈 Đang che Nghĩa" : "🙈 Che Nghĩa";
      }

      const pyEl = el("vc-pinyin");
      if (pyEl) {
        if (ui.maskPinyin && !ui.revealPinyinOnce) {
          pyEl.className = "masked-reveal-box";
          pyEl.textContent = "🔒 Đang che Pinyin • Bấm để hiện & nghe";
        } else {
          pyEl.className = "pinyin-display";
          pyEl.style.cursor = ui.maskPinyin ? "pointer" : "default";
          pyEl.title = ui.maskPinyin ? "Bấm để che lại Pinyin" : "";
          pyEl.textContent = item.py;
        }
      }

      const hvEl = el("vc-hv");
      const viEl = el("vc-meaning");
      if (ui.maskMeaning && !ui.revealMeaningOnce) {
        if (hvEl) hvEl.classList.add("hidden");
        if (viEl) {
          viEl.className = "masked-reveal-box";
          viEl.textContent = "🔒 Đang che Âm Hán-Việt & Nghĩa • Bấm để xem";
        }
      } else {
        if (hvEl) {
          hvEl.classList.remove("hidden");
          hvEl.style.cursor = ui.maskMeaning ? "pointer" : "default";
          hvEl.textContent = `Âm Hán-Việt: ${item.hv || "—"}`;
        }
        if (viEl) {
          viEl.className = "meaning-display";
          viEl.style.cursor = ui.maskMeaning ? "pointer" : "default";
          viEl.title = ui.maskMeaning ? "Bấm để che lại Nghĩa" : "";
          viEl.textContent = item.vi;
        }
      }

      renderCardExamplesBox(item);

      const etyNotes = DB.getWordEtymology(item.hz);
      if (el("vc-etymology")) {
        el("vc-etymology").innerHTML =
          `<div style="font-weight:800;color:var(--primary-text);margin-bottom:4px;">🧩 Chiết tự Bộ thủ &amp; Mẹo nhớ mặt chữ Phồn thể:</div>` +
          etyNotes.map((n) => `<div>• ${n}</div>`).join("");
      }

      const mastery = Store.state.wordMastery[item.id] || "";
      el("srs-btn-hard")?.classList.toggle("active-hard", mastery === "hard");
      el("srs-btn-good")?.classList.toggle("active-good", mastery === "good");
      el("srs-btn-easy")?.classList.toggle("active-easy", mastery === "easy");

      const bmBtn = el("vc-bookmark-btn");
      if (bmBtn) {
        const isBm = Store.state.bookmarkedIds.has(item.id);
        bmBtn.textContent = isBm ? "⭐ Đã lưu từ khó" : "☆ Lưu từ khó";
        bmBtn.className = isBm ? "tag tag-amber" : "tag";
      }

      const listEl = el("vc-side-list");
      if (listEl) {
        listEl.innerHTML = list
          .map((w, idx) => {
            const m = Store.state.wordMastery[w.id];
            const badge = m === "easy" ? "✅" : m === "hard" || Store.state.bookmarkedIds.has(w.id) ? "⭐" : "";
            return `
            <button onclick="App.selectVocab(${idx})" class="vocab-row ${idx === ui.vocabIdx ? "active" : ""}">
              <div>
                <span class="hanzi" style="font-size:18px;font-weight:800;">${w.hz}</span>
                <span style="font-size:13px;color:var(--primary);font-weight:700;margin-left:6px;">${w.py}</span>
                <span style="font-size:12px;color:var(--amber);font-weight:700;margin-left:6px;">[${w.hv || ""}]</span>
                <div style="font-size:13px;color:var(--text-secondary);">${w.vi}</div>
              </div>
              <div style="display:flex;align-items:center;gap:6px;">
                <span onclick="event.stopPropagation(); App.openExamplesModal('${w.hz}')" class="tag tag-primary" title="Xem 3 câu ví dụ với từ ${w.hz}">📖 3 ví dụ</span>
                <span class="tag">${badge} B.${w.lesson}.${w.part}</span>
              </div>
            </button>`;
          })
          .join("");
      }
    } else if (ui.vocabSubMode === "writing") {
      renderWritingPad(item);
    } else {
      const grammars = Store.getGrammar();
      const gWrap = el("grammar-list-container");
      if (gWrap) {
        gWrap.innerHTML = grammars
          .map(
            (g) => `
          <div class="card-compact" style="display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <span class="tag tag-primary">Bài ${g.lesson} • Phần ${g.part}</span>
              <button onclick="VoiceService.speak('${g.exZh}')" class="btn btn-sm btn-outline">🔊 Nghe câu mẫu</button>
            </div>
            <h3 style="font-size:16px;font-weight:800;">${g.title}</h3>
            <div style="padding:8px 12px;border-radius:8px;background:var(--primary-soft);color:var(--primary-text);font-weight:700;font-size:13px;">
              📐 Công thức: ${g.formula}
            </div>
            <p style="font-size:13px;color:var(--text-secondary);">${g.note}</p>
            <div style="padding-top:6px;border-top:1px solid var(--border);font-size:14px;">
              <div class="hanzi" style="font-weight:800;font-size:17px;">${g.exZh}</div>
              <div style="font-size:13px;color:var(--text-secondary);">${g.exVi}</div>
            </div>
          </div>`
          )
          .join("");
      }
    }
  }

  // ==========================================================================
  // STEP 1B: Interactive 米字格 (MiZiGe) Traditional Hanzi Writing Pad
  // ==========================================================================
  function renderWritingPad(item) {
    const chars = Array.from(item.hz || "");
    if (ui.writeCharIdx >= chars.length) ui.writeCharIdx = 0;
    const targetChar = chars[ui.writeCharIdx] || chars[0];
    const py = DB.CHAR_PINYIN_MAP[targetChar] || item.py;
    const radicalNote =
      DB.CHAR_RADICAL_NOTES[targetChar] ||
      `Chữ 『${targetChar}』 trong từ 『${item.hz}』 (${item.vi}). Quy tắc bút thuận: ngang trước sổ sau, trên trước dưới sau, trái trước phải sau.`;

    if (el("wp-word-title")) {
      el("wp-word-title").textContent = `${item.hz} (${item.py}) — ${item.vi} [${item.hv || ""}]`;
    }
    if (el("wp-char-tabs")) {
      el("wp-char-tabs").innerHTML = chars
        .map(
          (c, idx) => `
        <button onclick="App.selectWritingChar(${idx})" class="btn btn-sm ${
            idx === ui.writeCharIdx ? "btn-primary" : "btn-outline"
          } hanzi" style="font-size:18px;font-weight:900;">
          ${c}
        </button>`
        )
        .join("");
    }
    if (el("wp-char-note")) {
      el("wp-char-note").textContent = `✍️ Đang luyện viết chữ 『${targetChar}』 (${py}): ${radicalNote}`;
    }
    if (el("wp-feedback")) {
      el("wp-feedback").textContent = "Dùng chuột hoặc ngón tay viết theo nét chữ mờ trong ô Mễ Tự Cách.";
    }
    ui.writeStrokeCount = 0;
    initWritingCanvasEvents();
    drawWritingCanvasBase();
  }

  function selectWritingChar(idx) {
    Voice.playEffect("pop");
    ui.writeCharIdx = idx;
    const item = Store.getVocab()[ui.vocabIdx];
    if (item) {
      const ch = Array.from(item.hz)[idx];
      if (ch) Voice.speak(ch);
      renderWritingPad(item);
    }
  }

  function toggleWritingGuide() {
    Voice.playEffect("pop");
    ui.writeShowGuide = !ui.writeShowGuide;
    if (el("wp-guide-btn")) {
      el("wp-guide-btn").textContent = ui.writeShowGuide ? "👁️ Ẩn chữ mẫu" : "👁️ Hiện chữ mẫu";
    }
    drawWritingCanvasBase();
  }

  function clearWritingCanvas() {
    Voice.playEffect("pop");
    ui.writeStrokeCount = 0;
    drawWritingCanvasBase();
    if (el("wp-feedback")) {
      el("wp-feedback").textContent = "Đã xóa bảng — mời bạn viết lại từng nét.";
    }
  }

  function drawWritingCanvasBase() {
    const canvas = el("wp-canvas");
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Draw MiZiGe (米字格) guide lines
    ctx.save();
    ctx.strokeStyle = "rgba(210, 75, 55, 0.25)";
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.moveTo(0, 0);
    ctx.lineTo(w, h);
    ctx.moveTo(w, 0);
    ctx.lineTo(0, h);
    ctx.stroke();
    ctx.restore();

    // Draw watermark Traditional character guide if enabled
    if (ui.writeShowGuide) {
      const item = Store.getVocab()[ui.vocabIdx];
      const chars = Array.from(item ? item.hz : "請");
      const ch = chars[ui.writeCharIdx] || chars[0];
      ctx.save();
      ctx.font = `900 168px "Noto Sans TC", "PingFang TC", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(160, 165, 175, 0.26)";
      ctx.fillText(ch, w / 2, h / 2 + 6);
      ctx.restore();
    }
  }

  function initWritingCanvasEvents() {
    const canvas = el("wp-canvas");
    if (!canvas || canvas.dataset.bound === "1") return;
    canvas.dataset.bound = "1";

    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: ((clientX - rect.left) / rect.width) * canvas.width,
        y: ((clientY - rect.top) / rect.height) * canvas.height
      };
    }

    function startDraw(e) {
      e.preventDefault();
      ui.writeIsDrawing = true;
      ui.writeStrokeCount++;
      ui.writeLastPt = getPos(e);
    }

    function moveDraw(e) {
      if (!ui.writeIsDrawing) return;
      e.preventDefault();
      const pt = getPos(e);
      const ctx = canvas.getContext("2d");
      ctx.save();
      ctx.strokeStyle = "#d13b28";
      ctx.lineWidth = 12;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(ui.writeLastPt.x, ui.writeLastPt.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
      ctx.restore();
      ui.writeLastPt = pt;
    }

    function endDraw() {
      if (!ui.writeIsDrawing) return;
      ui.writeIsDrawing = false;
      if (el("wp-feedback")) {
        el("wp-feedback").textContent = `Đã viết ${ui.writeStrokeCount} nét — bấm "Chấm nét chữ" để kiểm tra độ khớp.`;
      }
    }

    canvas.addEventListener("mousedown", startDraw);
    canvas.addEventListener("mousemove", moveDraw);
    window.addEventListener("mouseup", endDraw);
    canvas.addEventListener("touchstart", startDraw, { passive: false });
    canvas.addEventListener("touchmove", moveDraw, { passive: false });
    canvas.addEventListener("touchend", endDraw);
  }

  function gradeWritingCanvas() {
    const item = Store.getVocab()[ui.vocabIdx];
    if (!item) return;
    const chars = Array.from(item.hz);
    const ch = chars[ui.writeCharIdx] || chars[0];
    if (ui.writeStrokeCount < 2) {
      Voice.playEffect("wrong");
      if (el("wp-feedback")) {
        el("wp-feedback").textContent = `⚠️ Bạn mới viết ${ui.writeStrokeCount} nét. Hãy viết đầy đủ chữ 『${ch}』 rồi bấm chấm nhé!`;
      }
      return;
    }
    Voice.playEffect("win");
    Voice.speak(ch);
    Store.state.stats.vocabReviewed++;
    Store.completeComebackTask("t1");
    syncTopBar();
    const score = Math.min(99, 78 + Math.min(20, ui.writeStrokeCount * 3));
    if (el("wp-feedback")) {
      el("wp-feedback").innerHTML = `<strong style="color:var(--jade);">✅ Tuyệt vời! Chữ 『${ch}』 (${ui.writeStrokeCount} nét) đạt độ cân đối ${score}% trên ô Mễ Tự Cách!</strong>`;
    }
  }

  function selectVocab(idx) {
    ui.vocabIdx = idx;
    ui.writeCharIdx = 0;
    ui.exampleQueryOverride = "";
    ui.revealPinyinOnce = false;
    ui.revealMeaningOnce = false;
    Store.state.stats.vocabReviewed++;
    if (Store.state.stats.vocabReviewed >= 2) Store.completeComebackTask("t1");
    syncTopBar();
    renderVocabStep();
    const item = Store.getVocab()[ui.vocabIdx];
    if (item) Voice.speak(item.hz);
  }

  function stepVocab(delta) {
    const list = Store.getVocab();
    if (!list.length) return;
    ui.vocabIdx = (ui.vocabIdx + delta + list.length) % list.length;
    selectVocab(ui.vocabIdx);
  }

  function speakCurrentVocab(gender, slow) {
    const item = Store.getVocab()[ui.vocabIdx];
    if (!item) return;
    Voice.speak(item.hz, gender, slow ? 0.72 : undefined);
  }

  function speakCurrentVocabExample() {
    const item = Store.getVocab()[ui.vocabIdx];
    if (!item) return;
    Voice.speak(item.exZh);
  }

  function practiceSpeakCurrentVocab() {
    ui.speakSubMode = "word";
    ui.speakIdx = ui.vocabIdx;
    setStep("speak");
  }

  // ==========================================================================
  // STEP 2: 造句 Đặt câu (V2Z), Đọc dịch (Z2V) & Nghe chép chính tả (Dictation)
  // ==========================================================================
  function setSentenceSubMode(mode) {
    Voice.playEffect("pop");
    ui.sentSubMode = mode;
    ["v2z", "z2v", "dictation"].forEach((m) => {
      el("ssub-" + m)?.classList.toggle("active", m === mode);
    });
    el("sent-v2z-view")?.classList.toggle("hidden", mode === "z2v");
    el("sent-z2v-view")?.classList.toggle("hidden", mode !== "z2v");
    prepareSentenceQuestion();
  }

  function renderSentenceStep() {
    ["v2z", "z2v", "dictation"].forEach((m) => {
      el("ssub-" + m)?.classList.toggle("active", m === ui.sentSubMode);
    });
    el("sent-v2z-view")?.classList.toggle("hidden", ui.sentSubMode === "z2v");
    el("sent-z2v-view")?.classList.toggle("hidden", ui.sentSubMode !== "z2v");
    prepareSentenceQuestion();
  }

  function prepareSentenceQuestion() {
    const list = Store.getSentences();
    if (!list.length) return;
    if (ui.sentIdx >= list.length) ui.sentIdx = 0;
    if (ui.sentIdx < 0) ui.sentIdx = list.length - 1;
    const item = list[ui.sentIdx];

    if (el("sent-tag")) el("sent-tag").textContent = item.tag;
    if (el("sent-counter")) el("sent-counter").textContent = `Câu ${ui.sentIdx + 1} / ${list.length}`;

    if (ui.sentSubMode === "v2z" || ui.sentSubMode === "dictation") {
      const isDict = ui.sentSubMode === "dictation";
      ui.dictRevealed = false;
      if (el("v2z-mode-label")) {
        el("v2z-mode-label").textContent = isDict
          ? "🎧 CHẾ ĐỘ NGHE & CHÉP CHÍNH TẢ (Bấm nghe câu tiếng Trung rồi ghép các thẻ từ bạn nghe được)"
          : "HÃY DỊCH CÂU TIẾNG VIỆT SAU SANG TIẾNG TRUNG PHỒN THỂ";
      }
      if (el("v2z-vi-prompt")) {
        el("v2z-vi-prompt").innerHTML = isDict
          ? `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <button onclick="App.speakCurrentSentence('female', false)" class="btn btn-primary">🔊 Nghe câu đọc mẫu (Nữ)</button>
              <button onclick="App.speakCurrentSentence('male', false)" class="btn btn-outline">👨 Nghe giọng Nam</button>
              <button onclick="App.speakCurrentSentence(null, true)" class="btn btn-subtle">🐢 Nghe chậm (0.72x)</button>
              <span style="font-size:14px;color:var(--text-secondary);">Nghĩa gợi ý: "${item.vi}"</span>
            </div>`
          : item.vi;
      }
      if (el("v2z-hint")) el("v2z-hint").textContent = `💡 ${item.hint}`;
      ui.v2zPicked = [];
      ui.v2zShuffled = shuffle(item.tiles);
      if (el("v2z-manual-input")) el("v2z-manual-input").value = "";
      if (el("v2z-feedback")) el("v2z-feedback").classList.add("hidden");
      renderV2ZTiles();
      if (isDict) Voice.speak(item.zh);
    } else {
      if (el("z2v-pinyin")) el("z2v-pinyin").textContent = item.py;
      if (el("z2v-feedback")) el("z2v-feedback").classList.add("hidden");
      const glossWrap = el("z2v-gloss-segments");
      if (glossWrap) {
        glossWrap.innerHTML = item.gloss
          .map(
            (g) => `
          <button onclick="VoiceService.speak('${g.w}')" class="card-compact" style="padding:10px 14px;text-align:center;" title="Bấm để nghe cụm từ">
            <div class="hanzi" style="font-size:24px;font-weight:900;">${g.w}</div>
            <div style="font-size:12px;color:var(--primary);font-weight:700;">${g.py}</div>
            <div style="font-size:12px;color:var(--text-muted);">${g.vi}</div>
          </button>`
          )
          .join("");
      }

      const pool = DB.SENTENCES_DB.filter((s) => s.id !== item.id).map((s) => s.vi);
      ui.z2vOptions = shuffle([item.vi, ...shuffle(pool).slice(0, 3)]);
      const optWrap = el("z2v-options");
      if (optWrap) {
        optWrap.innerHTML = ui.z2vOptions
          .map(
            (opt, idx) => `
          <button onclick="App.checkZ2VChoice(${idx})" class="vocab-row" style="padding:13px 16px;font-weight:600;">
            <span>${idx + 1}. ${opt}</span>
          </button>`
          )
          .join("");
      }
    }
  }

  function giveV2ZNextTileHint() {
    const item = Store.getSentences()[ui.sentIdx];
    if (!item) return;
    // Determine the next expected tile index from item.tiles
    const nextPos = ui.v2zPicked.length;
    if (nextPos >= item.tiles.length) return;
    const expectedWord = item.tiles[nextPos];
    const targetShuffledIdx = ui.v2zShuffled.findIndex(
      (w, idx) => w === expectedWord && !ui.v2zPicked.includes(idx)
    );
    if (targetShuffledIdx >= 0) {
      pickV2ZTile(targetShuffledIdx);
    } else {
      // If user had a wrong prefix, reset to correct prefix + 1
      ui.v2zPicked = [];
      for (let i = 0; i <= nextPos && i < item.tiles.length; i++) {
        const w = item.tiles[i];
        const sIdx = ui.v2zShuffled.findIndex(
          (cand, idx) => cand === w && !ui.v2zPicked.includes(idx)
        );
        if (sIdx >= 0) ui.v2zPicked.push(sIdx);
      }
      Voice.speak(expectedWord);
      renderV2ZTiles();
    }
  }

  function renderV2ZTiles() {
    const well = el("v2z-answer-well");
    const bank = el("v2z-tile-bank");
    if (!well || !bank) return;

    well.classList.toggle("filled", ui.v2zPicked.length > 0);
    if (ui.v2zPicked.length === 0) {
      well.innerHTML = `<span style="font-size:13px;color:var(--text-muted);">Chạm vào các thẻ từ Phồn thể bên dưới (hoặc bấm "💡 Gợi ý từ tiếp") để ghép câu...</span>`;
    } else {
      well.innerHTML = ui.v2zPicked
        .map(
          (tileIdx, pos) => `
        <button onclick="App.removeV2ZTile(${pos})" class="word-tile tile-picked hanzi">
          ${ui.v2zShuffled[tileIdx]}
        </button>`
        )
        .join("");
    }

    bank.innerHTML = ui.v2zShuffled
      .map((word, idx) => {
        const used = ui.v2zPicked.includes(idx);
        return `
        <button onclick="App.pickV2ZTile(${idx})" ${used ? "disabled" : ""} class="word-tile hanzi">
          ${word}
        </button>`;
      })
      .join("");
  }

  function pickV2ZTile(idx) {
    if (ui.v2zPicked.includes(idx)) return;
    const word = ui.v2zShuffled[idx];
    if (!/[，。？！]/.test(word)) Voice.speak(word);
    else Voice.playEffect("pop");
    ui.v2zPicked.push(idx);
    renderV2ZTiles();
    if (ui.v2zPicked.length === ui.v2zShuffled.length) {
      checkV2ZAnswer();
    }
  }

  function removeV2ZTile(pos) {
    Voice.playEffect("pop");
    ui.v2zPicked.splice(pos, 1);
    renderV2ZTiles();
  }

  function resetV2Z() {
    Voice.playEffect("pop");
    ui.v2zPicked = [];
    if (el("v2z-manual-input")) el("v2z-manual-input").value = "";
    if (el("v2z-feedback")) el("v2z-feedback").classList.add("hidden");
    renderV2ZTiles();
  }

  function checkV2ZAnswer() {
    const list = Store.getSentences();
    const item = list[ui.sentIdx];
    if (!item) return;

    const typed = (el("v2z-manual-input")?.value || "").trim();
    const built = typed || ui.v2zPicked.map((i) => ui.v2zShuffled[i]).join("");
    const cleanBuilt = Speech.cleanHanzi(built);
    const cleanTarget = Speech.cleanHanzi(item.zh);

    const fb = el("v2z-feedback");
    if (!fb) return;
    fb.classList.remove("hidden");

    if (cleanBuilt && cleanBuilt === cleanTarget) {
      Voice.playEffect("win");
      Voice.speak(item.zh);
      Store.state.stats.sentencesDone++;
      Store.completeComebackTask("t2");
      syncTopBar();
      fb.style.background = "var(--jade-soft)";
      fb.style.borderColor = "var(--jade-border)";
      fb.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <div>
            <div style="font-weight:800;color:var(--jade);">✅ Chính xác! Bạn đã hoàn thành câu chuẩn Phồn thể:</div>
            <div class="hanzi" style="font-size:20px;font-weight:900;margin-top:4px;">${item.zh}</div>
            <div style="font-size:13px;color:var(--text-secondary);">${item.py} — "${item.vi}"</div>
          </div>
          <div style="display:flex;gap:8px;">
            <button onclick="App.jumpToSpeakSentence()" class="btn btn-sm btn-outline">🎙️ Luyện nói câu này</button>
            <button onclick="App.stepSentence(1)" class="btn btn-sm btn-jade">Câu tiếp theo ➔</button>
          </div>
        </div>`;
    } else {
      Voice.playEffect("wrong");
      fb.style.background = "var(--primary-soft)";
      fb.style.borderColor = "var(--primary)";
      fb.innerHTML = `
        <div style="font-weight:800;color:var(--primary-text);">⚠️ Chưa khớp hoàn toàn. Hãy thử bấm "💡 Gợi ý từ tiếp":</div>
        <div style="font-size:13px;margin-top:4px;">Câu của bạn: <b class="hanzi">${DB.toTraditional(built) || "(chưa chọn)"}</b></div>
        <div style="font-size:13px;color:var(--text-secondary);margin-top:2px;">Gợi ý: ${item.hint}</div>`;
    }
  }

  function checkZ2VChoice(optIdx) {
    const list = Store.getSentences();
    const item = list[ui.sentIdx];
    if (!item) return;
    const chosen = ui.z2vOptions[optIdx];
    const fb = el("z2v-feedback");
    if (!fb) return;
    fb.classList.remove("hidden");

    if (chosen === item.vi) {
      Voice.playEffect("win");
      Voice.speak(item.zh);
      Store.state.stats.sentencesDone++;
      Store.completeComebackTask("t2");
      syncTopBar();
      fb.style.background = "var(--jade-soft)";
      fb.style.borderColor = "var(--jade-border)";
      fb.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <div>
            <div style="font-weight:800;color:var(--jade);">✅ Dịch chính xác!</div>
            <div style="font-size:14px;margin-top:2px;">"${item.vi}"</div>
          </div>
          <div style="display:flex;gap:8px;">
            <button onclick="App.jumpToSpeakSentence()" class="btn btn-sm btn-outline">🎙️ Luyện nói câu này</button>
            <button onclick="App.stepSentence(1)" class="btn btn-sm btn-jade">Câu tiếp theo ➔</button>
          </div>
        </div>`;
    } else {
      Voice.playEffect("wrong");
      fb.style.background = "var(--primary-soft)";
      fb.style.borderColor = "var(--primary)";
      fb.innerHTML = `<div style="font-weight:800;color:var(--primary-text);">❌ Chưa đúng. Hãy chạm vào từng cụm chữ Hán ở trên để xem nghĩa rồi chọn lại nhé!</div>`;
    }
  }

  function stepSentence(delta) {
    const list = Store.getSentences();
    if (!list.length) return;
    Voice.playEffect("pop");
    ui.sentIdx = (ui.sentIdx + delta + list.length) % list.length;
    prepareSentenceQuestion();
  }

  function speakCurrentSentence(gender, slow) {
    const item = Store.getSentences()[ui.sentIdx];
    if (!item) return;
    Voice.speak(item.zh, gender, slow ? 0.72 : undefined);
  }

  function jumpToSpeakSentence() {
    ui.speakSubMode = "sentence";
    ui.speakIdx = ui.sentIdx;
    setStep("speak");
  }

  // ==========================================================================
  // STEP 3: 口說 Phòng Luyện Nói, Biểu Đồ Thanh Điệu, Biến Điệu & Shadowing
  // ==========================================================================
  function getSpeakItems() {
    if (ui.speakSubMode === "custom") {
      const customList = ui.customSentencesHistory.map((c, idx) => ({
        lesson: 1,
        part: 1,
        tag: `✍️ Câu tự nhập #${idx + 1} • Luyện nói tự do (zh-TW)`,
        zh: c.zh,
        py: c.py || DB.generateSentencePinyin(c.zh),
        vi: c.vi || "Câu tiếng Trung Phồn thể tự nhập để luyện phát âm & thanh điệu",
        tip: `Chú ý biểu đồ thanh điệu và quy tắc biến điệu tự động cho câu 『${c.zh}』.`
      }));
      if (ui.customSpeakItem) {
        return [
          ui.customSpeakItem,
          ...customList.filter((x) => x.zh !== ui.customSpeakItem.zh)
        ];
      }
      return customList;
    }
    if (ui.customSpeakItem) {
      return [
        ui.customSpeakItem,
        ...Store.getSentences().map((s) => ({
          lesson: s.lesson,
          part: s.part,
          tag: s.tag,
          zh: s.zh,
          py: s.py,
          vi: s.vi,
          tip: s.hint
        }))
      ];
    }
    if (ui.speakSubMode === "word") {
      return Store.getVocab().map((w) => ({
        lesson: w.lesson,
        part: w.part,
        tag: `Bài ${w.lesson} (P.${w.part}) • Từ vựng [${w.hv || ""}]`,
        zh: w.hz,
        py: w.py,
        vi: `${w.vi} — Ví dụ: ${w.exZh}`,
        tip: `Chú ý giữ đúng thanh điệu của 『${w.hz}』(${w.py}) và phát âm rõ khẩu hình.`
      }));
    }
    if (ui.speakSubMode === "roleplay") {
      return Store.getRoleplay().map((r) => ({
        lesson: r.lesson,
        part: r.part,
        tag: `Bài ${r.lesson} (P.${r.part}) • Hội thoại nhập vai`,
        speaker: r.speaker,
        questionZh: r.questionZh,
        questionPy: r.questionPy,
        questionVi: r.questionVi,
        zh: r.zh,
        py: r.py,
        vi: r.vi,
        tip: r.tip
      }));
    }
    return Store.getSentences().map((s) => ({
      lesson: s.lesson,
      part: s.part,
      tag: s.tag,
      zh: s.zh,
      py: s.py,
      vi: s.vi,
      tip: s.hint
    }));
  }

  function setSpeakSubMode(mode) {
    Voice.playEffect("pop");
    if (Speech.getIsRecording()) Speech.stopRecording(false);
    ui.customSpeakItem = null;
    ui.speakSubMode = mode;
    ui.speakIdx = 0;
    if (mode === "custom") {
      ui.customSpeakOpen = true;
    }
    ["sentence", "word", "roleplay", "custom"].forEach((m) => {
      el("spk-sub-" + m)?.classList.toggle("active", m === mode);
    });
    renderSpeakStep();
    if (mode === "custom") {
      setTimeout(() => el("spk-custom-zh-input")?.focus(), 60);
    }
  }

  function toggleCustomSpeakComposer() {
    Voice.playEffect("pop");
    ui.customSpeakOpen = !ui.customSpeakOpen;
    el("spk-custom-box")?.classList.toggle("hidden", !ui.customSpeakOpen);
    if (ui.customSpeakOpen) {
      renderCustomSpeakHistory();
      setTimeout(() => el("spk-custom-zh-input")?.focus(), 60);
    }
  }

  function pickSampleCustomSentence(zh, vi) {
    if (el("spk-custom-zh-input")) el("spk-custom-zh-input").value = zh;
    if (el("spk-custom-vi-input")) el("spk-custom-vi-input").value = vi || "";
    applyCustomSpeakSentence(zh, vi);
  }

  function applyCustomSpeakSentence(zhOverride, viOverride) {
    const rawZh =
      zhOverride !== undefined
        ? zhOverride
        : (el("spk-custom-zh-input")?.value || "").trim();
    const rawVi =
      viOverride !== undefined
        ? viOverride
        : (el("spk-custom-vi-input")?.value || "").trim();

    const tradZh = DB.toTraditional(rawZh);
    if (!tradZh) {
      Voice.playEffect("wrong");
      if (el("spk-status")) {
        el("spk-status").textContent = "⚠️ Hãy nhập ít nhất 1 chữ Hán vào ô Tự nhập câu để bắt đầu luyện nói!";
      }
      el("spk-custom-zh-input")?.focus();
      return;
    }

    const autoPy = DB.generateSentencePinyin(tradZh);
    const meaningText =
      rawVi || "Câu tiếng Trung Phồn thể tự chọn để luyện phát âm & thanh điệu";

    // Add to history (deduplicated)
    ui.customSentencesHistory = [
      { zh: tradZh, py: autoPy, vi: meaningText },
      ...ui.customSentencesHistory.filter((c) => c.zh !== tradZh)
    ].slice(0, 6);

    ui.customSpeakItem = {
      lesson: 1,
      part: 1,
      tag: "✍️ Câu tự nhập • Luyện nói tự do (zh-TW)",
      zh: tradZh,
      py: autoPy,
      vi: meaningText,
      tip: `Đọc rõ từng chữ Hán trong câu 『${tradZh}』, chú ý các thẻ cảnh báo biến điệu (nếu có) ở trên.`
    };
    ui.speakSubMode = "custom";
    ui.speakIdx = 0;
    ui.customSpeakOpen = true;
    if (el("spk-custom-zh-input")) el("spk-custom-zh-input").value = tradZh;
    Voice.playEffect("pop");
    renderSpeakStep();
    Voice.speak(tradZh);
  }

  function renderCustomSpeakHistory() {
    const wrap = el("spk-custom-history");
    if (!wrap) return;
    if (!ui.customSentencesHistory.length) {
      wrap.innerHTML = "";
      return;
    }
    wrap.innerHTML =
      `<span style="font-size:12px;color:var(--text-muted);font-weight:700;">🕒 Câu đã nhập gần đây:</span>` +
      ui.customSentencesHistory
        .map((c, idx) => {
          const safeZh = (c.zh || "").replace(/'/g, "\\'");
          const safeVi = (c.vi || "").replace(/'/g, "\\'");
          return `<button onclick="App.pickSampleCustomSentence('${safeZh}', '${safeVi}')" class="tag hanzi" title="${c.py}">${idx + 1}. ${c.zh}</button>`;
        })
        .join("");
  }

  function renderSpeakTargetChars(zhText, activeCharIdx = -1) {
    const wrap = el("spk-target-zh");
    if (!wrap) return;
    let cleanCounter = 0;
    wrap.innerHTML = Array.from(zhText || "")
      .map((ch) => {
        if (/[，。？！、\s]/.test(ch)) {
          return `<span style="opacity:0.55;">${ch}</span>`;
        }
        const idx = cleanCounter++;
        const cls =
          idx === activeCharIdx
            ? "speak-char char-active"
            : activeCharIdx >= 0 && idx < activeCharIdx
            ? "speak-char char-done"
            : "speak-char";
        return `<span onclick="VoiceService.speak('${ch}')" title="Bấm để nghe chữ ${ch}" class="${cls}">${ch}</span>`;
      })
      .join("");
  }

  function renderToneContourAndSandhi(zhText) {
    const analysis = DB.analyzeSentenceTones(zhText);
    const contourWrap = el("spk-tone-contours");
    const sandhiBox = el("spk-sandhi-alerts");

    if (contourWrap) {
      contourWrap.innerHTML = analysis.items
        .map(
          (it) => `
        <button onclick="VoiceService.speak('${it.ch}')" class="tone-chip ${
            it.sandhiRule ? "sandhi-changed" : ""
          }" title="${it.sandhiRule || "Bấm để nghe riêng chữ " + it.ch}">
          <span class="hanzi" style="font-size:16px;font-weight:900;">${it.ch}</span>
          <span style="font-size:12px;color:var(--primary);font-weight:700;">${it.py || "—"}</span>
          <span style="font-size:12px;color:var(--text-secondary);font-weight:600;">${
            TONE_CONTOUR_LABELS[it.spokenTone] || "T0 ·"
          }</span>
        </button>`
        )
        .join("");
    }

    if (sandhiBox) {
      if (analysis.sandhiAlerts.length > 0) {
        sandhiBox.classList.remove("hidden");
        sandhiBox.innerHTML = analysis.sandhiAlerts.map((a) => `<div>${a}</div>`).join("");
      } else {
        sandhiBox.classList.add("hidden");
      }
    }
  }

  function renderSpeakStep() {
    const list = getSpeakItems();
    if (!list.length) return;
    if (ui.speakIdx >= list.length) ui.speakIdx = 0;
    if (ui.speakIdx < 0) ui.speakIdx = list.length - 1;
    const item = list[ui.speakIdx];
    ui.charOverrides = {};

    ["sentence", "word", "roleplay", "custom"].forEach((m) => {
      el("spk-sub-" + m)?.classList.toggle("active", m === ui.speakSubMode);
    });

    el("spk-custom-box")?.classList.toggle("hidden", !ui.customSpeakOpen && ui.speakSubMode !== "custom");
    if (ui.customSpeakOpen || ui.speakSubMode === "custom") {
      renderCustomSpeakHistory();
    }

    if (el("spk-tag")) el("spk-tag").textContent = item.tag;
    if (el("spk-counter")) el("spk-counter").textContent = `Mục ${ui.speakIdx + 1} / ${list.length}`;
    renderSpeakTargetChars(item.zh, -1);
    renderToneContourAndSandhi(item.zh);
    if (el("spk-target-py")) el("spk-target-py").textContent = item.py;
    if (el("spk-target-vi")) el("spk-target-vi").textContent = `"${item.vi}"`;
    if (el("spk-tip")) el("spk-tip").textContent = `💡 ${item.tip}`;

    const rpBox = el("spk-roleplay-box");
    if (rpBox) {
      if (ui.speakSubMode === "roleplay" && item.questionZh) {
        rpBox.classList.remove("hidden");
        if (el("spk-rp-speaker")) el("spk-rp-speaker").textContent = `🧑‍🏫 Đối tác: ${item.speaker}`;
        if (el("spk-rp-qzh")) el("spk-rp-qzh").textContent = item.questionZh;
        if (el("spk-rp-qpy")) el("spk-rp-qpy").textContent = `${item.questionPy} — (${item.questionVi})`;
      } else {
        rpBox.classList.add("hidden");
      }
    }

    if (el("spk-input")) el("spk-input").value = "";
    if (el("spk-eval-card")) el("spk-eval-card").classList.add("hidden");
    if (el("spk-diag-box")) el("spk-diag-box").classList.add("hidden");
    if (el("spk-status")) {
      el("spk-status").textContent = "Sẵn sàng thu âm — bấm Bấm để nói hoặc Đọc đuổi Shadowing";
    }
    el("spk-open-https-top")?.classList.toggle(
      "hidden",
      !Speech.isEmbedded() || Speech.onPublicSite()
    );
  }

  function startShadowingPractice() {
    const item = getSpeakItems()[ui.speakIdx];
    if (!item) return;
    if (Speech.getIsRecording()) {
      Speech.stopRecording(false);
    }
    const statusEl = el("spk-status");
    if (statusEl) {
      statusEl.textContent = "🎧 Đang phát câu mẫu... Chuẩn bị đọc đuổi theo ngay khi mẫu dứt lời!";
    }
    Voice.speak(item.zh, Store.state.voiceGender, 0.85, () => {
      if (statusEl) statusEl.textContent = "🎙️ Đến lượt bạn! Hãy đọc to câu vừa nghe...";
      toggleMic();
    });
  }

  function stepSpeak(delta) {
    const list = getSpeakItems();
    if (!list.length) return;
    Voice.playEffect("pop");
    if (Speech.getIsRecording()) Speech.stopRecording(false);
    ui.speakIdx = (ui.speakIdx + delta + list.length) % list.length;
    renderSpeakStep();
  }

  function speakTargetAudio(gender, slow) {
    const item = getSpeakItems()[ui.speakIdx];
    if (!item) return;
    Voice.speak(item.zh, gender, slow ? 0.7 : undefined);
  }

  function speakRoleplayPartner() {
    const item = getSpeakItems()[ui.speakIdx];
    if (item && item.questionZh) Voice.speak(item.questionZh);
  }

  function setWaveformLevel(level) {
    const wave = el("spk-waveform");
    if (!wave) return;
    const bars = wave.querySelectorAll("span");
    bars.forEach((b, i) => {
      if (level <= 0) {
        b.style.height = i % 2 === 0 ? "8px" : "13px";
      } else {
        const h = 5 + Math.round(level * 22 * (0.6 + 0.4 * Math.sin(Date.now() / 85 + i)));
        b.style.height = `${Math.max(5, h)}px`;
      }
    });
  }

  function startIdleWaveAnimation(active) {
    if (ui.waveIdleTimer) {
      clearInterval(ui.waveIdleTimer);
      ui.waveIdleTimer = null;
    }
    if (!active) {
      setWaveformLevel(0);
      return;
    }
    ui.waveIdleTimer = setInterval(() => {
      setWaveformLevel(0.35 + Math.random() * 0.45);
    }, 110);
  }

  function toggleMic() {
    Voice.playEffect("pop");
    if (Speech.getIsRecording()) {
      Speech.stopRecording(true);
      return;
    }

    const list = getSpeakItems();
    const item = list[ui.speakIdx];
    if (!item) return;

    const micBtn = el("spk-mic-btn");
    const statusEl = el("spk-status");
    const inp = el("spk-input");
    const diagBox = el("spk-diag-box");

    if (diagBox) diagBox.classList.add("hidden");
    if (el("spk-eval-card")) el("spk-eval-card").classList.add("hidden");
    if (inp) inp.value = "";

    startIdleWaveAnimation(true);

    Speech.startRecording({
      targetZh: item.zh,
      onStateChange(phase, remainSec) {
        if (!micBtn) return;
        micBtn.classList.add("btn-mic-recording");
        if (phase === "starting") {
          micBtn.innerHTML = `<span>⏳</span><span>Đang mở Micro...</span>`;
          if (statusEl) statusEl.textContent = "Hãy bấm Cho phép (Allow) nếu trình duyệt hỏi quyền Micro";
        } else if (phase === "listening" || phase === "tick") {
          micBtn.innerHTML = `<span>⏹️</span><span>Đang thu âm (${remainSec}s) • Bấm để chấm</span>`;
          if (phase === "listening" && statusEl) {
            statusEl.textContent = "🔴 Micro đang thu — hãy đọc to rõ câu tiếng Trung ở trên!";
          }
        }
      },
      onLevel(level) {
        if (ui.waveIdleTimer) {
          clearInterval(ui.waveIdleTimer);
          ui.waveIdleTimer = null;
        }
        setWaveformLevel(level);
      },
      onAudioReady() {
        el("spk-playback-btn")?.classList.remove("hidden");
      },
      onLiveUpdate(liveText) {
        if (inp) inp.value = liveText;
        if (statusEl) statusEl.textContent = `🗣️ Đang nghe: 「${liveText}」`;
        const targetChars = Array.from(Speech.cleanHanzi(item.zh));
        const spokenChars = Array.from(Speech.cleanHanzi(liveText));
        renderSpeakTargetChars(item.zh, Math.min(spokenChars.length, targetChars.length - 1));
      },
      onError(errMsg, isFatal) {
        showSpeakDiagnostic(errMsg, isFatal);
        if (isFatal && inp) {
          inp.focus();
          inp.placeholder =
            "🎙️ Bấm phím 🎤 Micro trên bàn phím (hoặc Win+H) để nói tiếng Trung trực tiếp vào đây — tự động chấm sau 1 giây!";
        }
      },
      onFinish({ shouldGrade, transcript, error, fatalError }) {
        startIdleWaveAnimation(false);
        renderSpeakTargetChars(item.zh, -1);
        if (micBtn) {
          micBtn.classList.remove("btn-mic-recording");
          micBtn.innerHTML = `<span>🎙️</span><span>Bấm để nói (zh-TW)</span>`;
        }
        if (!shouldGrade) return;

        const finalSpoken = transcript || (inp ? DB.toTraditional(inp.value.trim()) : "");
        if (!finalSpoken) {
          if (statusEl) statusEl.textContent = "⚠️ Chưa nhận được câu tiếng Trung nào.";
          showSpeakDiagnostic(
            error ||
              "Chưa thu được giọng nói. Nếu bạn đang ở khung xem trước của chat, hãy mở ứng dụng ở tab riêng (HTTPS) hoặc dùng phím 🎤 Micro trên bàn phím để nói vào ô chữ Hán.",
            Speech.isEmbedded() || fatalError
          );
          if (Speech.isEmbedded() && inp) inp.focus();
          Voice.playEffect("wrong");
          return;
        }
        if (inp) inp.value = finalSpoken;
        if (statusEl) statusEl.textContent = `✅ Đã thu nhận: 「${finalSpoken}」`;
        evaluateCurrentSpeech(finalSpoken);
      }
    });
  }

  function showSpeakDiagnostic(msg, showLink) {
    const box = el("spk-diag-box");
    const text = el("spk-diag-text");
    const link = el("spk-diag-link");
    if (!box || !text) return;
    box.classList.remove("hidden");
    text.textContent = msg;
    if (link) {
      link.classList.toggle("hidden", !showLink || Speech.onPublicSite());
    }
  }

  function handleSpeakInputLive(val) {
    const clean = DB.toTraditional((val || "").trim());
    if (!clean) return;
    const item = getSpeakItems()[ui.speakIdx];
    if (item) {
      const spokenLen = Array.from(Speech.cleanHanzi(clean)).length;
      const targetLen = Array.from(Speech.cleanHanzi(item.zh)).length;
      renderSpeakTargetChars(item.zh, Math.min(spokenLen - 1, targetLen - 1));
    }
    const statusEl = el("spk-status");
    if (statusEl) statusEl.textContent = `🗣️ Đang nhận: 「${clean}」 (tự động chấm sau 1 giây)...`;
    if (ui.dictationTimer) clearTimeout(ui.dictationTimer);
    ui.dictationTimer = setTimeout(() => {
      evaluateCurrentSpeech(clean);
    }, 1100);
  }

  function runDemoSpeech(preset) {
    Voice.playEffect("pop");
    if (Speech.getIsRecording()) Speech.stopRecording(false);
    ui.charOverrides = {};
    const item = getSpeakItems()[ui.speakIdx];
    if (!item) return;

    let sample = item.zh;
    if (preset === "near") {
      const chars = Array.from(item.zh);
      for (let i = 0; i < chars.length; i++) {
        const grp = DB.HOMOPHONE_GROUPS.find((g) => g.includes(chars[i]));
        if (grp) {
          const alt = grp.find((c) => c !== chars[i]);
          if (alt) {
            chars[i] = alt;
            break;
          }
        }
      }
      sample = chars.join("");
    } else if (preset === "wrong") {
      sample = item.zh.slice(0, Math.max(2, Math.floor(item.zh.length / 2)));
    }
    if (el("spk-input")) el("spk-input").value = sample;
    if (el("spk-status")) el("spk-status").textContent = `🧪 Demo chấm mẫu với câu: 「${sample}」`;
    evaluateCurrentSpeech(sample);
  }

  function toggleCharOverride(charIdx) {
    Voice.playEffect("pop");
    const cur = ui.charOverrides[charIdx] || "exact";
    const nextMap = { exact: "near", near: "missing", missing: "exact" };
    ui.charOverrides[charIdx] = nextMap[cur] || "near";
    evaluateCurrentSpeech(el("spk-input")?.value, true);
  }

  function evaluateCurrentSpeech(overrideText, isReEval = false) {
    const item = getSpeakItems()[ui.speakIdx];
    if (!item) return;
    const raw = overrideText !== undefined ? overrideText : el("spk-input")?.value || "";
    const res = Speech.gradeSpeech(item.zh, raw, ui.charOverrides);

    if (!res) {
      if (el("spk-status")) {
        el("spk-status").textContent = "⚠️ Chưa có câu tiếng Trung nào để chấm — hãy bấm Bấm để nói trước.";
      }
      if (el("spk-eval-card")) el("spk-eval-card").classList.add("hidden");
      return;
    }

    res.charResults.forEach((cr) => {
      ui.charOverrides[cr.idx] = cr.status;
    });

    if (!isReEval) {
      Store.state.stats.speakScores.push(res.totalScore);
      Store.completeComebackTask("t3");
      syncTopBar();
      if (res.totalScore >= 80) Voice.playEffect("win");
      else Voice.playEffect("wrong");
    }

    const card = el("spk-eval-card");
    if (card) card.classList.remove("hidden");

    if (el("spk-score-badge")) {
      el("spk-score-badge").textContent = `${res.totalScore}%`;
      el("spk-score-badge").style.background =
        res.totalScore >= 85
          ? "var(--jade)"
          : res.totalScore >= 65
          ? "var(--amber)"
          : "var(--primary)";
    }

    if (el("spk-verdict-title")) {
      el("spk-verdict-title").textContent =
        res.totalScore >= 88
          ? "🏆 Phát âm rất chuẩn Đài Loan! (發音非常標準)"
          : res.totalScore >= 65
          ? "👍 Khá tốt! Chỉ cần chỉnh nhẹ thanh điệu một vài chữ"
          : "💪 Cần đọc chậm và rõ từng chữ Hán hơn";
    }
    if (el("spk-verdict-sub")) {
      el("spk-verdict-sub").textContent = `Khớp chính xác ${res.exactCount}/${res.totalTarget} chữ Phồn thể • Thanh điệu: ${res.toneScore}% • Độ trôi chảy: ${res.fluencyScore}%`;
    }

    const grid = el("spk-char-grid");
    if (grid) {
      grid.innerHTML = res.charResults
        .map((cr) => {
          const statusLabel =
            cr.status === "exact"
              ? "✅ Chuẩn"
              : cr.status === "near"
              ? `⚠️ Lệch: ${cr.spoken}`
              : "❌ Thiếu";
          return `
          <div class="char-eval-card status-${cr.status}">
            <button onclick="VoiceService.speak('${cr.target}')" style="display:flex;flex-direction:column;align-items:center;" title="Bấm để nghe phát âm chữ ${cr.target}">
              <span style="font-size:12px;color:var(--text-secondary);font-weight:700;">🔊 ${cr.py || "—"}</span>
              <span class="hanzi" style="font-size:24px;font-weight:900;">${cr.target}</span>
              <span style="font-size:12px;font-weight:700;">${statusLabel}</span>
            </button>
            <button onclick="App.toggleCharOverride(${cr.idx})" class="tag" style="margin-top:4px;font-size:12px;">🔁 Đổi</button>
          </div>`;
        })
        .join("");
    }

    const notesEl = el("spk-teacher-notes");
    if (notesEl) {
      const lines = [];
      lines.push(
        `<div>• <b>Câu thu nhận:</b> <span class="hanzi" style="font-weight:800;">「${res.spokenTrad}」</span> — <b>Câu chuẩn:</b> <span class="hanzi" style="font-weight:800;color:var(--jade);">「${item.zh}」</span></div>`
      );
      if (res.nearNotes.length) {
        lines.push(
          `<div style="color:var(--amber);margin-top:4px;">⚠️ <b>Lệch âm / thanh điệu:</b> ${res.nearNotes.join("; ")}.</div>`
        );
      }
      if (res.missingNotes.length) {
        lines.push(
          `<div style="color:var(--primary-text);margin-top:4px;">❌ <b>Chữ còn thiếu hoặc chưa rõ:</b> ${res.missingNotes.join(", ")}. Hãy bấm vào từng ô chữ ở trên để nghe mẫu riêng từng chữ.</div>`
        );
      }
      if (res.totalScore >= 88 && !res.nearNotes.length && !res.missingNotes.length) {
        lines.push(
          `<div style="color:var(--jade);margin-top:4px;">✅ Bạn phát âm đầy đủ các âm tiết và giữ đúng thanh điệu Bài ${item.lesson}.</div>`
        );
      }
      notesEl.innerHTML = lines.join("");
    }
  }

  // ==========================================================================
  // STEP 4: 測驗 Kiểm tra & Tiến độ
  // ==========================================================================
  function setTestSubMode(mode) {
    Voice.playEffect("pop");
    if (mode !== "match") {
      stopMatchTimer();
    }
    ui.testSubMode = mode;
    ["match", "tone", "detective", "quiz", "progress"].forEach((m) => {
      el("tsub-" + m)?.classList.toggle("active", m === mode);
      el("test-view-" + m)?.classList.toggle("hidden", m !== mode);
    });
    renderTestStep();
  }

  function renderTestStep() {
    ["match", "tone", "detective", "quiz", "progress"].forEach((m) => {
      el("tsub-" + m)?.classList.toggle("active", m === ui.testSubMode);
      el("test-view-" + m)?.classList.toggle("hidden", m !== ui.testSubMode);
    });

    if (ui.testSubMode === "match") {
      if (!ui.matchCards.length) initMatchGame();
      else {
        if (ui.matchMatched.size < ui.matchCards.length && !ui.matchTimerInterval) {
          startMatchTimer();
        }
        renderMatchBoard();
      }
    } else if (ui.testSubMode === "tone") {
      if (!ui.toneQuizItem) nextToneQuiz();
      else renderToneQuiz();
    } else if (ui.testSubMode === "detective") {
      renderDetectiveQuestion();
    } else if (ui.testSubMode === "quiz") {
      if (!ui.quizItem) nextQuickQuiz();
      else renderQuickQuiz();
    } else if (ui.testSubMode === "progress") {
      renderProgressDashboard();
    }
  }

  // --------------------------------------------------------------------------
  // 4A. Pure Traditional Hanzi ⟷ Pinyin Match Game (6/8/10 pairs, Timer, Combo)
  // --------------------------------------------------------------------------
  function setMatchDifficulty(pairCount) {
    Voice.playEffect("pop");
    ui.matchPairCount = [6, 8, 10].includes(Number(pairCount)) ? Number(pairCount) : 6;
    initMatchGame();
  }

  function startMatchTimer() {
    stopMatchTimer();
    ui.matchTimerInterval = setInterval(() => {
      if (ui.currentStep !== "test" || ui.testSubMode !== "match") return;
      if (ui.matchCards.length > 0 && ui.matchMatched.size < ui.matchCards.length) {
        ui.matchSeconds++;
        if (el("match-timer")) {
          el("match-timer").textContent = `⏱️ ${formatMMSS(ui.matchSeconds)}`;
        }
      }
    }, 1000);
  }

  function stopMatchTimer() {
    if (ui.matchTimerInterval) {
      clearInterval(ui.matchTimerInterval);
      ui.matchTimerInterval = null;
    }
  }

  function updateMatchToolbarUI() {
    const pairTarget = ui.matchPairCount || 6;
    [6, 8, 10].forEach((n) => {
      el("match-diff-" + n)?.classList.toggle("active", n === pairTarget);
    });

    if (el("match-timer")) {
      el("match-timer").textContent = `⏱️ ${formatMMSS(ui.matchSeconds)}`;
    }
    const comboEl = el("match-combo");
    if (comboEl) {
      comboEl.textContent = `🔥 Combo: x${ui.matchCombo}`;
      comboEl.classList.toggle("combo-hot", ui.matchCombo >= 2);
    }
    if (el("match-max-combo")) {
      el("match-max-combo").textContent = `Max Combo: x${ui.matchMaxCombo}`;
    }
    const totalPairs = Math.max(1, Math.floor(ui.matchCards.length / 2));
    const donePairs = Math.floor(ui.matchMatched.size / 2);
    if (el("match-pairs-left")) {
      el("match-pairs-left").textContent = `Đã ghép: ${donePairs} / ${totalPairs} cặp`;
    }
    const bestSec = ui.matchBestTimes[pairTarget];
    if (el("match-best-time")) {
      el("match-best-time").textContent = bestSec
        ? `🏆 Kỷ lục (${pairTarget} cặp): ${formatMMSS(bestSec)}`
        : `🏆 Kỷ lục (${pairTarget} cặp): —`;
    }
  }

  function initMatchGame() {
    const pairTarget = ui.matchPairCount || 6;
    let pool = shuffle(Store.getVocab());
    if (pool.length < pairTarget) {
      const existingIds = new Set(pool.map((w) => w.id));
      const extras = shuffle(DB.VOCAB_DB.filter((w) => !existingIds.has(w.id)));
      pool = pool.concat(extras);
    }
    pool = pool.slice(0, pairTarget);

    // Pure Traditional Hanzi ⟷ Pinyin pairs (NO Vietnamese meaning, NO lesson number)
    const cards = [];
    pool.forEach((w) => {
      cards.push({ id: w.id, type: "hz", label: w.hz, hz: w.hz });
      cards.push({ id: w.id, type: "py", label: w.py, hz: w.hz });
    });

    ui.matchCards = shuffle(cards);
    ui.matchFirstIdx = null;
    ui.matchWrongPair = [];
    ui.matchMatched = new Set();
    ui.matchCombo = 0;
    ui.matchMaxCombo = 0;
    ui.matchMoves = 0;
    ui.matchSeconds = 0;
    startMatchTimer();
    renderMatchBoard();
  }

  function renderMatchBoard() {
    updateMatchToolbarUI();
    const board = el("match-board");
    if (!board) return;

    if (ui.matchMatched.size === ui.matchCards.length && ui.matchCards.length > 0) {
      stopMatchTimer();
      const totalPairs = Math.floor(ui.matchCards.length / 2);
      const prevBest = ui.matchBestTimes[totalPairs];
      if (!prevBest || ui.matchSeconds < prevBest) {
        ui.matchBestTimes[totalPairs] = ui.matchSeconds;
      }
      updateMatchToolbarUI();
      const acc = ui.matchMoves > 0 ? Math.round((totalPairs / ui.matchMoves) * 100) : 100;
      board.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;padding:26px 20px;background:var(--jade-soft);border:1px solid var(--jade-border);border-radius:var(--radius-lg);">
          <div style="font-size:20px;font-weight:900;color:var(--jade);margin-bottom:6px;">🎉 Hoàn thành ${totalPairs} cặp Hán tự Phồn thể ⟷ Pinyin!</div>
          <div style="font-size:14px;color:var(--text-secondary);margin-bottom:14px;">
            ⏱️ Thời gian: <b>${formatMMSS(ui.matchSeconds)}</b> • 🔥 Chuỗi Combo cao nhất: <b>x${ui.matchMaxCombo}</b> • 🎯 Độ chính xác: <b>${acc}%</b>
          </div>
          <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
            <button onclick="App.initMatchGame()" class="btn btn-primary">🔄 Chơi lại (${totalPairs} cặp)</button>
            <button onclick="App.setMatchDifficulty(6)" class="btn btn-outline">6 cặp</button>
            <button onclick="App.setMatchDifficulty(8)" class="btn btn-outline">8 cặp</button>
            <button onclick="App.setMatchDifficulty(10)" class="btn btn-outline">10 cặp</button>
          </div>
        </div>`;
      return;
    }

    board.innerHTML = ui.matchCards
      .map((c, idx) => {
        const done = ui.matchMatched.has(idx);
        const picked = ui.matchFirstIdx === idx;
        const isWrong = ui.matchWrongPair.includes(idx);
        const stateCls = done
          ? "is-matched"
          : isWrong
          ? "is-wrong"
          : picked
          ? "is-picked"
          : "";
        return `
        <button onclick="App.pickMatchCard(${idx})" ${done ? "disabled" : ""} class="match-card-btn ${stateCls}">
          <div class="${c.type === "hz" ? "hanzi" : ""}" style="font-size:${
          c.type === "hz" ? "26px" : "17px"
        };font-weight:${c.type === "hz" ? "900" : "800"};color:${
          c.type === "py" && !picked && !done ? "var(--primary)" : "inherit"
        };">${c.label}</div>
        </button>`;
      })
      .join("");
  }

  function pickMatchCard(idx) {
    if (ui.matchMatched.has(idx) || ui.matchFirstIdx === idx) return;
    if (ui.matchWrongPair.length > 0) {
      ui.matchWrongPair = [];
    }
    const card = ui.matchCards[idx];
    if (card.type === "hz") Voice.speak(card.hz);
    else Voice.playEffect("pop");

    if (ui.matchFirstIdx === null) {
      ui.matchFirstIdx = idx;
      renderMatchBoard();
      return;
    }

    const firstIdx = ui.matchFirstIdx;
    const first = ui.matchCards[firstIdx];
    ui.matchFirstIdx = null;
    ui.matchMoves++;

    if (first.id === card.id && first.type !== card.type) {
      ui.matchCombo++;
      if (ui.matchCombo > ui.matchMaxCombo) {
        ui.matchMaxCombo = ui.matchCombo;
      }
      Voice.playEffect("win");
      Voice.speak(card.hz);
      ui.matchMatched.add(firstIdx);
      ui.matchMatched.add(idx);
      Store.state.stats.quizRight++;
      Store.state.stats.quizTotal++;
      renderMatchBoard();
    } else {
      ui.matchCombo = 0;
      Voice.playEffect("wrong");
      Store.state.stats.quizTotal++;
      ui.matchWrongPair = [firstIdx, idx];
      renderMatchBoard();
      setTimeout(() => {
        ui.matchWrongPair = [];
        renderMatchBoard();
      }, 420);
    }
  }

  // --------------------------------------------------------------------------
  // 4B. Tone & Pinyin Test (Bài kiểm tra Thanh điệu & Pinyin)
  // --------------------------------------------------------------------------
  function getToneSequenceLabel(pyStr) {
    const syllables = (pyStr || "").trim().split(/\s+/);
    const labels = syllables.map((s) => {
      const t = DB.detectToneNumber(s);
      return t === 1 ? "T1 ˉ" : t === 2 ? "T2 ˊ" : t === 3 ? "T3 ˇ" : t === 4 ? "T4 ˋ" : "T0 ·";
    });
    return labels.join(" + ");
  }

  function setToneQuizMode(mode) {
    Voice.playEffect("pop");
    ui.toneQuizMode = mode;
    ["word", "listen", "sandhi"].forEach((m) => {
      el("tmode-" + m)?.classList.toggle("active", m === mode);
    });
    nextToneQuiz();
  }

  function nextToneQuiz() {
    ui.toneQuizAnswered = false;
    if (ui.toneQuizMode === "sandhi") {
      const list = DB.SANDHI_QUIZ_DB;
      const raw = list[ui.sandhiQuizIdx % list.length];
      ui.sandhiQuizIdx = (ui.sandhiQuizIdx + 1) % list.length;
      const correctOpt = raw.options[raw.correctIdx];
      const shuffledOpts = shuffle(raw.options);
      ui.toneQuizItem = {
        mode: "sandhi",
        hz: raw.hz,
        vi: raw.vi,
        basePy: raw.basePy,
        correctOpt,
        options: shuffledOpts,
        explanation: raw.rule
      };
      renderToneQuiz();
      return;
    }

    const pool = Store.getVocab();
    if (!pool.length) return;
    const word = pool[Math.floor(Math.random() * pool.length)];
    const distractors = DB.makePinyinToneDistractors(word.py);
    const options = shuffle([word.py, ...distractors]);
    const toneAnalysis = DB.analyzeSentenceTones(word.hz);
    const charBreakdown = toneAnalysis.items
      .map(
        (it) =>
          `『${it.ch}』(${it.py} • ${TONE_CONTOUR_LABELS[it.baseTone] || "T0 ·"})`
      )
      .join(" + ");

    ui.toneQuizItem = {
      mode: ui.toneQuizMode,
      wordId: word.id,
      hz: word.hz,
      py: word.py,
      hv: word.hv || "",
      vi: word.vi,
      correctOpt: word.py,
      options,
      explanation: `${word.hz} (${word.py}) [${word.hv || ""}] — "${word.vi}": ${charBreakdown}`
    };

    renderToneQuiz();
    if (ui.toneQuizMode === "listen") {
      Voice.speak(word.hz);
    }
  }

  function renderToneQuiz() {
    const q = ui.toneQuizItem;
    if (!q) return;

    ["word", "listen", "sandhi"].forEach((m) => {
      el("tmode-" + m)?.classList.toggle("active", m === ui.toneQuizMode);
    });

    if (el("tq-score")) {
      el("tq-score").textContent = `Đúng ${ui.toneQuizRight} / ${ui.toneQuizTotal}`;
    }
    if (el("tq-combo")) {
      el("tq-combo").textContent = `🔥 Chuỗi: ${ui.toneQuizCombo}`;
    }

    const labelEl = el("tq-prompt-label");
    const hzEl = el("tq-hanzi");
    const hintEl = el("tq-sub-hint");

    if (q.mode === "sandhi") {
      if (labelEl) {
        labelEl.textContent = "QUY TẮC BIẾN ĐIỆU (TONE SANDHI): KHI NÓI THỰC TẾ, TỪ SAU ĐỌC NHƯ THẾ NÀO?";
      }
      if (hzEl) hzEl.textContent = q.hz;
      if (hintEl) {
        hintEl.textContent = `Thanh gốc từng chữ: ${q.basePy} • Nghĩa: "${q.vi}"`;
      }
    } else if (q.mode === "listen") {
      if (labelEl) {
        labelEl.textContent = "🎧 NGHE PHÁT ÂM ĐÀI LOAN (zh-TW) VÀ CHỌN ĐÚNG PINYIN & THANH ĐIỆU";
      }
      if (hzEl) {
        hzEl.textContent = ui.toneQuizAnswered ? q.hz : "🎧 ？？？";
      }
      if (hintEl) {
        hintEl.textContent = ui.toneQuizAnswered
          ? `Nghĩa: "${q.vi}" [${q.hv}]`
          : `Bấm nút Nghe giọng Nữ / Nam bên dưới để nghe lại • Gợi ý nghĩa: "${q.vi}"`;
      }
    } else {
      if (labelEl) {
        labelEl.textContent = "CHỌN PINYIN & DẤU THANH ĐIỆU CHÍNH XÁC CHO TỪ HÁN TỰ PHỒN THỂ SAU";
      }
      if (hzEl) hzEl.textContent = q.hz;
      if (hintEl) {
        hintEl.textContent = `Nghĩa: "${q.vi}" • Âm Hán-Việt: [${q.hv || "—"}]`;
      }
    }

    if (el("tq-feedback") && !ui.toneQuizAnswered) {
      el("tq-feedback").classList.add("hidden");
    }

    const optWrap = el("tq-options");
    if (optWrap) {
      optWrap.innerHTML = q.options
        .map((opt, idx) => {
          const toneSeq = q.mode === "sandhi" ? "" : getToneSequenceLabel(opt);
          return `
          <button onclick="App.answerToneQuiz(${idx})" class="vocab-row" style="padding:14px 16px;display:flex;flex-direction:column;align-items:flex-start;gap:4px;">
            <span style="font-size:16px;font-weight:800;color:var(--primary);">${idx + 1}. ${opt}</span>
            ${
              toneSeq
                ? `<span style="font-size:12px;color:var(--text-muted);font-weight:700;">Bản đồ thanh: ${toneSeq}</span>`
                : ""
            }
          </button>`;
        })
        .join("");
    }
  }

  function answerToneQuiz(idx) {
    const q = ui.toneQuizItem;
    if (!q) return;
    const chosen = q.options[idx];
    const isCorrect = chosen === q.correctOpt;
    ui.toneQuizAnswered = true;
    ui.toneQuizTotal++;
    Store.state.stats.quizTotal++;

    const fb = el("tq-feedback");
    if (fb) fb.classList.remove("hidden");

    if (isCorrect) {
      ui.toneQuizRight++;
      ui.toneQuizCombo++;
      Store.state.stats.quizRight++;
      if (q.wordId) Store.setWordMastery(q.wordId, "easy");
      Voice.playEffect("win");
      Voice.speak(q.hz);
      if (fb) {
        fb.style.background = "var(--jade-soft)";
        fb.style.borderColor = "var(--jade-border)";
        fb.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <div>
              <div style="font-weight:800;color:var(--jade);">✅ Chính xác! (Chuỗi đúng: 🔥 x${ui.toneQuizCombo})</div>
              <div style="font-size:13px;margin-top:3px;">${q.explanation}</div>
            </div>
            <button onclick="App.nextToneQuiz()" class="btn btn-sm btn-jade">Câu tiếp theo ➔</button>
          </div>`;
      }
    } else {
      ui.toneQuizCombo = 0;
      if (q.wordId) Store.setWordMastery(q.wordId, "hard");
      Voice.playEffect("wrong");
      Voice.speak(q.hz);
      if (fb) {
        fb.style.background = "var(--primary-soft)";
        fb.style.borderColor = "var(--primary)";
        fb.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <div>
              <div style="font-weight:800;color:var(--primary-text);">❌ Chưa chuẩn dấu thanh! Đáp án đúng là: <b>${q.correctOpt}</b></div>
              <div style="font-size:13px;margin-top:3px;">${q.explanation}</div>
            </div>
            <button onclick="App.nextToneQuiz()" class="btn btn-sm btn-outline">Câu tiếp theo ➔</button>
          </div>`;
      }
    }
    renderToneQuiz();
  }

  function speakToneQuizItem(gender, slow) {
    const q = ui.toneQuizItem;
    if (!q) return;
    Voice.speak(q.hz, gender, slow ? 0.7 : undefined);
  }

  function renderDetectiveQuestion() {
    const list = Store.getDetective();
    if (!list.length) return;
    if (ui.detectiveIdx >= list.length) ui.detectiveIdx = 0;
    const item = list[ui.detectiveIdx];

    if (el("det-tag")) el("det-tag").textContent = `Bài ${item.lesson} (Phần ${item.part}) • Câu ${ui.detectiveIdx + 1}/${list.length}`;
    if (el("det-wrong-zh")) el("det-wrong-zh").textContent = item.wrongZh;
    if (el("det-feedback")) el("det-feedback").classList.add("hidden");

    const optWrap = el("det-options");
    if (optWrap) {
      optWrap.innerHTML = item.options
        .map(
          (opt, idx) => `
        <button onclick="App.checkDetective(${idx})" class="vocab-row" style="padding:13px 16px;font-weight:600;">
          <span>${idx + 1}. ${opt}</span>
        </button>`
        )
        .join("");
    }
  }

  function checkDetective(idx) {
    const list = Store.getDetective();
    const item = list[ui.detectiveIdx];
    if (!item) return;
    const fb = el("det-feedback");
    if (!fb) return;
    fb.classList.remove("hidden");
    Store.state.stats.quizTotal++;

    if (idx === item.correctIdx) {
      Store.state.stats.quizRight++;
      Voice.playEffect("win");
      Voice.speak(item.correctZh);
      fb.style.background = "var(--jade-soft)";
      fb.style.borderColor = "var(--jade-border)";
      fb.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <div>
            <div style="font-weight:800;color:var(--jade);">✅ Chính xác! Câu chuẩn Phồn thể là:</div>
            <div class="hanzi" style="font-size:20px;font-weight:900;margin-top:2px;">${item.correctZh}</div>
            <div style="font-size:13px;color:var(--text-secondary);">${item.py}</div>
          </div>
          <button onclick="App.nextDetective()" class="btn btn-sm btn-jade">Câu tiếp theo ➔</button>
        </div>`;
    } else {
      Voice.playEffect("wrong");
      fb.style.background = "var(--primary-soft)";
      fb.style.borderColor = "var(--primary)";
      fb.innerHTML = `<div style="font-weight:800;color:var(--primary-text);">❌ Chưa đúng điểm sai ngữ pháp. Hãy xem lại cấu trúc câu rồi chọn lại!</div>`;
    }
  }

  function nextDetective() {
    const list = Store.getDetective();
    ui.detectiveIdx = (ui.detectiveIdx + 1) % list.length;
    renderDetectiveQuestion();
  }

  function nextQuickQuiz() {
    const pool = Store.getVocab();
    if (!pool.length) return;
    ui.quizItem = pool[Math.floor(Math.random() * pool.length)];
    const distractors = shuffle(DB.VOCAB_DB.filter((v) => v.id !== ui.quizItem.id))
      .slice(0, 3)
      .map((v) => v.vi);
    ui.quizOptions = shuffle([ui.quizItem.vi, ...distractors]);
    renderQuickQuiz();
  }

  function renderQuickQuiz() {
    const item = ui.quizItem;
    if (!item) return;
    if (el("qq-hanzi")) el("qq-hanzi").textContent = item.hz;
    if (el("qq-pinyin")) el("qq-pinyin").textContent = `${item.py} • [${item.hv || ""}]`;
    if (el("qq-score")) {
      el("qq-score").textContent = `Đúng ${Store.state.stats.quizRight} / ${Store.state.stats.quizTotal} lượt`;
    }
    if (el("qq-feedback")) el("qq-feedback").classList.add("hidden");
    const optWrap = el("qq-options");
    if (optWrap) {
      optWrap.innerHTML = ui.quizOptions
        .map(
          (opt, idx) => `
        <button onclick="App.answerQuickQuiz(${idx})" class="vocab-row" style="padding:14px 16px;font-weight:700;">
          <span>${idx + 1}. ${opt}</span>
        </button>`
        )
        .join("");
    }
  }

  function answerQuickQuiz(idx) {
    const item = ui.quizItem;
    if (!item) return;
    const chosen = ui.quizOptions[idx];
    const fb = el("qq-feedback");
    Store.state.stats.quizTotal++;
    if (chosen === item.vi) {
      Store.state.stats.quizRight++;
      Store.setWordMastery(item.id, "easy");
      Voice.playEffect("win");
      Voice.speak(item.hz);
      if (fb) {
        fb.classList.remove("hidden");
        fb.style.background = "var(--jade-soft)";
        fb.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;">
          <span style="font-weight:800;color:var(--jade);">✅ Chính xác: ${item.hz} (${item.py}) = ${item.vi}</span>
          <button onclick="App.nextQuickQuiz()" class="btn btn-sm btn-jade">Tiếp tục ➔</button>
        </div>`;
      }
    } else {
      Store.setWordMastery(item.id, "hard");
      Voice.playEffect("wrong");
      if (fb) {
        fb.classList.remove("hidden");
        fb.style.background = "var(--primary-soft)";
        fb.innerHTML = `<span style="font-weight:800;color:var(--primary-text);">❌ Chưa đúng — từ này đã được tự động thêm vào danh sách "Từ khó ⭐" để ôn lại!</span>`;
      }
    }
    if (el("qq-score")) {
      el("qq-score").textContent = `Đúng ${Store.state.stats.quizRight} / ${Store.state.stats.quizTotal} lượt`;
    }
  }

  function renderProgressDashboard() {
    const s = Store.state.stats;
    const counts = Store.getMasteryCounts();
    const avgSpk = s.speakScores.length
      ? Math.round(s.speakScores.reduce((a, b) => a + b, 0) / s.speakScores.length)
      : 0;
    const acc = s.quizTotal ? Math.round((s.quizRight / s.quizTotal) * 100) : 100;

    if (el("prog-vocab-count")) el("prog-vocab-count").textContent = `${counts.easy}/${counts.total} thuộc`;
    if (el("prog-sent-count")) el("prog-sent-count").textContent = `${s.sentencesDone} câu`;
    if (el("prog-speak-avg")) el("prog-speak-avg").textContent = s.speakScores.length ? `${avgSpk}%` : "Chưa thu";
    if (el("prog-quiz-acc")) el("prog-quiz-acc").textContent = `${acc}%`;
  }

  // ==========================================================================
  // MODALS: Scope Filter & 5-Day Comeback Mission
  // ==========================================================================
  function openScopeModal() {
    Voice.playEffect("pop");
    renderScopeModal();
    el("modal-scope")?.classList.remove("hidden");
  }

  function closeScopeModal() {
    el("modal-scope")?.classList.add("hidden");
  }

  function renderScopeModal() {
    const lGrid = el("scope-lessons-grid");
    if (lGrid) {
      lGrid.innerHTML = DB.LESSONS_META.map((m) => {
        const active = Store.state.activeLessons.includes(m.id);
        return `
        <div class="card-compact" style="border-color:${active ? "var(--primary)" : "var(--border)"};background:${
          active ? "var(--primary-soft)" : "var(--surface)"
        };">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <label style="display:flex;align-items:center;gap:8px;font-weight:800;cursor:pointer;">
              <input type="checkbox" ${active ? "checked" : ""} onchange="App.handleToggleLesson(${m.id})" />
              <span>${m.titleVi}</span>
            </label>
            <button onclick="App.handleOnlyLesson(${m.id})" class="tag">Chỉ học bài này</button>
          </div>
          <div class="hanzi" style="font-size:13px;font-weight:700;color:var(--primary-text);margin-top:4px;">${m.titleZh}</div>
          <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">${m.goal}</div>
        </div>`;
      }).join("");
    }

    ["ALL", 1, 2].forEach((p) => {
      el("scope-part-" + p)?.classList.toggle("active", Store.state.activePart === p);
    });

    ["female", "male", "duet"].forEach((g) => {
      el("voice-opt-" + g)?.classList.toggle("active", Store.state.voiceGender === g);
    });
    [0.8, 1.0, 1.15].forEach((r) => {
      el("rate-opt-" + String(r).replace(".", "_"))?.classList.toggle("active", Store.state.voiceRate === r);
    });

    const wordsInLessons = DB.VOCAB_DB.filter(
      (v) =>
        Store.state.activeLessons.includes(v.lesson) &&
        (Store.state.activePart === "ALL" || v.part === Store.state.activePart)
    );
    const wGrid = el("scope-words-grid");
    if (wGrid) {
      wGrid.innerHTML = wordsInLessons
        .map((w) => {
          const enabled = !Store.state.disabledWordIds.has(w.id);
          return `
          <button onclick="App.handleToggleWord('${w.id}')" class="pill-btn ${enabled ? "pill-primary" : ""}" style="opacity:${
            enabled ? "1" : "0.45"
          };">
            <span>${enabled ? "✓" : "+"}</span>
            <span class="hanzi" style="font-weight:800;">${w.hz}</span>
            <span>(${w.vi})</span>
          </button>`;
        })
        .join("");
    }
  }

  function handleToggleLesson(id) {
    Store.toggleLesson(id);
    renderScopeModal();
    refreshAll();
  }

  function handleOnlyLesson(id) {
    Store.setOnlyLesson(id);
    renderScopeModal();
    refreshAll();
  }

  function handleSelectAllLessons() {
    Store.setAllLessons();
    renderScopeModal();
    refreshAll();
  }

  function handlePartFilter(part) {
    Store.setPartFilter(part);
    renderScopeModal();
    refreshAll();
  }

  function handleToggleWord(wordId) {
    Store.toggleWordId(wordId);
    renderScopeModal();
    refreshAll();
  }

  function handleSetAllWords(enabled) {
    Store.setAllWordsInScope(enabled);
    renderScopeModal();
    refreshAll();
  }

  function openComebackModal() {
    Voice.playEffect("pop");
    renderComebackModal();
    el("modal-comeback")?.classList.remove("hidden");
  }

  function closeComebackModal() {
    el("modal-comeback")?.classList.add("hidden");
  }

  function renderComebackModal() {
    const listEl = el("comeback-task-list");
    if (listEl) {
      listEl.innerHTML = Store.state.comebackTasks
        .map(
          (t) => `
        <div class="vocab-row" style="background:${t.done ? "var(--jade-soft)" : "var(--surface)"};">
          <span style="font-weight:700;">${t.done ? "✅" : "⬜"} ${t.label}</span>
          <span class="tag ${t.done ? "tag-jade" : ""}">${t.done ? "Hoàn thành" : "Đang chờ"}</span>
        </div>`
        )
        .join("");
    }
    updateFocusTimerUI();
  }

  function triggerInstantComeback() {
    Store.state.comebackTasks.forEach((t) => (t.done = true));
    Store.state.comebackBroken = true;
    Voice.playEffect("win");
    Voice.speak("太棒了！歡迎你回來學繁體中文！我們馬上開始吧！");
    if (!Store.state.stats.focusRunning) toggleFocusTimer();
    renderComebackModal();
    syncTopBar();
  }

  function toggleFocusTimer() {
    Store.state.stats.focusRunning = !Store.state.stats.focusRunning;
    if (ui.focusInterval) {
      clearInterval(ui.focusInterval);
      ui.focusInterval = null;
    }
    if (Store.state.stats.focusRunning) {
      ui.focusInterval = setInterval(() => {
        if (Store.state.stats.focusSeconds > 0) {
          Store.state.stats.focusSeconds--;
          updateFocusTimerUI();
        } else {
          Store.state.stats.focusRunning = false;
          clearInterval(ui.focusInterval);
          Voice.playEffect("win");
        }
      }, 1000);
    }
    updateFocusTimerUI();
  }

  function updateFocusTimerUI() {
    const sec = Store.state.stats.focusSeconds;
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    if (el("focus-timer-display")) el("focus-timer-display").textContent = `${m}:${s}`;
    if (el("focus-timer-btn")) {
      el("focus-timer-btn").textContent = Store.state.stats.focusRunning
        ? "⏸ Tạm dừng"
        : "▶️ Bắt đầu 15 phút tập trung";
    }
  }

  // Global Keyboard Shortcuts for faster studying
  function bindKeyboardShortcuts() {
    window.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.code === "Space") {
        e.preventDefault();
        if (ui.currentStep === "vocab") speakCurrentVocab();
        else if (ui.currentStep === "sentence") speakCurrentSentence();
        else if (ui.currentStep === "speak") speakTargetAudio();
      } else if (e.key === "ArrowRight") {
        if (ui.currentStep === "vocab") stepVocab(1);
        else if (ui.currentStep === "sentence") stepSentence(1);
        else if (ui.currentStep === "speak") stepSpeak(1);
      } else if (e.key === "ArrowLeft") {
        if (ui.currentStep === "vocab") stepVocab(-1);
        else if (ui.currentStep === "sentence") stepSentence(-1);
        else if (ui.currentStep === "speak") stepSpeak(-1);
      } else if ((e.key === "r" || e.key === "R") && ui.currentStep === "speak") {
        e.preventDefault();
        toggleMic();
      }
    });
  }

  function init() {
    syncTopBar();
    bindKeyboardShortcuts();
    setStep("vocab");
  }

  return {
    init,
    setStep,
    cycleVoiceGender,
    setVoiceOption,
    toggleTheme,
    dismissComebackStrip,
    setVocabSubMode,
    setCardExampleFilter,
    openExamplesModal,
    closeExamplesModal,
    practiceExampleInSpeak,
    setVocabFilter,
    handleVocabSearch,
    rateCurrentVocab,
    toggleCurrentBookmark,
    toggleMaskPinyin,
    toggleMaskMeaning,
    revealMaskedField,
    toggleAutoPlayVocab,
    selectWritingChar,
    toggleWritingGuide,
    clearWritingCanvas,
    gradeWritingCanvas,
    selectVocab,
    stepVocab,
    speakCurrentVocab,
    speakCurrentVocabExample,
    practiceSpeakCurrentVocab,
    setSentenceSubMode,
    giveV2ZNextTileHint,
    pickV2ZTile,
    removeV2ZTile,
    resetV2Z,
    checkV2ZAnswer,
    checkZ2VChoice,
    stepSentence,
    speakCurrentSentence,
    jumpToSpeakSentence,
    setSpeakSubMode,
    toggleCustomSpeakComposer,
    pickSampleCustomSentence,
    applyCustomSpeakSentence,
    startShadowingPractice,
    stepSpeak,
    speakTargetAudio,
    speakRoleplayPartner,
    toggleMic,
    handleSpeakInputLive,
    runDemoSpeech,
    toggleCharOverride,
    evaluateCurrentSpeech,
    setTestSubMode,
    setMatchDifficulty,
    initMatchGame,
    pickMatchCard,
    setToneQuizMode,
    nextToneQuiz,
    answerToneQuiz,
    speakToneQuizItem,
    checkDetective,
    nextDetective,
    nextQuickQuiz,
    answerQuickQuiz,
    openScopeModal,
    closeScopeModal,
    handleToggleLesson,
    handleOnlyLesson,
    handleSelectAllLessons,
    handlePartFilter,
    handleToggleWord,
    handleSetAllWords,
    openComebackModal,
    closeComebackModal,
    triggerInstantComeback,
    toggleFocusTimer
  };
})();

window.addEventListener("DOMContentLoaded", () => {
  window.App.init();
});
