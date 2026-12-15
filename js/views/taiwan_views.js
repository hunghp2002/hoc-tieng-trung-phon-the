/**
 * ============================================================================
 * VIEW MODULE: TAIWAN DIARY NEW STUDIOS (zh.taiwandiary.vn INSPIRED)
 * - View A ("pinyin"):    Bài giảng Phát âm Pinyin & Chú âm Đài Loan (ㄅㄆㄇㄈ)
 * - View B ("translate"): Dịch văn bản & Đọc Ruby Pinyin / Chú âm 1:1
 * - View C ("shadowing"): Video Shadowing Đài Bắc & Tự dán link YouTube tạo bài học
 * - View D ("community"): Cộng đồng, Thử thách dịch câu, Bảng xếp hạng & Blog TOCFL 2026
 * ============================================================================
 */
window.TaiwanViews = (function () {
  "use strict";

  const DB = window.PlatformDB;
  const TW = window.TaiwanFeaturesDB;
  const Store = window.AppStore;
  const Voice = window.VoiceService;
  const Speech = window.SpeechService;

  const st = {
    // 1. Pinyin & Zhuyin Studio state
    pyDisplay: "both", // "pinyin" | "both" | "zhuyin"
    pyClassroom: false,
    pySection: "all", // "all" | "1" | "2" | "3" | "4" | "5" | "6"
    pyMatrixGroup: "all",
    pySelectedSyl: "ma",
    pySynthInit: "j",
    pySynthFinal: "ü",
    pySynthTone: 1,
    pyQuizIdx: 0,
    pyQuizPicked: null,
    pyQuizScore: 0,

    // 2. Text Translator & Ruby Pinyin Reader state
    trDir: "zh-vi", // "zh-vi" | "vi-zh"
    trInput: "不好意思，我要一杯大杯的珍珠奶茶，微糖少冰，外帶！發票幫我刷載具，謝謝。",
    trOutput: "",
    trRubyText: "",
    trShowZy: true,
    trLoading: false,
    trSelectedTokenIdx: 0,
    trInitialized: false,

    // 3. Video Shadowing Hub state
    vidFilter: "all",
    vidActiveId: "vid_bubble_tea",
    vidLineIdx: 0,
    vidRuby: true,
    vidShowZy: true,
    vidMaskHanzi: false,
    vidLoopOne: false,
    vidRate: 1.0,
    vidPlayingAll: false,
    vidShowCreator: false,
    vidEval: null,
    vidLiveSpoken: "",
    vidStatus: "",

    // 4. Community, Leaderboard & TOCFL 2026 Blog state
    comTab: "forum", // "forum" | "leaderboard" | "blog"
    comCategory: "all",
    comChalIdx: 0,
    comChalInput: "",
    comChalFeedback: "",
    comShowPostForm: false,
    comRankMode: "xp", // "xp" | "tocfl"
    blogCat: "all",
    blogActiveId: ""
  };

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

  function fmt(zh) {
    return DB.formatScript(zh || "", Store.state.scriptMode);
  }

  function rerender() {
    if (window.App && typeof window.App.renderCurrentView === "function") {
      window.App.renderCurrentView();
    }
  }

  function buildRubySentenceHTML(zhText, showPy, showZy, maskHanzi, clickableTokens) {
    const segs = TW.segmentChineseText(fmt(zhText || ""));
    return segs
      .map((tok, tIdx) => {
        if (!tok.isHanzi) {
          return `<span class="ruby-punct">${esc(tok.text)}</span>`;
        }
        const inner = tok.charRubies
          .map((cr) => {
            const top = [showPy ? cr.py : "", showZy ? cr.zy : ""].filter(Boolean).join(" · ");
            const hzDisp = maskHanzi ? "▢" : cr.ch;
            return `<ruby class="tw-ruby">${esc(hzDisp)}<rt>${esc(top)}</rt></ruby>`;
          })
          .join("");
        if (clickableTokens) {
          const isSel = tIdx === st.trSelectedTokenIdx;
          return `<span onclick="TaiwanViews.selectTranslatedToken(${tIdx})" class="tw-seg-token ${isSel ? "active" : ""}" title="${esc(tok.py)} • ${esc(tok.vi || "Bấm để nghe & tra từ")}">${inner}</span>`;
        }
        return `<span class="tw-seg-plain" onclick="VoiceService.speak('${escJs(tok.trad)}')" title="Bấm nghe: ${esc(tok.py)}">${inner}</span>`;
      })
      .join("");
  }

  // ==========================================================================
  // VIEW A: BÀI GIẢNG PHÁT ÂM PINYIN & CHÚ ÂM ĐÀI LOAN (ㄅㄆㄇㄈ)
  // ==========================================================================
  function renderPhoneticLabel(py, zy) {
    if (st.pyDisplay === "pinyin") return `<span class="py-lbl">${esc(py)}</span>`;
    if (st.pyDisplay === "zhuyin") return `<span class="zy-lbl hanzi">${esc(zy)}</span>`;
    return `<span class="py-lbl">${esc(py)}</span> <span class="zy-lbl hanzi">${esc(zy)}</span>`;
  }

  function renderPinyinStudio(main) {
    const fourTones = TW.getFourTonesForSyllable(st.pySelectedSyl);
    const synth = TW.synthesizePinyinSyllable(st.pySynthInit, st.pySynthFinal, st.pySynthTone);
    const quizItem = TW.CONFUSABLE_PAIRS_QUIZ[st.pyQuizIdx % TW.CONFUSABLE_PAIRS_QUIZ.length];

    const matrixGroups = [
      ["all", "Tất cả (~404 âm)"],
      ["bpmf", "b · p · m · f"],
      ["dtnl", "d · t · n · l"],
      ["gkh", "g · k · h"],
      ["jqx", "j · q · x"],
      ["zhchshr", "zh · ch · sh · r"],
      ["zcs", "z · c · s"],
      ["yw0", "y · w · Không thanh mẫu"]
    ];

    const groupFilterMap = {
      bpmf: ["b", "p", "m", "f"],
      dtnl: ["d", "t", "n", "l"],
      gkh: ["g", "k", "h"],
      jqx: ["j", "q", "x"],
      zhchshr: ["zh", "ch", "sh", "r"],
      zcs: ["z", "c", "s"],
      yw0: ["y", "w", "∅"]
    };

    const visibleRows =
      st.pyMatrixGroup === "all"
        ? TW.PINYIN_MATRIX_ROWS
        : TW.PINYIN_MATRIX_ROWS.filter((r) => (groupFilterMap[st.pyMatrixGroup] || []).includes(r[0]));

    const showSec = (n) => st.pySection === "all" || st.pySection === String(n);

    main.innerHTML = `
      <div class="${st.pyClassroom ? "classroom-zoom" : ""}">
        <div class="page-header">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
              <span class="tag tag-primary">BÀI GIẢNG TIẾT 1 · NHẬP MÔN PHÁT ÂM ĐÀI LOAN</span>
              <span class="tag tag-jade">Chuẩn Quốc Ngữ Đài Bắc (國語 · ㄅㄆㄇㄈ)</span>
            </div>
            <h1>ㄅ Bài Giảng Phát Âm Pinyin &amp; Chú Âm Đài Loan (ㄅㄆㄇㄈ)</h1>
            <p>Thiết kế theo trình tự giảng dạy trên lớp: Cấu tạo âm tiết, đồ thị 4 thanh điệu &amp; biến điệu, 21 thanh mẫu theo khẩu hình, 36 vận mẫu, bảng ghép ~404 âm tiết và máy ghép âm tương tác.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <div class="segmented">
              <button onclick="TaiwanViews.setPyDisplay('pinyin')" class="seg-btn ${st.pyDisplay === "pinyin" ? "active" : ""}">Pinyin</button>
              <button onclick="TaiwanViews.setPyDisplay('both')" class="seg-btn ${st.pyDisplay === "both" ? "active" : ""}">Song song</button>
              <button onclick="TaiwanViews.setPyDisplay('zhuyin')" class="seg-btn ${st.pyDisplay === "zhuyin" ? "active" : ""}">ㄅㄆㄇㄈ</button>
            </div>
            <button onclick="TaiwanViews.togglePyClassroom()" class="btn btn-sm ${st.pyClassroom ? "btn-primary" : "btn-outline"}">
              🖥️ ${st.pyClassroom ? "Đang Trình chiếu Lớp học" : "Trình chiếu Lớp học"}
            </button>
          </div>
        </div>

        <!-- Section Filter Strip -->
        <div class="practice-tabs" style="margin-bottom:18px;">
          ${[
            ["all", "📚 Toàn bộ bài giảng"],
            ["1", "1. Cấu tạo âm"],
            ["2", "2. 4 Thanh điệu & Biến điệu"],
            ["3", "3. 21 Thanh mẫu"],
            ["4", "4. 36 Vận mẫu & 37 Chú âm"],
            ["5", "5. Bảng ghép 404 âm"],
            ["6", "6. Máy ghép âm & Luyện nghe"]
          ]
            .map(
              ([id, lbl]) =>
                `<button onclick="TaiwanViews.setPySection('${id}')" class="ptab ${st.pySection === id ? "active" : ""}">${lbl}</button>`
            )
            .join("")}
        </div>

        ${
          showSec(1)
            ? `
        <!-- PHẦN 1: CẤU TẠO ÂM TIẾT -->
        <section class="card" style="margin-bottom:18px;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <h2 style="font-size:17px;font-weight:800;">Phần 1: Cấu tạo 1 âm tiết tiếng Trung (30 giây dễ hiểu)</h2>
            <span class="tag tag-ocean">Thanh mẫu + Vận mẫu + Thanh điệu</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px;align-items:stretch;">
            <div class="card-compact" style="text-align:center;background:var(--bg-subtle);">
              <div style="font-size:12px;font-weight:800;color:var(--text-muted);">1. THANH MẪU (PHỤ ÂM ĐẦU)</div>
              <div style="font-size:28px;font-weight:900;color:var(--primary);margin:6px 0;">m <span class="hanzi" style="font-size:22px;color:var(--ocean);">ㄇ</span></div>
              <div style="font-size:12.5px;color:var(--text-secondary);">21 phụ âm mở đầu</div>
            </div>
            <div class="card-compact" style="text-align:center;background:var(--bg-subtle);">
              <div style="font-size:12px;font-weight:800;color:var(--text-muted);">2. VẬN MẪU (VẦN)</div>
              <div style="font-size:28px;font-weight:900;color:var(--jade);margin:6px 0;">a <span class="hanzi" style="font-size:22px;color:var(--ocean);">ㄚ</span></div>
              <div style="font-size:12.5px;color:var(--text-secondary);">36 nguyên âm &amp; vần</div>
            </div>
            <div class="card-compact" style="text-align:center;background:var(--bg-subtle);">
              <div style="font-size:12px;font-weight:800;color:var(--text-muted);">3. THANH ĐIỆU (CAO ĐỘ)</div>
              <div style="font-size:26px;font-weight:900;color:var(--amber);margin:6px 0;">ˉ (55)</div>
              <div style="font-size:12.5px;color:var(--text-secondary);">4 thanh chính + thanh nhẹ</div>
            </div>
            <div class="card-compact" style="text-align:center;background:var(--primary-soft);border-color:var(--primary);">
              <div style="font-size:12px;font-weight:800;color:var(--primary-text);">KẾT QUẢ GHÉP ÂM</div>
              <div style="font-size:26px;font-weight:900;margin:4px 0;">
                <span class="hanzi" style="font-size:32px;color:var(--primary);">媽</span> mā <span class="hanzi" style="font-size:20px;color:var(--ocean);">ㄇㄚ</span>
              </div>
              <div style="display:flex;justify-content:center;gap:6px;margin-top:6px;">
                <button onclick="VoiceService.speak('媽')" class="tag tag-primary">🔊 1.0x</button>
                <button onclick="VoiceService.speak('媽', null, 0.75)" class="tag tag-amber">🐢 0.75x</button>
              </div>
            </div>
          </div>
        </section>`
            : ""
        }

        ${
          showSec(2)
            ? `
        <!-- PHẦN 2: 4 THANH ĐIỆU & 4 QUY TẮC BIẾN ĐIỆU -->
        <section class="card" style="margin-bottom:18px;">
          <h2 style="font-size:17px;font-weight:800;margin-bottom:4px;">Phần 2: 4 Thanh điệu, Hình dáng Cao độ (5 bậc) &amp; Quy tắc Biến điệu</h2>
          <p style="font-size:13px;color:var(--text-secondary);margin-bottom:14px;">Nhìn đường nét cao độ 1–5 và bấm nghe chuẩn 1.0x hoặc chậm 0.75x để đọc đúng giọng Đài Bắc ngay từ đầu.</p>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-bottom:16px;">
            ${[
              { name: "Thanh 1 (Âm bình)", pitch: "55", desc: "Cao đều, phẳng ngang ở mức 5", path: "M 12 18 L 128 18", color: "#dc2626", hz: "媽", py: "mā", zy: "ㄇㄚ", vi: "mẹ" },
              { name: "Thanh 2 (Dương bình)", pitch: "35", desc: "Vút dứt khoát từ bậc 3 lên 5 (như hỏi 'hả?')", path: "M 12 46 L 128 16", color: "#0284c7", hz: "麻", py: "má", zy: "ㄇㄚˊ", vi: "cây gai, tê" },
              { name: "Thanh 3 (Thượng thanh)", pitch: "214", desc: "Trầm xuống đáy 2→1 rồi nhấc nhẹ lên 4", path: "M 12 52 Q 58 76 128 32", color: "#059669", hz: "馬", py: "mǎ", zy: "ㄇㄚˇ", vi: "con ngựa" },
              { name: "Thanh 4 (Khứ thanh)", pitch: "51", desc: "Rơi nhanh, mạnh và dứt khoát từ 5 xuống 1", path: "M 12 16 L 128 70", color: "#d97706", hz: "罵", py: "mà", zy: "ㄇㄚˋ", vi: "la mắng" }
            ]
              .map(
                (t) => `
              <div class="card-compact" style="display:flex;flex-direction:column;gap:8px;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <strong style="font-size:14px;">${esc(t.name)}</strong>
                  <span class="tag" style="font-weight:900;color:${t.color};">${t.pitch}</span>
                </div>
                <svg viewBox="0 0 140 84" style="width:100%;height:64px;background:var(--bg-subtle);border-radius:8px;">
                  <line x1="10" y1="18" x2="130" y2="18" stroke="currentColor" stroke-opacity="0.12" stroke-dasharray="3,3" />
                  <line x1="10" y1="44" x2="130" y2="44" stroke="currentColor" stroke-opacity="0.12" stroke-dasharray="3,3" />
                  <line x1="10" y1="70" x2="130" y2="70" stroke="currentColor" stroke-opacity="0.12" stroke-dasharray="3,3" />
                  <path d="${t.path}" fill="none" stroke="${t.color}" stroke-width="4.5" stroke-linecap="round" />
                </svg>
                <div style="font-size:12.5px;color:var(--text-secondary);">${esc(t.desc)}</div>
                <div style="display:flex;align-items:center;justify-content:space-between;padding-top:6px;border-top:1px solid var(--border);">
                  <div>
                    <span class="hanzi" style="font-size:22px;font-weight:900;">${t.hz}</span>
                    ${renderPhoneticLabel(t.py, t.zy)}
                    <span style="font-size:12px;color:var(--text-muted);">(${t.vi})</span>
                  </div>
                  <div style="display:flex;gap:4px;">
                    <button onclick="VoiceService.speak('${t.hz}')" class="tag tag-primary">🔊</button>
                    <button onclick="VoiceService.speak('${t.hz}', null, 0.75)" class="tag">0.75x</button>
                  </div>
                </div>
              </div>`
              )
              .join("")}
          </div>

          <!-- 4 Tone Sandhi Rules -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px;">
            <div class="card-compact" style="background:var(--bg-subtle);">
              <strong style="font-size:13.5px;color:var(--primary);">1. Biến điệu Thanh 3 + Thanh 3 → 2 + 3</strong>
              <div style="font-size:12.5px;color:var(--text-secondary);margin:4px 0 8px;">Hai thanh 3 đi liền nhau → âm đầu đọc thành thanh 2 (chữ viết giữ nguyên thanh 3).</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button onclick="VoiceService.speak('你好')" class="tag tag-primary">🔊 你好 nǐ hǎo → ní hǎo</button>
                <button onclick="VoiceService.speak('很早')" class="tag">🔊 很早 hěn zǎo → hén zǎo</button>
              </div>
            </div>
            <div class="card-compact" style="background:var(--bg-subtle);">
              <strong style="font-size:13.5px;color:var(--ocean);">2. Biến điệu của 一 (yī)</strong>
              <div style="font-size:12.5px;color:var(--text-secondary);margin:4px 0 8px;">Đứng lẻ/số đếm đọc <b>yī</b>; trước thanh 4 đọc <b>yí</b>; trước thanh 1, 2, 3 đọc <b>yì</b>.</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button onclick="VoiceService.speak('一個')" class="tag tag-ocean">🔊 一個 → yí gè</button>
                <button onclick="VoiceService.speak('一起')" class="tag">🔊 一起 → yì qǐ</button>
              </div>
            </div>
            <div class="card-compact" style="background:var(--bg-subtle);">
              <strong style="font-size:13.5px;color:var(--jade);">3. Biến điệu của 不 (bù)</strong>
              <div style="font-size:12.5px;color:var(--text-secondary);margin:4px 0 8px;">Bình thường đọc <b>bù</b> (thanh 4); khi đứng trước một thanh 4 khác đổi thành <b>bú</b> (thanh 2).</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button onclick="VoiceService.speak('不是')" class="tag tag-jade">🔊 不是 → bú shì</button>
                <button onclick="VoiceService.speak('不客氣')" class="tag">🔊 不客氣 → bú kèqì</button>
              </div>
            </div>
            <div class="card-compact" style="background:var(--bg-subtle);">
              <strong style="font-size:13.5px;color:var(--amber);">4. Quy tắc bỏ 2 chấm ü &amp; viết tắt iu/ui/un</strong>
              <div style="font-size:12.5px;color:var(--text-secondary);margin:4px 0 8px;">Sau <b>j, q, x, y</b> chữ <b>ü</b> viết thành <b>u</b> (vẫn đọc tròn môi ü!). Và iou→iu, uei→ui, uen→un.</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button onclick="VoiceService.speak('去')" class="tag tag-amber">🔊 去 qù (ㄑㄩˋ)</button>
                <button onclick="VoiceService.speak('對')" class="tag">🔊 對 duì (ㄉㄨㄟˋ)</button>
              </div>
            </div>
          </div>
        </section>`
            : ""
        }

        ${
          showSec(3)
            ? `
        <!-- PHẦN 3: 21 THANH MẪU THEO 6 NHÓM KHẨU HÌNH -->
        <section class="card" style="margin-bottom:18px;">
          <h2 style="font-size:17px;font-weight:800;margin-bottom:4px;">Phần 3: 21 Thanh mẫu (chia theo 6 nhóm khẩu hình)</h2>
          <p style="font-size:13px;color:var(--text-secondary);margin-bottom:14px;">Học theo từng cặp <strong>Không bật hơi</strong> và <strong>Bật hơi mạnh</strong> kèm Chú âm ㄅㄆㄇㄈ để không bao giờ ngọng.</p>
          <div style="display:flex;flex-direction:column;gap:14px;">
            ${TW.PINYIN_INITIAL_GROUPS.map(
              (grp) => `
              <div class="card-compact" style="background:var(--bg-subtle);">
                <div style="margin-bottom:10px;">
                  <strong style="font-size:14.5px;">${esc(grp.title)}</strong>
                  <div style="font-size:12.5px;color:var(--text-secondary);">${esc(grp.desc)}</div>
                </div>
                <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;">
                  ${grp.items
                    .map(
                      (it) => `
                    <div class="card-compact" style="background:var(--surface);display:flex;flex-direction:column;gap:6px;">
                      <div style="display:flex;align-items:center;justify-content:space-between;">
                        <div style="font-size:22px;font-weight:900;">
                          ${renderPhoneticLabel(it.py, it.zy)}
                          <span style="font-size:12px;color:var(--text-muted);font-weight:600;margin-left:4px;">${esc(it.ipa)}</span>
                        </div>
                        <span class="tag ${it.asp.includes("Bật hơi") ? "tag-primary" : "tag-jade"}">${esc(it.asp)}</span>
                      </div>
                      <div style="font-size:12.5px;line-height:1.45;">${esc(it.tip)}</div>
                      <div style="font-size:11.5px;color:var(--text-muted);">👄 ${esc(it.mouth)}</div>
                      <div style="display:flex;align-items:center;justify-content:space-between;padding-top:6px;border-top:1px solid var(--border);margin-top:auto;">
                        <span style="font-size:13px;"><b class="hanzi">${esc(fmt(it.exHz))}</b> ${esc(it.exPy)} (${esc(it.exVi)})</span>
                        <div style="display:flex;gap:4px;">
                          <button onclick="VoiceService.speak('${escJs(it.exHz)}')" class="tag tag-primary">🔊</button>
                          <button onclick="VoiceService.speak('${escJs(it.exHz)}', null, 0.75)" class="tag">0.75x</button>
                        </div>
                      </div>
                    </div>`
                    )
                    .join("")}
                </div>
              </div>`
            ).join("")}
          </div>
        </section>`
            : ""
        }

        ${
          showSec(4)
            ? `
        <!-- PHẦN 4: 36 VẬN MẪU & BẢNG 37 KÝ HIỆU CHÚ ÂM ĐÀI LOAN (ㄅㄆㄇㄈ) -->
        <section class="card" style="margin-bottom:18px;">
          <h2 style="font-size:17px;font-weight:800;margin-bottom:12px;">Phần 4: 36 Vận mẫu &amp; Bảng 37 Ký hiệu Chú âm Đài Loan (ㄅㄆㄇㄈ)</h2>
          <div style="display:flex;flex-direction:column;gap:14px;margin-bottom:16px;">
            ${TW.PINYIN_FINAL_GROUPS.map(
              (grp) => `
              <div class="card-compact" style="background:var(--bg-subtle);">
                <strong style="font-size:14px;display:block;margin-bottom:8px;">${esc(grp.title)}</strong>
                <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;">
                  ${grp.items
                    .map(
                      (it) => `
                    <div class="card-compact" style="background:var(--surface);padding:10px 12px;">
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                        <strong style="font-size:17px;">${renderPhoneticLabel(it.py, it.zy)} <span style="font-size:11.5px;color:var(--text-muted);">${esc(it.ipa)}</span></strong>
                        <button onclick="VoiceService.speak('${escJs(it.exHz)}')" class="tag tag-primary">🔊 ${esc(fmt(it.exHz))}</button>
                      </div>
                      <div style="font-size:12px;color:var(--text-secondary);">${esc(it.tip)}</div>
                    </div>`
                    )
                    .join("")}
                </div>
              </div>`
            ).join("")}
          </div>

          <div class="card-compact" style="background:var(--ocean-soft);border-color:var(--ocean-border);">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
              <strong style="font-size:14.5px;color:var(--ocean);">🇹🇼 Bảng 37 Ký hiệu Chú âm Phù hiệu (注音符號 · ㄅㄆㄇㄈ) — Bấm vào ô bất kỳ để nghe mẫu</strong>
              <span class="tag tag-ocean">37 ký hiệu chuẩn Bộ Giáo dục Đài Loan</span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;">
              ${TW.ZHUYIN_37.map(
                ([zy, py, sampleHz]) => `
                <button onclick="VoiceService.speak('${escJs(sampleHz)}')" class="card-compact" style="background:var(--surface);text-align:center;padding:8px 6px;">
                  <div class="hanzi" style="font-size:24px;font-weight:900;color:var(--primary);line-height:1.15;">${esc(zy)}</div>
                  <div style="font-size:12px;font-weight:800;color:var(--ocean);">${esc(py)}</div>
                  <div class="hanzi" style="font-size:11.5px;color:var(--text-muted);">${esc(fmt(sampleHz))}</div>
                </button>`
              ).join("")}
            </div>
          </div>
        </section>`
            : ""
        }

        ${
          showSec(5)
            ? `
        <!-- PHẦN 5: BẢNG GHÉP VẦN ~404 ÂM TIẾT + KHUNG NGHE ĐỦ 4 THANH ĐIỆU -->
        <section class="card" style="margin-bottom:18px;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
            <div>
              <h2 style="font-size:17px;font-weight:800;">Phần 5: Bảng ghép vần Pinyin &amp; Chú âm đầy đủ (~404 âm tiết)</h2>
              <p style="font-size:13px;color:var(--text-secondary);">Chạm vào bất kỳ ô âm tiết nào bên dưới để xem và nghe đủ 4 thanh điệu (1.0x chuẩn &amp; 0.75x chậm).</p>
            </div>
          </div>

          <!-- 4-Tone Inspector Bar for Selected Syllable -->
          <div class="card-compact" style="background:var(--jade-soft);border-color:var(--jade-border);margin-bottom:14px;">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
              <div>
                <span class="tag tag-jade">Đang chọn âm tiết</span>
                <strong style="font-size:18px;margin-left:8px;">${esc(st.pySelectedSyl)} · <span class="hanzi" style="color:var(--ocean);">${esc(TW.singleSyllableToZhuyin(st.pySelectedSyl + "1"))}</span></strong>
              </div>
              <span style="font-size:12px;color:var(--text-secondary);">Bấm 🔊 (1.0x) hoặc 0.75x để luyện nhại theo đủ 4 thanh</span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;">
              ${fourTones
                .map(
                  (ft) => `
                <div class="card-compact" style="background:var(--surface);display:flex;align-items:center;justify-content:space-between;gap:8px;">
                  <div>
                    <div style="font-size:16px;font-weight:900;color:var(--primary);">${esc(ft.py)} <span class="hanzi" style="font-size:14px;color:var(--ocean);">${esc(ft.zy)}</span></div>
                    <div style="font-size:12.5px;"><b class="hanzi">${esc(fmt(ft.hz))}</b> ${ft.vi ? `— ${esc(ft.vi.split(";")[0])}` : ""}</div>
                  </div>
                  <div style="display:flex;gap:4px;">
                    <button onclick="VoiceService.speak('${escJs(ft.hz)}')" class="tag tag-primary">🔊</button>
                    <button onclick="VoiceService.speak('${escJs(ft.hz)}', null, 0.75)" class="tag">0.75x</button>
                  </div>
                </div>`
                )
                .join("")}
            </div>
          </div>

          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
            ${matrixGroups
              .map(
                ([gid, glbl]) =>
                  `<button onclick="TaiwanViews.setPyMatrixGroup('${gid}')" class="tag ${st.pyMatrixGroup === gid ? "tag-primary" : ""}" style="padding:6px 11px;font-size:12.5px;">${esc(glbl)}</button>`
              )
              .join("")}
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;max-height:480px;overflow-y:auto;padding-right:4px;">
            ${visibleRows
              .map(
                ([initPy, initZy, syls]) => `
              <div class="card-compact" style="background:var(--bg-subtle);display:flex;align-items:flex-start;gap:10px;">
                <div style="min-width:58px;text-align:center;padding:6px 8px;border-radius:8px;background:var(--surface);border:1px solid var(--border);font-weight:900;">
                  <div>${esc(initPy)}</div>
                  <div class="hanzi" style="font-size:13px;color:var(--ocean);">${esc(initZy || "∅")}</div>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;flex:1;">
                  ${syls
                    .map((s) => {
                      const zy = TW.singleSyllableToZhuyin(s + "1");
                      const active = st.pySelectedSyl === s;
                      return `<button onclick="TaiwanViews.selectMatrixSyllable('${s}')" class="syl-chip ${active ? "active" : ""}">
                        ${st.pyDisplay !== "zhuyin" ? `<span style="font-weight:800;">${esc(s)}</span>` : ""}
                        ${st.pyDisplay !== "pinyin" ? `<span class="hanzi" style="font-size:11.5px;color:${active ? "#fff" : "var(--ocean)"};">${esc(zy)}</span>` : ""}
                      </button>`;
                    })
                    .join("")}
                </div>
              </div>`
              )
              .join("")}
          </div>
        </section>`
            : ""
        }

        ${
          showSec(6)
            ? `
        <!-- PHẦN 6: MÁY GHÉP ÂM TƯƠNG TÁC & BÀI TẬP CẶP ÂM DỄ NHẦM -->
        <section class="card">
          <h2 style="font-size:17px;font-weight:800;margin-bottom:12px;">Phần 6: Thực hành cuối tiết — Máy ghép âm tương tác &amp; Sửa cặp âm dễ nhầm</h2>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:16px;">
            <!-- Interactive Syllable Synthesizer -->
            <div class="card-compact" style="background:var(--bg-subtle);">
              <strong style="font-size:15px;display:block;margin-bottom:8px;">🎛️ Máy ghép âm tự động (Thanh mẫu + Vận mẫu + Thanh điệu)</strong>
              <div style="margin-bottom:8px;">
                <div style="font-size:12px;font-weight:700;color:var(--text-secondary);margin-bottom:4px;">1. Chọn Thanh mẫu:</div>
                <div style="display:flex;flex-wrap:wrap;gap:4px;">
                  ${["∅", "b", "p", "m", "f", "d", "t", "n", "l", "g", "k", "h", "j", "q", "x", "zh", "ch", "sh", "r", "z", "c", "s", "y", "w"]
                    .map(
                      (i) =>
                        `<button onclick="TaiwanViews.setSynth('init','${i}')" class="tag ${st.pySynthInit === i ? "tag-primary" : ""}">${i}</button>`
                    )
                    .join("")}
                </div>
              </div>
              <div style="margin-bottom:8px;">
                <div style="font-size:12px;font-weight:700;color:var(--text-secondary);margin-bottom:4px;">2. Chọn Vận mẫu:</div>
                <div style="display:flex;flex-wrap:wrap;gap:4px;">
                  ${["a", "o", "e", "i", "u", "ü", "ai", "ei", "ao", "ou", "ia", "ie", "ua", "uo", "üe", "iao", "iu", "uai", "ui", "an", "en", "in", "ün", "ian", "uan", "üan", "un", "ang", "eng", "ing", "ong", "iang", "uang", "iong"]
                    .map(
                      (f) =>
                        `<button onclick="TaiwanViews.setSynth('final','${f}')" class="tag ${st.pySynthFinal === f ? "tag-ocean" : ""}">${f}</button>`
                    )
                    .join("")}
                </div>
              </div>
              <div style="margin-bottom:10px;">
                <div style="font-size:12px;font-weight:700;color:var(--text-secondary);margin-bottom:4px;">3. Chọn Thanh điệu:</div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  ${[1, 2, 3, 4]
                    .map(
                      (t) =>
                        `<button onclick="TaiwanViews.setSynth('tone',${t})" class="tag ${st.pySynthTone === t ? "tag-jade" : ""}">Thanh ${t}</button>`
                    )
                    .join("")}
                </div>
              </div>

              <div class="card-compact" style="background:var(--surface);text-align:center;">
                ${
                  synth.valid
                    ? `
                  <span class="tag tag-jade">✓ Âm tiết hợp lệ trong tiếng Trung</span>
                  <div style="font-size:28px;font-weight:900;color:var(--primary);margin:6px 0;">
                    ${esc(synth.py)} <span class="hanzi" style="font-size:22px;color:var(--ocean);">${esc(synth.zy)}</span>
                    ${synth.sampleHz ? `<span class="hanzi" style="font-size:30px;color:var(--text);margin-left:8px;">${esc(fmt(synth.sampleHz))}</span>` : ""}
                  </div>
                  ${synth.sampleVi ? `<div style="font-size:13px;color:var(--text-secondary);margin-bottom:6px;">Nghĩa ví dụ: <b>${esc(synth.sampleVi)}</b></div>` : ""}
                  ${synth.ruleNote ? `<div style="font-size:12px;color:var(--amber);font-weight:700;margin-bottom:8px;">💡 ${esc(synth.ruleNote)}</div>` : ""}
                  <div style="display:flex;justify-content:center;gap:8px;">
                    <button onclick="VoiceService.speak('${escJs(synth.sampleHz || synth.py)}')" class="btn btn-sm btn-primary">🔊 Nghe chuẩn 1.0x</button>
                    <button onclick="VoiceService.speak('${escJs(synth.sampleHz || synth.py)}', null, 0.75)" class="btn btn-sm btn-outline">🐢 Nghe chậm 0.75x</button>
                  </div>`
                    : `<div style="color:var(--text-muted);padding:12px;">⚠️ Tổ hợp <b>${esc(st.pySynthInit)} + ${esc(st.pySynthFinal)}</b> không tồn tại trong hệ thống âm tiết tiếng Trung. Hãy thử chọn vận mẫu khác!</div>`
                }
              </div>
            </div>

            <!-- Confusable Pairs Quiz -->
            <div class="card-compact" style="background:var(--bg-subtle);display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <strong style="font-size:15px;">🎧 Luyện nghe Cặp âm dễ nhầm cho người Việt</strong>
                  <span class="tag tag-amber">Đúng: ${st.pyQuizScore}</span>
                </div>
                <div class="tag tag-ocean" style="margin-bottom:10px;">Câu ${(st.pyQuizIdx % TW.CONFUSABLE_PAIRS_QUIZ.length) + 1}/${TW.CONFUSABLE_PAIRS_QUIZ.length}: ${esc(quizItem.tag)}</div>

                <div class="card-compact" style="background:var(--surface);text-align:center;margin-bottom:10px;">
                  <div style="font-size:12.5px;color:var(--text-secondary);margin-bottom:6px;">Bấm nghe phát âm rồi chọn đúng Pinyin &amp; Chú âm:</div>
                  <div style="display:flex;justify-content:center;gap:8px;">
                    <button onclick="VoiceService.speak('${escJs(quizItem.promptHz)}')" class="btn btn-sm btn-primary">🔊 Nghe âm (1.0x)</button>
                    <button onclick="VoiceService.speak('${escJs(quizItem.promptHz)}', null, 0.75)" class="btn btn-sm btn-outline">🐢 Nghe chậm (0.75x)</button>
                  </div>
                </div>

                <div style="display:flex;flex-direction:column;gap:8px;">
                  ${quizItem.options
                    .map((opt, idx) => {
                      const picked = st.pyQuizPicked !== null;
                      const isRight = idx === quizItem.ans;
                      let bg = "var(--surface)";
                      if (picked && isRight) bg = "var(--jade-soft)";
                      else if (picked && st.pyQuizPicked === idx && !isRight) bg = "var(--primary-soft)";
                      return `<button onclick="TaiwanViews.answerPyQuiz(${idx})" class="card-compact" style="text-align:left;font-weight:800;background:${bg};">
                        ${idx === 0 ? "A." : "B."} ${esc(opt)}
                      </button>`;
                    })
                    .join("")}
                </div>
              </div>

              ${
                st.pyQuizPicked !== null
                  ? `<div class="card-compact" style="background:var(--surface);">
                      <div style="font-weight:800;color:${st.pyQuizPicked === quizItem.ans ? "var(--jade)" : "var(--primary)"};">
                        ${st.pyQuizPicked === quizItem.ans ? "✅ Chính xác!" : "❌ Chưa đúng!"} Từ vừa nghe là: <span class="hanzi">${esc(fmt(quizItem.promptHz))}</span> (${esc(quizItem.promptPy)})
                      </div>
                      <div style="font-size:12.5px;color:var(--text-secondary);margin-top:4px;">💡 ${esc(quizItem.tip)}</div>
                      <button onclick="TaiwanViews.nextPyQuiz()" class="btn btn-sm btn-primary" style="margin-top:8px;">Câu tiếp theo ➔</button>
                    </div>`
                  : ""
              }
            </div>
          </div>
        </section>`
            : ""
        }
      </div>
    `;
  }

  function setPyDisplay(mode) {
    st.pyDisplay = mode;
    rerender();
  }
  function togglePyClassroom() {
    st.pyClassroom = !st.pyClassroom;
    rerender();
  }
  function setPySection(sec) {
    st.pySection = sec;
    rerender();
  }
  function setPyMatrixGroup(g) {
    st.pyMatrixGroup = g;
    rerender();
  }
  function selectMatrixSyllable(syl) {
    st.pySelectedSyl = syl;
    const ft = TW.getFourTonesForSyllable(syl);
    if (ft[0]) Voice.speak(ft[0].hz);
    rerender();
  }
  function setSynth(field, val) {
    if (field === "init") st.pySynthInit = val;
    else if (field === "final") st.pySynthFinal = val;
    else if (field === "tone") st.pySynthTone = Number(val);
    const res = TW.synthesizePinyinSyllable(st.pySynthInit, st.pySynthFinal, st.pySynthTone);
    if (res.valid) Voice.speak(res.sampleHz || res.py);
    rerender();
  }
  function answerPyQuiz(idx) {
    if (st.pyQuizPicked !== null) return;
    const item = TW.CONFUSABLE_PAIRS_QUIZ[st.pyQuizIdx % TW.CONFUSABLE_PAIRS_QUIZ.length];
    st.pyQuizPicked = idx;
    const ok = idx === item.ans;
    if (ok) {
      st.pyQuizScore++;
      Store.recordActivity(1, 3);
      if (window.App && window.App.syncTopBar) window.App.syncTopBar();
    }
    Voice.playEffect(ok ? "win" : "wrong");
    Voice.speak(item.promptHz);
    rerender();
  }
  function nextPyQuiz() {
    st.pyQuizIdx++;
    st.pyQuizPicked = null;
    rerender();
  }

  // ==========================================================================
  // VIEW B: DỊCH VĂN BẢN & ĐỌC RUBY PINYIN / CHÚ ÂM 1:1 (/dich)
  // ==========================================================================
  function ensureInitialTranslation() {
    if (st.trInitialized) return;
    st.trInitialized = true;
    st.trRubyText = st.trInput;
    st.trOutput = "Xin lỗi làm phiền, cho mình 1 ly trà sữa trân châu cỡ lớn, 30% đường ít đá, mang về! Hóa đơn quét mã điện tử giúp mình, cảm ơn.";
  }

  function renderTranslateStudio(main) {
    ensureInitialTranslation();
    const chineseText = st.trDir === "zh-vi" ? st.trRubyText || st.trInput : st.trOutput;
    const segTokens = chineseText ? TW.segmentChineseText(fmt(chineseText)) : [];
    const hanziTokenIndices = segTokens
      .map((t, idx) => (t.isHanzi ? idx : -1))
      .filter((idx) => idx >= 0);
    if (!segTokens[st.trSelectedTokenIdx]?.isHanzi && hanziTokenIndices.length) {
      st.trSelectedTokenIdx = hanziTokenIndices[0];
    }
    const activeTok = segTokens[st.trSelectedTokenIdx];

    const presets = [
      ["🧋 Gọi trà sữa Đài Bắc", "我要一杯大杯的珍珠奶茶，微糖少冰，外帶！"],
      ["🏪 Nhận hàng Shopee 7-11", "不好意思，我要領包裹，手機後三碼是五二八。"],
      ["🏭 Giao ca công xưởng", "領班，這台機台好像故障了，請問不良品放哪裡？"],
      ["🏠 Hỏi thuê phòng 套房", "請問這間套房有對外窗嗎？夏天一度電多少錢？"],
      ["🚇 Hỏi đường đi MRT", "不好意思，請問到師大夜市怎麼走？要轉乘哪一條捷運線？"]
    ];

    main.innerHTML = `
      <div class="page-header">
        <div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
            <span class="tag tag-primary">DỊCH SONG NGỮ &amp; ĐỌC RUBY 1:1</span>
            <span class="tag tag-jade">Tự động tách từ Phồn thể • Pinyin + ㄅㄆㄇㄈ</span>
          </div>
          <h1>🌐 Dịch Văn Bản &amp; Đọc Ruby Pinyin / Chú Âm</h1>
          <p>Dịch Tiếng Trung Phồn thể ⟷ Tiếng Việt, tự động gắn Pinyin &amp; Chú âm ㄅㄆㄇㄈ lên đầu từng chữ Hán và chạm vào bất kỳ từ nào để tra nghĩa hoặc lưu vào Sổ tay.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button onclick="TaiwanViews.toggleTrZhuyin()" class="btn btn-sm ${st.trShowZy ? "btn-primary" : "btn-outline"}">ㄅㄆㄇㄈ: ${st.trShowZy ? "Đang bật" : "Đang tắt"}</button>
          <button onclick="App.toggleScriptMode()" class="btn btn-sm btn-outline">${Store.state.scriptMode === "tc" ? "繁 Phồn thể" : "簡 Giản thể"}</button>
        </div>
      </div>

      <!-- Quick Taiwan Presets -->
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:14px;">
        <span style="font-size:12.5px;font-weight:800;color:var(--text-muted);">Mẫu câu Đài Loan:</span>
        ${presets
          .map(
            ([lbl, sample]) =>
              `<button onclick="TaiwanViews.loadTranslatePreset('${escJs(sample)}')" class="tag" style="padding:5px 10px;">${esc(lbl)}</button>`
          )
          .join("")}
      </div>

      <!-- Bi-directional Input / Output Grid -->
      <div class="card" style="margin-bottom:18px;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="tag tag-primary" style="font-size:13px;padding:5px 12px;">
              ${st.trDir === "zh-vi" ? "🇹🇼 Tiếng Trung (Phồn/Giản)" : "🇻🇳 Tiếng Việt"}
            </span>
            <button onclick="TaiwanViews.swapTranslateDir()" class="btn btn-sm btn-outline" title="Đảo chiều dịch">⇄ Đảo chiều</button>
            <span class="tag tag-jade" style="font-size:13px;padding:5px 12px;">
              ${st.trDir === "zh-vi" ? "🇻🇳 Tiếng Việt" : "🇹🇼 Tiếng Trung Phồn thể"}
            </span>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <span id="tr-char-count" style="font-size:12px;color:var(--text-muted);">${st.trInput.length}/3000</span>
            <button onclick="TaiwanViews.clearTranslate()" class="btn btn-sm btn-subtle">Xóa</button>
            <button onclick="TaiwanViews.runTranslate()" class="btn btn-sm btn-primary">${st.trLoading ? "⏳ Đang dịch..." : "🚀 Dịch & Gắn Ruby"}</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:14px;">
          <div>
            <label style="font-size:12px;font-weight:800;color:var(--text-muted);display:block;margin-bottom:6px;">BẢN GỐC</label>
            <textarea id="tr-input-box" rows="5" maxlength="3000" class="input-field hanzi" style="font-size:16px;line-height:1.6;" placeholder="${st.trDir === "zh-vi" ? "Nhập hoặc dán đoạn văn tiếng Trung Phồn thể / Giản thể..." : "Nhập câu tiếng Việt cần dịch sang tiếng Trung Phồn thể Đài Loan..."}" oninput="TaiwanViews.onTranslateInput(this.value)">${esc(st.trInput)}</textarea>
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <label style="font-size:12px;font-weight:800;color:var(--text-muted);">BẢN DỊCH</label>
              <button onclick="TaiwanViews.copyTranslation()" class="tag">📋 Sao chép bản dịch</button>
            </div>
            <div class="card-compact hanzi" style="min-height:132px;background:var(--bg-subtle);font-size:16px;line-height:1.65;font-weight:600;">
              ${st.trOutput ? esc(st.trDir === "vi-zh" ? fmt(st.trOutput) : st.trOutput) : `<span style="color:var(--text-muted);">Bấm "Dịch &amp; Gắn Ruby" để xem kết quả.</span>`}
            </div>
          </div>
        </div>
      </div>

      <!-- 1:1 Ruby Pinyin & Zhuyin Interactive Reader -->
      ${
        chineseText
          ? `
      <div class="card">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <div>
            <strong style="font-size:16px;">📖 Đọc Ruby Pinyin ${st.trShowZy ? "&amp; Chú âm ㄅㄆㄇㄈ" : ""} 1:1 từng chữ</strong>
            <div style="font-size:12.5px;color:var(--text-secondary);">Chạm vào bất kỳ cụm từ được gạch chân nào bên dưới để nghe phát âm, xem nghĩa từ điển và lưu Sổ tay!</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button onclick="VoiceService.speak('${escJs(chineseText)}')" class="btn btn-sm btn-primary">🔊 Đọc cả đoạn (1.0x)</button>
            <button onclick="VoiceService.speak('${escJs(chineseText)}', null, 0.75)" class="btn btn-sm btn-outline">🐢 Đọc chậm (0.75x)</button>
          </div>
        </div>

        <div class="ruby-reader-box hanzi">
          ${buildRubySentenceHTML(chineseText, true, st.trShowZy, false, true)}
        </div>

        ${
          activeTok && activeTok.isHanzi
            ? `
          <div class="card-compact" style="margin-top:14px;background:var(--jade-soft);border-color:var(--jade-border);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span class="hanzi" style="font-size:26px;font-weight:900;color:var(--primary);">${esc(fmt(activeTok.trad))}</span>
                <span style="font-size:15px;font-weight:800;">${esc(activeTok.py)}</span>
                <span class="hanzi tag tag-ocean">${esc(activeTok.zy)}</span>
                ${activeTok.tocfl ? `<span class="tag tag-jade">${esc(activeTok.tocfl)}</span>` : ""}
              </div>
              <div style="font-size:14px;font-weight:700;margin-top:4px;">
                ${activeTok.vi ? esc(activeTok.vi) : "Từ ghép / Ký tự Hán — bấm '📖 3 Ví dụ' để xem câu ngữ cảnh"}
              </div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button onclick="VoiceService.speak('${escJs(activeTok.trad)}')" class="btn btn-sm btn-primary">🔊 Nghe từ</button>
              <button onclick="App.openExamplesModal('${escJs(activeTok.trad)}')" class="btn btn-sm btn-outline">📖 3 Ví dụ</button>
              ${
                activeTok.wordId
                  ? `<button onclick="App.openNotebookModal('${escJs(activeTok.wordId)}')" class="btn btn-sm btn-outline">⭐ Lưu Sổ tay</button>`
                  : ""
              }
            </div>
          </div>`
            : ""
        }
      </div>`
          : ""
      }
    `;
  }

  function onTranslateInput(val) {
    st.trInput = val || "";
    const c = el("tr-char-count");
    if (c) c.textContent = `${st.trInput.length}/3000`;
  }

  function swapTranslateDir() {
    st.trDir = st.trDir === "zh-vi" ? "vi-zh" : "zh-vi";
    if (st.trOutput) {
      const prevOut = st.trOutput;
      st.trInput = prevOut;
      st.trOutput = "";
    }
    runTranslate(st.trInput);
  }

  function clearTranslate() {
    st.trInput = "";
    st.trOutput = "";
    st.trRubyText = "";
    rerender();
  }

  function loadTranslatePreset(sampleZh) {
    st.trDir = "zh-vi";
    st.trInput = sampleZh;
    runTranslate(sampleZh);
  }

  function toggleTrZhuyin() {
    st.trShowZy = !st.trShowZy;
    rerender();
  }

  function selectTranslatedToken(idx) {
    st.trSelectedTokenIdx = idx;
    const chineseText = st.trDir === "zh-vi" ? st.trRubyText || st.trInput : st.trOutput;
    const segs = TW.segmentChineseText(fmt(chineseText));
    if (segs[idx] && segs[idx].isHanzi) {
      Voice.speak(segs[idx].trad);
    }
    rerender();
  }

  function copyTranslation() {
    const txt = st.trOutput || "";
    if (!txt) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).catch(() => {});
    }
    Voice.playEffect("win");
  }

  function runTranslate(overrideText) {
    if (typeof overrideText === "string") {
      st.trInput = overrideText;
    } else {
      const box = el("tr-input-box");
      if (box && typeof box.value === "string") st.trInput = box.value;
    }
    const clean = (st.trInput || "").trim();
    if (!clean) {
      st.trOutput = "";
      st.trRubyText = "";
      rerender();
      return;
    }

    // Auto-detect direction if user pasted pure Hanzi while in vi-zh or pure Vietnamese without Hanzi while in zh-vi
    const hasHanzi = /[\u4e00-\u9fff]/.test(clean);
    if (hasHanzi && st.trDir === "vi-zh") st.trDir = "zh-vi";
    else if (!hasHanzi && st.trDir === "zh-vi" && /[ăâđêôơưáàảãạ]/i.test(clean)) st.trDir = "vi-zh";

    // 1. Immediate offline local translation + Ruby rendering (0ms latency!)
    const localResult = TW.translateLocalFallback(clean, st.trDir);
    st.trOutput = localResult;
    st.trRubyText = st.trDir === "zh-vi" ? DB.toTraditional(clean) : DB.toTraditional(localResult);
    st.trSelectedTokenIdx = 0;
    st.trLoading = true;
    Store.recordActivity(1, 2);
    if (window.App && window.App.syncTopBar) window.App.syncTopBar();
    rerender();

    // 2. Progressive online neural translation enhancement (gracefully falls back to localResult if offline/blocked)
    if (typeof fetch === "function") {
      const sl = st.trDir === "zh-vi" ? "zh-TW" : "vi";
      const tl = st.trDir === "zh-vi" ? "vi" : "zh-TW";
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&q=${encodeURIComponent(clean)}`;
      fetch(url)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          st.trLoading = false;
          if (Array.isArray(data) && Array.isArray(data[0])) {
            const joined = data[0].map((seg) => (seg && seg[0]) || "").join("").trim();
            if (joined) {
              st.trOutput = st.trDir === "vi-zh" ? DB.toTraditional(joined) : joined;
              if (st.trDir === "vi-zh") st.trRubyText = st.trOutput;
            }
          }
          rerender();
        })
        .catch(() => {
          st.trLoading = false;
          rerender();
        });
    } else {
      st.trLoading = false;
      rerender();
    }
  }

  // ==========================================================================
  // VIEW C: VIDEO SHADOWING ĐÀI BẮC & DÁN LINK YOUTUBE TẠO BÀI HỌC (/shadowing)
  // ==========================================================================
  function getAllVideos() {
    return [...(Store.state.customVideos || []), ...TW.VIDEO_SHADOWING_LIBRARY];
  }

  function getActiveVideo() {
    const all = getAllVideos();
    return all.find((v) => v.id === st.vidActiveId) || all[0];
  }

  function parseYouTubeId(urlStr) {
    const s = String(urlStr || "").trim();
    const m =
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/.exec(s) ||
      /^([A-Za-z0-9_-]{11})$/.exec(s);
    return m ? m[1] : "";
  }

  function renderVideoShadowing(main) {
    const allVideos = getAllVideos();
    const filtered = allVideos.filter((v) => {
      if (st.vidFilter === "all") return true;
      if (st.vidFilter === "custom") return String(v.id).startsWith("vid_custom_");
      if (st.vidFilter === "basic") return v.tocfl === "TOCFL 1" || v.tocfl === "TOCFL 2";
      if (st.vidFilter === "adv") return v.tocfl === "TOCFL 3" || v.tocfl === "TOCFL 4" || v.tocfl === "TOCFL 5";
      return true;
    });

    const vid = getActiveVideo();
    const lines = vid ? vid.lines : [];
    if (st.vidLineIdx >= lines.length) st.vidLineIdx = 0;
    const curLine = lines[st.vidLineIdx] || lines[0];

    main.innerHTML = `
      <div class="page-header">
        <div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
            <span class="tag tag-primary">LUYỆN NGHE NÓI · VIDEO SHADOWING ĐÀI BẮC</span>
            <span class="tag tag-jade">Phụ đề Ruby Pinyin 1:1 • Che mặt chữ • Chấm điểm phát âm</span>
          </div>
          <h1>🎬 Học Shadowing Tiếng Trung Qua Video Thực Tế</h1>
          <p>Nhại giọng chuẩn Đài Bắc khớp từng chữ Hán với phụ đề Pinyin &amp; Chú âm 1:1, hoặc tự dán link YouTube bất kỳ để tạo bài luyện Shadowing riêng.</p>
        </div>
        <div>
          <button onclick="TaiwanViews.toggleVideoCreator()" class="btn btn-primary">
            ${st.vidShowCreator ? "✕ Đóng khung tạo bài" : "➕ Dán link YouTube tự tạo bài học"}
          </button>
        </div>
      </div>

      ${
        st.vidShowCreator
          ? `
      <!-- YouTube Custom Lesson Builder -->
      <div class="card" style="margin-bottom:18px;border-color:var(--primary);">
        <h3 style="font-size:16px;font-weight:800;margin-bottom:6px;">🎬 Tự tạo bài học Video Shadowing từ link YouTube</h3>
        <p style="font-size:13px;color:var(--text-secondary);margin-bottom:12px;">Dán link YouTube (tùy chọn) và các câu thoại tiếng Trung (mỗi dòng 1 câu). Hệ thống sẽ <strong>tự động gắn Pinyin, Chú âm ㄅㄆㄇㄈ và dịch nghĩa tiếng Việt</strong> cho từng câu!</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-bottom:10px;">
          <input id="vc-title" type="text" class="input-field" placeholder="Tiêu đề bài học (VD: Vlog Chợ đêm Sĩ Lâm Đài Bắc)..." />
          <input id="vc-yt" type="text" class="input-field" placeholder="Link YouTube (VD: https://youtu.be/... — có thể bỏ trống)" />
        </div>
        <textarea id="vc-lines" rows="4" class="input-field hanzi" style="margin-bottom:10px;" placeholder="Dán lời thoại tiếng Trung vào đây (mỗi dòng 1 câu). Ví dụ:&#10;大家好，歡迎來到台北士林夜市！&#10;今天我們要試試看最有名的豪大大雞排。"></textarea>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button onclick="TaiwanViews.toggleVideoCreator()" class="btn btn-outline">Hủy</button>
          <button onclick="TaiwanViews.createCustomVideoLesson()" class="btn btn-primary">✨ Tạo bài học &amp; Lưu ngay</button>
        </div>
      </div>`
          : ""
      }

      <!-- Active Cinema & Shadowing Player -->
      ${
        vid && curLine
          ? `
      <div class="card" style="margin-bottom:20px;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <div>
            <span class="tag tag-ocean">${esc(vid.tocfl)}</span>
            <span class="tag tag-amber" style="margin-left:4px;">${esc(vid.category)}</span>
            <strong style="font-size:16px;margin-left:8px;">${esc(vid.title)}</strong>
          </div>
          <span style="font-size:12.5px;font-weight:700;color:var(--text-secondary);">Câu ${st.vidLineIdx + 1}/${lines.length} • ${esc(curLine.time || "00:00")}</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:16px;align-items:start;">
          <!-- Left: Video / Studio Stage + Active Subtitle & Controls -->
          <div>
            ${
              vid.youtubeId
                ? `<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:14px;background:#000;margin-bottom:12px;">
                    <iframe src="https://www.youtube-nocookie.com/embed/${esc(vid.youtubeId)}?rel=0" title="${esc(vid.title)}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                  </div>`
                : `<div class="shadow-stage-screen">
                    <div style="display:flex;justify-content:space-between;align-items:center;width:100%;font-size:12px;opacity:0.88;">
                      <span>🇹🇼 ${esc(vid.bannerTag || "Taipei Shadowing Studio")}</span>
                      <span>⏱️ ${esc(curLine.time || "00:00 - 00:05")}</span>
                    </div>
                    <div style="text-align:center;padding:10px 6px;">
                      <div style="font-size:38px;margin-bottom:6px;">${vid.sceneEmoji || "🎬"}</div>
                      <div style="font-size:13px;font-weight:800;opacity:0.9;margin-bottom:6px;">🗣️ ${esc(curLine.speaker || "Người bản xứ")} (${curLine.gender === "F" ? "Giọng Nữ Đài Bắc" : "Giọng Nam HD"})</div>
                      <div class="hanzi" style="font-size:21px;font-weight:900;line-height:1.6;">
                        ${st.vidMaskHanzi ? "🙈 [Đang che mặt chữ — Hãy nghe bằng tai!]" : esc(fmt(curLine.zh))}
                      </div>
                    </div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
                      <button onclick="TaiwanViews.playCurrentVideoLine()" class="btn btn-sm btn-primary">🔊 Nghe câu này (${st.vidRate}x)</button>
                      <button onclick="TaiwanViews.playAllVideoLines()" class="btn btn-sm" style="background:rgba(255,255,255,0.16);color:#fff;">
                        ${st.vidPlayingAll ? "⏹️ Dừng phát chuỗi" : "▶ Phát liên tục cả bài"}
                      </button>
                    </div>
                  </div>`
            }

            <!-- Subtitle & Toggle Controls (exact zh.taiwandiary.vn toolbar) -->
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin:12px 0;">
              <button onclick="TaiwanViews.toggleVidOpt('ruby')" class="tag ${st.vidRuby ? "tag-primary" : ""}">Pinyin trên chữ</button>
              <button onclick="TaiwanViews.toggleVidOpt('zy')" class="tag ${st.vidShowZy ? "tag-ocean" : ""}">ㄅㄆㄇㄈ</button>
              <button onclick="TaiwanViews.toggleVidOpt('mask')" class="tag ${st.vidMaskHanzi ? "tag-amber" : ""}">🙈 Che mặt chữ</button>
              <button onclick="TaiwanViews.toggleVidOpt('loop')" class="tag ${st.vidLoopOne ? "tag-jade" : ""}">🔁 Lặp 1 câu</button>
              <button onclick="TaiwanViews.toggleVidRate()" class="tag">${st.vidRate === 1 ? "⚡ Tốc độ 1.0x" : "🐢 Chậm 0.75x"}</button>
            </div>

            <!-- 1:1 Ruby Pinyin Card + Mic Shadowing Recorder -->
            <div class="card-compact" style="background:var(--bg-subtle);">
              <div class="hanzi" style="font-size:22px;line-height:2.1;margin-bottom:6px;">
                ${buildRubySentenceHTML(curLine.zh, st.vidRuby, st.vidShowZy, st.vidMaskHanzi, false)}
              </div>
              <div style="font-size:14px;color:var(--text-secondary);margin-bottom:12px;">🇻🇳 ${esc(curLine.vi)}</div>

              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                <button onclick="TaiwanViews.stepVideoLine(-1)" class="btn btn-sm btn-outline">⬅ Câu trước</button>
                <button id="vid-mic-btn" onclick="TaiwanViews.recordVideoShadowing()" class="btn btn-sm btn-primary">🎙️ Nhại giọng &amp; Chấm điểm</button>
                <button onclick="TaiwanViews.demoVideoShadowing()" class="btn btn-sm btn-outline" title="Mô phỏng chấm điểm nhanh">✨ Chấm thử mẫu</button>
                <button onclick="TaiwanViews.stepVideoLine(1)" class="btn btn-sm btn-outline">Câu tiếp ➔</button>
              </div>

              ${st.vidStatus ? `<div id="vid-mic-status" style="font-size:12.5px;font-weight:700;color:var(--ocean);margin-top:8px;">${esc(st.vidStatus)}</div>` : `<div id="vid-mic-status"></div>`}

              ${
                st.vidEval
                  ? `
                <div class="card-compact" style="margin-top:10px;background:var(--surface);">
                  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
                    <strong style="color:${st.vidEval.totalScore >= 80 ? "var(--jade)" : "var(--amber)"};">
                      🎯 Điểm nhại giọng Đài Bắc: ${st.vidEval.totalScore}% (Khớp ${st.vidEval.exactCount}/${st.vidEval.totalTarget} chữ)
                    </strong>
                    <span class="tag tag-jade">+XP &amp; Lưu từ vựng</span>
                  </div>
                  <div style="display:flex;flex-wrap:wrap;gap:5px;">
                    ${st.vidEval.charResults
                      .map(
                        (cr) =>
                          `<span class="tag ${cr.status === "exact" ? "tag-jade" : cr.status === "near" ? "tag-amber" : "tag-primary"} hanzi" style="font-size:14px;">${esc(fmt(cr.target))} ${cr.status === "exact" ? "✓" : cr.status === "near" ? "~" : "✕"}</span>`
                      )
                      .join("")}
                  </div>
                </div>`
                  : ""
              }
            </div>
          </div>

          <!-- Right: Interactive Timestamped Transcript Lines -->
          <div class="card-compact" style="background:var(--bg-subtle);max-height:470px;overflow-y:auto;">
            <strong style="font-size:13.5px;display:block;margin-bottom:8px;">📜 Phụ đề từng câu (${lines.length} câu) — Bấm câu bất kỳ để nghe &amp; nhại</strong>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${lines
                .map((ln, idx) => {
                  const active = idx === st.vidLineIdx;
                  return `
                  <div onclick="TaiwanViews.pickVideoLine(${idx})" class="card-compact" style="cursor:pointer;background:${active ? "var(--primary-soft)" : "var(--surface)"};border-color:${active ? "var(--primary)" : "var(--border)"};">
                    <div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--text-muted);margin-bottom:2px;">
                      <span><b>#${idx + 1}</b> • ${esc(ln.speaker || "Thoại")}</span>
                      <span>${esc(ln.time || "")}</span>
                    </div>
                    <div class="hanzi" style="font-size:15.5px;font-weight:800;">${st.vidMaskHanzi ? "🙈 [Đang che mặt chữ]" : esc(fmt(ln.zh))}</div>
                    ${st.vidRuby ? `<div style="font-size:12px;color:var(--primary);">${esc(ln.py)}</div>` : ""}
                    <div style="font-size:12.5px;color:var(--text-secondary);">${esc(ln.vi)}</div>
                  </div>`;
                })
                .join("")}
            </div>
          </div>
        </div>
      </div>`
          : ""
      }

      <!-- Video Library Grid -->
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
        <strong style="font-size:16px;">🎞️ Thư viện Video Shadowing (${filtered.length} bài)</strong>
        <div class="segmented">
          ${[
            ["all", "Tất cả"],
            ["basic", "Sơ cấp (TOCFL 1–2)"],
            ["adv", "Trung – Cao cấp (TOCFL 3–5)"],
            ["custom", `Bài tự tạo (${(Store.state.customVideos || []).length})`]
          ]
            .map(
              ([id, lbl]) =>
                `<button onclick="TaiwanViews.setVidFilter('${id}')" class="seg-btn ${st.vidFilter === id ? "active" : ""}">${esc(lbl)}</button>`
            )
            .join("")}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px;">
        ${filtered
          .map((v) => {
            const isCur = vid && v.id === vid.id;
            const isCustom = String(v.id).startsWith("vid_custom_");
            return `
            <div onclick="TaiwanViews.selectVideo('${escJs(v.id)}')" class="card-compact" style="cursor:pointer;display:flex;flex-direction:column;justify-content:space-between;gap:8px;${isCur ? "border-color:var(--primary);background:var(--primary-soft);" : ""}">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <span class="tag tag-ocean">${esc(v.tocfl)}</span>
                  <span style="font-size:12px;color:var(--text-muted);">👁️ ${esc(v.views || "1.200")} • ${esc(v.duration || "")}</span>
                </div>
                <div style="font-size:15px;font-weight:800;line-height:1.4;margin-bottom:4px;">${v.sceneEmoji || "🎬"} ${esc(v.title)}</div>
                <div style="font-size:12px;color:var(--text-secondary);">${esc(v.category)} • ${v.lines.length} câu thoại có Ruby Pinyin</div>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;padding-top:6px;border-top:1px solid var(--border);">
                <span style="font-size:12px;font-weight:800;color:var(--primary);">${isCur ? "▶ Đang mở" : "Vào nhại giọng ➔"}</span>
                ${
                  isCustom
                    ? `<button onclick="event.stopPropagation(); TaiwanViews.removeCustomVideo('${escJs(v.id)}')" class="tag">🗑️ Xóa</button>`
                    : ""
                }
              </div>
            </div>`;
          })
          .join("")}
      </div>
    `;
  }

  function toggleVideoCreator() {
    st.vidShowCreator = !st.vidShowCreator;
    rerender();
  }

  function createCustomVideoLesson() {
    const title = (el("vc-title")?.value || "").trim() || "Bài Video Shadowing tự tạo";
    const ytRaw = (el("vc-yt")?.value || "").trim();
    const rawLines = (el("vc-lines")?.value || "").trim();
    if (!rawLines) {
      Voice.playEffect("wrong");
      return;
    }
    const split = rawLines
      .split(/\n+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!split.length) return;

    const lines = split.map((lineStr, idx) => {
      const trad = DB.toTraditional(lineStr);
      const py = DB.generateSentencePinyin(trad);
      const vi = TW.translateLocalFallback(trad, "zh-vi");
      const mm = String(Math.floor((idx * 5) / 60)).padStart(2, "0");
      const ss1 = String((idx * 5) % 60).padStart(2, "0");
      const ss2 = String(((idx + 1) * 5) % 60).padStart(2, "0");
      return {
        time: `${mm}:${ss1} - ${mm}:${ss2}`,
        speaker: `Câu ${idx + 1}`,
        gender: idx % 2 === 0 ? "F" : "M",
        zh: trad,
        py,
        vi
      };
    });

    const saved = Store.saveCustomVideo({
      title,
      youtubeId: parseYouTubeId(ytRaw),
      lines
    });
    if (saved) {
      st.vidActiveId = saved.id;
      st.vidLineIdx = 0;
      st.vidShowCreator = false;
      st.vidEval = null;
      Voice.playEffect("complete");
      if (window.App && window.App.syncTopBar) window.App.syncTopBar();
      rerender();
    }
  }

  function removeCustomVideo(vidId) {
    Store.deleteCustomVideo(vidId);
    if (st.vidActiveId === vidId) {
      st.vidActiveId = TW.VIDEO_SHADOWING_LIBRARY[0].id;
      st.vidLineIdx = 0;
    }
    rerender();
  }

  function setVidFilter(f) {
    st.vidFilter = f;
    rerender();
  }

  function selectVideo(vidId) {
    Voice.stopAll();
    st.vidPlayingAll = false;
    st.vidActiveId = vidId;
    st.vidLineIdx = 0;
    st.vidEval = null;
    st.vidStatus = "";
    rerender();
  }

  function pickVideoLine(idx) {
    st.vidPlayingAll = false;
    st.vidLineIdx = idx;
    st.vidEval = null;
    rerender();
    playCurrentVideoLine();
  }

  function stepVideoLine(delta) {
    const vid = getActiveVideo();
    if (!vid || !vid.lines.length) return;
    st.vidPlayingAll = false;
    st.vidLineIdx = (st.vidLineIdx + delta + vid.lines.length) % vid.lines.length;
    st.vidEval = null;
    rerender();
    playCurrentVideoLine();
  }

  function playCurrentVideoLine() {
    const vid = getActiveVideo();
    const ln = vid && vid.lines[st.vidLineIdx];
    if (!ln) return;
    const gender = ln.gender === "F" ? "female" : "male";
    Voice.speak(ln.zh, gender, st.vidRate, () => {
      if (st.vidLoopOne) {
        setTimeout(() => {
          if (st.vidLoopOne) playCurrentVideoLine();
        }, 450);
      }
    });
  }

  function playAllVideoLines() {
    if (st.vidPlayingAll) {
      st.vidPlayingAll = false;
      Voice.stopAll();
      rerender();
      return;
    }
    const vid = getActiveVideo();
    if (!vid || !vid.lines.length) return;
    st.vidPlayingAll = true;
    st.vidLoopOne = false;
    rerender();

    function step(i) {
      if (!st.vidPlayingAll || i >= vid.lines.length) {
        st.vidPlayingAll = false;
        rerender();
        return;
      }
      st.vidLineIdx = i;
      rerender();
      const ln = vid.lines[i];
      Voice.speak(ln.zh, ln.gender === "F" ? "female" : "male", st.vidRate, () => {
        if (st.vidPlayingAll) setTimeout(() => step(i + 1), 380);
      });
    }
    step(st.vidLineIdx);
  }

  function toggleVidOpt(opt) {
    if (opt === "ruby") st.vidRuby = !st.vidRuby;
    else if (opt === "zy") st.vidShowZy = !st.vidShowZy;
    else if (opt === "mask") st.vidMaskHanzi = !st.vidMaskHanzi;
    else if (opt === "loop") st.vidLoopOne = !st.vidLoopOne;
    rerender();
  }

  function toggleVidRate() {
    st.vidRate = st.vidRate === 1.0 ? 0.75 : 1.0;
    rerender();
  }

  function gradeVideoSpoken(spokenText) {
    const vid = getActiveVideo();
    const ln = vid && vid.lines[st.vidLineIdx];
    if (!ln || !Speech) return;
    const res = Speech.gradeSpeech(ln.zh, spokenText, {});
    if (!res) return;
    st.vidEval = res;
    st.vidStatus = `✅ Đã chấm phát âm: ${res.totalScore}%`;
    if (res.totalScore >= 70) {
      Store.creditWordsInSentence(ln.zh);
    }
    Store.recordActivity(1, res.totalScore >= 80 ? 5 : 2);
    if (window.App && window.App.syncTopBar) window.App.syncTopBar();
    Voice.playEffect(res.totalScore >= 80 ? "win" : "wrong");
    rerender();
  }

  function demoVideoShadowing() {
    const vid = getActiveVideo();
    const ln = vid && vid.lines[st.vidLineIdx];
    if (!ln) return;
    gradeVideoSpoken(ln.zh);
  }

  function recordVideoShadowing() {
    if (!Speech) return;
    if (Speech.getIsRecording()) {
      Speech.stopRecording(true);
      return;
    }
    const vid = getActiveVideo();
    const ln = vid && vid.lines[st.vidLineIdx];
    if (!ln) return;
    st.vidEval = null;
    st.vidStatus = "🎙️ Đang mở Micro zh-TW... Hãy đọc to câu thoại!";
    rerender();

    Speech.startRecording({
      targetZh: ln.zh,
      onStateChange(phase, remain) {
        const b = el("vid-mic-btn");
        if (b) b.textContent = phase === "starting" ? "⏳ Mở Micro..." : `⏹️ Đang thu (${remain}s) • Bấm chấm`;
      },
      onLiveUpdate(txt) {
        st.vidLiveSpoken = txt;
        const s = el("vid-mic-status");
        if (s) s.textContent = `🗣️ Nghe được: 「${txt}」`;
      },
      onError(errMsg) {
        st.vidStatus = `⚠️ ${errMsg}`;
        rerender();
      },
      onFinish({ shouldGrade, transcript, error }) {
        if (!shouldGrade || !transcript) {
          st.vidStatus = error || "⚠️ Chưa thu được giọng nói — bạn có thể thử lại hoặc bấm 'Chấm thử mẫu'.";
          rerender();
          return;
        }
        gradeVideoSpoken(transcript);
      }
    });
  }

  // ==========================================================================
  // VIEW D: CỘNG ĐỒNG, THỬ THÁCH DỊCH CÂU, BẢNG XẾP HẠNG & BLOG TOCFL 2026
  // ==========================================================================
  function buildMergedLeaderboard() {
    const lv = Store.getLevelInfo();
    const bestExam = (Store.state.examHistory || []).reduce(
      (max, e) => Math.max(max, Number(e.totalScore) || 0),
      0
    );
    const me = {
      name: Store.state.learnerName || "Bạn (Học viên)",
      title: `Lv${lv.lv} · ${lv.title}`,
      xp: Store.state.xp || 0,
      tocflScore: bestExam,
      band: bestExam >= 1150 ? "Band C1" : bestExam >= 900 ? "Band B2" : bestExam >= 650 ? "Band A2" : "Đang luyện",
      isMe: true
    };
    const all = [...TW.LEADERBOARD_PEERS.map((p) => ({ ...p, isMe: false })), me];
    if (st.comRankMode === "tocfl") {
      all.sort((a, b) => b.tocflScore - a.tocflScore || b.xp - a.xp);
    } else {
      all.sort((a, b) => b.xp - a.xp);
    }
    return all;
  }

  function renderCommunityAndBlog(main) {
    const chal = TW.DAILY_TRANSLATION_CHALLENGES[st.comChalIdx % TW.DAILY_TRANSLATION_CHALLENGES.length];
    const chalSaved = Store.state.completedChallenges && Store.state.completedChallenges[chal.id];
    const allPosts = [...(Store.state.communityUserPosts || []), ...TW.DEFAULT_COMMUNITY_POSTS];
    const filteredPosts =
      st.comCategory === "all" ? allPosts : allPosts.filter((p) => p.category === st.comCategory);

    const leaderboard = buildMergedLeaderboard();
    const myRank = leaderboard.findIndex((x) => x.isMe) + 1;

    const filteredBlogs =
      st.blogCat === "all"
        ? TW.BLOG_ARTICLES
        : TW.BLOG_ARTICLES.filter((b) => b.category === st.blogCat);
    const activeArticle =
      TW.BLOG_ARTICLES.find((b) => b.id === st.blogActiveId) || filteredBlogs[0] || TW.BLOG_ARTICLES[0];

    main.innerHTML = `
      <div class="page-header">
        <div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
            <span class="tag tag-primary">CỘNG ĐỒNG HỌC TIẾNG TRUNG PHỒN THỂ &amp; TOCFL</span>
            <span class="tag tag-amber">Hạng của bạn: #${myRank} (${Store.state.xp} XP)</span>
          </div>
          <h1>🌏 Cộng Đồng, Bảng Xếp Hạng &amp; Cẩm Nang TOCFL 2026</h1>
          <p>Thử thách dịch câu tiếng Trung Đài Loan mỗi ngày, trao đổi kinh nghiệm du học/công xưởng/thi TOCFL, đua Top Ong chăm chỉ và đọc cẩm nang SC-TOP mới nhất.</p>
        </div>
        <div class="segmented">
          <button onclick="TaiwanViews.setComTab('forum')" class="seg-btn ${st.comTab === "forum" ? "active" : ""}">💬 Thử thách &amp; Diễn đàn</button>
          <button onclick="TaiwanViews.setComTab('leaderboard')" class="seg-btn ${st.comTab === "leaderboard" ? "active" : ""}">🏆 Bảng xếp hạng</button>
          <button onclick="TaiwanViews.setComTab('blog')" class="seg-btn ${st.comTab === "blog" ? "active" : ""}">📰 Blog &amp; Cẩm nang</button>
        </div>
      </div>

      ${
        st.comTab === "forum"
          ? `
        <!-- 1. DAILY TAIWAN TRANSLATION CHALLENGE -->
        <div class="card" style="margin-bottom:18px;border-color:var(--amber-border);background:linear-gradient(135deg, var(--amber-soft), var(--surface));">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <div>
              <span class="tag tag-amber">🔥 THỬ THÁCH DỊCH CÂU MỖI NGÀY (+15 XP)</span>
              <span class="tag" style="margin-left:4px;">${esc(chal.tag)}</span>
            </div>
            <div style="display:flex;gap:6px;">
              ${TW.DAILY_TRANSLATION_CHALLENGES.map(
                (c, i) =>
                  `<button onclick="TaiwanViews.pickChallenge(${i})" class="tag ${i === st.comChalIdx % TW.DAILY_TRANSLATION_CHALLENGES.length ? "tag-primary" : ""}">Đề ${i + 1}${Store.state.completedChallenges?.[c.id] ? " ✓" : ""}</button>`
              ).join("")}
            </div>
          </div>

          <div style="font-size:16.5px;font-weight:800;margin-bottom:8px;">🇻🇳 Đề bài: "${esc(chal.viPrompt)}"</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
            <span style="font-size:12.5px;font-weight:700;color:var(--text-secondary);">Gợi ý từ vựng chuẩn Đài Loan:</span>
            ${chal.hints.map((h) => `<span class="tag tag-ocean hanzi">${esc(h)}</span>`).join("")}
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input id="chal-ans-input" type="text" class="input-field hanzi" style="flex:1;min-width:240px;" value="${esc(st.comChalInput || chalSaved?.zh || "")}" placeholder="Gõ câu dịch tiếng Trung Phồn thể (hoặc Giản thể, hệ thống tự chuyển)..." onkeydown="if(event.key==='Enter') TaiwanViews.submitChallenge()" />
            <button onclick="TaiwanViews.submitChallenge()" class="btn btn-primary">✓ Chấm câu dịch</button>
            <button onclick="VoiceService.speak('${escJs(chal.modelZh)}')" class="btn btn-outline">🔊 Nghe đáp án mẫu</button>
          </div>
          ${st.comChalFeedback ? `<div style="margin-top:10px;">${st.comChalFeedback}</div>` : ""}
        </div>

        <!-- 2. COMMUNITY Q&A FORUM -->
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${["all", "Học tiếng Trung", "Thi TOCFL", "Đời sống Đài Loan", "Công xưởng & Việc làm", "Dịch thuật"]
              .map(
                (cat) =>
                  `<button onclick="TaiwanViews.setComCategory('${escJs(cat)}')" class="tag ${st.comCategory === cat ? "tag-primary" : ""}" style="padding:6px 11px;">${cat === "all" ? "Tất cả chủ đề" : esc(cat)}</button>`
              )
              .join("")}
          </div>
          <button onclick="TaiwanViews.togglePostForm()" class="btn btn-sm btn-primary">✍️ Đặt câu hỏi / Chia sẻ mẹo học</button>
        </div>

        ${
          st.comShowPostForm
            ? `
          <div class="card" style="margin-bottom:16px;border-color:var(--primary);">
            <strong style="font-size:15px;display:block;margin-bottom:8px;">✍️ Đăng bài thảo luận mới lên Cộng đồng</strong>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:10px;">
              <input id="cp-author" type="text" class="input-field" value="${esc(Store.state.learnerName)}" placeholder="Tên hiển thị của bạn..." />
              <select id="cp-cat" class="input-field">
                <option value="Học tiếng Trung">Học tiếng Trung</option>
                <option value="Thi TOCFL">Thi TOCFL</option>
                <option value="Đời sống Đài Loan">Đời sống Đài Loan</option>
                <option value="Công xưởng & Việc làm">Công xưởng &amp; Việc làm</option>
                <option value="Dịch thuật">Dịch thuật</option>
              </select>
            </div>
            <input id="cp-title" type="text" class="input-field" style="margin-bottom:8px;" placeholder="Tiêu đề câu hỏi hoặc kinh nghiệm..." />
            <textarea id="cp-body" rows="3" class="input-field" style="margin-bottom:10px;" placeholder="Nội dung chi tiết (có thể gõ kèm chữ Hán Phồn thể)..."></textarea>
            <div style="display:flex;justify-content:flex-end;gap:8px;">
              <button onclick="TaiwanViews.togglePostForm()" class="btn btn-sm btn-outline">Hủy</button>
              <button onclick="TaiwanViews.submitCommunityPost()" class="btn btn-sm btn-primary">🚀 Đăng bài (+8 XP)</button>
            </div>
          </div>`
            : ""
        }

        <div style="display:flex;flex-direction:column;gap:12px;">
          ${filteredPosts
            .map((p) => {
              const liked = (Store.state.likedPostIds || []).includes(p.id);
              const extraComments = (Store.state.communityComments && Store.state.communityComments[p.id]) || [];
              const allComments = [...(p.comments || []), ...extraComments];
              return `
              <article class="card" style="padding:16px 18px;">
                <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                    <span style="width:30px;height:30px;border-radius:99px;background:var(--primary-soft);color:var(--primary);font-weight:900;display:inline-flex;align-items:center;justify-content:center;font-size:12.5px;">${esc(p.author.slice(0, 2).toUpperCase())}</span>
                    <strong>${esc(p.author)}</strong>
                    <span class="tag tag-ocean">${esc(p.badge)}</span>
                    <span class="tag">${esc(p.category)}</span>
                  </div>
                  <span style="font-size:12px;color:var(--text-muted);">${p.pinned ? "📌 Ghim • " : ""}${esc(p.time)}</span>
                </div>
                <h3 style="font-size:16px;font-weight:800;margin-bottom:6px;">${esc(p.title)}</h3>
                <div class="hanzi" style="font-size:14px;color:var(--text-secondary);white-space:pre-line;line-height:1.6;margin-bottom:10px;">${esc(p.body)}</div>

                <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding-top:8px;border-top:1px solid var(--border);">
                  <button onclick="TaiwanViews.toggleLike('${escJs(p.id)}')" class="tag ${liked ? "tag-primary" : ""}">
                    ${liked ? "❤️" : "🤍"} ${(p.likes || 0) + (liked ? 1 : 0)} Hữu ích
                  </button>
                  <span style="font-size:12.5px;color:var(--text-muted);">💬 ${allComments.length} bình luận</span>
                </div>

                ${
                  allComments.length
                    ? `<div style="margin-top:10px;display:flex;flex-direction:column;gap:6px;padding-left:12px;border-left:2px solid var(--border);">
                        ${allComments
                          .map(
                            (c) =>
                              `<div style="font-size:13px;"><b>${esc(c.author)}:</b> <span class="hanzi">${esc(c.text)}</span></div>`
                          )
                          .join("")}
                      </div>`
                    : ""
                }

                <div style="display:flex;gap:6px;margin-top:10px;">
                  <input id="cmt-${esc(p.id)}" type="text" class="input-field" style="padding:6px 10px;font-size:13px;" placeholder="Viết bình luận trả lời..." onkeydown="if(event.key==='Enter') TaiwanViews.submitComment('${escJs(p.id)}')" />
                  <button onclick="TaiwanViews.submitComment('${escJs(p.id)}')" class="btn btn-sm btn-outline">Gửi</button>
                </div>
              </article>`;
            })
            .join("")}
        </div>`
          : ""
      }

      ${
        st.comTab === "leaderboard"
          ? `
        <!-- LEADERBOARD -->
        <div class="card">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
            <div>
              <h2 style="font-size:17px;font-weight:800;">🏆 Bảng Vàng Vinh Danh Học Viên Chăm Chỉ &amp; Cao Thủ TOCFL</h2>
              <div style="font-size:13px;color:var(--text-secondary);">Học từ vựng FSRS, ghép thẻ, luyện nói và thi thử TOCFL mỗi ngày để tích XP thăng hạng!</div>
            </div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <div class="segmented">
                <button onclick="TaiwanViews.setRankMode('xp')" class="seg-btn ${st.comRankMode === "xp" ? "active" : ""}">🐝 Ong chăm chỉ (XP)</button>
                <button onclick="TaiwanViews.setRankMode('tocfl')" class="seg-btn ${st.comRankMode === "tocfl" ? "active" : ""}">🎯 Cao thủ TOCFL</button>
              </div>
            </div>
          </div>

          <div class="card-compact" style="background:var(--jade-soft);border-color:var(--jade-border);margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
            <div>
              <strong>👤 Hồ sơ bảng xếp hạng của bạn:</strong> Hạng <b>#${myRank}</b> • <b>${Store.state.xp} XP</b>
            </div>
            <div style="display:flex;gap:6px;align-items:center;">
              <input id="lb-my-name" type="text" class="input-field" style="max-width:200px;padding:5px 10px;font-size:13px;" value="${esc(Store.state.learnerName)}" placeholder="Đổi tên hiển thị..." />
              <button onclick="TaiwanViews.saveMyLeaderboardName()" class="btn btn-sm btn-primary">Lưu tên</button>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;">
            ${leaderboard
              .map((u, idx) => {
                const rank = idx + 1;
                const medal = rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : `#${rank}`;
                return `
                <div class="card-compact" style="display:flex;align-items:center;justify-content:space-between;gap:10px;${u.isMe ? "background:var(--primary-soft);border-color:var(--primary);" : "background:var(--surface);"}">
                  <div style="display:flex;align-items:center;gap:12px;">
                    <span style="min-width:34px;font-size:16px;font-weight:900;text-align:center;">${medal}</span>
                    <div>
                      <div class="hanzi" style="font-weight:800;font-size:14.5px;">${esc(u.name)} ${u.isMe ? `<span class="tag tag-primary">Bạn</span>` : ""}</div>
                      <div style="font-size:12px;color:var(--text-secondary);">${esc(u.title)} • ${esc(u.band)}</div>
                    </div>
                  </div>
                  <div style="text-align:right;">
                    <div style="font-size:16px;font-weight:900;color:var(--primary);">
                      ${st.comRankMode === "tocfl" ? `${u.tocflScore} / 1400 đ` : `${u.xp.toLocaleString("vi-VN")} XP`}
                    </div>
                  </div>
                </div>`;
              })
              .join("")}
          </div>
        </div>`
          : ""
      }

      ${
        st.comTab === "blog"
          ? `
        <!-- BLOG & TOCFL 2026 HANDBOOK -->
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px;">
          ${["all", "Luyện thi TOCFL", "Từ vựng & Giao tiếp", "Ngữ pháp Tiếng Trung", "Phát âm & Chữ Hán"]
            .map(
              (c) =>
                `<button onclick="TaiwanViews.setBlogCat('${escJs(c)}')" class="tag ${st.blogCat === c ? "tag-primary" : ""}" style="padding:6px 11px;">${c === "all" ? "Tất cả bài viết" : esc(c)}</button>`
            )
            .join("")}
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:16px;align-items:start;">
          <!-- Article List -->
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${filteredBlogs
              .map((art) => {
                const isSel = activeArticle && art.id === activeArticle.id;
                return `
                <div onclick="TaiwanViews.selectBlogArticle('${escJs(art.id)}')" class="card-compact" style="cursor:pointer;${isSel ? "border-color:var(--primary);background:var(--primary-soft);" : ""}">
                  <div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--text-muted);margin-bottom:4px;">
                    <span class="tag tag-ocean">${esc(art.category)}</span>
                    <span>${esc(art.date)} • ${esc(art.readTime)}</span>
                  </div>
                  <div style="font-size:15px;font-weight:800;line-height:1.4;margin-bottom:4px;">${esc(art.title)}</div>
                  <div style="font-size:12.5px;color:var(--text-secondary);">${esc(art.summary)}</div>
                </div>`;
              })
              .join("")}
          </div>

          <!-- Full Article Reader -->
          ${
            activeArticle
              ? `
            <article class="card">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
                <span class="tag tag-primary">${esc(activeArticle.category)}</span>
                <span style="font-size:12px;color:var(--text-muted);">${esc(activeArticle.date)} • ${esc(activeArticle.readTime)}</span>
              </div>
              <h2 style="font-size:20px;font-weight:900;line-height:1.35;margin-bottom:10px;">${esc(activeArticle.title)}</h2>
              <p style="font-size:14px;color:var(--text-secondary);padding-bottom:12px;border-bottom:1px solid var(--border);margin-bottom:14px;">${esc(activeArticle.summary)}</p>

              <div style="display:flex;flex-direction:column;gap:14px;">
                ${activeArticle.sections
                  .map(
                    (sec) => `
                  <div>
                    <h3 style="font-size:15.5px;font-weight:800;color:var(--primary);margin-bottom:6px;">${esc(sec.heading)}</h3>
                    <div class="hanzi" style="font-size:14px;line-height:1.7;white-space:pre-line;">${esc(sec.body)}</div>
                  </div>`
                  )
                  .join("")}
              </div>

              ${
                activeArticle.actionView
                  ? `<div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--border);">
                      <button onclick="App.go('${escJs(activeArticle.actionView)}')" class="btn btn-primary">${esc(activeArticle.actionLabel)}</button>
                    </div>`
                  : ""
              }
            </article>`
              : ""
          }
        </div>`
          : ""
      }
    `;
  }

  function setComTab(t) {
    st.comTab = t;
    rerender();
  }
  function setComCategory(c) {
    st.comCategory = c;
    rerender();
  }
  function pickChallenge(idx) {
    st.comChalIdx = idx;
    st.comChalInput = "";
    st.comChalFeedback = "";
    rerender();
  }
  function submitChallenge() {
    const chal = TW.DAILY_TRANSLATION_CHALLENGES[st.comChalIdx % TW.DAILY_TRANSLATION_CHALLENGES.length];
    const raw = (el("chal-ans-input")?.value || "").trim();
    if (!raw) {
      Voice.playEffect("wrong");
      return;
    }
    const trad = DB.toTraditional(raw);
    st.comChalInput = trad;
    const matched = chal.expectedKeywords.filter((kw) => trad.includes(kw));
    const pct = Math.min(100, Math.round((matched.length / chal.expectedKeywords.length) * 85) + (trad.length >= 6 ? 15 : 0));
    Store.saveChallengeResult(chal.id, trad, pct);
    Store.creditWordsInSentence(trad);
    if (window.App && window.App.syncTopBar) window.App.syncTopBar();
    Voice.playEffect(pct >= 70 ? "win" : "pop");
    Voice.speak(chal.modelZh);

    const missing = chal.expectedKeywords.filter((kw) => !trad.includes(kw));
    st.comChalFeedback = `
      <div class="card-compact" style="background:${pct >= 70 ? "var(--jade-soft)" : "var(--surface)"};border-color:${pct >= 70 ? "var(--jade-border)" : "var(--border)"};">
        <div style="font-weight:800;color:${pct >= 70 ? "var(--jade)" : "var(--amber)"};">
          ${pct >= 85 ? "🎉 Xuất sắc chuẩn người Đài Bắc!" : "👍 Khá tốt!"} Độ khớp từ vựng Đài Loan: ${pct}% (+XP)
        </div>
        ${missing.length ? `<div style="font-size:12.5px;color:var(--amber);margin-top:3px;">💡 Gợi ý dùng thêm từ chuẩn Đài Loan: <b class="hanzi">${esc(missing.join(" · "))}</b></div>` : ""}
        <div style="font-size:13.5px;margin-top:6px;">🇹🇼 Đáp án mẫu: <b class="hanzi">${esc(fmt(chal.modelZh))}</b> (${esc(chal.modelPy)})</div>
        <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">📌 ${esc(chal.note)}</div>
      </div>`;
    rerender();
  }

  function togglePostForm() {
    st.comShowPostForm = !st.comShowPostForm;
    rerender();
  }

  function submitCommunityPost() {
    const author = (el("cp-author")?.value || "").trim();
    const category = el("cp-cat")?.value || "Học tiếng Trung";
    const title = (el("cp-title")?.value || "").trim();
    const body = (el("cp-body")?.value || "").trim();
    if (!title || !body) {
      Voice.playEffect("wrong");
      return;
    }
    if (author) Store.setLearnerName(author);
    Store.addCommunityPost({ category, title, body });
    st.comShowPostForm = false;
    Voice.playEffect("win");
    if (window.App && window.App.syncTopBar) window.App.syncTopBar();
    rerender();
  }

  function toggleLike(postId) {
    const liked = Store.toggleLikePost(postId);
    Voice.playEffect(liked ? "pop" : "flip");
    rerender();
  }

  function submitComment(postId) {
    const inp = el("cmt-" + postId);
    const txt = (inp?.value || "").trim();
    if (!txt) return;
    Store.addCommunityComment(postId, txt);
    Voice.playEffect("pop");
    if (window.App && window.App.syncTopBar) window.App.syncTopBar();
    rerender();
  }

  function setRankMode(m) {
    st.comRankMode = m;
    rerender();
  }

  function saveMyLeaderboardName() {
    const val = (el("lb-my-name")?.value || "").trim();
    if (!val) return;
    Store.setLearnerName(val);
    Voice.playEffect("win");
    rerender();
  }

  function setBlogCat(c) {
    st.blogCat = c;
    rerender();
  }

  function selectBlogArticle(id) {
    st.blogActiveId = id;
    rerender();
  }

  function openTranslatorWithText(text) {
    if (text) {
      st.trDir = "zh-vi";
      st.trInput = text;
      st.trInitialized = true;
      st.trRubyText = DB.toTraditional(text);
      st.trOutput = TW.translateLocalFallback(text, "zh-vi");
    }
    if (window.App) window.App.go("translate");
  }

  function openBlogDirect(articleId) {
    st.comTab = "blog";
    if (articleId) st.blogActiveId = articleId;
    if (window.App) window.App.go("community");
  }

  return {
    renderPinyinStudio,
    renderTranslateStudio,
    renderVideoShadowing,
    renderCommunityAndBlog,
    setPyDisplay,
    togglePyClassroom,
    setPySection,
    setPyMatrixGroup,
    selectMatrixSyllable,
    setSynth,
    answerPyQuiz,
    nextPyQuiz,
    onTranslateInput,
    swapTranslateDir,
    clearTranslate,
    loadTranslatePreset,
    toggleTrZhuyin,
    selectTranslatedToken,
    copyTranslation,
    runTranslate,
    toggleVideoCreator,
    createCustomVideoLesson,
    removeCustomVideo,
    setVidFilter,
    selectVideo,
    pickVideoLine,
    stepVideoLine,
    playCurrentVideoLine,
    playAllVideoLines,
    toggleVidOpt,
    toggleVidRate,
    demoVideoShadowing,
    recordVideoShadowing,
    setComTab,
    setComCategory,
    pickChallenge,
    submitChallenge,
    togglePostForm,
    submitCommunityPost,
    toggleLike,
    submitComment,
    setRankMode,
    saveMyLeaderboardName,
    setBlogCat,
    selectBlogArticle,
    openTranslatorWithText,
    openBlogDirect
  };
})();
