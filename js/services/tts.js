/**
 * ============================================================================
 * SERVICE 2: TAIWANESE MANDARIN VOICE ENGINE (zh-TW) & DIALOGUE KARAOKE PLAYER
 * Supports Female (雅婷), Male (雲哲), Duet, Sequential Dialogue Playback
 * (alternating speaker voices + karaoke highlighting), and WebAudio SFX.
 * ============================================================================
 */
window.VoiceService = (function () {
  "use strict";

  const Store = window.AppStore;
  let cachedVoices = [];
  let seqToken = 0;

  function refreshVoices() {
    try {
      if (window.speechSynthesis) {
        cachedVoices = window.speechSynthesis.getVoices() || [];
      }
    } catch (e) {}
  }

  if (typeof window !== "undefined" && window.speechSynthesis) {
    refreshVoices();
    window.speechSynthesis.onvoiceschanged = refreshVoices;
  }

  function pickVoice(gender) {
    if (!cachedVoices.length) refreshVoices();
    const zhVoices = cachedVoices.filter((v) => /zh|cmn|chinese/i.test(v.lang + " " + v.name));
    const twVoices = zhVoices.filter((v) => /TW|Taiwan|Hant/i.test(v.lang + " " + v.name));
    const pool = twVoices.length ? twVoices : zhVoices;
    if (!pool.length) return null;

    if (gender === "male") {
      return (
        pool.find((v) => /YunJhe|Kangkang|Male|Danny|Zhiwei|雲哲/i.test(v.name)) ||
        pool[pool.length - 1]
      );
    }
    return (
      pool.find((v) => /Yating|HsiaoChen|Meijia|Hanhan|Female|雅婷|曉臻/i.test(v.name)) ||
      pool[0]
    );
  }

  function stopAll() {
    seqToken++;
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (e) {}
  }

  function speakSingle(text, gender, rateOverride, onDone, tokenCheck) {
    if (!text || !window.speechSynthesis) {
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
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "zh-TW";
      const v = pickVoice(gender);
      if (v) u.voice = v;
      u.rate = rateOverride || (Store && Store.state.voiceRate) || 1.0;
      u.pitch = gender === "male" ? 0.85 : 1.06;
      u.onend = finish;
      u.onerror = finish;
      window.speechSynthesis.speak(u);
      const estMs = Math.max(1500, text.length * 360);
      setTimeout(finish, estMs + 1000);
    } catch (e) {
      if (onDone) setTimeout(onDone, 250);
    }
  }

  function speak(text, modeOverride, rateOverride, onDone) {
    if (!text) {
      if (onDone) onDone();
      return;
    }
    stopAll();
    const myToken = seqToken;
    const mode = modeOverride || (Store && Store.state.voiceGender) || "female";
    if (mode === "duet") {
      speakSingle(
        text,
        "female",
        rateOverride,
        () => {
          setTimeout(() => {
            if (myToken !== seqToken) return;
            speakSingle(text, "male", rateOverride, onDone, myToken);
          }, 220);
        },
        myToken
      );
    } else {
      speakSingle(text, mode, rateOverride, onDone, myToken);
    }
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
    next();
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
    playEffect
  };
})();
