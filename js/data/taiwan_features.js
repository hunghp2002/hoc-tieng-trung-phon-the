/**
 * ============================================================================
 * DATA MODULE D: TAIWAN DIARY NEW FEATURE SUITE (zh.taiwandiary.vn INSPIRED)
 * 1. Pinyin ⟷ Zhuyin (ㄅㄆㄇㄈ Bopomofo) Engine + 6-Part Classroom Course + 404 Matrix
 * 2. 8 Practical Taiwan Topic Vocabulary Packs (Công xưởng, Trà sữa, 7-11, Thuê nhà, Y tế, Chợ đêm, Du học, Làm thêm/MRT)
 * 3. Extended Textbook Roadmap (Đương Đại 4–6, Thời Đại 3–4, Ultimate TOCFL, Từ vựng TOCFL Level 1–6)
 * 4. Taipei Video Shadowing Hub + Custom YouTube Lesson Builder
 * 5. Smart Chinese ⟷ Vietnamese Translator & 1:1 Ruby Pinyin / Zhuyin Annotator
 * 6. Community Forum, Daily Taiwan Translation Challenges, Leaderboard & TOCFL 2026 Blog
 * ============================================================================
 */
window.TaiwanFeaturesDB = (function () {
  "use strict";

  const DB = window.PlatformDB;

  // ==========================================================================
  // 1. PINYIN ⟷ ZHUYIN (ㄅㄆㄇㄈ BOPOMOFO) ENGINE & CLASSROOM CURRICULUM
  // ==========================================================================
  const TONE_VOWEL_MAP = {
    "ā": ["a", 1], "á": ["a", 2], "ǎ": ["a", 3], "à": ["a", 4],
    "ē": ["e", 1], "é": ["e", 2], "ě": ["e", 3], "è": ["e", 4],
    "ī": ["i", 1], "í": ["i", 2], "ǐ": ["i", 3], "ì": ["i", 4],
    "ō": ["o", 1], "ó": ["o", 2], "ǒ": ["o", 3], "ò": ["o", 4],
    "ū": ["u", 1], "ú": ["u", 2], "ǔ": ["u", 3], "ù": ["u", 4],
    "ǖ": ["ü", 1], "ǘ": ["ü", 2], "ǚ": ["ü", 3], "ǜ": ["ü", 4],
    "ń": ["n", 2], "ň": ["n", 3], "ǹ": ["n", 4],
    "ḿ": ["m", 2]
  };

  const WHOLE_SYLLABLE_ZHUYIN = {
    zhi: "ㄓ", chi: "ㄔ", shi: "ㄕ", ri: "ㄖ",
    zi: "ㄗ", ci: "ㄘ", si: "ㄙ",
    yi: "ㄧ", ya: "ㄧㄚ", yo: "ㄧㄛ", ye: "ㄧㄝ", yai: "ㄧㄞ",
    yao: "ㄧㄠ", you: "ㄧㄡ", yan: "ㄧㄢ", yin: "ㄧㄣ",
    yang: "ㄧㄤ", ying: "ㄧㄥ", yong: "ㄩㄥ",
    wu: "ㄨ", wa: "ㄨㄚ", wo: "ㄨㄛ", wai: "ㄨㄞ", wei: "ㄨㄟ",
    wan: "ㄨㄢ", wen: "ㄨㄣ", wang: "ㄨㄤ", weng: "ㄨㄥ",
    yu: "ㄩ", yue: "ㄩㄝ", yuan: "ㄩㄢ", yun: "ㄩㄣ",
    er: "ㄦ",
    a: "ㄚ", o: "ㄛ", e: "ㄜ", ai: "ㄞ", ei: "ㄟ", ao: "ㄠ", ou: "ㄡ",
    an: "ㄢ", en: "ㄣ", ang: "ㄤ", eng: "ㄥ"
  };

  const INITIAL_ZHUYIN = {
    zh: "ㄓ", ch: "ㄔ", sh: "ㄕ",
    b: "ㄅ", p: "ㄆ", m: "ㄇ", f: "ㄈ",
    d: "ㄉ", t: "ㄊ", n: "ㄋ", l: "ㄌ",
    g: "ㄍ", k: "ㄎ", h: "ㄏ",
    j: "ㄐ", q: "ㄑ", x: "ㄒ",
    r: "ㄖ", z: "ㄗ", c: "ㄘ", s: "ㄙ"
  };

  const FINAL_ZHUYIN = {
    a: "ㄚ", o: "ㄛ", e: "ㄜ", i: "ㄧ", u: "ㄨ", "ü": "ㄩ", v: "ㄩ",
    ai: "ㄞ", ei: "ㄟ", ao: "ㄠ", ou: "ㄡ",
    ia: "ㄧㄚ", ie: "ㄧㄝ", iao: "ㄧㄠ", iu: "ㄧㄡ", iou: "ㄧㄡ",
    ua: "ㄨㄚ", uo: "ㄨㄛ", uai: "ㄨㄞ", ui: "ㄨㄟ", uei: "ㄨㄟ",
    "üe": "ㄩㄝ", ve: "ㄩㄝ",
    an: "ㄢ", en: "ㄣ", ang: "ㄤ", eng: "ㄥ", ong: "ㄨㄥ",
    ian: "ㄧㄢ", in: "ㄧㄣ", iang: "ㄧㄤ", ing: "ㄧㄥ", iong: "ㄩㄥ",
    uan: "ㄨㄢ", un: "ㄨㄣ", uen: "ㄨㄣ", uang: "ㄨㄤ", ueng: "ㄨㄥ",
    "üan": "ㄩㄢ", van: "ㄩㄢ", "ün": "ㄩㄣ", vn: "ㄩㄣ"
  };

  // Build exact set of all ~412 valid toneless Pinyin syllables
  const PINYIN_MATRIX_ROWS = [
    ["∅", "", ["a", "o", "e", "ai", "ei", "ao", "ou", "an", "en", "ang", "eng", "er"]],
    ["b", "ㄅ", ["ba", "bo", "bi", "bu", "bai", "bei", "bao", "bie", "biao", "ban", "ben", "bin", "bian", "bang", "beng", "bing"]],
    ["p", "ㄆ", ["pa", "po", "pi", "pu", "pai", "pei", "pao", "pou", "pie", "piao", "pan", "pen", "pin", "pian", "pang", "peng", "ping"]],
    ["m", "ㄇ", ["ma", "mo", "me", "mi", "mu", "mai", "mei", "mao", "mou", "mie", "miao", "miu", "man", "men", "min", "mian", "mang", "meng", "ming"]],
    ["f", "ㄈ", ["fa", "fo", "fu", "fei", "fou", "fan", "fen", "fang", "feng"]],
    ["d", "ㄉ", ["da", "de", "di", "du", "dai", "dei", "dao", "dou", "die", "duo", "diao", "diu", "dui", "dan", "den", "dian", "duan", "dun", "dang", "deng", "ding", "dong"]],
    ["t", "ㄊ", ["ta", "te", "ti", "tu", "tai", "tei", "tao", "tou", "tie", "tuo", "tiao", "tui", "tan", "tian", "tuan", "tun", "tang", "teng", "ting", "tong"]],
    ["n", "ㄋ", ["na", "ne", "ni", "nu", "nü", "nai", "nei", "nao", "nou", "nie", "nuo", "nüe", "niao", "niu", "nan", "nen", "nin", "nian", "nuan", "nang", "neng", "ning", "nong", "niang"]],
    ["l", "ㄌ", ["la", "le", "li", "lu", "lü", "lai", "lei", "lao", "lou", "lia", "lie", "luo", "lüe", "liao", "liu", "lan", "lin", "lian", "luan", "lun", "lang", "leng", "ling", "long", "liang"]],
    ["g", "ㄍ", ["ga", "ge", "gu", "gai", "gei", "gao", "gou", "gua", "guo", "guai", "gui", "gan", "gen", "guan", "gun", "gang", "geng", "gong", "guang"]],
    ["k", "ㄎ", ["ka", "ke", "ku", "kai", "kei", "kao", "kou", "kua", "kuo", "kuai", "kui", "kan", "ken", "kuan", "kun", "kang", "keng", "kong", "kuang"]],
    ["h", "ㄏ", ["ha", "he", "hu", "hai", "hei", "hao", "hou", "hua", "huo", "huai", "hui", "han", "hen", "huan", "hun", "hang", "heng", "hong", "huang"]],
    ["j", "ㄐ", ["ji", "ju", "jia", "jie", "jue", "jiao", "jiu", "jin", "jun", "jian", "juan", "jing", "jiang", "jiong"]],
    ["q", "ㄑ", ["qi", "qu", "qia", "qie", "que", "qiao", "qiu", "qin", "qun", "qian", "quan", "qing", "qiang", "qiong"]],
    ["x", "ㄒ", ["xi", "xu", "xia", "xie", "xue", "xiao", "xiu", "xin", "xun", "xian", "xuan", "xing", "xiang", "xiong"]],
    ["zh", "ㄓ", ["zha", "zhe", "zhi", "zhu", "zhai", "zhei", "zhao", "zhou", "zhua", "zhuo", "zhuai", "zhui", "zhan", "zhen", "zhuan", "zhun", "zhang", "zheng", "zhong", "zhuang"]],
    ["ch", "ㄔ", ["cha", "che", "chi", "chu", "chai", "chao", "chou", "chua", "chuo", "chuai", "chui", "chan", "chen", "chuan", "chun", "chang", "cheng", "chong", "chuang"]],
    ["sh", "ㄕ", ["sha", "she", "shi", "shu", "shai", "shei", "shao", "shou", "shua", "shuo", "shuai", "shui", "shan", "shen", "shuan", "shun", "shang", "sheng", "shuang"]],
    ["r", "ㄖ", ["re", "ri", "ru", "rao", "rou", "ruo", "rui", "ran", "ren", "ruan", "run", "rang", "reng", "rong"]],
    ["z", "ㄗ", ["za", "ze", "zi", "zu", "zai", "zei", "zao", "zou", "zuo", "zui", "zan", "zen", "zuan", "zun", "zang", "zeng", "zong"]],
    ["c", "ㄘ", ["ca", "ce", "ci", "cu", "cai", "cao", "cou", "cuo", "cui", "can", "cen", "cuan", "cun", "cang", "ceng", "cong"]],
    ["s", "ㄙ", ["sa", "se", "si", "su", "sai", "sao", "sou", "suo", "sui", "san", "sen", "suan", "sun", "sang", "seng", "song"]],
    ["y", "ㄧ", ["ya", "yo", "yi", "yu", "ye", "yue", "yao", "you", "yin", "yun", "yan", "yuan", "ying", "yang", "yong"]],
    ["w", "ㄨ", ["wa", "wo", "wu", "wai", "wei", "wan", "wen", "wang", "weng"]]
  ];

  const VALID_SYLLABLES = new Set();
  PINYIN_MATRIX_ROWS.forEach((row) => row[2].forEach((s) => VALID_SYLLABLES.add(s)));

  function stripToneAndExtract(rawSyl) {
    let base = "";
    let tone = 5;
    const lower = String(rawSyl || "").toLowerCase().replace(/v/g, "ü");
    for (const ch of lower) {
      if (TONE_VOWEL_MAP[ch]) {
        base += TONE_VOWEL_MAP[ch][0];
        tone = TONE_VOWEL_MAP[ch][1];
      } else if (/[1-5]/.test(ch)) {
        tone = Number(ch);
      } else {
        base += ch;
      }
    }
    return { base, tone };
  }

  function applyToneToPinyin(baseSyl, toneNum) {
    const t = Number(toneNum) || 1;
    const s = String(baseSyl || "").toLowerCase();
    if (t === 5 || !s) return s;
    const marks = {
      a: ["ā", "á", "ǎ", "à"],
      o: ["ō", "ó", "ǒ", "ò"],
      e: ["ē", "é", "ě", "è"],
      i: ["ī", "í", "ǐ", "ì"],
      u: ["ū", "ú", "ǔ", "ù"],
      "ü": ["ǖ", "ǘ", "ǚ", "ǜ"]
    };
    if (s.includes("a")) return s.replace("a", marks.a[t - 1]);
    if (s.includes("o")) return s.replace("o", marks.o[t - 1]);
    if (s.includes("e")) return s.replace("e", marks.e[t - 1]);
    if (s.includes("iu")) return s.replace("u", marks.u[t - 1]);
    if (s.includes("ui")) return s.replace("i", marks.i[t - 1]);
    for (let i = s.length - 1; i >= 0; i--) {
      const ch = s[i];
      if (marks[ch]) return s.slice(0, i) + marks[ch][t - 1] + s.slice(i + 1);
    }
    return s;
  }

  function tonelessToZhuyinBody(base) {
    if (!base) return "";
    if (WHOLE_SYLLABLE_ZHUYIN[base]) return WHOLE_SYLLABLE_ZHUYIN[base];

    let init = "";
    let rest = base;
    for (const cand of ["zh", "ch", "sh", "b", "p", "m", "f", "d", "t", "n", "l", "g", "k", "h", "j", "q", "x", "r", "z", "c", "s"]) {
      if (base.startsWith(cand)) {
        init = cand;
        rest = base.slice(cand.length);
        break;
      }
    }
    if (!init) return FINAL_ZHUYIN[rest] || base;

    // j, q, x + u/ue/uan/un represent ü
    if ((init === "j" || init === "q" || init === "x") && rest.startsWith("u")) {
      if (rest === "u") rest = "ü";
      else if (rest === "ue") rest = "üe";
      else if (rest === "uan") rest = "üan";
      else if (rest === "un") rest = "ün";
    }

    const zyInit = INITIAL_ZHUYIN[init] || "";
    const zyFinal = FINAL_ZHUYIN[rest];
    if (!zyFinal) return "";
    return zyInit + zyFinal;
  }

  function singleSyllableToZhuyin(rawSyl) {
    const { base, tone } = stripToneAndExtract(rawSyl);
    const body = tonelessToZhuyinBody(base);
    if (!body) return rawSyl;
    if (tone === 1) return body;
    if (tone === 2) return body + "ˊ";
    if (tone === 3) return body + "ˇ";
    if (tone === 4) return body + "ˋ";
    return "˙" + body; // Taiwan MOE standard neutral tone dot precedes syllable
  }

  // Greedy + backtracking splitter for joined multi-syllable Pinyin (e.g. "xiǎojiě" -> ["xiǎo", "jiě"])
  function splitJoinedPinyinToken(token) {
    const cleanParts = String(token || "").split("'");
    if (cleanParts.length > 1) {
      return cleanParts.flatMap((p) => splitJoinedPinyinToken(p));
    }
    const chars = Array.from(token);
    // Map each char index to its toneless equivalent
    const tonelessChars = chars.map((c) => {
      const low = c.toLowerCase();
      if (TONE_VOWEL_MAP[low]) return TONE_VOWEL_MAP[low][0];
      if (low === "v") return "ü";
      return low;
    });
    const tonelessStr = tonelessChars.join("");
    if (VALID_SYLLABLES.has(tonelessStr)) return [token];

    const memo = new Map();
    function solve(idx) {
      if (idx === chars.length) return [];
      if (memo.has(idx)) return memo.get(idx);
      for (let len = Math.min(6, chars.length - idx); len >= 1; len--) {
        const subToneless = tonelessChars.slice(idx, idx + len).join("").replace(/[1-5]/g, "");
        if (VALID_SYLLABLES.has(subToneless)) {
          const rest = solve(idx + len);
          if (rest !== null) {
            const ans = [chars.slice(idx, idx + len).join(""), ...rest];
            memo.set(idx, ans);
            return ans;
          }
        }
      }
      memo.set(idx, null);
      return null;
    }

    const split = solve(0);
    return split || [token];
  }

  function pinyinToZhuyin(pinyinStr) {
    if (!pinyinStr) return "";
    // Handle alternatives like "zhè / zhèi" -> convert primary reading cleanly
    const primary = String(pinyinStr).split("/")[0].trim();
    const tokens = primary.match(/[A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜńňǹḿüÜ'1-5]+/g);
    if (!tokens) return "";
    const out = [];
    tokens.forEach((tok) => {
      const syls = splitJoinedPinyinToken(tok);
      syls.forEach((s) => out.push(singleSyllableToZhuyin(s)));
    });
    return out.join(" ");
  }

  // Synthesize Initial + Final + Tone in Interactive Syllable Machine
  function synthesizePinyinSyllable(initial, final, toneNum) {
    const init = initial === "∅" ? "" : initial;
    let fin = final;
    let ruleNote = "";
    let combined = "";

    if (!init) {
      if (fin === "i") { combined = "yi"; ruleNote = "Không có thanh mẫu: 'i' đứng một mình viết thành 'yi'."; }
      else if (fin.startsWith("i")) { combined = "y" + fin.slice(1); ruleNote = `Không có thanh mẫu: '${fin}' đổi 'i' đầu thành 'y' → '${combined}'.`; }
      else if (fin === "u") { combined = "wu"; ruleNote = "Không có thanh mẫu: 'u' đứng một mình viết thành 'wu'."; }
      else if (fin.startsWith("u")) {
        combined = fin === "ui" ? "wei" : fin === "un" ? "wen" : "w" + fin.slice(1);
        ruleNote = `Không có thanh mẫu: '${fin}' bắt đầu bằng 'u' viết thành '${combined}'.`;
      } else if (fin === "ü") { combined = "yu"; ruleNote = "Không có thanh mẫu: 'ü' thêm 'y' và bỏ 2 dấu chấm → 'yu'."; }
      else if (fin.startsWith("ü")) { combined = "y" + fin.replace("ü", "u"); ruleNote = `Không có thanh mẫu: '${fin}' thêm 'y' và bỏ 2 dấu chấm trên ü → '${combined}'.`; }
      else combined = fin;
    } else if ((init === "j" || init === "q" || init === "x") && fin.startsWith("ü")) {
      combined = init + fin.replace("ü", "u");
      ruleNote = `Quy tắc đặc biệt: '${init}' + '${fin}' lược bỏ hai dấu chấm trên đầu ü → viết thành '${combined}' (nhưng vẫn tròn môi đọc âm ü!).`;
    } else if (init === "y" && fin.startsWith("ü")) {
      combined = "y" + fin.replace("ü", "u");
      ruleNote = `Quy tắc đặc biệt: 'y' + '${fin}' bỏ hai dấu chấm trên ü → viết thành '${combined}'.`;
    } else if (init === "y" && fin === "i") {
      combined = "yi";
    } else if (init === "y" && fin.startsWith("i")) {
      combined = "y" + fin.slice(1);
    } else if (init === "w" && fin === "u") {
      combined = "wu";
    } else if (init === "w" && fin.startsWith("u")) {
      combined = fin === "ui" ? "wei" : fin === "un" ? "wen" : "w" + fin.slice(1);
    } else {
      combined = init + fin;
    }

    const valid = VALID_SYLLABLES.has(combined);
    const markedPy = valid ? applyToneToPinyin(combined, toneNum) : combined;
    const zy = valid ? singleSyllableToZhuyin(markedPy) : "";

    // Look up an authentic Traditional Chinese character example from our database
    let sampleWord = null;
    if (valid && DB && DB.ALL_WORDS) {
      sampleWord = DB.ALL_WORDS.find((w) => w.hz.length === 1 && w.py.split("/")[0].trim().toLowerCase() === markedPy.toLowerCase());
      if (!sampleWord) {
        sampleWord = DB.ALL_WORDS.find((w) => w.py.toLowerCase().split(/\s+/).includes(markedPy.toLowerCase()));
      }
    }
    const fallbackChars = SAMPLE_SYLLABLE_CHARS[combined];
    const sampleHz = sampleWord ? sampleWord.hz : (fallbackChars && fallbackChars[toneNum - 1]) || "";
    const sampleVi = sampleWord ? sampleWord.vi : "";

    return { valid, base: combined, py: markedPy, zy, ruleNote, sampleHz, sampleVi };
  }

  const SAMPLE_SYLLABLE_CHARS = {
    ma: ["媽", "麻", "馬", "罵"],
    ba: ["八", "拔", "把", "爸"],
    pa: ["趴", "爬", "怕", "怕"],
    da: ["搭", "達", "打", "大"],
    ta: ["他", "塔", "塔", "踏"],
    na: ["拿", "拿", "哪", "那"],
    la: ["拉", "拿", "喇", "辣"],
    ga: ["咖", "嘎", "尬", "尬"],
    ka: ["咖", "卡", "卡", "卡"],
    ha: ["哈", "蛤", "哈", "哈"],
    ji: ["機", "及", "幾", "記"],
    qi: ["七", "騎", "起", "氣"],
    xi: ["西", "習", "洗", "細"],
    ju: ["居", "局", "舉", "句"],
    qu: ["區", "渠", "取", "去"],
    xu: ["需", "徐", "許", "續"],
    zhi: ["知", "直", "紙", "至"],
    chi: ["吃", "遲", "尺", "翅"],
    shi: ["師", "十", "史", "是"],
    ri: ["日", "日", "日", "日"],
    zi: ["資", "詞", "子", "字"],
    ci: ["次", "詞", "此", "次"],
    si: ["思", "死", "死", "四"],
    yi: ["一", "移", "以", "意"],
    wu: ["屋", "無", "五", "物"],
    yu: ["迂", "魚", "雨", "玉"],
    bo: ["波", "伯", "跛", "播"],
    po: ["坡", "婆", "頗", "破"],
    mo: ["摸", "謨", "抹", "墨"],
    fo: ["佛", "佛", "佛", "佛"],
    de: ["德", "得", "得", "的"],
    te: ["特", "特", "特", "特"],
    ne: ["呢", "呢", "吶", "呢"],
    le: ["勒", "樂", "了", "樂"],
    ge: ["哥", "格", "葛", "個"],
    ke: ["科", "咳", "渴", "課"],
    he: ["喝", "和", "賀", "賀"],
    ai: ["哀", "癌", "矮", "愛"],
    hao: ["高", "毫", "好", "號"],
    ni: ["妮", "泥", "你", "逆"],
    wo: ["窩", "我", "我", "握"],
    tai: ["胎", "臺", "太", "太"],
    wan: ["灣", "完", "晚", "萬"],
    cha: ["差", "茶", "查", "岔"],
    qing: ["青", "情", "請", "慶"],
    wen: ["溫", "文", "吻", "問"],
    xie: ["些", "鞋", "寫", "謝"],
    huan: ["歡", "還", "緩", "換"],
    ying: ["應", "迎", "影", "硬"],
    jia: ["家", "夾", "假", "價"],
    tian: ["天", "甜", "舔", "田"],
    zhong: ["中", "種", "種", "重"],
    guo: ["鍋", "國", "果", "過"]
  };

  function getFourTonesForSyllable(baseSyl) {
    const clean = String(baseSyl || "ma").toLowerCase();
    const chars = SAMPLE_SYLLABLE_CHARS[clean] || [];
    return [1, 2, 3, 4].map((t) => {
      const py = applyToneToPinyin(clean, t);
      const zy = singleSyllableToZhuyin(py);
      let hz = chars[t - 1] || "";
      let vi = "";
      if (DB && DB.ALL_WORDS) {
        const hit =
          DB.ALL_WORDS.find((w) => w.hz.length === 1 && w.py.split("/")[0].trim().toLowerCase() === py) ||
          DB.ALL_WORDS.find((w) => w.py.toLowerCase().split(/\s+/)[0] === py);
        if (hit) {
          hz = hit.hz;
          vi = hit.vi;
        }
      }
      return { tone: t, py, zy, hz: hz || py, vi };
    });
  }

  // 21 Initials grouped into 6 Mouth-Position Groups (matching zh.taiwandiary.vn/hoc-pinyin)
  const PINYIN_INITIAL_GROUPS = [
    {
      title: "Nhóm 1: Âm hai môi & môi răng (b · p · m · f)",
      desc: "Mím hai môi bật hơi nhẹ/mạnh hoặc chạm răng trên vào môi dưới.",
      items: [
        { py: "b", zy: "ㄅ", ipa: "[p]", asp: "Không bật hơi", tip: "Đọc giống 'p' không bật hơi (gần 'b' nhẹ nhưng không rung dây thanh).", mouth: "Mím chặt hai môi rồi mở nhẹ ra, không đẩy luồng hơi mạnh.", exHz: "爸爸", exPy: "bàba", exVi: "bố, ba" },
        { py: "p", zy: "ㄆ", ipa: "[pʰ]", asp: "Bật hơi mạnh", tip: "Giống 'b' nhưng BẬT HƠI thật mạnh ra ngoài (tờ giấy trước miệng phải bay!).", mouth: "Mím hai môi nén hơi rồi bật mạnh luồng khí ra.", exHz: "朋友", exPy: "péngyǒu", exVi: "bạn bè" },
        { py: "m", zy: "ㄇ", ipa: "[m]", asp: "Âm mũi", tip: "Đọc giống hoàn toàn chữ 'm' trong tiếng Việt.", mouth: "Mím hai môi, đẩy âm rung qua khoang mũi.", exHz: "媽媽", exPy: "māma", exVi: "mẹ" },
        { py: "f", zy: "ㄈ", ipa: "[f]", asp: "Ma sát", tip: "Đọc giống chữ 'ph' tiếng Việt nhưng nhẹ và gọn hơn.", mouth: "Răng cửa trên chạm nhẹ môi dưới, thổi hơi qua khe hở.", exHz: "飛機", exPy: "fēijī", exVi: "máy bay" }
      ]
    },
    {
      title: "Nhóm 2: Âm đầu lưỡi giữa (d · t · n · l)",
      desc: "Đầu lưỡi chạm chân răng trên, phân biệt rõ d (không bật) và t (bật hơi mạnh).",
      items: [
        { py: "d", zy: "ㄉ", ipa: "[t]", asp: "Không bật hơi", tip: "Đọc giống chữ 't' tiếng Việt ('tơ'), tuyệt đối không đọc thành 'đ'!", mouth: "Đầu lưỡi chạm chân răng trên rồi buông nhẹ, không bật hơi.", exHz: "大家", exPy: "dàjiā", exVi: "mọi người" },
        { py: "t", zy: "ㄊ", ipa: "[tʰ]", asp: "Bật hơi mạnh", tip: "Đọc giống chữ 'th' tiếng Việt nhưng BẬT HƠI mạnh ra ngoài.", mouth: "Đầu lưỡi chạm lợi trên, nén hơi và bật mạnh.", exHz: "臺灣", exPy: "Táiwān", exVi: "Đài Loan" },
        { py: "n", zy: "ㄋ", ipa: "[n]", asp: "Âm mũi", tip: "Đọc giống chữ 'n' tiếng Việt.", mouth: "Đầu lưỡi chạm chân răng trên, âm thoát qua mũi.", exHz: "你好", exPy: "nǐ hǎo", exVi: "xin chào" },
        { py: "l", zy: "ㄌ", ipa: "[l]", asp: "Âm biên", tip: "Đọc giống chữ 'l' tiếng Việt (tránh nhầm với 'n').", mouth: "Đầu lưỡi chạm lợi trên, hơi thoát ra hai bên rìa lưỡi.", exHz: "老師", exPy: "lǎoshī", exVi: "giáo viên" }
      ]
    },
    {
      title: "Nhóm 3: Âm cuống lưỡi (g · k · h)",
      desc: "Gốc lưỡi nâng lên sát ngạc mềm; k bật hơi mạnh, h ma sát nhẹ ở cổ họng.",
      items: [
        { py: "g", zy: "ㄍ", ipa: "[k]", asp: "Không bật hơi", tip: "Đọc giống chữ 'c/k' tiếng Việt (không bật hơi).", mouth: "Cuống lưỡi nâng lên chạm ngạc mềm rồi hạ nhẹ.", exHz: "哥哥", exPy: "gēge", exVi: "anh trai" },
        { py: "k", zy: "ㄎ", ipa: "[kʰ]", asp: "Bật hơi mạnh", tip: "Đọc giống 'kh' tiếng Việt nhưng BẬT HƠI mạnh từ cuống họng.", mouth: "Cuống lưỡi ép chặt ngạc mềm rồi bật luồng hơi ra.", exHz: "咖啡", exPy: "kāfēi", exVi: "cà phê" },
        { py: "h", zy: "ㄏ", ipa: "[x]", asp: "Ma sát", tip: "Đọc giữa 'h' và 'kh' nhẹ của tiếng Việt.", mouth: "Cuống lưỡi nâng gần ngạc mềm tạo khe hở nhỏ cho hơi đi qua.", exHz: "好喝", exPy: "hǎohē", exVi: "ngon (đồ uống)" }
      ]
    },
    {
      title: "Nhóm 4: Âm mặt lưỡi (j · q · x)",
      desc: "Mặt lưỡi ép lên ngạc cứng, khóe miệng kéo dẹt như mỉm cười; đi với ü bỏ 2 chấm.",
      items: [
        { py: "j", zy: "ㄐ", ipa: "[tɕ]", asp: "Không bật hơi", tip: "Gần giống 'ch' tiếng Việt nhưng lưỡi dẹt, môi cười nhẹ, KHÔNG bật hơi.", mouth: "Mặt lưỡi áp ngạc cứng, đầu lưỡi tì sau răng cửa dưới.", exHz: "捷運", exPy: "jiéyùn", exVi: "tàu điện MRT" },
        { py: "q", zy: "ㄑ", ipa: "[tɕʰ]", asp: "Bật hơi mạnh", tip: "Khẩu hình giống 'j' nhưng BẬT HƠI mạnh qua khe mặt lưỡi.", mouth: "Đầu lưỡi vẫn tì sau răng dưới, bật luồng gió mạnh.", exHz: "請問", exPy: "qǐngwèn", exVi: "xin hỏi" },
        { py: "x", zy: "ㄒ", ipa: "[ɕ]", asp: "Ma sát êm", tip: "Gần giống 'x' tiếng Việt nhưng mặt lưỡi nâng cao, âm mảnh và êm.", mouth: "Khóe miệng kéo ngang, mặt lưỡi nâng sát ngạc cứng.", exHz: "謝謝", exPy: "xièxie", exVi: "cảm ơn" }
      ]
    },
    {
      title: "Nhóm 5: Âm cong lưỡi (zh · ch · sh · r)",
      desc: "Uốn cong đầu lưỡi lên vòm trên (ở Đài Loan đọc cong lưỡi vừa phải, tự nhiên).",
      items: [
        { py: "zh", zy: "ㄓ", ipa: "[ʈʂ]", asp: "Không bật hơi", tip: "Uốn đầu lưỡi lên vòm miệng (như 'tr' nhẹ), KHÔNG bật hơi.", mouth: "Đầu lưỡi cong chạm ngạc cứng rồi buông nhẹ.", exHz: "珍珠", exPy: "zhēnzhū", exVi: "trân châu" },
        { py: "ch", zy: "ㄔ", ipa: "[ʈʂʰ]", asp: "Bật hơi mạnh", tip: "Giống 'zh' uốn lưỡi nhưng BẬT HƠI mạnh ra ngoài.", mouth: "Uốn đầu lưỡi chạm ngạc cứng, nén hơi rồi bật mạnh.", exHz: "吃飯", exPy: "chīfàn", exVi: "ăn cơm" },
        { py: "sh", zy: "ㄕ", ipa: "[ʂ]", asp: "Ma sát", tip: "Uốn lưỡi đọc giống 's' nặng, xì hơi đều.", mouth: "Đầu lưỡi uốn lên gần ngạc cứng tạo khe hẹp.", exHz: "時間", exPy: "shíjiān", exVi: "thời gian" },
        { py: "r", zy: "ㄖ", ipa: "[ʐ]", asp: "Hữu thanh", tip: "Uốn lưỡi giống 'sh' nhưng rung dây thanh êm (không rung lưỡi kiểu 'r' Việt).", mouth: "Uốn đầu lưỡi lên vòm trên và phát âm hữu thanh.", exHz: "日本", exPy: "Rìběn", exVi: "Nhật Bản" }
      ]
    },
    {
      title: "Nhóm 6: Âm đầu lưỡi thẳng (z · c · s) & Bán nguyên âm (y · w)",
      desc: "Đầu lưỡi đặt thẳng sát mặt sau răng cửa (không uốn lưỡi); c bật hơi mạnh.",
      items: [
        { py: "z", zy: "ㄗ", ipa: "[ts]", asp: "Không bật hơi", tip: "Đầu lưỡi thẳng chạm sau răng trên ('ch/d' nhẹ), không bật hơi.", mouth: "Lưỡi phẳng chạm sau răng cửa trên rồi buông nhẹ.", exHz: "早安", exPy: "zǎo'ān", exVi: "chào buổi sáng" },
        { py: "c", zy: "ㄘ", ipa: "[tsʰ]", asp: "Bật hơi mạnh", tip: "Giống 'z' thẳng lưỡi nhưng BẬT HƠI mạnh qua kẽ răng.", mouth: "Đầu lưỡi tì sau răng trên rồi bật mạnh luồng khí.", exHz: "餐廳", exPy: "cāntīng", exVi: "nhà hàng" },
        { py: "s", zy: "ㄙ", ipa: "[s]", asp: "Ma sát", tip: "Đọc giống 'x' nhẹ tiếng Việt, đầu lưỡi thẳng.", mouth: "Đầu lưỡi đặt sát sau răng cửa, đẩy hơi xì nhẹ.", exHz: "夜市", exPy: "yèshì", exVi: "chợ đêm" },
        { py: "y", zy: "ㄧ", ipa: "[j]", asp: "Bán nguyên âm", tip: "Đọc giống 'i' nhẹ (ở Đài Loan không đọc nặng thành 'dờ').", mouth: "Miệng hơi mở dẹt như phát âm 'i'.", exHz: "夜市", exPy: "yèshì", exVi: "chợ đêm" },
        { py: "w", zy: "ㄨ", ipa: "[w]", asp: "Bán nguyên âm", tip: "Đọc giống 'u/qu' tròn môi (KHÔNG đọc thành 'vờ'!).", mouth: "Chúm tròn môi lại rồi mở dần khi nối vào vần.", exHz: "外帶", exPy: "wàidài", exVi: "mang về" }
      ]
    }
  ];

  // 36 Finals grouped into 4 Groups
  const PINYIN_FINAL_GROUPS = [
    {
      title: "1. Vận mẫu đơn (a · o · e · i · u · ü)",
      items: [
        { py: "a", zy: "ㄚ", ipa: "[a]", tip: "Mở miệng rộng tự nhiên như 'a' tiếng Việt.", exHz: "茶", exPy: "chá", exVi: "trà" },
        { py: "o", zy: "ㄛ", ipa: "[o]", tip: "Tròn môi đọc giữa 'ô' và 'ua' (sau b/p/m/f nghe gần bua/mua).", exHz: "我", exPy: "wǒ", exVi: "tôi" },
        { py: "e", zy: "ㄜ", ipa: "[ɤ]", tip: "Đọc giống 'ơ' tiếng Việt, cuống lưỡi hơi nâng.", exHz: "喝", exPy: "hē", exVi: "uống" },
        { py: "i", zy: "ㄧ", ipa: "[i]", tip: "Đọc 'i'; riêng sau z/c/s/zh/ch/sh/r đọc thành 'ư' ngắn!", exHz: "你", exPy: "nǐ", exVi: "bạn" },
        { py: "u", zy: "ㄨ", ipa: "[u]", tip: "Chúm tròn môi đọc 'u'.", exHz: "書", exPy: "shū", exVi: "sách" },
        { py: "ü", zy: "ㄩ", ipa: "[y]", tip: "Lưỡi giữ âm 'i' nhưng môi chúm tròn giữ nguyên ('uy' khép kín). Sau j/q/x/y bỏ 2 chấm!", exHz: "魚", exPy: "yú", exVi: "cá" }
      ]
    },
    {
      title: "2. Vận mẫu kép & đặc biệt (ai · ei · ao · ou · ia · ie · ua · uo · üe · iao · iu · uai · ui · er)",
      items: [
        { py: "ai", zy: "ㄞ", ipa: "[ai]", tip: "Đọc giống 'ai' tiếng Việt.", exHz: "來", exPy: "lái", exVi: "đến" },
        { py: "ei", zy: "ㄟ", ipa: "[ei]", tip: "Đọc giống 'ây' nhẹ gọn.", exHz: "杯", exPy: "bēi", exVi: "cốc, ly" },
        { py: "ao", zy: "ㄠ", ipa: "[au]", tip: "Đọc giống 'ao' tiếng Việt.", exHz: "好", exPy: "hǎo", exVi: "tốt" },
        { py: "ou", zy: "ㄡ", ipa: "[ou]", tip: "Đọc giống 'âu / ôu'.", exHz: "走", exPy: "zǒu", exVi: "đi" },
        { py: "ia", zy: "ㄧㄚ", ipa: "[ja]", tip: "Nối nhanh 'i + a'.", exHz: "家", exPy: "jiā", exVi: "nhà" },
        { py: "ie", zy: "ㄧㄝ", ipa: "[jɛ]", tip: "Đọc 'i + ê' (kết thúc bằng ê).", exHz: "謝謝", exPy: "xièxie", exVi: "cảm ơn" },
        { py: "ua", zy: "ㄨㄚ", ipa: "[wa]", tip: "Đọc giống 'oa'.", exHz: "花", exPy: "huā", exVi: "hoa" },
        { py: "uo", zy: "ㄨㄛ", ipa: "[wo]", tip: "Đọc 'ua / uô' tròn môi.", exHz: "國", exPy: "guó", exVi: "quốc gia" },
        { py: "üe", zy: "ㄩㄝ", ipa: "[ɥɛ]", tip: "Chúm môi 'ü' mở nhanh sang 'ê' (sau j/q/x/y viết ue).", exHz: "月", exPy: "yuè", exVi: "tháng" },
        { py: "iao", zy: "ㄧㄠ", ipa: "[jau]", tip: "Nối 'i + ao'.", exHz: "小姐", exPy: "xiǎojiě", exVi: "cô, tiểu thư" },
        { py: "iu", zy: "ㄧㄡ", ipa: "[jou]", tip: "Viết tắt của 'iou', đọc 'i + âu' (iêu).", exHz: "九", exPy: "jiǔ", exVi: "số 9" },
        { py: "uai", zy: "ㄨㄞ", ipa: "[wai]", tip: "Đọc giống 'oai'.", exHz: "快", exPy: "kuài", exVi: "nhanh" },
        { py: "ui", zy: "ㄨㄟ", ipa: "[wei]", tip: "Viết tắt của 'uei', đọc 'u + ây' (uây).", exHz: "對", exPy: "duì", exVi: "đúng" },
        { py: "er", zy: "ㄦ", ipa: "[ɑɻ]", tip: "Phát âm 'ơ' đồng thời cuộn nhẹ đầu lưỡi lên.", exHz: "二", exPy: "èr", exVi: "số 2" }
      ]
    },
    {
      title: "3. Vận mẫu mũi trước -n (an · en · in · ün · ian · uan · üan · un)",
      items: [
        { py: "an", zy: "ㄢ", ipa: "[an]", tip: "Đọc 'an', kết thúc đầu lưỡi chạm lợi trên.", exHz: "飯", exPy: "fàn", exVi: "cơm" },
        { py: "en", zy: "ㄣ", ipa: "[ən]", tip: "Đọc giống 'ân' tiếng Việt.", exHz: "人", exPy: "rén", exVi: "người" },
        { py: "in", zy: "ㄧㄣ", ipa: "[in]", tip: "Đọc giống 'in' tiếng Việt.", exHz: "新", exPy: "xīn", exVi: "mới" },
        { py: "ün", zy: "ㄩㄣ", ipa: "[yn]", tip: "Đọc 'ü + n' (uyn khép môi; sau j/q/x/y viết un).", exHz: "捷運", exPy: "jiéyùn", exVi: "MRT" },
        { py: "ian", zy: "ㄧㄢ", ipa: "[jɛn]", tip: "CỰC QUAN TRỌNG: Đọc là 'i-en' (gần 'iên'), KHÔNG đọc 'i-an'!", exHz: "天", exPy: "tiān", exVi: "trời, ngày" },
        { py: "uan", zy: "ㄨㄢ", ipa: "[wan]", tip: "Đọc giống 'oan'.", exHz: "臺灣", exPy: "Táiwān", exVi: "Đài Loan" },
        { py: "üan", zy: "ㄩㄢ", ipa: "[ɥɛn]", tip: "Đọc 'uy + en' (uyên; sau j/q/x/y viết uan).", exHz: "遠", exPy: "yuǎn", exVi: "xa" },
        { py: "un", zy: "ㄨㄣ", ipa: "[wən]", tip: "Viết tắt của 'uen', đọc 'uân'.", exHz: "請問", exPy: "qǐngwèn", exVi: "xin hỏi" }
      ]
    },
    {
      title: "4. Vận mẫu mũi sau -ng (ang · eng · ing · ong · iang · uang · ueng · iong)",
      items: [
        { py: "ang", zy: "ㄤ", ipa: "[ɑŋ]", tip: "Mở rộng khoang họng vang mũi sau 'ang'.", exHz: "忙", exPy: "máng", exVi: "bận" },
        { py: "eng", zy: "ㄥ", ipa: "[əŋ]", tip: "Đọc 'âng' vang mũi sau.", exHz: "冷", exPy: "lěng", exVi: "lạnh" },
        { py: "ing", zy: "ㄧㄥ", ipa: "[iŋ]", tip: "Đọc 'ing' vang cuống họng.", exHz: "請", exPy: "qǐng", exVi: "xin mời" },
        { py: "ong", zy: "ㄨㄥ", ipa: "[ʊŋ]", tip: "Tròn môi đọc 'ung'.", exHz: "中文", exPy: "Zhōngwén", exVi: "tiếng Trung" },
        { py: "iang", zy: "ㄧㄤ", ipa: "[jɑŋ]", tip: "Nối nhanh 'i + ang'.", exHz: "想", exPy: "xiǎng", exVi: "muốn, nhớ" },
        { py: "uang", zy: "ㄨㄤ", ipa: "[wɑŋ]", tip: "Đọc giống 'oang'.", exHz: "王", exPy: "Wáng", exVi: "họ Vương" },
        { py: "ueng", zy: "ㄨㄥ", ipa: "[wəŋ]", tip: "Chỉ đứng độc lập thành 'weng' (u + âng).", exHz: "翁", exPy: "wēng", exVi: "cụ ông" },
        { py: "iong", zy: "ㄩㄥ", ipa: "[jʊŋ]", tip: "Đọc nối 'i + ung' (iung).", exHz: "用", exPy: "yòng", exVi: "sử dụng" }
      ]
    }
  ];

  // Full 37 Zhuyin (Bopomofo) Alphabet Cards
  const ZHUYIN_37 = [
    ["ㄅ", "b", "爸爸"], ["ㄆ", "p", "朋友"], ["ㄇ", "m", "媽媽"], ["ㄈ", "f", "飛機"],
    ["ㄉ", "d", "大家"], ["ㄊ", "t", "臺灣"], ["ㄋ", "n", "你好"], ["ㄌ", "l", "老師"],
    ["ㄍ", "g", "哥哥"], ["ㄎ", "k", "咖啡"], ["ㄏ", "h", "好喝"],
    ["ㄐ", "j", "捷運"], ["ㄑ", "q", "請問"], ["ㄒ", "x", "謝謝"],
    ["ㄓ", "zh", "珍珠"], ["ㄔ", "ch", "吃飯"], ["ㄕ", "sh", "時間"], ["ㄖ", "r", "日本"],
    ["ㄗ", "z", "早安"], ["ㄘ", "c", "餐廳"], ["ㄙ", "s", "夜市"],
    ["ㄧ", "i / y", "衣服"], ["ㄨ", "u / w", "烏龍茶"], ["ㄩ", "ü / yu", "魚"],
    ["ㄚ", "a", "茶"], ["ㄛ", "o", "我"], ["ㄜ", "e", "喝"], ["ㄝ", "ê / ie", "謝謝"],
    ["ㄞ", "ai", "來"], ["ㄟ", "ei", "杯子"], ["ㄠ", "ao", "好"], ["ㄡ", "ou", "走"],
    ["ㄢ", "an", "飯"], ["ㄣ", "en", "人"], ["ㄤ", "ang", "忙"], ["ㄥ", "eng", "冷"],
    ["ㄦ", "er", "二"]
  ];

  // Confusable Pairs Listening Quiz for Vietnamese Learners
  const CONFUSABLE_PAIRS_QUIZ = [
    { tag: "Không bật hơi vs Bật hơi (b / p)", promptHz: "朋友", promptPy: "péngyǒu", options: ["péngyǒu (ㄆㄥˊ ㄧㄡˇ)", "béngyǒu (ㄅㄥˊ ㄧㄡˇ)"], ans: 0, tip: "p (ㄆ) bật hơi mạnh ra ngoài, còn b (ㄅ) không bật hơi." },
    { tag: "Không bật hơi vs Bật hơi (d / t)", promptHz: "臺灣", promptPy: "Táiwān", options: ["Dáiwān (ㄉㄞˊ ㄨㄢ)", "Táiwān (ㄊㄞˊ ㄨㄢ)"], ans: 1, tip: "t (ㄊ) đọc như 'th' bật hơi mạnh; d (ㄉ) đọc như 't' không bật hơi." },
    { tag: "Không bật hơi vs Bật hơi (g / k)", promptHz: "咖啡", promptPy: "kāfēi", options: ["kāfēi (ㄎㄚ ㄈㄟ)", "gāfēi (ㄍㄚ ㄈㄟ)"], ans: 0, tip: "k (ㄎ) bật hơi mạnh từ cuống lưỡi; g (ㄍ) đọc 'c/k' nhẹ." },
    { tag: "Mặt lưỡi vs Cong lưỡi (q / ch)", promptHz: "請問", promptPy: "qǐngwèn", options: ["chǐngwèn (ㄔㄥˇ ㄨㄣˋ)", "qǐngwèn (ㄑㄧㄥˇ ㄨㄣˋ)"], ans: 1, tip: "q (ㄑ) dẹt môi cười nhẹ + bật hơi; ch (ㄔ) uốn lưỡi lên vòm miệng." },
    { tag: "Cong lưỡi vs Thẳng lưỡi (zh / z)", promptHz: "早安", promptPy: "zǎo'ān", options: ["zǎo'ān (ㄗㄠˇ ㄢ)", "zhǎo'ān (ㄓㄠˇ ㄢ)"], ans: 0, tip: "z (ㄗ) đầu lưỡi đặt thẳng sau răng cửa; zh (ㄓ) uốn đầu lưỡi." },
    { tag: "Vần ian (đọc i-en, không đọc i-an)", promptHz: "天氣", promptPy: "tiānqì", options: ["tiānqì (ㄊㄧㄢ ㄑㄧˋ — đọc thiên)", "tānqì (ㄊㄢ ㄑㄧˋ — đọc than)"], ans: 0, tip: "Vần ian (ㄧㄢ) luôn đọc là 'i-en' (gần 'iên' tiếng Việt)!" },
    { tag: "Quy tắc j/q/x + ü bỏ 2 chấm", promptHz: "去", promptPy: "qù", options: ["qù (ㄑㄩˋ — tròn môi âm ü)", "kù (ㄎㄨˋ — âm u thường)"], ans: 0, tip: "Sau j, q, x, y chữ ü bỏ 2 chấm thành u nhưng vẫn đọc tròn môi ü (ㄑㄩˋ)!" },
    { tag: "Vần mũi trước -n vs mũi sau -ng", promptHz: "歡迎", promptPy: "huānyíng", options: ["huānyíng (-n rồi -ng)", "huāngyín (-ng rồi -n)"], ans: 0, tip: "歡 (huān = ㄏㄨㄢ mũi trước) + 迎 (yíng = ㄧㄥˊ mũi sau)." }
  ];

  // ==========================================================================
  // 2. 8 PRACTICAL TAIWAN TOPIC VOCABULARY PACKS (100% WITH EXAMPLE PINYIN!)
  // ==========================================================================
  const RAW_TOPIC_PACKS = [
    {
      id: "factory",
      name: "Tiếng Trung Công xưởng & Bán dẫn",
      shortName: "Công xưởng",
      icon: "🏭",
      badge: "Đi làm Đài Loan",
      desc: "Tăng ca, giao ca với tổ trưởng (領班), dây chuyền, QC (品管), báo máy hỏng & phiếu lương",
      words: [
        ["加班", "jiābān", "GIA BAN", "Động từ", "Tăng ca, làm thêm giờ", "A2", "明天我們生產線要加班兩個小時。", "Míngtiān wǒmen shēngchǎnxiàn yào jiābān liǎng ge xiǎoshí.", "Ngày mai dây chuyền của chúng ta phải tăng ca 2 tiếng."],
        ["領班", "lǐngbān", "LĨNH BAN", "Danh từ", "Tổ trưởng, ca trưởng", "B1", "如果有問題，請馬上報告領班。", "Rúguǒ yǒu wèntí, qǐng mǎshàng bàogào lǐngbān.", "Nếu có vấn đề, hãy báo ngay cho tổ trưởng."],
        ["生產線", "shēngchǎnxiàn", "SINH SẢN TUYẾN", "Danh từ", "Dây chuyền sản xuất", "B1", "這條生產線負責組裝電子零件。", "Zhè tiáo shēngchǎnxiàn fùzé zǔzhuāng diànzǐ língjiàn.", "Dây chuyền sản xuất này phụ trách lắp ráp linh kiện điện tử."],
        ["不良品", "bùliángpǐn", "BẤT LƯƠNG PHẨM", "Danh từ", "Hàng lỗi, phế phẩm (NG)", "B1", "請問這個不良品要放在哪裡？", "Qǐngwèn zhège bùliángpǐn yào fàng zài nǎlǐ?", "Xin hỏi hàng lỗi này phải để ở đâu ạ?"],
        ["品管", "pǐnguǎn", "PHẨM QUẢN", "Danh từ", "Kiểm soát chất lượng (QC)", "B1", "出貨以前一定要經過品管檢查。", "Chūhuò yǐqián yídìng yào jīngguò pǐnguǎn jiǎnchá.", "Trước khi xuất hàng nhất định phải qua kiểm tra QC."],
        ["機台故障", "jītái gùzhàng", "CƠ ĐÀI CỐ CHƯỚNG", "Cụm từ", "Máy móc bị trục trặc / hỏng", "B1", "領班，這台機台好像故障了！", "Lǐngbān, zhè tái jītái hǎoxiàng gùzhàng le!", "Tổ trưởng ơi, cỗ máy này hình như bị hỏng rồi!"],
        ["早班", "zǎobān", "TẢO BAN", "Danh từ", "Ca sáng", "A2", "這個禮拜我上早班，下禮拜換夜班。", "Zhège lǐbài wǒ shàng zǎobān, xià lǐbài huàn yèbān.", "Tuần này tôi làm ca sáng, tuần sau đổi sang ca đêm."],
        ["夜班", "yèbān", "DẠ BAN", "Danh từ", "Ca đêm", "A2", "上夜班會有額外的夜班津貼。", "Shàng yèbān huì yǒu éwài de yèbān jīntiē.", "Làm ca đêm sẽ có thêm phụ cấp ca đêm."],
        ["打卡", "dǎkǎ", "ĐẢ CA", "Động từ", "Chấm công, quẹt thẻ vào/tan ca", "A2", "上下班別忘了打卡喔！", "Shàngxiàbān bié wàng le dǎkǎ o!", "Đi làm và tan ca đừng quên chấm công nhé!"],
        ["薪資單", "xīnzīdān", "TÂN TƯ ĐƠN", "Danh từ", "Phiếu lương, bảng lương", "B1", "發薪水那天請核對你的薪資單。", "Fā xīnshuǐ nà tiān qǐng héduì nǐ de xīnzīdān.", "Ngày phát lương hãy đối chiếu kỹ phiếu lương của bạn."],
        ["無塵室", "wúchénshì", "VÔ TRẦN THẤT", "Danh từ", "Phòng sạch (nhà máy bán dẫn)", "B2", "進無塵室以前要穿防塵衣。", "Jìn wúchénshì yǐqián yào chuān fángchényī.", "Trước khi vào phòng sạch phải mặc đồ chống bụi."],
        ["交接", "jiāojiē", "GIAO TIẾP", "Động từ", "Bàn giao ca", "B1", "下班前要把工作進度交接清楚。", "Xiàbān qián yào bǎ gōngzuò jìndù jiāojiē qīngchǔ.", "Trước khi tan ca phải bàn giao rõ ràng tiến độ công việc."]
      ]
    },
    {
      id: "bubbletea",
      name: "Gọi Trà Sữa & Đồ Uống Đài Loan",
      shortName: "Trà sữa",
      icon: "🧋",
      badge: "Chuẩn Đài Bắc",
      desc: "Chỉnh độ đường (微糖 30%, 半糖), độ đá (少冰, 去冰), topping trân châu & mang về (外帶)",
      words: [
        ["珍珠奶茶", "zhēnzhū nǎichá", "TRÂN CHÂU NÃI TRÀ", "Danh từ", "Trà sữa trân châu", "A1", "我要一杯大杯的珍珠奶茶。", "Wǒ yào yì bēi dà bēi de zhēnzhū nǎichá.", "Cho tôi 1 ly trà sữa trân châu cỡ lớn."],
        ["微糖", "wéitáng", "VI ĐƯỜNG", "Danh từ", "30% đường (ít đường chuẩn Đài Loan)", "A2", "這杯紅茶拿鐵請幫我做微糖少冰。", "Zhè bēi hóngchá nátiě qǐng bāng wǒ zuò wéitáng shǎobīng.", "Ly hồng trà sữa tươi này làm giúp mình 30% đường, ít đá nhé."],
        ["半糖", "bàntáng", "BÁN ĐƯỜNG", "Danh từ", "50% đường (nửa đường)", "A2", "半糖對我來說還是有一點甜。", "Bàntáng duì wǒ lái shuō háishì yǒu yìdiǎn tián.", "50% đường đối với mình vẫn còn hơi ngọt một chút."],
        ["無糖", "wútáng", "VÔ ĐƯỜNG", "Danh từ", "Không đường (0% đường)", "A2", "台灣人喝烏龍茶常常點無糖。", "Táiwānrén hē Wūlóng chá chángcháng diǎn wútáng.", "Người Đài Loan uống trà Ô Long thường gọi không đường."],
        ["少冰", "shǎobīng", "THIỂU BĂNG", "Danh từ", "Ít đá (70% đá)", "A1", "天氣很熱，我要微糖少冰。", "Tiānqì hěn rè, wǒ yào wéitáng shǎobīng.", "Trời nóng quá, cho mình 30% đường ít đá."],
        ["去冰", "qùbīng", "KHỨ BĂNG", "Danh từ", "Không đá (vẫn mát lạnh)", "A2", "請給我一杯四季春茶，無糖去冰。", "Qǐng gěi wǒ yì bēi sìjìchūn chá, wútáng qùbīng.", "Cho tôi 1 ly trà Tứ Quý Xuân, không đường không đá."],
        ["內用", "nèiyòng", "NỘI DỤNG", "Động từ", "Dùng tại quán, ăn tại chỗ", "A1", "請問您今天要內用還是外帶？", "Qǐngwèn nín jīntiān yào nèiyòng háishì wàidài?", "Xin hỏi hôm nay quý khách dùng tại quán hay mang về ạ?"],
        ["外帶", "wàidài", "NGOẠI ĐỚI", "Động từ", "Mang đi, mua mang về", "A1", "我要外帶兩杯珍奶，不用袋子。", "Wǒ yào wàidài liǎng bēi zhēnnǎi, búyòng dàizi.", "Mình muốn mua mang về 2 ly trà sữa trân châu, không cần túi."],
        ["環保杯", "huánbǎobēi", "HOÀN BẢO BÔI", "Danh từ", "Ly cá nhân bảo vệ môi trường (giảm 5 tệ)", "B1", "在臺灣自備環保杯可以折五塊錢。", "Zài Táiwān zìbèi huánbǎobēi kěyǐ zhé wǔ kuài qián.", "Ở Đài Loan tự mang ly cá nhân được giảm 5 Đài tệ."],
        ["刷載具", "shuā zàijù", "SOÁT TẢI CỤ", "Cụm từ", "Quét mã lưu hóa đơn điện tử trên ĐT", "B1", "發票不用印，我刷載具就可以了。", "Fāpiào búyòng yìn, wǒ shuā zàijù jiù kěyǐ le.", "Không cần in hóa đơn đâu, mình quét mã điện tử là được."]
      ]
    },
    {
      id: "convenience711",
      name: "Siêu Thị 7-11 & FamilyMart 24h",
      shortName: "Siêu thị 7-11",
      icon: "🏪",
      badge: "Đời sống 24/7",
      desc: "Nhận hàng Shopee (領包裹), đọc 3 số cuối SĐT (後三碼), nạp thẻ EasyCard (悠遊卡) & hâm nóng",
      words: [
        ["領包裹", "lǐng bāoguǒ", "LĨNH BAO QUẢ", "Cụm từ", "Nhận bưu kiện / lấy hàng đặt mạng", "A2", "不好意思，我要領包裹。", "Bù hǎoyìsi, wǒ yào lǐng bāoguǒ.", "Xin lỗi làm phiền, mình muốn nhận kiện hàng."],
        ["後三碼", "hòu sān mǎ", "HẬU TAM MÃ", "Danh từ", "3 chữ số cuối số điện thoại", "A2", "請問您的手機末三碼（後三碼）是幾號？", "Qǐngwèn nín de shǒujī mò sān mǎ (hòu sān mǎ) shì jǐ hào?", "Xin hỏi 3 số cuối điện thoại của bạn là số mấy?"],
        ["貨到付款", "huòdào fùkuǎn", "HÓA ĐÁO PHÓ KHOẢN", "Cụm từ", "Thanh toán khi nhận hàng (COD)", "B1", "這件蝦皮包裹是貨到付款，一共三百元。", "Zhè jiàn Xiāpí bāoguǒ shì huòdào fùkuǎn, yígòng sānbǎi yuán.", "Kiện hàng Shopee này là trả tiền khi nhận, tổng cộng 300 tệ."],
        ["悠遊卡", "Yōuyóukǎ", "DU DU CA", "Danh từ", "Thẻ EasyCard (đi MRT, xe buýt, mua đồ)", "A2", "請問可以用悠遊卡付錢嗎？", "Qǐngwèn kěyǐ yòng Yōuyóukǎ fùqián ma?", "Xin hỏi có thể thanh toán bằng thẻ EasyCard không?"],
        ["加值", "jiāzhí", "GIA TRỊ", "Động từ", "Nạp tiền vào thẻ (Đài Loan dùng 加值/儲值)", "A2", "請幫我的悠遊卡加值五百塊。", "Qǐng bāng wǒ de Yōuyóukǎ jiāzhí wǔbǎi kuài.", "Làm ơn nạp giúp thẻ EasyCard của tôi 500 tệ."],
        ["微波", "wéibō", "VI BA", "Động từ", "Quay lò vi sóng, hâm nóng đồ ăn", "A2", "這個便當需要幫您微波加熱嗎？", "Zhège biàndāng xūyào bāng nín wéibō jiārè ma?", "Hộp cơm này có cần hâm nóng lò vi sóng giúp bạn không?"],
        ["統一發票", "tǒngyī fāpiào", "THỐNG NHẤT PHÁT PHIẾU", "Danh từ", "Hóa đơn xổ số Đài Loan (2 tháng quay thưởng 1 lần)", "B1", "在臺灣買東西留著統一發票可以對獎！", "Zài Táiwān mǎi dōngxi liúzhe tǒngyī fāpiào kěyǐ duìjiǎng!", "Mua đồ ở Đài Loan giữ lại hóa đơn có thể dò xổ số trúng thưởng!"],
        ["買一送一", "mǎi yī sòng yī", "MÃI NHẤT TỐNG NHẤT", "Cụm từ", "Mua 1 tặng 1", "A2", "今天超商的美式咖啡買一送一。", "Jīntiān chāoshāng de Měishì kāfēi mǎi yī sòng yī.", "Hôm nay cà phê Americano ở cửa hàng tiện lợi mua 1 tặng 1."],
        ["繳費", "jiǎofèi", "CHƯỚC PHÍ", "Động từ", "Đóng tiền (điện, nước, học phí, viễn thông)", "B1", "你可以拿帳單去7-11櫃檯繳費。", "Nǐ kěyǐ ná zhàngdān qù qī-shíyī guìtái jiǎofèi.", "Bạn có thể mang hóa đơn ra quầy 7-11 để đóng tiền."],
        ["塑膠袋", "sùjiāodài", "TỐ GIAO ĐẠI", "Danh từ", "Túi ni-lông (Đài Loan gọi 塑膠袋)", "B1", "請問需要買一個塑膠袋嗎？兩塊錢。", "Qǐngwèn xūyào mǎi yí ge sùjiāodài ma? Liǎng kuài qián.", "Xin hỏi có cần mua 1 túi ni-lông không ạ? 2 tệ."]
      ]
    },
    {
      id: "renting",
      name: "Thuê Nhà Trọ Đài Loan",
      shortName: "Thuê nhà Đài Loan",
      icon: "🏠",
      badge: "Tìm phòng trọ",
      desc: "Phân biệt 套房 (khép kín) & 雅房, tiền cọc (押金), giá 1 số điện (一度電) & cửa sổ thoáng (對外窗)",
      words: [
        ["套房", "tàofáng", "SÁO PHÒNG", "Danh từ", "Phòng trọ khép kín (có nhà vệ sinh riêng)", "A2", "我想在學校附近租一間獨立套房。", "Wǒ xiǎng zài xuéxiào fùjìn zū yì jiān dúlì tàofáng.", "Mình muốn thuê một phòng khép kín gần trường học."],
        ["雅房", "yǎfáng", "NHÃ PHÒNG", "Danh từ", "Phòng trọ dùng chung nhà vệ sinh", "B1", "雅房的房租比套房便宜兩千塊。", "Yǎfáng de fángzū bǐ tàofáng piányi liǎngqiān kuài.", "Tiền thuê phòng vệ sinh chung rẻ hơn phòng khép kín 2.000 tệ."],
        ["押金", "yājīn", "ÁP KIM", "Danh từ", "Tiền đặt cọc thuê nhà (thường cọc 2 tháng)", "B1", "簽約的時候要付兩個月的押金。", "Qiānyuē de shíhou yào fù liǎng ge yuè de yājīn.", "Khi ký hợp đồng cần đóng 2 tháng tiền cọc."],
        ["一度電", "yí dù diàn", "NHẤT ĐỘ ĐIỆN", "Cụm từ", "1 số điện (kWh)", "B1", "請問這裡夏天一度電算多少錢？", "Qǐngwèn zhèlǐ xiàtiān yí dù diàn suàn duōshǎo qián?", "Xin hỏi ở đây mùa hè 1 số điện tính bao nhiêu tiền?"],
        ["對外窗", "duìwàichuāng", "ĐỐI NGOẠI SONG", "Danh từ", "Cửa sổ thông ra ngoài trời (chống ẩm mốc)", "B1", "這間房間有對外窗，採光跟通風都很好。", "Zhè jiān fángjiān yǒu duìwàichuāng, cǎiguāng gēn tōngfēng dōu hěn hǎo.", "Căn phòng này có cửa sổ hướng ra ngoài, ánh sáng và thông gió đều rất tốt."],
        ["房東", "fángdōng", "PHÒNG ĐÔNG", "Danh từ", "Chủ nhà trọ", "A2", "我們的房東人很好，冷氣壞了馬上來修。", "Wǒmen de fángdōng rén hěn hǎo, lěngqì huài le mǎshàng lái xiū.", "Chủ nhà của tụi mình rất tốt, điều hòa hỏng là tới sửa ngay."],
        ["管理費", "guǎnlǐfèi", "QUẢN LÝ PHÍ", "Danh từ", "Phí quản lý tòa nhà / chung cư", "B1", "請問房租已經包含網路跟管理費了嗎？", "Qǐngwèn fángzū yǐjīng bāohán wǎnglù gēn guǎnlǐfèi le ma?", "Xin hỏi tiền thuê đã bao gồm mạng và phí quản lý chưa ạ?"],
        ["垃圾車", "lèsèchē", "LẠP SẮC XA", "Danh từ", "Xe thu gom rác có nhạc (Đài Loan đọc lèsè!)", "A2", "聽到音樂就知道垃圾車來了！", "Tīngdào yīnyuè jiù zhīdào lèsèchē lái le!", "Nghe thấy tiếng nhạc là biết xe rác tới rồi!"],
        ["資源回收", "zīyuán huíshōu", "TƯ NGUYÊN HỒI THU", "Cụm từ", "Phân loại rác tái chế", "B1", "寶特瓶跟紙箱要分開做資源回收。", "Bǎotèpíng gēn zhǐxiāng yào fēnkāi zuò zīyuán huíshōu.", "Chai nhựa và thùng giấy phải tách riêng để tái chế."]
      ]
    },
    {
      id: "medical",
      name: "Khám Bệnh, Y Tế & Khán Hộ Công",
      shortName: "Khám bệnh & Y tế",
      icon: "🏥",
      badge: "Sức khỏe & Y tế",
      desc: "Thẻ bảo hiểm 健保卡, đăng ký khám (掛號), triệu chứng, hiệu thuốc & từ vựng chăm sóc người bệnh",
      words: [
        ["健保卡", "jiànbǎokǎ", "KIỆN BẢO CA", "Danh từ", "Thẻ Bảo hiểm Y tế Quốc dân Đài Loan (NHI)", "A2", "去診所看病一定要帶健保卡。", "Qù zhěnsuǒ kànbìng yídìng yào dài jiànbǎokǎ.", "Đi phòng khám khám bệnh nhất định phải mang thẻ bảo hiểm y tế."],
        ["掛號", "guàhào", "QUÁI HIỆU", "Động từ", "Đăng ký lấy số khám bệnh", "A2", "你好，我第一次來，請問要在哪裡掛號？", "Nǐ hǎo, wǒ dì yī cì lái, qǐngwèn yào zài nǎlǐ guàhào?", "Xin chào, tôi đến lần đầu, xin hỏi đăng ký khám ở đâu ạ?"],
        ["發燒", "fāshāo", "PHÁT THIÊU", "Động từ", "Bị sốt", "A2", "我從昨天晚上開始發燒，喉嚨也很痛。", "Wǒ cóng zuótiān wǎnshang kāishǐ fāshāo, hóulóng yě hěn tòng.", "Tôi bị sốt từ tối qua, cổ họng cũng rất đau."],
        ["過敏", "guòmǐn", "QUÁ MẪN", "Động từ", "Dị ứng (thuốc / hải sản / thời tiết)", "B1", "請問你對什麼藥物過敏嗎？", "Qǐngwèn nǐ duì shénme yàowù guòmǐn ma?", "Xin hỏi bạn có bị dị ứng với loại thuốc nào không?"],
        ["飯後吃", "fànhòu chī", "PHẠN HẬU NGẬT", "Cụm từ", "Uống thuốc sau bữa ăn", "A2", "這包藥一天三次，三餐飯後吃。", "Zhè bāo yào yì tiān sān cì, sāncān fànhòu chī.", "Gói thuốc này ngày uống 3 lần, sau 3 bữa ăn."],
        ["藥局", "yàojú", "DƯỢC CỤC", "Danh từ", "Hiệu thuốc, nhà thuốc", "A2", "請拿這張處方箋去隔壁藥局領藥。", "Qǐng ná zhè zhāng chǔfāngjiān qù gébì yàojú lǐng yào.", "Hãy cầm đơn thuốc này sang hiệu thuốc bên cạnh lĩnh thuốc."],
        ["量血壓", "liáng xuěyā", "LƯỢNG HUYẾT ÁP", "Cụm từ", "Đo huyết áp", "B1", "每天早上起床要先幫阿公量血壓。", "Měitiān zǎoshang qǐchuáng yào xiān bāng āgōng liáng xuěyā.", "Mỗi sáng thức dậy cần đo huyết áp cho ông trước."],
        ["照顧", "zhàogù", "CHIẾU CỐ", "Động từ", "Chăm sóc", "A2", "謝謝護理師這幾天細心的照顧。", "Xièxie hùlǐshī zhè jǐ tiān xìxīn de zhàogù.", "Cảm ơn điều dưỡng đã chăm sóc tận tình mấy ngày qua."],
        ["回診", "huízhěn", "HỒI CHẨN", "Động từ", "Tái khám", "B1", "如果藥吃完了還沒好，下禮拜請回診。", "Rúguǒ yào chīwán le hái méi hǎo, xià lǐbài qǐng huízhěn.", "Nếu uống hết thuốc vẫn chưa khỏi thì tuần sau hãy tái khám nhé."]
      ]
    },
    {
      id: "nightmarket",
      name: "Chợ Đêm & Ẩm Thực Đài Loan",
      shortName: "Chợ đêm & Ẩm thực",
      icon: "🍢",
      badge: "Ăn sập chợ đêm",
      desc: "Gọi món chợ đêm không bị nhầm: 加辣, 不要香菜 (không rau mùi), 滷肉飯, 臭豆腐, 雞排 & 買單",
      words: [
        ["不要香菜", "búyào xiāngcài", "BẤT YẾU HƯƠNG THÁI", "Cụm từ", "Không cho rau mùi / ngò rí", "A2", "老闆，我的麵線不要加香菜！", "Lǎobǎn, wǒ de miànxiàn búyào jiā xiāngcài!", "Ông chủ ơi, bún của mình đừng cho rau mùi nhé!"],
        ["加辣", "jiālà", "GIA LẠT", "Động từ", "Thêm cay (小辣 cay ít / 不要辣 không cay)", "A1", "請問雞排要切嗎？要不要加辣？", "Qǐngwèn jīpái yào qiē ma? Yào bú yào jiālà?", "Xin hỏi gà rán có cắt nhỏ không? Có thêm cay không?"],
        ["滷肉飯", "lǔròufàn", "LỖ NHỤC PHẠN", "Danh từ", "Cơm thịt kho Đài Loan", "A2", "這家老店的滷肉飯又香又好吃。", "Zhè jiā lǎodiàn de lǔròufàn yòu xiāng yòu hǎochī.", "Cơm thịt kho của quán lâu năm này vừa thơm vừa ngon."],
        ["臭豆腐", "chòudòufu", "XẤU ĐẬU HỦ", "Danh từ", "Đậu phụ thối", "A2", "來臺灣夜市一定要試試看炸臭豆腐。", "Lái Táiwān yèshì yídìng yào shìshìkàn zhá chòudòufu.", "Đến chợ đêm Đài Loan nhất định phải thử đậu phụ thối chiên."],
        ["蚵仔煎", "ézǐjiān / ô-á-tsian", "KHA TỬ CHIÊN", "Danh từ", "Trứng chiên hàu Đài Loan", "B1", "士林夜市的蚵仔煎非常有名。", "Shìlín yèshì de ézǐjiān fēicháng yǒumíng.", "Món trứng chiên hàu ở chợ đêm Sĩ Lâm vô cùng nổi tiếng."],
        ["鹽酥雞", "yánsūjī", "DIÊM TÔ KÊ", "Danh từ", "Gà rán giòn tẩm tiêu muối Đài Loan", "A2", "買一份鹽酥雞配珍珠奶茶超讚！", "Mǎi yí fèn yánsūjī pèi zhēnzhū nǎichá chāo zàn!", "Mua một phần gà rán muối tiêu ăn kèm trà sữa trân châu tuyệt cú mèo!"],
        ["一份", "yí fèn", "NHẤT PHẦN", "Số lượng", "Một phần, một suất", "A1", "老闆，我要一份小籠包外帶。", "Lǎobǎn, wǒ yào yí fèn xiǎolóngbāo wàidài.", "Ông chủ ơi, cho mình 1 phần tiểu long bao mang về."],
        ["排隊", "páiduì", "BÀI ĐỘI", "Động từ", "Xếp hàng", "A2", "這攤地瓜球很多人排隊，一定很好吃。", "Zhè tān dìguāqiú hěn duō rén páiduì, yídìng hěn hǎochī.", "Quầy khoai lang viên này rất đông người xếp hàng, chắc chắn ngon lắm."],
        ["打包", "dǎbāo", "ĐẢ BAO", "Động từ", "Gói đồ ăn thừa mang về", "A2", "吃不完沒關係，可以請店員幫忙打包。", "Chī bù wán méi guānxi, kěyǐ qǐng diànyuán bāngmáng dǎbāo.", "Ăn không hết không sao đâu, có thể nhờ nhân viên gói mang về."]
      ]
    },
    {
      id: "student",
      name: "Du Học Sinh Đài & Thủ Tục ARC",
      shortName: "Du học sinh Đài",
      icon: "🎓",
      badge: "Du học & Học bổng",
      desc: "Thẻ cư trú 居留證 (ARC), Sở Di dân (移民署), săn học bổng, chọn môn tín chỉ & mở tài khoản bưu điện",
      words: [
        ["居留證", "jūliúzhèng", "CƯ LƯU CHỨNG", "Danh từ", "Thẻ cư trú nước ngoài tại Đài Loan (ARC)", "B1", "居留證到期前一個月要記得上網延期。", "Jūliúzhèng dàoqī qián yí ge yuè yào jìde shàngwǎng yánqī.", "Trước khi thẻ cư trú ARC hết hạn 1 tháng phải nhớ lên mạng gia hạn."],
        ["移民署", "Yímínshǔ", "DI DÂN THỰ", "Danh từ", "Sở Di dân Đài Loan", "B1", "你可以在移民署網站線上申辦居留證。", "Nǐ kěyǐ zài Yímínshǔ wǎngzhàn xiànshàng shēnbàn jūliúzhèng.", "Bạn có thể đăng ký làm thẻ ARC trực tuyến trên trang web Sở Di dân."],
        ["獎學金", "jiǎngxuéjīn", "TƯỞNG HỌC KIM", "Danh từ", "Học bổng", "A2", "通過TOCFL Band B更容易申請臺灣獎學金。", "Tōngguò TOCFL Band B gèng róngyì shēnqǐng Táiwān jiǎngxuéjīn.", "Đậu TOCFL Band B sẽ dễ xin học bổng Đài Loan hơn nhiều."],
        ["選課", "xuǎnkè", "TUYỂN KHÓA", "Động từ", "Đăng ký chọn môn học đầu kỳ", "A2", "開學第一週是大學的加退選課時間。", "Kāixué dì yī zhōu shì dàxué de jiātuì xuǎnkè shíjiān.", "Tuần đầu nhập học là thời gian đăng ký thêm/rút môn ở đại học."],
        ["學分", "xuéfēn", "HỌC PHÂN", "Danh từ", "Tín chỉ đại học", "B1", "這學期我修了十八個學分。", "Zhè xuéqī wǒ xiū le shíbā ge xuéfēn.", "Học kỳ này mình đăng ký học 18 tín chỉ."],
        ["指導教授", "zhǐdǎo jiàoshòu", "CHỈ ĐẠO GIÁO THỤ", "Danh từ", "Giáo sư hướng dẫn luận văn", "B2", "我明天要跟指導教授討論研究報告。", "Wǒ míngtiān yào gēn zhǐdǎo jiàoshòu tǎolùn yánjiū bàogào.", "Ngày mai mình phải thảo luận báo cáo nghiên cứu với giáo sư hướng dẫn."],
        ["郵局開戶", "yóujú kāihù", "BƯU CỤC KHAI HỘ", "Cụm từ", "Mở tài khoản ngân hàng Bưu điện", "B1", "拿到居留證和印章就可以去郵局開戶了。", "Nádào jūliúzhèng hé yìnzhāng jiù kěyǐ qù yóujú kāihù le.", "Nhận được thẻ ARC và con dấu là có thể ra bưu điện mở tài khoản."],
        ["宿舍", "sùshè", "TÚC XÁ", "Danh từ", "Ký túc xá sinh viên", "A2", "住在學校宿舍既安全又省錢。", "Zhù zài xuéxiào sùshè jì ānquán yòu shěngqián.", "Ở ký túc xá trường vừa an toàn vừa tiết kiệm tiền."]
      ]
    },
    {
      id: "parttime_mrt",
      name: "Làm Thêm, Giao Thông MRT & Bằng Lái",
      shortName: "Làm thêm & MRT",
      icon: "🛵",
      badge: "Đi lại & Làm thêm",
      desc: "Xin giấy phép làm thêm (工作證), thi bằng lái xe máy đường thẳng 7 giây (直線七秒) & đi tàu MRT",
      words: [
        ["工作證", "gōngzuòzhèng", "CÔNG TÁC CHỨNG", "Danh từ", "Giấy phép đi làm thêm (Work Permit)", "B1", "外國留學生打工一定要先申請工作證！", "Wàiguó liúxuéshēng dǎgōng yídìng yào xiān shēnqǐng gōngzuòzhèng!", "Du học sinh quốc tế đi làm thêm bắt buộc phải xin giấy phép lao động trước!"],
        ["時薪", "shíxīn", "THỜI TÂN", "Danh từ", "Lương theo giờ", "B1", "這家餐廳打工的時薪是兩百元。", "Zhè jiā cāntīng dǎgōng de shíxīn shì liǎngbǎi yuán.", "Lương làm thêm theo giờ ở nhà hàng này là 200 tệ."],
        ["監理站", "jiānlǐzhàn", "GIÁM LÝ TRẠM", "Danh từ", "Trạm đăng kiểm & sát hạch bằng lái xe", "B1", "我預約了明天去監理站考機車駕照。", "Wǒ yùyuē le míngtiān qù jiānlǐzhàn kǎo jīchē jiàzhào.", "Mình đã đặt lịch ngày mai tới trạm sát hạch thi bằng lái xe máy."],
        ["直線七秒", "zhíxiàn qī miǎo", "TRỰC TUYẾN THẤT MIỂU", "Cụm từ", "Bài thi đi xe đường thẳng 7 giây ở Đài Loan", "B1", "考機車駕照最緊張的就是直線七秒。", "Kǎo jīchē jiàzhào zuì jǐnzhāng de jiùshì zhíxiàn qī miǎo.", "Thi bằng lái xe máy hồi hộp nhất chính là phần giữ thăng bằng đường thẳng 7 giây."],
        ["待轉區", "dàizhuǎnqū", "ĐÃI CHUYỂN KHU", "Danh từ", "Ô rẽ trái 2 nhịp cho xe máy tại ngã tư Đài Loan", "B2", "騎機車左轉要注意有沒有兩段式待轉區。", "Qí jīchē zuǒzhuǎn yào zhùyì yǒu méiyǒu liǎngduànshì dàizhuǎnqū.", "Đi xe máy rẽ trái phải chú ý xem có biển bắt buộc vào ô rẽ 2 nhịp không."],
        ["安全帽", "ānquánmào", "AN TOÀN MẠO", "Danh từ", "Mũ bảo hiểm", "A2", "騎機車一定要戴好安全帽。", "Qí jīchē yídìng yào dàihǎo ānquánmào.", "Đi xe máy nhất định phải đội mũ bảo hiểm cẩn thận."],
        ["轉乘", "zhuǎnchéng", "CHUYỂN THỪA", "Động từ", "Chuyển tuyến tàu MRT / xe buýt", "A2", "請在台北車站轉乘淡水信義線。", "Qǐng zài Táiběi chēzhàn zhuǎnchéng Dànshuǐ Xìnyì xiàn.", "Vui lòng chuyển sang tuyến Đạm Thủy – Tín Nghĩa tại ga Đài Bắc."],
        ["博愛座", "bó'àizuò", "BÁC ÁI TỌA", "Danh từ", "Ghế ưu tiên trên MRT & xe buýt Đài Loan", "B1", "博愛座優先禮讓給需要的人乘坐。", "Bó'àizuò yōuxiān lǐràng gěi xūyào de rén chéngzuò.", "Ghế Bác Ái ưu tiên nhường cho những người có nhu cầu."]
      ]
    }
  ];

  const TAIWAN_TOPIC_PACKS = RAW_TOPIC_PACKS.map((pack) => ({
    ...pack,
    words: pack.words.map((arr, idx) => ({
      id: `tw_${pack.id}_w${idx + 1}`,
      hz: arr[0],
      py: arr[1],
      zy: pinyinToZhuyin(arr[1]),
      hv: arr[2],
      pos: arr[3],
      vi: arr[4],
      tocfl: arr[5],
      exZh: arr[6],
      exPy: arr[7],
      exVi: arr[8],
      bookId: "tw_topics",
      bookTitle: `Chủ đề: ${pack.shortName}`,
      bookTitleZh: pack.name,
      lessonNum: idx + 1,
      lessonTitleZh: pack.shortName,
      lessonTitleVi: pack.name
    }))
  }));

  // ==========================================================================
  // 3. EXTENDED TEXTBOOK ROADMAP (ĐƯƠNG ĐẠI 4–6, THỜI ĐẠI 3–4, ULTIMATE & TOCFL LEVEL)
  // ==========================================================================
  function makeExtraBook(meta, specs) {
    return {
      ...meta,
      lessons: specs.map((sp) => ({
        num: sp[0],
        titleZh: sp[1],
        titleVi: sp[2],
        topic: sp[3],
        vocab: sp[4].map((t, i) => ({
          id: `${meta.id}_l${sp[0]}_w${i + 1}`,
          hz: t[0],
          py: t[1],
          hv: t[2],
          pos: t[3],
          vi: t[4],
          tocfl: t[5] || "B1",
          exZh: t[6] || "",
          exPy: t[7] || "",
          exVi: t[8] || ""
        })),
        dialogue: sp[5].map((l, idx) => ({
          idx,
          speaker: l[0],
          gender: l[1],
          zh: l[2],
          py: l[3],
          vi: l[4]
        })),
        questions: sp[6].map((x) => ({
          qZh: x[0],
          qVi: x[1],
          options: x[2],
          correctIdx: x[3],
          explain: x[4]
        })),
        grammar: sp[7].map((x, i) => ({
          id: `${meta.id}_l${sp[0]}_g${i + 1}`,
          title: x[0],
          formula: x[1],
          tocfl: x[2] || "B2",
          note: x[3],
          examples: (x[4] || []).map((e) => ({ zh: e[0], py: e[1], vi: e[2] }))
        }))
      }))
    };
  }

  const EXTRA_TEXTBOOKS = [
    makeExtraBook(
      {
        id: "dd4",
        series: "Đương Đại",
        seriesZh: "當代中文課程",
        title: "Đương Đại 4",
        titleZh: "當代中文課程 4",
        subtitle: "Trung cao cấp • Công sở, Phỏng vấn, Xã hội & Môi trường Đài Loan",
        publisher: "ĐH Sư phạm Quốc lập Đài Loan (NTNU)",
        tocflBand: "Band B2",
        color: "#b91c1c",
        badge: "Band B2 trọng tâm",
        description: "Nâng cấp từ giao tiếp đời sống lên thảo luận chuyên sâu, xin việc phỏng vấn (應徵), văn hóa doanh nghiệp và đọc báo chí Đài Loan."
      },
      [
        [1, "應徵與面試", "Ứng tuyển & Phỏng vấn xin việc", "Viết sơ yếu lý lịch (履歷), trả lời phỏng vấn & đàm phán đãi ngộ tại công ty Đài Loan",
          [["應徵", "yìngzhēng", "ỨNG TRƯNG", "Động từ", "Ứng tuyển xin việc", "B2", "我想應徵貴公司的工程師職位。", "Wǒ xiǎng yìngzhēng guì gōngsī de gōngchéngshī zhíwèi.", "Tôi muốn ứng tuyển vị trí kỹ sư của quý công ty."],
           ["履歷表", "lǚlìbiǎo", "LÝ LỊCH BIỂU", "Danh từ", "Bản sơ yếu lý lịch (CV)", "B2", "寄出履歷表以前要仔細檢查錯字。", "Jìchū lǚlìbiǎo yǐqián yào zǐxì jiǎnchá cuòzì.", "Trước khi gửi CV cần kiểm tra kỹ lỗi chính tả."],
           ["待遇", "dàiyù", "ĐÃI NGỘ", "Danh từ", "Chế độ đãi ngộ, lương thưởng", "B2", "這家科技公司的福利與待遇相當不錯。", "Zhè jiā kējì gōngsī de fúlì yǔ dàiyù xiāngdāng búcuò.", "Phúc lợi và đãi ngộ của công ty công nghệ này khá tốt."],
           ["錄取", "lùqǔ", "LỤC THỦ", "Động từ", "Trúng tuyển, nhận vào làm/học", "B2", "恭喜你被台積電錄取了！", "Gōngxǐ nǐ bèi Táijīdiàn lùqǔ le!", "Chúc mừng bạn đã trúng tuyển vào TSMC!"],
           ["責任感", "zérèngǎn", "TRÁCH NHIỆM CẢM", "Danh từ", "Tinh thần trách nhiệm", "B2", "主管很看重員工的團隊合作與責任感。", "Zhǔguǎn hěn kànzhòng yuángōng de tuánduì hézuò yǔ zérèngǎn.", "Quản lý rất coi trọng tinh thần đồng đội và trách nhiệm của nhân viên."],
           ["累積", "lěijī", "LŨY TÍCH", "Động từ", "Tích lũy (kinh nghiệm, kiến thức)", "B2", "實習能幫助大學生累積實務經驗。", "Shíxí néng bāngzhù dàxuéshēng lěijī shíwù jīngyàn.", "Thực tập giúp sinh viên tích lũy kinh nghiệm thực tiễn."]],
          [["陳經理", "M", "請先簡單介紹一下你的學經歷，以及為什麼想來我們公司應徵？", "Qǐng xiān jiǎndān jièshào yíxià nǐ de xuéjīnglì, yǐjí wèishénme xiǎng lái wǒmen gōngsī yìngzhēng?", "Mời bạn giới thiệu ngắn gọn học vấn, kinh nghiệm và lý do ứng tuyển vào công ty chúng tôi?"],
           ["阮明德", "M", "陳經理您好，我在臺灣讀資訊工程碩士，在學期間累積了兩年的專案經驗。", "Chén jīnglǐ nín hǎo, wǒ zài Táiwān dú zīxùn gōngchéng shuòshì, zàixué qījiān lěijī le liǎng nián de zhuān'àn jīngyàn.", "Chào Giám đốc Trần, tôi học Thạc sĩ Kỹ thuật CNTT tại Đài Loan, trong thời gian học đã tích lũy 2 năm kinh nghiệm dự án."],
           ["陳經理", "M", "你的華語說得非常流利！如果下個月正式錄取，你隨時可以上班嗎？", "Nǐ de Huáyǔ shuō de fēicháng liúlì! Rúguǒ xià ge yuè zhèngshì lùqǔ, nǐ suíshí kěyǐ shàngbān ma?", "Tiếng Hoa của bạn nói rất lưu loát! Nếu tháng sau chính thức trúng tuyển, bạn có thể đi làm bất cứ lúc nào chứ?"]],
          [["阮明德在臺灣讀什麼科系？", "Nguyễn Minh Đức học ngành gì tại Đài Loan?", ["資訊工程碩士", "國際貿易學士", "華語教學系", "醫學系"], 0, "Minh Đức trả lời: 「我在臺灣讀資訊工程碩士」."]],
          [["Liên từ trang trọng 以及 (cùng với / và)", "Danh từ / Cụm V 1 + 以及 + Danh từ / Cụm V 2", "B2", "Dùng trong văn viết và phỏng vấn trang trọng thay cho 跟/和 khi nối hai cụm dài.", [["請說明你的專長以及未來的職涯規劃。", "Qǐng shuōmíng nǐ de zhuāncháng yǐjí wèilái de zhíyá guīhuà.", "Hãy trình bày chuyên môn cùng định hướng nghề nghiệp tương lai của bạn."]]]]
        ],
        [2, "環保與減塑生活", "Bảo vệ môi trường & Giảm rác thải nhựa", "Chính sách giảm nhựa, tự mang ly cá nhân & lối sống xanh tại Đài Loan",
          [["環保", "huánbǎo", "HOÀN BẢO", "Danh từ / Tính từ", "Bảo vệ môi trường", "B1", "臺灣人出門習慣帶環保袋與環保筷。", "Táiwānrén chūmén xíguàn dài huánbǎodài yǔ huánbǎokuài.", "Người Đài Loan ra ngoài quen mang túi vải và đũa cá nhân."],
           ["減少", "jiǎnshǎo", "GIẢM THIỂU", "Động từ", "Cắt giảm, làm giảm", "B1", "政府鼓勵民眾減少使用一次性塑膠。", "Zhèngfǔ gǔlì mínzhòng jiǎnshǎo shǐyòng yícìxìng sùjiāo.", "Chính phủ khuyến khích người dân giảm dùng nhựa dùng một lần."],
           ["政策", "zhèngcè", "CHÍNH SÁCH", "Danh từ", "Chính sách", "B2", "這項減塑政策獲得大多數市民的支持。", "Zhè xiàng jiǎnsù zhèngcè huòdé dàduōshù shìmín de zhīchí.", "Chính sách giảm nhựa này nhận được sự ủng hộ của đa số người dân."],
           ["養成", "yǎngchéng", "DƯỠNG THÀNH", "Động từ", "Hình thành, rèn thành (thói quen)", "B2", "我們應該從小養成垃圾分類的好習慣。", "Wǒmen yīnggāi cóngxiǎo yǎngchéng lèsè fēnlèi de hǎo xíguàn.", "Chúng ta nên rèn thói quen tốt phân loại rác từ nhỏ."],
           ["影響", "yǐngxiǎng", "ẢNH HƯỞNG", "Động từ / Danh từ", "Ảnh hưởng", "B1", "氣候變遷嚴重影響了全球的農業。", "Qìhòu biànqiān yánzhòng yǐngxiǎng le quánqiú de nóngyè.", "Biến đổi khí hậu đã ảnh hưởng nghiêm trọng đến nông nghiệp toàn cầu."]],
          [["雅婷", "F", "自從飲料店實施限塑政策以後，我都自己帶環保杯買咖啡了。", "Zìcóng yǐnliàodiàn shíshī xiànsù zhèngcè yǐhòu, wǒ dōu zìjǐ dài huánbǎobēi mǎi kāfēi le.", "Từ khi các quán nước áp dụng chính sách hạn chế nhựa, mình đều tự mang ly cá nhân mua cà phê."],
           ["志豪", "M", "不但能減少塑膠垃圾，每一杯還可以省五塊錢，真是一舉兩得！", "Búdàn néng jiǎnshǎo sùjiāo lèsè, měi yì bēi hái kěyǐ shěng wǔ kuài qián, zhēn shì yìjǔ-liǎngdé!", "Không những giảm rác nhựa mà mỗi ly còn tiết kiệm 5 tệ, đúng là một công đôi việc!"]],
          [["自己帶環保杯買飲料有什麼好處？", "Tự mang ly cá nhân mua đồ uống có lợi ích gì?", ["每杯省五塊錢又環保", "免費送一塊蛋糕", "不用排隊", "可以免費續杯"], 0, "Chí Hào nói: 「不但能減少塑膠垃圾，每一杯還可以省五塊錢」."]],
          [["Cấu trúc 自從……以後 (Kể từ khi...)", "自從 + Mốc sự kiện + 以後 / 以來，Chủ ngữ + 就 / 都...", "B2", "Nhấn mạnh sự thay đổi thói quen kéo dài từ một mốc thời điểm trong quá khứ đến nay.", [["自從來到臺北讀書以後，我的聽力進步了很多。", "Zìcóng láidào Táiběi dúshū yǐhòu, wǒ de tīnglì jìnbù le hěn duō.", "Kể từ khi đến Đài Bắc học, kỹ năng nghe của tôi đã tiến bộ rất nhiều."]]]]
        ],
        [3, "少子化與高齡社會", "Già hóa dân số & Tỷ lệ sinh thấp", "Xu hướng xã hội hiện đại, chăm sóc y tế dài hạn & cân bằng công việc - gia đình",
          [["高齡化", "gāolínghuà", "CAO LINH HÓA", "Danh từ", "Sự già hóa dân số", "C1", "臺灣已經正式邁入高齡化社會。", "Táiwān yǐjīng zhèngshì màirù gāolínghuà shèhuì.", "Đài Loan đã chính thức bước vào xã hội già hóa dân số."],
           ["負擔", "fùdān", "PHỤ ĐAM", "Danh từ / Động từ", "Gánh nặng; gánh vác", "B2", "房價太高讓年輕夫妻覺得經濟負擔很重。", "Fángjià tài gāo ràng niánqīng fūqī juéde jīngjì fùdān hěn zhòng.", "Giá nhà quá cao khiến các cặp vợ chồng trẻ thấy gánh nặng kinh tế rất lớn."],
           ["制度", "zhìdù", "CHẾ ĐỘ", "Danh từ", "Chế độ, hệ thống quy định", "B2", "完善的育兒補助制度能減輕家長的壓力。", "Wánshàn de yù'ér bǔzhù zhìdù néng jiǎnqīng jiāzhǎng de yālì.", "Chế độ trợ cấp nuôi con hoàn thiện có thể giảm bớt áp lực cho phụ huynh."],
           ["普遍", "pǔbiàn", "PHỔ BIẾN", "Tính từ", "Phổ biến, rộng rãi", "B2", "晚婚在現代大都市裡已經相當普遍。", "Wǎnhūn zài xiàndài dàdūshì lǐ yǐjīng xiāngdāng pǔbiàn.", "Kết hôn muộn ở các đô thị lớn hiện đại đã khá phổ biến."]],
          [["教授", "M", "你們覺得為什麼現代年輕人普遍不想太早結婚生子？", "Nǐmen juéde wèishénme xiàndài niánqīngrén pǔbiàn bù xiǎng tài zǎo jiéhūn shēngzǐ?", "Các em nghĩ vì sao giới trẻ hiện nay phổ biến không muốn kết hôn sinh con sớm?"],
           ["月美", "F", "除了房價跟教育費用的負擔以外，大家也更重視自己的職涯發展。", "Chúle fángjià gēn jiàoyù fèiyòng de fùdān yǐwài, dàjiā yě gèng zhòngshì zìjǐ de zhíyá fāzhǎn.", "Ngoài gánh nặng giá nhà và chi phí giáo dục, mọi người còn coi trọng phát triển sự nghiệp cá nhân hơn."]],
          [["月美認為年輕人晚婚的原因是什麼？", "Nguyệt Mỹ cho rằng nguyên nhân giới trẻ kết hôn muộn là gì?", ["經濟負擔與重視職涯發展", "不喜歡小孩", "交通不方便", "大學學費太貴"], 0, "Nguyệt Mỹ nêu cả 2 lý do: kinh tế (房價跟教育費用) và sự nghiệp (職涯發展)."]],
          [["Cấu trúc 除了……以外，也 / 還……", "除了 + A + 以外，Chủ ngữ + 也 / 還 + B", "B1", "Ngoài A ra thì còn B (cộng gộp thêm lý do hoặc khía cạnh).", [["除了華語以外，他還會說流利的英文跟日文。", "Chúle Huáyǔ yǐwài, tā hái huì shuō liúlì de Yīngwén gēn Rìwén.", "Ngoài tiếng Hoa ra, anh ấy còn nói lưu loát tiếng Anh và tiếng Nhật."]]]]
        ]
      ]
    ),
    makeExtraBook(
      {
        id: "dd56",
        series: "Đương Đại",
        seriesZh: "當代中文課程",
        title: "Đương Đại 5–6",
        titleZh: "當代中文課程 5–6",
        subtitle: "Cao cấp Band C • Kinh tế, Công nghệ AI, Văn học & Tư duy phản biện",
        publisher: "ĐH Sư phạm Quốc lập Đài Loan (NTNU)",
        tocflBand: "Band C1",
        color: "#881337",
        badge: "Chinh phục Band C",
        description: "Từ vựng học thuật, thành ngữ bốn chữ và văn viết trang trọng phục vụ nghiên cứu đại học, biên phiên dịch và kỳ thi TOCFL Band C."
      },
      [
        [1, "人工智慧與未來職場", "Trí tuệ nhân tạo & Thị trường lao động", "Ứng dụng AI, bán dẫn Đài Loan & chuyển đổi số trong doanh nghiệp",
          [["人工智慧", "réngōng zhìhuì", "NHÂN CÔNG TRÍ TUỆ", "Danh từ", "Trí tuệ nhân tạo (AI — Đài Loan gọi 人工智慧)", "C1", "人工智慧正在快速改變全球的產業結構。", "Réngōng zhìhuì zhèngzài kuàisù gǎibiàn quánqiú de chǎnyè jiégòu.", "Trí tuệ nhân tạo đang nhanh chóng làm thay đổi cơ cấu ngành nghề toàn cầu."],
           ["半導體", "bàndǎotǐ", "BÁN DẪN THỂ", "Danh từ", "Chất bán dẫn / ngành bán dẫn", "C1", "臺灣的半導體產業在世界上扮演關鍵角色。", "Táiwān de bàndǎotǐ chǎnyè zài shìjiè shàng bànyǎn guānjiàn juésè.", "Ngành công nghiệp bán dẫn Đài Loan đóng vai trò then chốt trên thế giới."],
           ["取代", "qǔdài", "THỦ ĐẠI", "Động từ", "Thay thế", "B2", "具備創造力與同理心的人才不容易被機器取代。", "Jùbèi chuàngzàolì yǔ tónglǐxīn de réncái bù róngyì bèi jīqì qǔdài.", "Nhân tài có óc sáng tạo và sự thấu cảm không dễ bị máy móc thay thế."],
           ["趨勢", "qūshì", "XU THẾ", "Danh từ", "Xu hướng, xu thế tất yếu", "B2", "數位轉型已經是不可逆轉的時代趨勢。", "Shùwèi zhuǎnxíng yǐjīng shì bùkě nìzhuǎn de shídài qūshì.", "Chuyển đổi số đã là xu thế thời đại không thể đảo ngược."],
           ["關鍵", "guānjiàn", "QUAN KIỆN", "Danh từ / Tính từ", "Mấu chốt, then chốt", "B2", "持續學習新技能是保持競爭力的關鍵。", "Chíxù xuéxí xīn jìnéng shì bǎochí jìngzhēnglì de guānjiàn.", "Liên tục học kỹ năng mới là mấu chốt giữ vững năng lực cạnh tranh."]],
          [["主持人", "F", "許多人擔心人工智慧普及之後，傳統白領工作會不會被全面取代？", "Xǔduō rén dānxīn réngōng zhìhuì pǔjí zhīhòu, chuántǒng báilǐng gōngzuò huì bú huì bèi quánmiàn qǔdài?", "Nhiều người lo lắng sau khi AI phổ cập, công việc văn phòng truyền thống liệu có bị thay thế toàn diện?"],
           ["林博士", "M", "與其擔心被取代，不如善用AI工具來提升效率，把時間留給更有價值的決策。", "Yǔqí dānxīn bèi qǔdài, bùrú shànyòng AI gōngjù lái tíshēng xiàolǜ, bǎ shíjiān liúgěi gèng yǒu jiàzhí de juécè.", "Thay vì lo bị thay thế, chi bằng khéo dùng công cụ AI để nâng cao hiệu suất, dành thời gian cho các quyết định giá trị hơn."]],
          [["林博士建議大家如何面對人工智慧？", "Tiến sĩ Lâm khuyên mọi người đối diện với AI thế nào?", ["善用AI工具提升效率", "完全不要使用電腦", "馬上換到農業工作", "停止學習外語"], 0, "Tiến sĩ Lâm nói: 「與其擔心被取代，不如善用AI工具來提升效率」."]],
          [["Cấu trúc chọn lựa cao cấp 與其……，不如……", "與其 + Phương án kém (A)，不如 + Phương án tối ưu (B)", "C1", "Thay vì A thì chi bằng B (cấu trúc cực hay gặp trong Đọc hiểu TOCFL Band B2–C1).", [["與其在家裡抱怨無聊，不如報名參加華語演講比賽。", "Yǔqí zài jiālǐ bàoyuàn wúliáo, bùrú bàomíng cānjiā Huáyǔ yǎnjiǎng bǐsài.", "Thay vì ở nhà than buồn chán, chi bằng đăng ký tham gia cuộc thi hùng biện tiếng Hoa."]]]]
        ],
        [2, "跨文化溝通與成語精粹", "Giao tiếp đa văn hóa & Tinh hoa thành ngữ", "Thấu hiểu khác biệt văn hóa công sở Á – Âu & cách dùng thành ngữ bốn chữ tự nhiên",
          [["入鄉隨俗", "rùxiāng-suísú", "NHẬP HƯƠNG TÙY TỤC", "Thành ngữ", "Nhập gia tùy tục", "C1", "到國外留學應該抱著入鄉隨俗的開放心態。", "Dào guówài liúxué yīnggāi bàozhe rùxiāng-suísú de kāifàng xīntài.", "Đi du học nước ngoài nên giữ tâm thế cởi mở nhập gia tùy tục."],
           ["設身處地", "shèshēn-chǔdì", "THIẾT THÂN XỬ ĐỊA", "Thành ngữ", "Đặt mình vào hoàn cảnh người khác", "C1", "唯有設身處地為對方著想，才能化解誤會。", "Wéiyǒu shèshēn-chǔdì wèi duìfāng zhuóxiǎng, cáinéng huàjiě wùhuì.", "Chỉ có đặt mình vào vị trí đối phương mà suy nghĩ mới hóa giải được hiểu lầm."],
           ["委婉", "wěiwǎn", "ỦY UYỂN", "Tính từ", "Khéo léo, uyển chuyển, tế nhị", "C1", "臺灣人在拒絕別人時，表達方式通常比較委婉。", "Táiwānrén zài jùjué biérén shí, biǎodá fāngshì tōngcháng bǐjiào wěiwǎn.", "Người Đài Loan khi từ chối người khác thường diễn đạt khá khéo léo tế nhị."],
           ["默契", "mòqì", "MẶC KHẾ", "Danh từ", "Sự ăn ý ngầm hiểu", "B2", "我們合作多年，早就培養出十足的默契。", "Wǒmen hézuò duō nián, zǎojiù péiyǎng chū shízú de mòqì.", "Chúng tôi hợp tác nhiều năm, sớm đã rèn được sự ăn ý tuyệt đối."]],
          [["安娜", "F", "剛來臺灣工作的時候，同事說「我再考慮看看」，我以為他答應了！", "Gāng lái Táiwān gōngzuò de shíhou, tóngshì shuō 'wǒ zài kǎolǜ kànkan', wǒ yǐwéi tā dāyìng le!", "Lúc mới sang Đài Loan làm việc, đồng nghiệp nói 'để mình cân nhắc xem sao', mình cứ tưởng anh ấy đồng ý rồi!"],
           ["明華", "M", "哈哈，這其實是比較委婉的拒絕方式，待久了入鄉隨俗就會懂這種默契了。", "Hāhā, zhè qíshí shì bǐjiào wěiwǎn de jùjué fāngshì, dāi jiǔ le rùxiāng-suísú jiù huì dǒng zhè zhǒng mòqì le.", "Haha, thật ra đó là cách từ chối khéo đấy, ở lâu nhập gia tùy tục sẽ hiểu sự ngầm ý này thôi."]],
          [["在臺灣職場，「我再考慮看看」常常代表什麼意思？", "Trong công sở Đài Loan, 'để tôi cân nhắc xem' thường mang hàm ý gì?", ["委婉的拒絕或保留", "馬上簽約", "非常生氣", "要求加薪"], 0, "Minh Hoa giải thích: 「這其實是比較委婉的拒絕方式」."]],
          [["Cấu trúc điều kiện duy nhất 唯有……，才……", "唯有 + Điều kiện cần duy nhất，才(能) + Kết quả", "C1", "Chỉ có duy nhất bằng cách..., mới có thể... (văn phong nghị luận Band C).", [["唯有持之以恆地練習，才能真正精通一門外語。", "Wéiyǒu chízhī-yǐhéng de liànxí, cáinéng zhēnzhèng jīngtōng yì mén wàiyǔ.", "Chỉ có kiên trì luyện tập bền bỉ mới thật sự tinh thông một ngoại ngữ."]]]]
        ]
      ]
    ),
    makeExtraBook(
      {
        id: "sd34",
        series: "Thời Đại",
        seriesZh: "時代華語",
        title: "Thời Đại 3–4",
        titleZh: "時代華語 3–4",
        subtitle: "Trung cao cấp • Thương mại điện tử, Du lịch深度 & Truyền thông Đài Loan",
        publisher: "ĐH Đạm Giang / Chính Trung Thư Cục",
        tocflBand: "Band B1–B2",
        color: "#0369a1",
        badge: "Thực chiến B1–B2",
        description: "Các chủ đề hiện đại sát đề thi TOCFL Band B: mua sắm trực tuyến, thanh toán không tiền mặt, du lịch sinh thái và truyền thông mạng xã hội."
      },
      [
        [1, "行動支付與網購時代", "Thanh toán di động & Mua sắm online", "Quét mã LINE Pay, đổi trả hàng trong 7 ngày鑑賞期 & chống lừa đảo trực tuyến",
          [["行動支付", "xíngdòng zhīfù", "HÀNH ĐỘNG CHI PHÓ", "Danh từ", "Thanh toán di động (LINE Pay, Apple Pay...)", "B1", "現在去夜市逛街也能用行動支付付款。", "Xiànzài qù yèshì guàngjiē yě néng yòng xíngdòng zhīfù fùkuǎn.", "Bây giờ đi dạo chợ đêm cũng có thể trả tiền bằng thanh toán di động."],
           ["退貨", "tuìhuò", "THOÁI HÓA", "Động từ", "Trả hàng hoàn tiền", "B1", "網購商品享有七天鑑賞期，不滿意可以免費退貨。", "Wǎnggòu shāngpǐn xiǎngyǒu qī tiān jiànshǎngqī, bù mǎnyì kěyǐ miǎnfèi tuìhuò.", "Hàng mua online được hưởng 7 ngày xem xét, không ưng có thể trả hàng miễn phí."],
           ["詐騙", "zhàpiàn", "TRÁ PHIẾN", "Danh từ / Động từ", "Lừa đảo (qua điện thoại / mạng)", "B2", "接到可疑電話要小心詐騙，可以打165專線查詢。", "Jiēdào kěyí diànhuà yào xiǎoxīn zhàpiàn, kěyǐ dǎ yīliùwǔ zhuānxiàn cháxún.", "Nhận cuộc gọi đáng ngờ phải cẩn thận lừa đảo, có thể gọi tổng đài 165 kiểm tra."],
           ["優惠券", "yōuhuìquàn", "ƯU HUỆ KHOÁN", "Danh từ", "Mã giảm giá, phiếu ưu đãi (voucher)", "B1", "結帳前記得領取免運優惠券。", "Jiézhàng qián jìde lǐngqǔ miǎnyùn yōuhuìquàn.", "Trước khi thanh toán nhớ lấy mã miễn phí vận chuyển."]],
          [["美玲", "F", "你看！我今天出門忘記帶錢包，還好手機有綁定行動支付。", "Nǐ kàn! Wǒ jīntiān chūmén wàngjì dài qiánbāo, háihǎo shǒujī yǒu bǎngdìng xíngdòng zhīfù.", "Cậu xem! Hôm nay ra ngoài mình quên mang ví, may mà điện thoại có liên kết thanh toán di động."],
           ["家豪", "M", "真的超方便！不過網購收到簡訊連結要小心，最近詐騙特別多。", "Zhēnde chāo fāngbiàn! Búguò wǎnggòu shōudào jiǎnxùn liánjié yào xiǎoxīn, zuìjìn zhàpiàn tèbié duō.", "Tiện thật sự! Nhưng mua hàng mạng nhận tin nhắn chứa link lạ phải cẩn thận, dạo này lừa đảo nhiều lắm."]],
          [["在臺灣遇到疑似詐騙電話可以撥打哪一個專線？", "Ở Đài Loan gặp điện thoại nghi lừa đảo có thể gọi đường dây nóng nào?", ["165反詐騙專線", "119消防隊", "104查號台", "1999市民熱線"], 0, "Trong bài nêu rõ: 「可以打165專線查詢」 (tổng đài chống lừa đảo 165 Đài Loan)."]],
          [["Phó từ may mắn 還好 / 幸虧 (May mà...)", "Mệnh đề sự cố，還好 / 幸虧 + Điều may mắn cứu vãn", "B1", "Diễn tả nhờ có điều kiện may mắn nên tránh được rắc rối.", [["外面突然下大雨，還好我出門前帶了一把傘。", "Wàimiàn tūrán xià dàyǔ, háihǎo wǒ chūmén qián dài le yì bǎ sǎn.", "Ngoài trời tự nhiên mưa to, may mà trước khi ra ngoài tôi mang theo ô."]]]]
        ]
      ]
    ),
    makeExtraBook(
      {
        id: "ult_tocfl",
        series: "Ultimate & TOCFL",
        seriesZh: "TOCFL核心詞彙",
        title: "Ultimate TOCFL Band A–C",
        titleZh: "華語文能力測驗核心詞彙與語法",
        subtitle: "Tổng hợp Từ vựng & Ngữ pháp cốt lõi Hoa Trắc Hội SC-TOP (Level 1–6)",
        publisher: "SC-TOP / Ultimate TOCFL Series",
        tocflBand: "Band A1–C1",
        color: "#0f766e",
        badge: "Trọng tâm thi TOCFL",
        description: "Bộ tổng hợp từ vựng và mẫu câu bẫy kinh điển phân theo đúng 3 cấp Band A (Cấp 1–2), Band B (Cấp 3–4) và Band C (Cấp 5–6) của Hoa Trắc Hội Đài Loan."
      },
      [
        [1, "TOCFL Band A 核心必考詞", "Từ vựng & Mẫu câu bẫy TOCFL Band A (Cấp 1–2)", "Các cặp từ dễ nhầm trong phần Nghe nhìn tranh & Đọc hiểu ngắn Band A",
          [["剛才", "gāngcái", "CƯƠNG TÀI", "Danh từ", "Vừa nãy (cách đây vài phút)", "A2", "剛才有人打電話找你。", "Gāngcái yǒu rén dǎ diànhuà zhǎo nǐ.", "Vừa nãy có người gọi điện tìm bạn."],
           ["順便", "shùnbiàn", "THUẬN TIỆN", "Phó từ", "Nhân tiện, tiện thể", "A2", "你去超商的話，順便幫我買一瓶牛奶。", "Nǐ qù chāoshāng dehuà, shùnbiàn bāng wǒ mǎi yì píng niúnǎi.", "Nếu bạn ra cửa hàng tiện lợi thì tiện thể mua giúp mình 1 chai sữa nhé."],
           ["剛好", "gānghǎo", "CƯƠNG HẢO", "Phó từ", "Vừa khéo, đúng lúc, vừa đủ", "A2", "我正想找你，你就剛好來了！", "Wǒ zhèng xiǎng zhǎo nǐ, nǐ jiù gānghǎo lái le!", "Mình đang định tìm bạn thì bạn vừa khéo tới!"],
           ["來不及", "láibùjí", "LAI BẤT CẬP", "Động từ", "Không kịp giờ nữa rồi", "A2", "快一點，不然我們搭高鐵會來不及！", "Kuài yìdiǎn, bùrán wǒmen dā gāotiě huì láibùjí!", "Nhanh lên chút, không thì chúng ta bắt tàu cao tốc không kịp mất!"],
           ["受不了", "shòubùliǎo", "THỤ BẤT LIỄU", "Động từ", "Không chịu nổi", "B1", "今天熱得讓人受不了。", "Jīntiān rè de ràng rén shòubùliǎo.", "Hôm nay nóng đến mức khiến người ta không chịu nổi."]],
          [["小美", "F", "糟了！已經八點半了，坐公車去考場一定來不及！", "Zāole! Yǐjīng bā diǎn bàn le, zuò gōngchē qù kǎochǎng yídìng láibùjí!", "Thôi chết! Đã 8 rưỡi rồi, đi xe buýt tới điểm thi chắc chắn không kịp!"],
           ["阿明", "M", "別急，前面剛好有一輛計程車，我們搭計程車過去，順便在車上複習一下。", "Bié jí, qiánmiàn gānghǎo yǒu yí liàng jìchéngchē, wǒmen dā jìchéngchē guòqù, shùnbiàn zài chē shàng fùxí yíxià.", "Đừng cuống, phía trước vừa khéo có 1 chiếc taxi, tụi mình bắt taxi qua đó, tiện thể ôn bài trên xe luôn."]],
          [["他們最後決定怎麼去考場？", "Cuối cùng họ quyết định đi tới điểm thi bằng gì?", ["搭計程車", "坐公車", "騎腳踏車", "走路去"], 0, "A Minh nói: 「我們搭計程車過去」 (Ở Đài Loan taxi gọi là 計程車!)."]],
          [["Phân biệt 順便 (tiện thể chủ động) vs 剛好 (vừa khéo ngẫu nhiên)", "Chủ ngữ + 順便 + V2  |  Sự việc + 剛好 + Khớp thời điểm/số lượng", "A2", "Câu bẫy kinh điển trong đề điền từ TOCFL Band A2–B1!", [["我今天剛好經過書店，就順便買了這本字典。", "Wǒ jīntiān gānghǎo jīngguò shūdiàn, jiù shùnbiàn mǎi le zhè běn zìdiǎn.", "Hôm nay tôi tình cờ vừa khéo đi ngang hiệu sách nên tiện thể mua luôn cuốn từ điển này."]]]]
        ],
        [2, "TOCFL Band B 高頻轉折與假設", "Cấu trúc chuyển ý & giả định Band B (Cấp 3–4)", "Chinh phục phần Đọc điền từ (Cloze) và Đọc hiểu đoạn văn Band B",
          [["儘管", "jǐnguǎn", "TẪN QUẢN", "Liên từ", "Cho dù, mặc dù", "B2", "儘管下著大雨，比賽還是照常舉行。", "Jǐnguǎn xiàzhe dàyǔ, bǐsài háishì zhàocháng jǔxíng.", "Mặc dù trời đang mưa lớn, trận đấu vẫn diễn ra như thường lệ."],
           ["否則", "fǒuzé", "PHỦ TẮC", "Liên từ", "Nếu không thì (trang trọng hơn 不然)", "B1", "請提前預約，否則週末可能沒有位子。", "Qǐng tíqián yùyuē, fǒuzé zhōumò kěnéng méiyǒu wèizi.", "Vui lòng đặt chỗ trước, nếu không cuối tuần có thể hết bàn."],
           ["既……又……", "jì...yòu...", "KÝ... HỰU...", "Liên từ", "Vừa... vừa... (trang trọng)", "B1", "搭捷運上班既準時又省錢。", "Dā jiéyùn shàngbān jì zhǔnshí yòu shěngqián.", "Đi làm bằng tàu MRT vừa đúng giờ vừa tiết kiệm tiền."],
           ["難怪", "nánguài", "NAN QUÁI", "Phó từ", "Hèn chi, thảo nào", "B1", "原來他在臺北住了五年，難怪國語說得這麼地道！", "Yuánlái tā zài Táiběi zhù le wǔ nián, nánguài Guóyǔ shuō de zhème dìdào!", "Thì ra anh ấy sống ở Đài Bắc 5 năm rồi, thảo nào tiếng Trung nói chuẩn bản xứ thế!"]],
          [["考官", "M", "這家餐廳既乾淨價格又合理，難怪每天中午都客滿。", "Zhè jiā cāntīng jì gānjìng jiàgé yòu hélǐ, nánguài měitiān zhōngwǔ dōu kèmǎn.", "Nhà hàng này vừa sạch sẽ giá cả lại hợp lý, thảo nào trưa nào cũng kín khách."],
           ["學員", "F", "是啊！儘管要排隊等十五分鐘，大家還是願意來吃。", "Shì a! Jǐnguǎn yào páiduì děng shíwǔ fēnzhōng, dàjiā háishì yuànyì lái chī.", "Đúng vậy! Mặc dù phải xếp hàng đợi 15 phút, mọi người vẫn sẵn lòng tới ăn."]],
          [["這家餐廳為什麼每天中午都客滿？", "Vì sao nhà hàng này trưa nào cũng kín khách?", ["既乾淨價格又合理", "免費送飲料", "開在捷運站裡面", "只有晚上營業"], 0, "Câu đầu nêu rõ: 「既乾淨價格又合理，難怪每天中午都客滿」."]],
          [["Cặp liên từ nhượng bộ 儘管……，還是……", "儘管 + Sự thật bất lợi，Chủ ngữ + 還是 / 仍然 + Hành động", "B2", "Xuất hiện liên tục trong đề Đọc điền từ TOCFL Band B.", [["儘管工作很忙，他每天晚上還是堅持複習五十個生詞。", "Jǐnguǎn gōngzuò hěn máng, tā měitiān wǎnshang háishì jiānchí fùxí wǔshí ge shēngcí.", "Mặc dù công việc rất bận, tối nào anh ấy vẫn kiên trì ôn 50 từ mới."]]]]
        ]
      ]
    )
  ];

  // ==========================================================================
  // 4. VIDEO SHADOWING LIBRARY (TAIPEI ACCENT + YOUTUBE CUSTOM BUILDER)
  // ==========================================================================
  const VIDEO_SHADOWING_LIBRARY = [
    {
      id: "vid_dd1_1",
      title: "Bài 1 - 歡迎你來臺灣！ · Hội thoại chào đón tại sân bay Đào Viên",
      category: "Giáo trình Đương Đại",
      tocfl: "TOCFL 1",
      views: "9.840",
      duration: "00:42",
      youtubeId: "", // Uses built-in Studio Cinema Player + Optional YouTube paste
      bannerTag: "Giọng chuẩn Đài Bắc",
      sceneEmoji: "✈️🇹🇼",
      lines: [
        { time: "00:00 - 00:04", speaker: "李明華", gender: "M", zh: "請問，你是陳月美小姐嗎？", py: "Qǐngwèn, nǐ shì Chén Yuèměi xiǎojiě ma?", vi: "Xin hỏi, bạn có phải là cô Trần Nguyệt Mỹ không?" },
        { time: "00:04 - 00:08", speaker: "陳月美", gender: "F", zh: "是的，我是陳月美。請問你是……？", py: "Shìde, wǒ shì Chén Yuèměi. Qǐngwèn nǐ shì...?", vi: "Đúng vậy, tôi là Trần Nguyệt Mỹ. Xin hỏi bạn là...?" },
        { time: "00:08 - 00:14", speaker: "李明華", gender: "M", zh: "我姓李，叫李明華。歡迎你來臺灣！", py: "Wǒ xìng Lǐ, jiào Lǐ Mínghuá. Huānyíng nǐ lái Táiwān!", vi: "Tôi họ Lý, tên là Lý Minh Hoa. Chào mừng bạn đến Đài Loan!" },
        { time: "00:14 - 00:19", speaker: "陳月美", gender: "F", zh: "謝謝你來接我！臺灣的烏龍茶很好喝。", py: "Xièxie nǐ lái jiē wǒ! Táiwān de Wūlóng chá hěn hǎohē.", vi: "Cảm ơn bạn đã tới đón mình! Trà Ô Long Đài Loan rất ngon." }
      ]
    },
    {
      id: "vid_bubble_tea",
      title: "Thực tế Đài Bắc #1: Gọi trà sữa 50嵐 chọn đường đá & quét mã載具",
      category: "Đời sống Đài Bắc",
      tocfl: "TOCFL 2",
      views: "8.620",
      duration: "00:48",
      youtubeId: "",
      bannerTag: "Khẩu ngữ thực tế",
      sceneEmoji: "🧋🧾",
      lines: [
        { time: "00:00 - 00:04", speaker: "店員", gender: "F", zh: "你好，請問今天要喝什麼呢？", py: "Nǐ hǎo, qǐngwèn jīntiān yào hē shénme ne?", vi: "Xin chào, hôm nay bạn muốn uống gì ạ?" },
        { time: "00:04 - 00:10", speaker: "顧客", gender: "M", zh: "我要一杯大杯的珍珠奶茶，微糖少冰，外帶。", py: "Wǒ yào yì bēi dà bēi de zhēnzhū nǎichá, wéitáng shǎobīng, wàidài.", vi: "Cho mình 1 ly trà sữa trân châu size lớn, 30% đường ít đá, mang về." },
        { time: "00:10 - 00:15", speaker: "店員", gender: "F", zh: "好的，請問有自備環保杯嗎？總共六十元。", py: "Hǎo de, qǐngwèn yǒu zìbèi huánbǎobēi ma? Zǒnggòng liùshí yuán.", vi: "Vâng, bạn có mang ly cá nhân không ạ? Tổng cộng 60 tệ." },
        { time: "00:15 - 00:20", speaker: "顧客", gender: "M", zh: "我用悠遊卡付錢，發票幫我刷載具，謝謝！", py: "Wǒ yòng Yōuyóukǎ fùqián, fāpiào bāng wǒ shuā zàijù, xièxie!", vi: "Mình trả bằng thẻ EasyCard, hóa đơn quét mã điện tử giúp mình nhé, cảm ơn!" }
      ]
    },
    {
      id: "vid_711_parcel",
      title: "Thực tế Đài Bắc #2: Ra 7-11 nhận hàng Shopee (貨到付款)",
      category: "Đời sống Đài Bắc",
      tocfl: "TOCFL 2",
      views: "7.410",
      duration: "00:40",
      youtubeId: "",
      bannerTag: "Siêu thị 24h",
      sceneEmoji: "🏪📦",
      lines: [
        { time: "00:00 - 00:04", speaker: "留學生", gender: "F", zh: "不好意思，我要領蝦皮的包裹。", py: "Bù hǎoyìsi, wǒ yào lǐng Xiāpí de bāoguǒ.", vi: "Xin lỗi làm phiền, mình muốn nhận kiện hàng Shopee." },
        { time: "00:04 - 00:09", speaker: "店員", gender: "M", zh: "請問手機後三碼是幾號？貴姓？", py: "Qǐngwèn shǒujī hòu sān mǎ shì jǐ hào? Guìxìng?", vi: "Xin hỏi 3 số cuối điện thoại là số mấy? Bạn họ gì ạ?" },
        { time: "00:09 - 00:14", speaker: "留學生", gender: "F", zh: "後三碼是五二八，我姓阮。", py: "Hòu sān mǎ shì wǔ èr bā, wǒ xìng Ruǎn.", vi: "3 số cuối là 528, mình họ Nguyễn." },
        { time: "00:14 - 00:20", speaker: "店員", gender: "M", zh: "這件是貨到付款，一共三百五十元。", py: "Zhè jiàn shì huòdào fùkuǎn, yígòng sānbǎi wǔshí yuán.", vi: "Kiện này thanh toán khi nhận hàng, tổng cộng 350 tệ." }
      ]
    },
    {
      id: "vid_factory_shift",
      title: "Công xưởng Đài Loan: Giao ca với tổ trưởng (領班) & Báo lỗi máy",
      category: "Công xưởng & Việc làm",
      tocfl: "TOCFL 3",
      views: "6.930",
      duration: "00:50",
      youtubeId: "",
      bannerTag: "Tiếng Trung Công xưởng",
      sceneEmoji: "🏭🔧",
      lines: [
        { time: "00:00 - 00:05", speaker: "作業員", gender: "M", zh: "領班早！二號機台剛剛突然停下來了，好像故障了。", py: "Lǐngbān zǎo! Èr hào jītái gānggāng tūrán tíng xiàlái le, hǎoxiàng gùzhàng le.", vi: "Chào buổi sáng tổ trưởng! Máy số 2 vừa nãy tự nhiên dừng lại, hình như bị trục trặc rồi ạ." },
        { time: "00:05 - 00:11", speaker: "領班", gender: "M", zh: "好，我馬上請工程師過來檢查。這批不良品先分開收好。", py: "Hǎo, wǒ mǎshàng qǐng gōngchéngshī guòlái jiǎnchá. Zhè pī bùliángpǐn xiān fēnkāi shōuhǎo.", vi: "Được, tôi gọi kỹ sư qua kiểm tra ngay. Lô hàng lỗi này tạm thời tách riêng cất gọn nhé." },
        { time: "00:11 - 00:16", speaker: "作業員", gender: "M", zh: "沒問題！請問今天晚上我們需要加班嗎？", py: "Méi wèntí! Qǐngwèn jīntiān wǎnshang wǒmen xūyào jiābān ma?", vi: "Không vấn đề ạ! Xin hỏi tối nay chúng ta có cần tăng ca không?" },
        { time: "00:16 - 00:22", speaker: "領班", gender: "M", zh: "今天訂單比較趕，能配合加班兩個小時的人請跟我登記。", py: "Jīntiān dìngdān bǐjiào gǎn, néng pèihé jiābān liǎng ge xiǎoshí de rén qǐng gēn wǒ dēngjì.", vi: "Hôm nay đơn hàng khá gấp, ai phối hợp tăng ca được 2 tiếng thì đăng ký với tôi nhé." }
      ]
    },
    {
      id: "vid_mrt_directions",
      title: "Hỏi đường đến ĐH Sư Phạm (師大) & Chuyển tuyến MRT Đài Bắc",
      category: "Giao tiếp & Du lịch",
      tocfl: "TOCFL 2",
      views: "5.280",
      duration: "00:45",
      youtubeId: "",
      bannerTag: "Giao thông MRT",
      sceneEmoji: "🚇🗺️",
      lines: [
        { time: "00:00 - 00:05", speaker: "遊客", gender: "F", zh: "不好意思，請問到師大夜市怎麼走？", py: "Bù hǎoyìsi, qǐngwèn dào Shīdà yèshì zěnme zǒu?", vi: "Xin lỗi cho mình hỏi, đi tới chợ đêm Sư Đại đi như thế nào ạ?" },
        { time: "00:05 - 00:11", speaker: "路人", gender: "M", zh: "你可以搭捷運松山新店線，在古亭站或台電大樓站下車。", py: "Nǐ kěyǐ dā jiéyùn Sōngshān Xīndiàn xiàn, zài Gǔtíng zhàn huò Táidiàn Dàlóu zhàn xiàchē.", vi: "Bạn có thể đi tàu MRT tuyến Tùng Sơn – Tân Điếm, xuống ở ga Cổ Đình hoặc ga Tòa nhà Điện lực." },
        { time: "00:11 - 00:16", speaker: "遊客", gender: "F", zh: "出站以後走路大概要多久呢？", py: "Chūzhàn yǐhòu zǒulù dàgài yào duōjiǔ ne?", vi: "Sau khi ra khỏi ga thì đi bộ mất khoảng bao lâu ạ?" },
        { time: "00:16 - 00:21", speaker: "路人", gender: "M", zh: "從三號出口出來直走五分鐘就到了，非常近！", py: "Cóng sān hào chūkǒu chūlái zhízǒu wǔ fēnzhōng jiù dào le, fēicháng jìn!", vi: "Từ cửa ra số 3 đi thẳng 5 phút là tới, rất gần!" }
      ]
    },
    {
      id: "vid_love_philosophy",
      title: "Tản văn Đài Loan: Hai người có đi đường dài được không, nhìn điều này là biết",
      category: "Nghe hiểu nâng cao",
      tocfl: "TOCFL 4",
      views: "9.810",
      duration: "00:55",
      youtubeId: "",
      bannerTag: "Luyện phản xạ Band B–C",
      sceneEmoji: "🌿💭",
      lines: [
        { time: "00:00 - 00:06", speaker: "旁白", gender: "F", zh: "兩個人能不能走得長久，不是看熱戀的時候有多浪漫。", py: "Liǎng ge rén néng bù néng zǒu de chángjiǔ, bú shì kàn rèliàn de shíhou yǒu duō làngmàn.", vi: "Hai người có thể đi cùng nhau dài lâu hay không, không phải nhìn lúc mới yêu lãng mạn nhường nào." },
        { time: "00:06 - 00:12", speaker: "旁白", gender: "F", zh: "而是看吵架以後，雙方願不願意設身處地為彼此著想。", py: "Érshì kàn chǎojià yǐhòu, shuāngfāng yuàn bú yuànyì shèshēn-chǔdì wèi bǐcǐ zhuóxiǎng.", vi: "Mà là nhìn sau khi cãi vã, đôi bên có sẵn lòng đặt mình vào vị trí của nhau để suy nghĩ hay không." },
        { time: "00:12 - 00:18", speaker: "旁白", gender: "F", zh: "真正的成熟，是在平凡的日子裡依然珍惜身邊的人。", py: "Zhēnzhèng de chéngshú, shì zài píngfán de rìzi lǐ yīrán zhēnxī shēnbiān de rén.", vi: "Sự trưởng thành thật sự là trong những tháng ngày bình dị vẫn trân trọng người ở bên cạnh mình." }
      ]
    }
  ];

  // ==========================================================================
  // 5. CHINESE ⟷ VIETNAMESE TRANSLATOR & 1:1 RUBY PINYIN / ZHUYIN ENGINE
  // ==========================================================================
  const PHRASE_DICT_ZH_VI = {
    "你好": "xin chào",
    "您好": "xin chào quý khách",
    "請問": "xin hỏi",
    "不好意思": "xin lỗi làm phiền / ngại quá",
    "謝謝": "cảm ơn",
    "不客氣": "không có gì / đừng khách sáo",
    "對不起": "xin lỗi",
    "沒關係": "không sao đâu",
    "歡迎來臺灣": "chào mừng đến Đài Loan",
    "歡迎你來臺灣": "chào mừng bạn đến Đài Loan",
    "珍珠奶茶": "trà sữa trân châu",
    "微糖少冰": "30% đường, ít đá",
    "半糖去冰": "50% đường, không đá",
    "無糖去冰": "không đường, không đá",
    "外帶": "mang về",
    "內用": "dùng tại chỗ",
    "刷載具": "quét mã hóa đơn điện tử",
    "領包裹": "nhận bưu kiện",
    "貨到付款": "thanh toán khi nhận hàng",
    "後三碼": "3 số cuối điện thoại",
    "有夠扯": "vô lý quá trời (khẩu ngữ Đài Loan)",
    "傻眼": "cạn lời / đứng hình (khẩu ngữ Đài Loan)",
    "真的假的": "thật hay đùa vậy?",
    "多少錢": "bao nhiêu tiền",
    "怎麼走": "đi như thế nào",
    "來不及": "không kịp nữa",
    "沒問題": "không vấn đề gì",
    "加油": "cố lên"
  };

  let WORD_LEXICON = null;
  function ensureLexicon() {
    if (WORD_LEXICON) return WORD_LEXICON;
    const map = new Map();
    if (DB && DB.ALL_WORDS) {
      DB.ALL_WORDS.forEach((w) => {
        if (w.hz && !map.has(w.hz)) map.set(w.hz, w);
      });
    }
    TAIWAN_TOPIC_PACKS.forEach((p) => {
      p.words.forEach((w) => {
        if (w.hz && !map.has(w.hz)) map.set(w.hz, w);
      });
    });
    WORD_LEXICON = map;
    return map;
  }

  // Greedy longest-match Chinese word segmenter (up to 6-char tokens)
  function segmentChineseText(rawText) {
    const lex = ensureLexicon();
    const text = String(rawText || "");
    const trad = DB ? DB.toTraditional(text) : text;
    const chars = Array.from(trad);
    const origChars = Array.from(text);
    const tokens = [];
    let i = 0;

    while (i < chars.length) {
      const ch = chars[i];
      if (!/[\u4e00-\u9fff]/.test(ch)) {
        tokens.push({ isHanzi: false, text: origChars[i] || ch, trad: ch });
        i++;
        continue;
      }

      let matchedWord = null;
      let matchedLen = 1;
      for (let len = Math.min(6, chars.length - i); len >= 1; len--) {
        const cand = chars.slice(i, i + len).join("");
        if (lex.has(cand)) {
          matchedWord = lex.get(cand);
          matchedLen = len;
          break;
        }
        if (len > 1 && PHRASE_DICT_ZH_VI[cand]) {
          const py = DB ? DB.generateSentencePinyin(cand) : "";
          matchedWord = {
            id: "",
            hz: cand,
            py,
            zy: pinyinToZhuyin(py),
            vi: PHRASE_DICT_ZH_VI[cand],
            tocfl: "Giao tiếp"
          };
          matchedLen = len;
          break;
        }
      }

      const surf = origChars.slice(i, i + matchedLen).join("");
      const tradSeg = chars.slice(i, i + matchedLen).join("");
      const py = matchedWord
        ? matchedWord.py.split("/")[0].trim()
        : (DB && DB.CHAR_PINYIN_MAP && DB.CHAR_PINYIN_MAP[tradSeg]) || (DB ? DB.generateSentencePinyin(tradSeg) : "");
      const zy = pinyinToZhuyin(py);

      // Build per-character ruby pairs (1:1 character alignment like zh.taiwandiary.vn!)
      const segChars = Array.from(surf);
      const pySyls = py ? py.trim().split(/\s+/).flatMap((t) => splitJoinedPinyinToken(t)) : [];
      const zySyls = zy ? zy.trim().split(/\s+/) : [];
      const charRubies = segChars.map((c, idx) => {
        const cTrad = chars[i + idx];
        const cPy = pySyls[idx] || (DB && DB.CHAR_PINYIN_MAP && DB.CHAR_PINYIN_MAP[cTrad]) || "";
        const cZy = zySyls[idx] || pinyinToZhuyin(cPy);
        return { ch: c, trad: cTrad, py: cPy, zy: cZy };
      });

      tokens.push({
        isHanzi: true,
        text: surf,
        trad: tradSeg,
        py,
        zy,
        vi: matchedWord ? matchedWord.vi : "",
        tocfl: matchedWord ? matchedWord.tocfl : "",
        wordId: matchedWord ? matchedWord.id : "",
        charRubies
      });
      i += matchedLen;
    }
    return tokens;
  }

  // Local Instant Bi-Directional Translator (works 100% offline + enriched by online API when reachable)
  function translateLocalFallback(inputText, direction) {
    const clean = String(inputText || "").trim();
    if (!clean) return "";
    const lex = ensureLexicon();

    if (direction === "zh-vi") {
      const trad = DB ? DB.toTraditional(clean) : clean;
      if (PHRASE_DICT_ZH_VI[trad]) return PHRASE_DICT_ZH_VI[trad];
      if (lex.has(trad)) return lex.get(trad).vi;

      // Check exact match against all dialogue lines and example sentences!
      if (DB) {
        for (const w of DB.ALL_WORDS) {
          if (w.exZh && DB.toTraditional(w.exZh).replace(/[。！？!?]/g, "") === trad.replace(/[。！？!?]/g, "")) {
            return w.exVi;
          }
        }
        for (const dlg of DB.ALL_DIALOGUES) {
          for (const l of dlg.lines) {
            if (DB.toTraditional(l.zh).replace(/[。！？!?]/g, "") === trad.replace(/[。！？!?]/g, "")) {
              return l.vi;
            }
          }
        }
      }

      // Gloss composition from segmented tokens
      const segs = segmentChineseText(trad);
      const parts = [];
      segs.forEach((t) => {
        if (!t.isHanzi) {
          if (/[，,。！？!?；;]/.test(t.text)) parts.push(t.text);
        } else if (t.vi) {
          parts.push(t.vi.split(/[;；,/]/)[0].trim());
        } else {
          parts.push(t.trad);
        }
      });
      return parts.join(" ").replace(/\s+([，,。！？!?])/g, "$1").trim();
    } else {
      // Vietnamese -> Traditional Chinese (Taiwan standard)
      const low = clean.toLowerCase();
      // Check exact phrase/example reverse lookup
      if (DB) {
        for (const w of DB.ALL_WORDS) {
          if (w.vi.toLowerCase() === low) return w.hz;
          if (w.exVi && w.exVi.toLowerCase().replace(/[.!?]/g, "") === low.replace(/[.!?]/g, "")) return w.exZh;
        }
      }
      // Greedy Vietnamese keyword matching against lexicon sorted by Vietnamese length
      const entries = Array.from(lex.values())
        .map((w) => ({ hz: w.hz, viKey: w.vi.split(/[;,/(]/)[0].trim().toLowerCase() }))
        .filter((e) => e.viKey.length >= 2)
        .sort((a, b) => b.viKey.length - a.viKey.length);

      let working = low;
      const matched = [];
      entries.forEach((e) => {
        if (working.includes(e.viKey)) {
          matched.push({ pos: low.indexOf(e.viKey), hz: e.hz });
          working = working.replace(e.viKey, " ");
        }
      });
      if (matched.length) {
        matched.sort((a, b) => a.pos - b.pos);
        return matched.map((m) => m.hz).join("");
      }
      return clean;
    }
  }

  // ==========================================================================
  // 6. COMMUNITY CHALLENGES, FORUM POSTS, LEADERBOARD & TOCFL 2026 BLOG
  // ==========================================================================
  const DAILY_TRANSLATION_CHALLENGES = [
    {
      id: "chal_1",
      tag: "Đời sống Đài Bắc • Trà sữa",
      viPrompt: "Cho mình 1 ly trà sữa trân châu, 30% đường, ít đá, mang về nhé!",
      hints: ["珍珠奶茶 (trà sữa trân châu)", "微糖 (30% đường)", "少冰 (ít đá)", "外帶 (mang về)"],
      expectedKeywords: ["珍珠奶茶", "微糖", "少冰", "外帶"],
      modelZh: "我要一杯珍珠奶茶，微糖少冰，外帶！",
      modelPy: "Wǒ yào yì bēi zhēnzhū nǎichá, wéitáng shǎobīng, wàidài!",
      note: "Người Đài Bắc thường nói gọn 『微糖少冰，外帶』 ngay sau tên đồ uống!"
    },
    {
      id: "chal_2",
      tag: "Siêu thị 7-11 • Nhận hàng Shopee",
      viPrompt: "Xin lỗi làm phiền, mình muốn nhận bưu kiện, 3 số cuối điện thoại là 528.",
      hints: ["不好意思 (xin lỗi làm phiền)", "領包裹 (nhận bưu kiện)", "後三碼 (3 số cuối)"],
      expectedKeywords: ["領包裹", "後三碼"],
      modelZh: "不好意思，我要領包裹，手機後三碼是五二八。",
      modelPy: "Bù hǎoyìsi, wǒ yào lǐng bāoguǒ, shǒujī hòu sān mǎ shì wǔ èr bā.",
      note: "Ở 7-11 và FamilyMart Đài Loan, nhân viên luôn hỏi 『手機後三碼 / 末三碼』 để tìm kiện hàng nhanh."
    },
    {
      id: "chal_3",
      tag: "Tiếng Trung Công xưởng • Giao ca",
      viPrompt: "Tổ trưởng ơi, máy này hình như bị hỏng rồi, hàng lỗi này để ở đâu ạ?",
      hints: ["領班 (tổ trưởng)", "機台 (máy)", "故障 (hỏng/trục trặc)", "不良品 (hàng lỗi)"],
      expectedKeywords: ["領班", "故障", "不良品"],
      modelZh: "領班，這台機台好像故障了，請問這個不良品要放在哪裡？",
      modelPy: "Lǐngbān, zhè tái jītái hǎoxiàng gùzhàng le, qǐngwèn zhège bùliángpǐn yào fàng zài nǎlǐ?",
      note: "Câu giao tiếp thực chiến cực kỳ quan trọng khi làm việc tại nhà máy Đài Loan."
    },
    {
      id: "chal_4",
      tag: "Chợ đêm Đài Loan • Gọi món",
      viPrompt: "Ông chủ ơi, cho mình 1 phần đậu phụ thối thêm cay, đừng cho rau mùi nhé!",
      hints: ["老闆 (ông chủ)", "一份 (1 phần)", "臭豆腐 (đậu phụ thối)", "加辣 (thêm cay)", "不要香菜 (không rau mùi)"],
      expectedKeywords: ["一份", "臭豆腐", "不要香菜"],
      modelZh: "老闆，我要一份臭豆腐，要加辣，不要香菜！",
      modelPy: "Lǎobǎn, wǒ yào yí fèn chòudòufu, yào jiālà, búyào xiāngcài!",
      note: "Ai không ăn được ngò rí khi đi chợ đêm Đài Loan nhất định phải thuộc lòng 『不要香菜』!"
    },
    {
      id: "chal_5",
      tag: "Thuê nhà Đài Loan • Xem phòng",
      viPrompt: "Xin hỏi phòng khép kín này có cửa sổ hướng ra ngoài không? Mùa hè 1 số điện bao nhiêu tiền?",
      hints: ["套房 (phòng khép kín)", "對外窗 (cửa sổ ngoài trời)", "一度電 (1 số điện)"],
      expectedKeywords: ["套房", "對外窗", "一度電"],
      modelZh: "請問這間套房有對外窗嗎？夏天一度電算多少錢？",
      modelPy: "Qǐngwèn zhè jiān tàofáng yǒu duìwàichuāng ma? Xiàtiān yí dù diàn suàn duōshǎo qián?",
      note: "2 câu hỏi vàng giúp du học sinh thuê nhà ở Đài Loan tránh phòng ẩm mốc và tiền điện cao."
    }
  ];

  const DEFAULT_COMMUNITY_POSTS = [
    {
      id: "post_1",
      author: "Đỗ Ánh Tuyết",
      badge: "Lv18 · Học Bá",
      category: "Học tiếng Trung",
      time: "Ghim nổi bật",
      pinned: true,
      title: "Tổng hợp quy tắc biến điệu của 一 (yī) và 不 (bù) cực dễ nhớ",
      body: "Chỉ cần nhớ: trước thanh 4 thì cả hai đều đọc thành thanh 2 (一個 yí gè, 不是 bú shì); riêng 一 khi đứng trước thanh 1/2/3 thì đọc thành thanh 4 (一天 yì tiān, 一起 yì qǐ). Các bạn mở mục Pinyin & Zhuyin bấm nghe mẫu 0.75x là nhớ ngay!",
      likes: 48,
      comments: [
        { author: "Minh Khôi · Đài Bắc", text: "Cảm ơn chị, trước giờ em toàn đọc yī gè nên nghe người Đài nói nhanh bị khựng!" }
      ]
    },
    {
      id: "post_2",
      author: "Hải Đăng · Đài Trung",
      badge: "Lv15 · Tinh Thông",
      category: "Đời sống Đài Loan",
      time: "2 ngày trước",
      pinned: false,
      title: "5 từ vựng đi chợ đêm Đài Loan nhất định phải biết để gọi đồ ăn không nhầm",
      body: "1. 加辣 (thêm cay) / 不要辣 (không cay)\n2. 香菜 (rau mùi — ai không ăn nhớ nói 不要香菜)\n3. 一份 (1 phần)\n4. 內用 / 外帶 (ăn tại chỗ / mang về)\n5. 刷載具 (quét mã lưu hóa đơn điện tử trên điện thoại).",
      likes: 62,
      comments: [
        { author: "Thu Hà", text: "Đã lưu cả bộ Chợ đêm vào Sổ tay FSRS để tối nay đi Phùng Giáp thực hành luôn!" }
      ]
    },
    {
      id: "post_3",
      author: "Linh Chi TOCFL",
      badge: "Lv21 · Kiện Tướng",
      category: "Thi TOCFL",
      time: "3 ngày trước",
      pinned: false,
      title: "Mẹo phân biệt nhanh 的 / 得 / 地 khi làm bài Đọc hiểu điền từ TOCFL Band B",
      body: "Khi gặp khoảng trống trước Danh từ → chọn 的 (định ngữ: 美麗的風景). Đứng sau Động/Tính từ để chỉ mức độ/kết quả → chọn 得 (說得很流利). Đứng trước Động từ để mô tả cách thức → chọn 地 (認真地複習). Nhớ quy tắc 3 vị trí này giúp tiết kiệm 1/3 thời gian câu Cloze!",
      likes: 54,
      comments: []
    },
    {
      id: "post_4",
      author: "Quốc Bảo · Đào Viên",
      badge: "Lv12 · Tinh Tấn",
      category: "Công xưởng & Việc làm",
      time: "3 ngày trước",
      pinned: false,
      title: "Kinh nghiệm giao ca với tổ trưởng (領班) & thi bằng lái xe máy đường thẳng 7 giây (直線七秒)",
      body: "Mới sang khu công nghiệp Đào Viên mình hay dùng mấy câu ngắn gọn: 『這個不良品放哪裡？』, 『機台好像故障了』, 『今天要加班嗎？』. Còn khi đi thi bằng lái ở 監理站 phần 直線七秒, bí quyết là mắt nhìn thẳng điểm cuối vạch chứ đừng nhìn xuống bánh xe nhé!",
      likes: 43,
      comments: []
    },
    {
      id: "post_5",
      author: "Hà My · Sư Đại",
      badge: "Lv17 · Học Bá",
      category: "Thi TOCFL",
      time: "4 ngày trước",
      pinned: false,
      title: "Mình đã tăng từ 380 lên 535 điểm Band B2 nhờ Chép chính tả & Video Shadowing mỗi ngày",
      body: "Mỗi tối mình dành 20 phút nghe Video Shadowing chế độ Che mặt chữ rồi qua tab Chép chính tả gõ lại. Chỗ nào nghe hụt từ nối âm của người Đài Bắc thì bật 0.75x nghe lại. Sau 1 tháng điểm Nghe TOCFL tăng vọt!",
      likes: 51,
      comments: []
    },
    {
      id: "post_6",
      author: "Ngọc Mai",
      badge: "Lv9 · Cần Mẫn",
      category: "Dịch thuật",
      time: "5 ngày trước",
      pinned: false,
      title: "Khẩu ngữ giới trẻ Đài Loan: 『有夠扯』, 『傻眼』 và 『超讚』 dùng sao cho tự nhiên?",
      body: "Bạn cùng phòng người Đài của mình rất hay nói 『真的假的？有夠扯！』 (Thật á? Vô lý quá trời!) và 『我整個傻眼』 (Mình đứng hình / cạn lời luôn). Học mấy từ này xong nghe vlog Đài Loan hiểu thêm bao nhiêu!",
      likes: 37,
      comments: []
    }
  ];

  const LEADERBOARD_PEERS = [
    { name: "Trà My NT", title: "Lv30 · Chuyên Gia", xp: 4820, tocflScore: 1373, band: "Band C1" },
    { name: "Lucas Phan", title: "Lv28 · Cao Thủ", xp: 4290, tocflScore: 1340, band: "Band C1" },
    { name: "杜越煌", title: "Lv26 · Cao Thủ", xp: 3750, tocflScore: 1295, band: "Band B2" },
    { name: "黃氏雲英", title: "Lv23 · Kiện Tướng", xp: 2980, tocflScore: 1240, band: "Band B2" },
    { name: "Linh Chi TOCFL", title: "Lv21 · Kiện Tướng", xp: 2450, tocflScore: 1185, band: "Band B2" },
    { name: "Đỗ Ánh Tuyết", title: "Lv18 · Học Bá", xp: 1840, tocflScore: 1110, band: "Band B1" },
    { name: "Hà My · Sư Đại", title: "Lv17 · Học Bá", xp: 1520, tocflScore: 1065, band: "Band B1" },
    { name: "Hải Đăng · Đài Trung", title: "Lv15 · Tinh Thông", xp: 1180, tocflScore: 980, band: "Band A2" },
    { name: "Quốc Bảo · Đào Viên", title: "Lv12 · Tinh Tấn", xp: 790, tocflScore: 910, band: "Band A2" },
    { name: "Ngọc Mai", title: "Lv9 · Cần Mẫn", xp: 420, tocflScore: 820, band: "Band A2" },
    { name: "Đức Mạnh", title: "Lv5 · Chăm Học", xp: 180, tocflScore: 680, band: "Band A1" },
    { name: "Bình An", title: "Lv2 · Tân Sinh", xp: 65, tocflScore: 520, band: "Band A1" }
  ];

  const BLOG_ARTICLES = [
    {
      id: "blog_tocfl_cefr_2026",
      category: "Luyện thi TOCFL",
      readTime: "4 phút đọc",
      date: "12/12/2026",
      title: "Bảng Quy Đổi Điểm TOCFL (Thang SC-TOP) Sang HSK & CEFR (A1–C2) Mới Nhất 2026",
      summary: "So sánh chuẩn xác chứng chỉ TOCFL Đài Loan với khung CEFR châu Âu (A1–C2) và HSK để nộp hồ sơ du học, học bổng MOE & làm việc tại Đài Loan.",
      sections: [
        {
          heading: "1. Hệ thống 3 Band – 6 Cấp độ chính thức của Hoa Trắc Hội (SC-TOP)",
          body: "Kỳ thi năng lực Hoa ngữ TOCFL (華語文能力測驗) do Bộ Giáo dục Đài Loan (MOE) tổ chức được chia thành 3 Band chính tương ứng chuẩn CEFR quốc tế:\n• Band A (Sơ cấp): Cấp 1 (入門級 · CEFR A1) và Cấp 2 (基礎級 · CEFR A2) — phù hợp du học hệ 1+4, dự bị ngôn ngữ, lao động kỹ thuật.\n• Band B (Trung – Cao cấp): Cấp 3 (進階級 · CEFR B1) và Cấp 4 (高階級 · CEFR B2) — chuẩn đầu vào Đại học/Thạc sĩ giảng dạy bằng tiếng Trung và học bổng MOE.\n• Band C (Lưu loát – Tinh thông): Cấp 5 (流利級 · CEFR C1) và Cấp 6 (精通級 · CEFR C2) — dành cho nghiên cứu học thuật, biên phiên dịch và giảng dạy Hoa ngữ."
        },
        {
          heading: "2. Bảng đối chiếu nhanh TOCFL ⟷ CEFR ⟷ HSK ⟷ Giáo trình Đương Đại",
          body: "• TOCFL Cấp 1 (A1) ≈ HSK 2–3 ≈ Hoàn thành Đương Đại 1 (~500–800 từ).\n• TOCFL Cấp 2 (A2) ≈ HSK 4 ≈ Hoàn thành Đương Đại 2 (~1.000–1.500 từ).\n• TOCFL Cấp 3 (B1) ≈ HSK 5 ≈ Hoàn thành Đương Đại 3 (~2.500 từ).\n• TOCFL Cấp 4 (B2) ≈ HSK 5–6 ≈ Hoàn thành Đương Đại 4 (~5.000 từ).\n• TOCFL Cấp 5–6 (C1–C2) ≈ HSK 6 / HSK 7–9 ≈ Hoàn thành Đương Đại 5–6 (~8.000 từ)."
        }
      ],
      actionLabel: "🏆 Vào Phòng Thi Thử TOCFL Ngay",
      actionView: "tocfl"
    },
    {
      id: "blog_cat_irt_explained",
      category: "Luyện thi TOCFL",
      readTime: "3 phút đọc",
      date: "12/12/2026",
      title: "Vì Sao Cùng Số Câu Đúng Nhưng Điểm Thi Máy Tính CAT IRT Lại Khác Nhau?",
      summary: "Giải mã thuật toán thích ứng IRT (Item Response Theory) trong bài thi máy tính SC-TOP CBT/CAT và chiến thuật phân bổ thời gian tối ưu điểm số.",
      sections: [
        {
          heading: "1. Cơ chế chọn câu hỏi thích ứng theo năng lực (CAT IRT)",
          body: "Khác với đề giấy cố định, bài thi TOCFL CAT trên máy tính tự động điều chỉnh độ khó sau từng câu trả lời:\n• Trả lời ĐÚNG → máy nâng độ khó câu tiếp theo lên mức Band cao hơn (trọng số điểm cao hơn).\n• Trả lời SAI → máy hạ độ khó để xác định chính xác ngưỡng năng lực thực của bạn.\nVì vậy, 10 câu đầu tiên đóng vai trò định vị vùng năng lực cực kỳ quan trọng: hãy tập trung cao độ, tránh bấm vội!"
        },
        {
          heading: "2. Ba nguyên tắc vàng trong phòng thi CAT",
          body: "1. Tuyệt đối không bỏ trống câu cuối: bài thi CAT yêu cầu hoàn thành đủ chuỗi câu để chốt ước lượng năng lực θ.\n2. Ở phần Nghe: tận dụng 3–5 giây trước khi băng đọc để quét nhanh 4 đáp án và gạch từ khóa khác biệt.\n3. Luyện đề ở chế độ 『Ôn từng câu』 trên trang web để nắm chắc bẫy từ đồng nghĩa trước khi thi bấm giờ."
        }
      ],
      actionLabel: "🧮 Mở Công Cụ Tính Điểm SC-TOP",
      actionView: "calculator"
    },
    {
      id: "blog_tw_vs_cn_vocab",
      category: "Từ vựng & Giao tiếp",
      readTime: "5 phút đọc",
      date: "11/12/2026",
      title: "20 Cặp Từ Vựng Khác Biệt Giữa Tiếng Trung Đài Loan Và Đại Lục Phải Nhớ Khi Thi TOCFL",
      summary: "Tại sao ở Đài Loan không gọi taxi là 出租車, không gọi tàu điện ngầm là 地鐵, và chữ 垃圾 lại đọc là lèsè?",
      sections: [
        {
          heading: "1. Từ vựng đời sống hàng ngày tại Đài Loan vs Đại Lục",
          body: "• Tàu điện ngầm: Đài Loan dùng 捷運 (jiéyùn) — Đại Lục dùng 地鐵.\n• Xe taxi: Đài Loan dùng 計程車 (jìchéngchē) — Đại Lục dùng 出租車.\n• Xe máy: Đài Loan dùng 機車 (jīchē) — Đại Lục dùng 摩托車.\n• Cơm hộp: Đài Loan dùng 便當 (biàndāng) — Đại Lục dùng 盒飯.\n• Túi ni-lông: Đài Loan dùng 塑膠袋 (sùjiāodài) — Đại Lục dùng 塑料袋.\n• Video / Clip: Đài Loan dùng 影片 (yǐngpiàn) — Đại Lục dùng 視頻.\n• Trí tuệ nhân tạo: Đài Loan dùng 人工智慧 — Đại Lục dùng 人工智能."
        },
        {
          heading: "2. Khác biệt phát âm chuẩn Bộ Giáo dục Đài Loan (國語)",
          body: "• 垃圾 (rác): Đài Loan đọc là lèsè (ㄌㄜˋ ㄙㄜˋ), không đọc lājī.\n• 星期 (tuần): người Đài rất chuộng nói 禮拜 (lǐbài — ví dụ 下禮拜 tuần sau).\n• Hòa âm tự nhiên: chữ 和 khi làm liên từ 'và' trong khẩu ngữ Đài Loan thường đọc là hàn (ㄏㄢˋ) bên cạnh hé!"
        }
      ],
      actionLabel: "📖 Xem 8 Bộ Từ Vựng Chủ Đề Đài Loan",
      actionView: "dictionary"
    },
    {
      id: "blog_de_particles",
      category: "Ngữ pháp Tiếng Trung",
      readTime: "4 phút đọc",
      date: "10/12/2026",
      title: "Mẹo Phân Biệt Chính Xác 3 Chữ 的 · 得 · 地 & Bộ Từ 會 · 能 · 可以 Trong 3 Giây",
      summary: "Nắm trọn công thức vị trí vàng để không bao giờ mất điểm câu điền từ ngữ pháp TOCFL Band A2–B2.",
      sections: [
        {
          heading: "1. Công thức 3 vị trí của 的 · 得 · 地 (đều đọc nhẹ là de / ˙ㄉㄜ)",
          body: "• Tính từ / Đại từ + 的 + DANH TỪ → bổ nghĩa cho danh từ đứng sau (好喝的烏龍茶 — trà Ô Long ngon).\n• ĐỘNG TỪ / TÍNH TỪ + 得 + Mức độ → đánh giá kết quả hành động đã/đang diễn ra (他說得非常流利 — anh ấy nói rất lưu loát).\n• Tính từ / Trạng thái + 地 + ĐỘNG TỪ → mô tả cách thức thực hiện hành động (仔細地檢查 — kiểm tra một cách tỉ mỉ)."
        },
        {
          heading: "2. Phân biệt 會 · 能 · 可以",
          body: "• 會 (huì): kỹ năng học được (會開車 biết lái xe) hoặc dự đoán tương lai (明天會下雨).\n• 能 (néng): năng lực/điều kiện khách quan cho phép (這台車能坐七個人).\n• 可以 (kěyǐ): sự cho phép hoặc gợi ý (這裡不可以抽菸 — ở đây không được hút thuốc)."
        }
      ],
      actionLabel: "📐 Luyện Cloze Quiz Trong Kho Ngữ Pháp",
      actionView: "grammar"
    },
    {
      id: "blog_pinyin_zhuyin_7days",
      category: "Phát âm & Chữ Hán",
      readTime: "5 phút đọc",
      date: "10/12/2026",
      title: "Lộ Trình 7 Ngày Làm Chủ Pinyin & Chú Âm Đài Loan (ㄅㄆㄇㄈ) Không Bị Ngọng Âm Bật Hơi",
      summary: "Mẹo tờ giấy sửa dứt điểm 6 cặp âm không bật hơi / bật hơi (b/p, d/t, g/k) và lý do du học sinh Đài Loan nên biết đọc 37 ký hiệu ㄅㄆㄇㄈ.",
      sections: [
        {
          heading: "1. Bài kiểm tra tờ giấy cho 6 âm bật hơi mạnh (p, t, k, q, ch, c)",
          body: "Người Việt mới học thường đọc nhầm 'd' thành 'đ' và đọc 'p, t, k' thiếu hơi. Hãy cầm một mảnh giấy ăn cách miệng 5cm:\n• Khi đọc b (ㄅ), d (ㄉ), g (ㄍ), j (ㄐ), zh (ㄓ), z (ㄗ): tờ giấy đứng yên.\n• Khi đọc p (ㄆ), t (ㄊ), k (ㄎ), q (ㄑ), ch (ㄔ), c (ㄘ): luồng hơi bật ra bắt buộc phải làm tờ giấy bay mạnh!"
        },
        {
          heading: "2. Vì sao nên học song song Pinyin và Chú âm ㄅㄆㄇㄈ?",
          body: "Pinyin giúp bạn gõ máy tính cực nhanh, còn 37 ký hiệu Chú âm ㄅㄆㄇㄈ được in trên toàn bộ sách trẻ em, từ điển Bộ Giáo dục Đài Loan và bàn phím điện thoại của người Đài, đồng thời giúp bạn không bao giờ đọc nhầm 'ian' thành 'i-an' (vì Chú âm viết rõ là ㄧㄢ = i-en!)."
        }
      ],
      actionLabel: "ㄅ Mở Phòng Học Pinyin & Chú Âm ㄅㄆㄇㄈ",
      actionView: "pinyin"
    }
  ];

  // ==========================================================================
  // REGISTER EXTENDED TEXTBOOKS & TOPIC WORDS INTO GLOBAL PlatformDB!
  // ==========================================================================
  if (DB) {
    EXTRA_TEXTBOOKS.forEach((book) => {
      if (!DB.TEXTBOOKS.some((b) => b.id === book.id)) {
        DB.TEXTBOOKS.push(book);
        book.lessons.forEach((lesson) => {
          lesson.vocab.forEach((w) => {
            const enriched = {
              ...w,
              zy: pinyinToZhuyin(w.py),
              bookId: book.id,
              bookTitle: book.title,
              bookTitleZh: book.titleZh,
              lessonNum: lesson.num,
              lessonTitleZh: lesson.titleZh,
              lessonTitleVi: lesson.titleVi
            };
            DB.ALL_WORDS.push(enriched);
            DB.WORD_BY_ID[enriched.id] = enriched;
          });
          lesson.grammar.forEach((gr) => {
            DB.ALL_GRAMMAR.push({
              ...gr,
              bookId: book.id,
              bookTitle: book.title,
              lessonNum: lesson.num,
              lessonTitleZh: lesson.titleZh
            });
          });
          DB.ALL_DIALOGUES.push({
            bookId: book.id,
            bookTitle: book.title,
            lessonNum: lesson.num,
            lessonTitleZh: lesson.titleZh,
            lessonTitleVi: lesson.titleVi,
            lines: lesson.dialogue,
            questions: lesson.questions
          });
        });
      }
    });

    // Attach Zhuyin (ㄅㄆㄇㄈ) to all existing words & register Taiwan Topic Pack words into WORD_BY_ID + ALL_WORDS
    DB.ALL_WORDS.forEach((w) => {
      if (!w.zy) w.zy = pinyinToZhuyin(w.py);
    });
    TAIWAN_TOPIC_PACKS.forEach((pack) => {
      pack.words.forEach((w) => {
        if (!DB.WORD_BY_ID[w.id]) {
          DB.WORD_BY_ID[w.id] = w;
          DB.ALL_WORDS.push(w);
        }
      });
    });

    // Expose helpers on PlatformDB as well
    DB.pinyinToZhuyin = pinyinToZhuyin;
    DB.segmentChineseText = segmentChineseText;
    DB.TAIWAN_TOPIC_PACKS = TAIWAN_TOPIC_PACKS;
  }

  return {
    PINYIN_MATRIX_ROWS,
    PINYIN_INITIAL_GROUPS,
    PINYIN_FINAL_GROUPS,
    ZHUYIN_37,
    CONFUSABLE_PAIRS_QUIZ,
    TAIWAN_TOPIC_PACKS,
    VIDEO_SHADOWING_LIBRARY,
    DAILY_TRANSLATION_CHALLENGES,
    DEFAULT_COMMUNITY_POSTS,
    LEADERBOARD_PEERS,
    BLOG_ARTICLES,
    pinyinToZhuyin,
    singleSyllableToZhuyin,
    synthesizePinyinSyllable,
    getFourTonesForSyllable,
    segmentChineseText,
    translateLocalFallback
  };
})();
