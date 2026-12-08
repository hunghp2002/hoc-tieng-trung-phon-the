/**
 * ============================================================================
 * SERVICE 2: TAIWANESE MANDARIN HYBRID NEURAL VOICE ENGINE (zh-TW)
 * 1. Primary (Built-in Studio Neural MP3):
 *    - Male:   zh-TW-YunJheNeural (臺灣男聲 雲哲 AI) — 1,648 pre-synthesized clips
 *    - Female: zh-TW-HsiaoChenNeural (臺灣女聲 曉臻 AI) — dialogue & TOCFL clips
 *    Works identically on Chrome, Safari, Firefox, Edge, iOS & Android with
 *    ZERO OS voice installation required!
 * 2. Fallback (Web Speech API for arbitrary custom sentences / offline):
 *    - Matches u.lang = v.lang so Chrome/Safari never override male voices
 *    - Detects all real Mandarin male voices, excludes Cantonese (zh-HK/yue)
 *    - Falls back to pitch-shiftable localService voice (pitch 0.45)
 * ============================================================================
 */
window.VoiceService = (function () {
  "use strict";

  const Store = window.AppStore;
  const DB = window.PlatformDB;
  let cachedVoices = [];
  let seqToken = 0;
  let activeAudio = null;
  let warnedNoMaleOnce = false;
  let onDiagnosticNotice = null;
  const audioObjectCache = new Map();

  const GH_PAGES_AUDIO_BASE =
    "https://hunghp2002.github.io/hoc-tieng-trung-phon-the/audio/";

  const CANTONESE_RE =
    /zh[-_]HK|yue|Hong\s*Kong|Cantonese|Sin-?ji|HiuGaai|HiuMaan|WanLung|Danny|Tracy|粵語|廣東|粤语/i;
  const MANDARIN_RE =
    /(^|\b)(zh|cmn)|chinese|mandarin|國語|普通話|普通话|華語|台湾|臺灣|台灣/i;
  const TAIWAN_RE =
    /zh[-_]TW|cmn[-_]TW|Taiwan|Hant|國語|臺灣|台灣|Yating|HsiaoChen|HsiaoYu|YunJhe|Hanhan|Zhiwei|Meijia|雅婷|曉臻|曉雨|雲哲|涵涵|志威|美佳/i;

  const MALE_NAME_RE =
    /YunJhe|Yunxi|Yunjian|Yunyang|Yunxia|Yunze|Yunfeng|Yunhao|Kangkang|Zhiwei|Eddy|Reed|Rocko|Grandpa|Li-?Mu|Bobo|Male|男|雲哲|云哲|雲希|云希|云健|云扬|康康|志威|tw-x-ctb|tw-x-ctd|cn-x-ccd|cn-x-cce|cn-x-cnc|cn-x-cne/i;
  const FEMALE_NAME_RE =
    /Yating|HsiaoChen|HsiaoYu|Hanhan|Meijia|Ting-?ting|Xiaoxiao|Xiaoyi|Huihui|Yaoyao|Flo|Grandma|Sandy|Shelley|Female|女|雅婷|曉臻|曉雨|涵涵|美佳|婷婷|晓晓|晓伊|慧慧|瑶瑶|tw-x-ctc|tw-x-cte|tw-x-cta|cn-x-ccc|cn-x-cca/i;

  // Deterministic ASCII hash matching build_taiwan_audio.py & extract_audio_jobs.js
  function hashText(str) {
    const s = String(str || "").trim();
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= c + (i + 1) * 31;
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    return (
      (h1 >>> 0).toString(36).padStart(7, "0") +
      (h2 >>> 0).toString(36).padStart(7, "0")
    );
  }

  function getAudioBaseUrl() {
    try {
      if (typeof window !== "undefined" && window.location) {
        const proto = window.location.protocol || "";
        if (proto === "http:" || proto === "https:") {
          return "audio/";
        }
      }
    } catch (e) {}
    return GH_PAGES_AUDIO_BASE;
  }

  function getBuiltInClipUrl(text, gender) {
    const manifest =
      typeof window !== "undefined" ? window.TAIWAN_AUDIO_MANIFEST : null;
    if (!manifest) return null;

    // Respect explicit manual browser voice override if user pinned one
    if (Store && Store.state) {
      if (gender === "male" && Store.state.customMaleVoiceURI) return null;
      if (gender === "female" && Store.state.customFemaleVoiceURI) return null;
    }

    const raw = String(text || "").trim();
    if (!raw) return null;
    const normalized =
      DB && typeof DB.toTraditional === "function" ? DB.toTraditional(raw) : raw;
    const h = hashText(normalized);

    if (gender === "male" && manifest.m && manifest.m.has(h)) {
      return `${getAudioBaseUrl()}m/${h}.mp3`;
    }
    if (gender === "female" && manifest.f && manifest.f.has(h)) {
      return `${getAudioBaseUrl()}f/${h}.mp3`;
    }
    return null;
  }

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
        const realMatch =
          gender === "male" ? isKnownMale(pinned) || !isKnownFemale(pinned) : true;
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
      const twMales = tw
        .filter(isKnownMale)
        .sort((a, b) => scoreMaleCandidate(b, true) - scoreMaleCandidate(a, true));
      if (twMales.length) {
        return {
          voice: twMales[0],
          isRealGender: true,
          quality: "real-tw",
          reason: `Giọng Nam Đài Loan (${twMales[0].name})`
        };
      }

      const allMales = mandarin
        .filter(isKnownMale)
        .sort((a, b) => scoreMaleCandidate(b, true) - scoreMaleCandidate(a, true));
      if (allMales.length) {
        return {
          voice: allMales[0],
          isRealGender: true,
          quality: "real-zh",
          reason: `Giọng Nam Hoa Ngữ (${allMales[0].name})`
        };
      }

      const localTw = tw.filter((v) => v.localService === true && !isGoogleCloud(v));
      const localAny = mandarin.filter((v) => v.localService === true && !isGoogleCloud(v));
      const pitchable = localTw.length ? localTw : localAny;
      if (pitchable.length) {
        const chosen = pitchable.length > 1 ? pitchable[pitchable.length - 1] : pitchable[0];
        return {
          voice: chosen,
          isRealGender: false,
          quality: "local-pitch-shifted",
          reason: `Giả lập trầm giọng Nam từ ${chosen.name} (pitch 0.45)`
        };
      }

      const femaleDefault = resolveVoice("female").voice;
      const alt =
        mandarin.find((v) => !femaleDefault || v.name !== femaleDefault.name) ||
        mandarin[0];
      return {
        voice: alt,
        isRealGender: false,
        quality: "cloud-female-only",
        reason: `Fallback trình duyệt (${alt.name})`
      };
    }

    const rankedFemale = mandarin
      .slice()
      .sort((a, b) => scoreFemaleCandidate(b) - scoreFemaleCandidate(a));
    return {
      voice: rankedFemale[0],
      isRealGender: !isKnownMale(rankedFemale[0]),
      quality: isTaiwan(rankedFemale[0]) ? "real-tw" : "real-zh",
      reason: `Giọng Nữ (${rankedFemale[0].name})`
    };
  }

  function getDiagnostics() {
    const manifest =
      typeof window !== "undefined" ? window.TAIWAN_AUDIO_MANIFEST : null;
    const builtInMaleCount = manifest && manifest.m ? manifest.m.size : 0;
    const builtInFemaleCount = manifest && manifest.f ? manifest.f.size : 0;
    const hasCustomMale = !!(Store && Store.state && Store.state.customMaleVoiceURI);
    const hasCustomFemale = !!(Store && Store.state && Store.state.customFemaleVoiceURI);

    const fWeb = resolveVoice("female");
    const mWeb = resolveVoice("male");
    const mandarin = getMandarinVoices();
    const realMales = mandarin.filter(isKnownMale);

    const maleEffective =
      builtInMaleCount > 0 && !hasCustomMale
        ? {
            voice: null,
            isRealGender: true,
            quality: "builtin-neural-tw",
            reason: `Giọng Nam chuẩn Đài Loan cài sẵn — 雲哲 AI • 注音標準 (${builtInMaleCount} tệp MP3)`
          }
        : mWeb;

    const femaleEffective =
      builtInFemaleCount > 0 && !hasCustomFemale
        ? {
            ...fWeb,
            quality: "builtin-neural-tw",
            reason: `Giọng Nữ chuẩn Đài Loan 曉臻 (${builtInFemaleCount} thoại AI + ${fWeb.voice ? fWeb.voice.name : "zh-TW"})`
          }
        : fWeb;

    return {
      totalMandarin: mandarin.length,
      realMaleCount: realMales.length,
      builtInMaleCount,
      builtInFemaleCount,
      hasBuiltInTaiwanMale: builtInMaleCount > 0 && !hasCustomMale,
      hasRealMale: maleEffective.isRealGender,
      female: femaleEffective,
      male: maleEffective,
      mandarinVoices: mandarin.map((v) => ({
        uri: v.voiceURI || v.name,
        name: v.name,
        lang: v.lang,
        localService: !!v.localService,
        isTaiwan: isTaiwan(v),
        genderHint: isKnownMale(v)
          ? "male"
          : isKnownFemale(v)
          ? "female"
          : "neutral"
      }))
    };
  }

  function setDiagnosticHandler(fn) {
    onDiagnosticNotice = typeof fn === "function" ? fn : null;
  }

  function stopAll() {
    seqToken++;
    if (activeAudio) {
      try {
        activeAudio.onended = null;
        activeAudio.onerror = null;
        activeAudio.pause();
        activeAudio.currentTime = 0;
      } catch (e) {}
      activeAudio = null;
    }
    try {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } catch (e) {}
  }

  function speakWithWebSpeech(text, gender, rateOverride, onDone, tokenCheck) {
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

      if (gender === "male" && resolved.quality === "cloud-female-only" && !warnedNoMaleOnce) {
        warnedNoMaleOnce = true;
        if (onDiagnosticNotice) {
          onDiagnosticNotice(
            "Câu tự nhập này chưa có trong gói âm thanh cài sẵn, và trình duyệt hiện chỉ có giọng Nữ Google. Toàn bộ 6 giáo trình đã tích hợp sẵn giọng Nam chuẩn Đài Loan 雲哲!"
          );
        }
      }

      const u = new SpeechSynthesisUtterance(text);
      if (resolved.voice) {
        u.voice = resolved.voice;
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

  function speakSingle(text, gender, rateOverride, onDone, tokenCheck) {
    if (!text) {
      if (onDone) setTimeout(onDone, 200);
      return;
    }

    const clipUrl = getBuiltInClipUrl(text, gender);
    if (clipUrl && typeof Audio !== "undefined") {
      let settled = false;
      const doneOnce = () => {
        if (settled) return;
        settled = true;
        if (activeAudio === audio) activeAudio = null;
        if (tokenCheck !== undefined && tokenCheck !== seqToken) return;
        if (onDone) onDone();
      };
      const fallback = () => {
        if (settled) return;
        settled = true;
        if (activeAudio === audio) activeAudio = null;
        if (tokenCheck !== undefined && tokenCheck !== seqToken) return;
        speakWithWebSpeech(text, gender, rateOverride, onDone, tokenCheck);
      };

      let audio = audioObjectCache.get(clipUrl);
      if (!audio) {
        audio = new Audio(clipUrl);
        audio.preload = "auto";
        if (audioObjectCache.size > 120) {
          const firstKey = audioObjectCache.keys().next().value;
          audioObjectCache.delete(firstKey);
        }
        audioObjectCache.set(clipUrl, audio);
      }

      try {
        activeAudio = audio;
        audio.pause();
        audio.currentTime = 0;
        const rate = rateOverride || (Store && Store.state.voiceRate) || 1.0;
        audio.playbackRate = Math.max(0.5, Math.min(1.6, Number(rate) || 1.0));
        if ("preservesPitch" in audio) audio.preservesPitch = true;
        audio.onended = doneOnce;
        audio.onerror = fallback;

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(fallback);
        }
        return;
      } catch (e) {
        fallback();
        return;
      }
    }

    speakWithWebSpeech(text, gender, rateOverride, onDone, tokenCheck);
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
    const mode = modeOverride || (Store && Store.state.voiceGender) || "male";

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
          setTimeout(next, 360);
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
        try {
          ctx.close();
        } catch (e) {}
      }, 500);
    } catch (e) {}
  }

  return {
    speak,
    stopAll,
    playDialogueSequence,
    playEffect,
    hashText,
    getBuiltInClipUrl,
    resolveVoice,
    getDiagnostics,
    getMandarinVoices,
    setDiagnosticHandler
  };
})();
