/**
 * ============================================================================
 * SERVICE 2: TAIWANESE MANDARIN VOICE ENGINE (zh-TW) & DIALOGUE KARAOKE PLAYER
 * Smart Male/Female voice resolution across Windows, Edge Neural, macOS/iOS,
 * Android & Chrome:
 *  - Fixes Chrome/Safari u.lang override bug (always matches u.lang = v.lang)
 *  - Detects real Male Taiwan (YunJhe, Zhiwei, Eddy/Reed/Rocko TW, ctb/ctd)
 *    & Male Mandarin voices (Yunxi, Yunyang, Yunjian, Kangkang, Li-Mu)
 *  - Excludes Cantonese (zh-HK/yue) so Mandarin pronunciation stays accurate
 *  - Falls back to pitch-shiftable localService voice (pitch 0.45) instead of
 *    cloud Google female voices that ignore pitch
 *  - Supports manual user voice selection + live diagnostics
 * ============================================================================
 */
window.VoiceService = (function () {
  "use strict";

  const Store = window.AppStore;
  let cachedVoices = [];
  let seqToken = 0;
  let warnedNoMaleOnce = false;
  let onDiagnosticNotice = null;

  const CANTONESE_RE = /zh[-_]HK|yue|Hong\s*Kong|Cantonese|Sin-?ji|HiuGaai|HiuMaan|WanLung|Danny|Tracy|粵語|廣東|粤语/i;
  const MANDARIN_RE = /(^|\b)(zh|cmn)|chinese|mandarin|國語|普通話|普通话|華語|台湾|臺灣|台灣/i;
  const TAIWAN_RE = /zh[-_]TW|cmn[-_]TW|Taiwan|Hant|國語|臺灣|台灣|Yating|HsiaoChen|HsiaoYu|YunJhe|Hanhan|Zhiwei|Meijia|雅婷|曉臻|曉雨|雲哲|涵涵|志威|美佳/i;

  const MALE_NAME_RE =
    /YunJhe|Yunxi|Yunjian|Yunyang|Yunxia|Yunze|Yunfeng|Yunhao|Kangkang|Zhiwei|Eddy|Reed|Rocko|Grandpa|Li-?Mu|Bobo|Male|男|雲哲|云哲|雲希|云希|云健|云扬|康康|志威|tw-x-ctb|tw-x-ctd|cn-x-ccd|cn-x-cce|cn-x-cnc|cn-x-cne/i;
  const FEMALE_NAME_RE =
    /Yating|HsiaoChen|HsiaoYu|Hanhan|Meijia|Ting-?ting|Xiaoxiao|Xiaoyi|Huihui|Yaoyao|Flo|Grandma|Sandy|Shelley|Female|女|雅婷|曉臻|曉雨|涵涵|美佳|婷婷|晓晓|晓伊|慧慧|瑶瑶|tw-x-ctc|tw-x-cte|tw-x-cta|cn-x-ccc|cn-x-cca/i;

  function refreshVoices() {
    try {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        const list = window.speechSynthesis.getVoices() || [];
        if (list.length) cachedVoices = list;
      }
    } catch (e) {}
    return cachedVoices;
  }

  if (typeof window !== "undefined" && window.speechSynthesis) {
    refreshVoices();
    try {
      window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
    } catch (e) {
      window.speechSynthesis.onvoiceschanged = refreshVoices;
    }
  }

  function isCantonese(v) {
    return CANTONESE_RE.test((v.lang || "") + " " + (v.name || ""));
  }

  function isMandarin(v) {
    if (!v || isCantonese(v)) return false;
    return MANDARIN_RE.test((v.lang || "") + " " + (v.name || ""));
  }

  function isTaiwan(v) {
    return isMandarin(v) && TAIWAN_RE.test((v.lang || "") + " " + (v.name || ""));
  }

  function isKnownMale(v) {
    const sig = (v.name || "") + " " + (v.voiceURI || "");
    return MALE_NAME_RE.test(sig) && !FEMALE_NAME_RE.test(v.name || "");
  }

  function isKnownFemale(v) {
    const sig = (v.name || "") + " " + (v.voiceURI || "");
    return FEMALE_NAME_RE.test(sig) && !MALE_NAME_RE.test(v.name || "");
  }

  function isNaturalOnline(v) {
    return /Natural|Online|Neural/i.test(v.name || "");
  }

  function isGoogleCloud(v) {
    return /^Google\s/i.test(v.name || "") && v.localService === false;
  }

  function getMandarinVoices() {
    refreshVoices();
    return cachedVoices.filter(isMandarin);
  }

  function scoreMaleCandidate(v, preferTaiwan) {
    let score = 0;
    if (isKnownMale(v)) score += 100;
    if (preferTaiwan && isTaiwan(v)) score += 40;
    if (/YunJhe|雲哲/i.test(v.name)) score += 35;
    if (/Zhiwei|志威/i.test(v.name)) score += 28;
    if (/Yunxi|Yunyang|Yunjian|Kangkang/i.test(v.name)) score += 22;
    if (/Eddy|Reed|Rocko|Li-?Mu/i.test(v.name)) score += 20;
    if (isNaturalOnline(v)) score += 15;
    return score;
  }

  function scoreFemaleCandidate(v) {
    let score = 0;
    if (isKnownFemale(v)) score += 90;
    if (isTaiwan(v)) score += 50;
    if (/HsiaoChen|曉臻/i.test(v.name)) score += 35;
    if (/Yating|雅婷|Meijia|美佳/i.test(v.name)) score += 26;
    if (/HsiaoYu|Hanhan|Google 國語/i.test(v.name)) score += 20;
    if (isNaturalOnline(v)) score += 15;
    if (isKnownMale(v)) score -= 120;
    return score;
  }

  function resolveVoice(gender) {
    const voices = refreshVoices();
    const mandarin = voices.filter(isMandarin);
    const tw = mandarin.filter(isTaiwan);

    // 0. Respect manual user override if saved in AppStore
    const customURI =
      Store && Store.state
        ? gender === "male"
          ? Store.state.customMaleVoiceURI
          : Store.state.customFemaleVoiceURI
        : "";
    if (customURI) {
      const pinned = voices.find((v) => (v.voiceURI || v.name) === customURI);
      if (pinned) {
        const realMatch = gender === "male" ? isKnownMale(pinned) || !isKnownFemale(pinned) : true;
        return {
          voice: pinned,
          isRealGender: realMatch,
          quality: "custom",
          reason: `Giọng bạn chọn thủ công (${pinned.name})`
        };
      }
    }

    if (!mandarin.length) {
      return {
        voice: null,
        isRealGender: false,
        quality: "none",
        reason: "Trình duyệt chưa có gói giọng tiếng Trung"
      };
    }

    if (gender === "male") {
      // Tier 1: Genuine Male Taiwan Mandarin (YunJhe, Zhiwei, Eddy/Reed/Rocko TW, Android ctb/ctd)
      const twMales = tw.filter(isKnownMale).sort((a, b) => scoreMaleCandidate(b, true) - scoreMaleCandidate(a, true));
      if (twMales.length) {
        return {
          voice: twMales[0],
          isRealGender: true,
          quality: "real-tw",
          reason: `Giọng Nam Đài Loan thật (${twMales[0].name})`
        };
      }

      // Tier 2: Genuine Male Mandarin (zh-CN: Yunxi, Yunyang, Yunjian, Kangkang, Eddy/Reed/Li-Mu CN)
      const allMales = mandarin
        .filter(isKnownMale)
        .sort((a, b) => scoreMaleCandidate(b, true) - scoreMaleCandidate(a, true));
      if (allMales.length) {
        return {
          voice: allMales[0],
          isRealGender: true,
          quality: "real-zh",
          reason: `Giọng Nam Hoa Ngữ thật (${allMales[0].name})`
        };
      }

      // Tier 3: Local OS voice (localService === true) where pitch=0.45 ACTUALLY deepens voice into male register
      // (Avoids Chrome's Google cloud female voices which ignore pitch completely!)
      const localTw = tw.filter((v) => v.localService === true && !isGoogleCloud(v));
      const localAny = mandarin.filter((v) => v.localService === true && !isGoogleCloud(v));
      const pitchable = localTw.length ? localTw : localAny;
      if (pitchable.length) {
        // Pick a different local voice than female default when 2+ local voices exist
        const chosen = pitchable.length > 1 ? pitchable[pitchable.length - 1] : pitchable[0];
        return {
          voice: chosen,
          isRealGender: false,
          quality: "local-pitch-shifted",
          reason: `Giả lập trầm giọng Nam từ ${chosen.name} (pitch 0.45)`
        };
      }

      // Tier 4: Browser literally ONLY has cloud Google female voices (which ignore pitch!)
      const femaleDefault = resolveVoice("female").voice;
      const alt = mandarin.find((v) => !femaleDefault || v.name !== femaleDefault.name) || mandarin[0];
      return {
        voice: alt,
        isRealGender: false,
        quality: "cloud-female-only",
        reason: `Trình duyệt chỉ có giọng Nữ cloud (${alt.name}) — không có gói giọng Nam`
      };
    }

    // Female resolution: prefer Taiwan Mandarin female voices first
    const rankedFemale = mandarin.slice().sort((a, b) => scoreFemaleCandidate(b) - scoreFemaleCandidate(a));
    return {
      voice: rankedFemale[0],
      isRealGender: !isKnownMale(rankedFemale[0]),
      quality: isTaiwan(rankedFemale[0]) ? "real-tw" : "real-zh",
      reason: `Giọng Nữ (${rankedFemale[0].name})`
    };
  }

  function getDiagnostics() {
    const f = resolveVoice("female");
    const m = resolveVoice("male");
    const mandarin = getMandarinVoices();
    const realMales = mandarin.filter(isKnownMale);
    return {
      totalMandarin: mandarin.length,
      realMaleCount: realMales.length,
      hasRealMale: m.isRealGender,
      female: f,
      male: m,
      mandarinVoices: mandarin.map((v) => ({
        uri: v.voiceURI || v.name,
        name: v.name,
        lang: v.lang,
        localService: !!v.localService,
        isTaiwan: isTaiwan(v),
        genderHint: isKnownMale(v) ? "male" : isKnownFemale(v) ? "female" : "neutral"
      }))
    };
  }

  function setDiagnosticHandler(fn) {
    onDiagnosticNotice = typeof fn === "function" ? fn : null;
  }

  function stopAll() {
    seqToken++;
    try {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } catch (e) {}
  }

  function speakSingle(text, gender, rateOverride, onDone, tokenCheck) {
    if (!text || typeof window === "undefined" || !window.speechSynthesis) {
      if (onDone) setTimeout(onDone, 250);
      return;
    }
    try {
      let called = false;
      const finish = () => {
        if (called) return;
        called = true;
        if (tokenCheck !== undefined && tokenCheck !== seqToken) return;
        if (onDone) onDone();
      };

      const resolved = resolveVoice(gender);

      // Notify user politely once if they explicitly request Male on a browser that only ships female cloud voices
      if (gender === "male" && resolved.quality === "cloud-female-only" && !warnedNoMaleOnce) {
        warnedNoMaleOnce = true;
        if (onDiagnosticNotice) {
          onDiagnosticNotice(
            "Trình duyệt này chỉ có giọng Nữ Google (bỏ qua chỉnh trầm). Bấm nút Giọng đọc trên thanh công cụ để chọn giọng Nam hệ thống hoặc mở bằng Microsoft Edge (có sẵn giọng Nam Đài Loan 雲哲)!"
          );
        }
      }

      const u = new SpeechSynthesisUtterance(text);
      if (resolved.voice) {
        u.voice = resolved.voice;
        // CRITICAL FIX: always match u.lang to the selected voice's lang so Chrome/Safari
        // never silently discard a zh-CN male voice and fall back to default zh-TW female!
        u.lang = resolved.voice.lang || "zh-TW";
      } else {
        u.lang = "zh-TW";
      }

      const baseRate = rateOverride || (Store && Store.state.voiceRate) || 1.0;
      if (gender === "male") {
        if (resolved.isRealGender) {
          u.pitch = 0.96;
          u.rate = baseRate;
        } else {
          // Strong pitch shift for local fallback voices so male sounds unmistakably deeper
          u.pitch = 0.45;
          u.rate = Math.max(0.65, baseRate * 0.94);
        }
      } else {
        u.pitch = 1.06;
        u.rate = baseRate;
      }

      u.onend = finish;
      u.onerror = finish;

      window.speechSynthesis.speak(u);
      const estMs = Math.max(1500, text.length * 380);
      setTimeout(finish, estMs + 1200);
    } catch (e) {
      if (onDone) setTimeout(onDone, 250);
    }
  }

  function speak(text, modeOverride, rateOverride, onDone) {
    if (!text) {
      if (onDone) onDone();
      return;
    }
    const wasBusy =
      typeof window !== "undefined" &&
      window.speechSynthesis &&
      (window.speechSynthesis.speaking || window.speechSynthesis.pending);
    stopAll();
    const myToken = seqToken;
    const mode = modeOverride || (Store && Store.state.voiceGender) || "female";

    const run = () => {
      if (myToken !== seqToken) return;
      if (mode === "duet") {
        speakSingle(
          text,
          "female",
          rateOverride,
          () => {
            setTimeout(() => {
              if (myToken !== seqToken) return;
              speakSingle(text, "male", rateOverride, onDone, myToken);
            }, 240);
          },
          myToken
        );
      } else {
        speakSingle(text, mode, rateOverride, onDone, myToken);
      }
    };

    // Tiny delay after cancel() avoids Chrome dropping or reusing stale voice engine state
    if (wasBusy) setTimeout(run, 35);
    else run();
  }

  // Karaoke sequential dialogue player: plays array of { gender: 'F'|'M', zh }
  function playDialogueSequence(lines, startIdx, rateOverride, onLineStart, onAllDone) {
    stopAll();
    const myToken = seqToken;
    let idx = startIdx || 0;

    function next() {
      if (myToken !== seqToken) return;
      if (!lines || idx >= lines.length) {
        if (onAllDone) onAllDone();
        return;
      }
      const line = lines[idx];
      if (onLineStart) onLineStart(idx);
      const gender = line.gender === "M" ? "male" : "female";
      speakSingle(
        line.zh,
        gender,
        rateOverride,
        () => {
          idx++;
          setTimeout(next, 380);
        },
        myToken
      );
    }
    setTimeout(next, 35);
  }

  function playEffect(type) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;

      if (type === "win" || type === "complete") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        osc.frequency.setValueAtTime(783.99, now + 0.16);
        if (type === "complete") osc.frequency.setValueAtTime(1046.5, now + 0.24);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.start(now);
        osc.stop(now + 0.42);
      } else if (type === "wrong") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.setValueAtTime(175, now + 0.12);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.28);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(620, now);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.start(now);
        osc.stop(now + 0.07);
      }
      setTimeout(() => {
        try { ctx.close(); } catch (e) {}
      }, 500);
    } catch (e) {}
  }

  return {
    speak,
    stopAll,
    playDialogueSequence,
    playEffect,
    resolveVoice,
    getDiagnostics,
    getMandarinVoices,
    setDiagnosticHandler
  };
})();
