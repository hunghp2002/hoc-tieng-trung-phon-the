/**
 * ============================================================================
 * DATA MODULE C: REFERENCE DATABASE, TOCFL MOCK EXAM BANK, RADICALS,
 * CLASSIFIERS, TRADITIONAL<->SIMPLIFIED ENGINE & PINYIN/TONE ANALYZER
 * ============================================================================
 */
window.PlatformDB = (function () {
  "use strict";

  const TEXTBOOKS = [
    ...(window.BOOKS_DANGDAI || []),
    ...(window.BOOKS_SHIDAI_PAVC || [])
  ];

  // Build flat indexes across all 6 books & 86 lessons
  const ALL_WORDS = [];
  const WORD_BY_ID = {};
  const ALL_GRAMMAR = [];
  const ALL_DIALOGUES = [];

  TEXTBOOKS.forEach((book) => {
    book.lessons.forEach((lesson) => {
      lesson.vocab.forEach((w) => {
        const enriched = {
          ...w,
          bookId: book.id,
          bookTitle: book.title,
          bookTitleZh: book.titleZh,
          lessonNum: lesson.num,
          lessonTitleZh: lesson.titleZh,
          lessonTitleVi: lesson.titleVi
        };
        ALL_WORDS.push(enriched);
        WORD_BY_ID[enriched.id] = enriched;
      });
      lesson.grammar.forEach((gr) => {
        ALL_GRAMMAR.push({
          ...gr,
          bookId: book.id,
          bookTitle: book.title,
          lessonNum: lesson.num,
          lessonTitleZh: lesson.titleZh
        });
      });
      ALL_DIALOGUES.push({
        bookId: book.id,
        bookTitle: book.title,
        lessonNum: lesson.num,
        lessonTitleZh: lesson.titleZh,
        lessonTitleVi: lesson.titleVi,
        lines: lesson.dialogue,
        questions: lesson.questions
      });
    });
  });

  // Curated Life Topics for Vocabulary Explorer
  const LIFE_TOPICS = [
    {
      id: "food",
      name: "Ẩm thực & Chợ đêm Đài Loan",
      icon: "🧋",
      desc: "Gọi trà sữa chọn đường đá, mì bò, tiểu long bao, đồ chay & ăn vặt chợ đêm",
      keywords: ["茶", "咖啡", "麵", "包子", "辣", "甜", "菜", "水果", "芒果", "鳳梨", "夜市", "臭豆腐", "雞排", "糖", "冰", "素食", "湯", "蛋糕", "烤肉", "月餅"]
    },
    {
      id: "transport",
      name: "Giao thông MRT & Du lịch",
      icon: "🚄",
      desc: "Hỏi đường, đi tàu cao tốc THSR, tàu điện ngầm MRT, YouBike & vòng quanh đảo",
      keywords: ["路", "轉", "捷運", "高鐵", "火車", "公車", "車", "票", "站", "機場", "飯店", "旅館", "旅行", "花蓮", "日月潭", "阿里山", "環島", "景點", "護照", "導航"]
    },
    {
      id: "study",
      name: "Du học, Trường học & Luyện thi TOCFL",
      icon: "🎓",
      desc: "Lớp học, thư viện, xin học bổng, phỏng vấn làm thêm & luyện thi TOCFL",
      keywords: ["學", "老師", "課", "書", "考", "獎學金", "申請", "進步", "發音", "語法", "社團", "打工", "面試", "履歷", "測驗", "聽力", "閱讀", "證書", "書法", "部首"]
    },
    {
      id: "living",
      name: "Thuê nhà, Siêu thị 24h & Ngân hàng",
      icon: "🏠",
      desc: "Thuê phòng trọ, hợp đồng, cửa hàng tiện lợi, ngân hàng, bưu điện & xe rác",
      keywords: ["房", "租", "冷氣", "網路", "超商", "便利", "繳費", "提款", "銀行", "開戶", "匯率", "轉帳", "郵局", "包裹", "垃圾", "回收", "合約", "網購", "打掃"]
    },
    {
      id: "health",
      name: "Sức khỏe, Khám bệnh & Thời tiết",
      icon: "🩺",
      desc: "Khám bác sĩ bằng thẻ bảo hiểm y tế, triệu chứng cảm sốt & thời tiết bốn mùa",
      keywords: ["病", "感冒", "發燒", "痛", "醫生", "醫院", "診所", "健保", "藥", "休息", "健康", "營養", "天氣", "春", "夏", "秋", "冬", "颱風", "雨", "冷", "溫度"]
    },
    {
      id: "culture",
      name: "Văn hóa, Lễ hội & Giao tiếp Đài Loan",
      icon: "🏮",
      desc: "Tết Nguyên Đán, Trung Thu nướng thịt, tiệc cưới, bảo tàng Cố Cung & phép lịch sự",
      keywords: ["請", "謝", "歡迎", "貴姓", "家人", "喜酒", "紅包", "過年", "團圓", "春聯", "端午", "中秋", "博物", "展覽", "禮儀", "博愛座", "工藝", "志工", "跨年", "煙火"]
    }
  ];

  // ==========================================================================
  // TOP 50 MOST COMMON CHINESE RADICALS (部首)
  // [char, variants, py, hv, vi, strokes, freqNote, examples[], tip]
  // ==========================================================================
  const RADICALS_50 = [
    ["亻", "人", "rén", "NHÂN", "Người", 2, "Xuất hiện trong >400 chữ", ["你", "他", "們", "住", "作", "休"], "Biến thể bên trái của chữ 人 (người) — chỉ hành động hoặc quan hệ con người."],
    ["口", "口", "kǒu", "KHẨU", "Miệng, lời nói, ăn uống", 3, "Xuất hiện trong >500 chữ", ["喝", "吃", "叫", "問", "嗎", "味"], "Hình cái miệng mở — hầu hết chữ liên quan ăn uống, hô hấp, trợ từ ngữ khí đều mang bộ 口."],
    ["氵", "水", "shuǐ", "THỦY", "Nước, chất lỏng", 3, "Xuất hiện trong >450 chữ", ["漢", "灣", "海", "湯", "洗", "泳"], "Ba chấm thủy đặt bên trái — chỉ nước, sông biển, chất lỏng, rửa ráy."],
    ["木", "木", "mù", "MỘC", "Cây cối, gỗ", 4, "Xuất hiện trong >350 chữ", ["本", "桌", "機", "校", "格", "樹"], "Hình thân cây có tán và rễ — chỉ cây cối, đồ gỗ, vật dụng làm từ gỗ."],
    ["扌", "手", "shǒu", "THỦ", "Bàn tay, động tác tay", 3, "Xuất hiện trong >400 chữ", ["打", "找", "接", "換", "拍", "拿"], "Bộ Thủ đặt bên trái — hầu hết động từ dùng tay đều mang bộ 扌."],
    ["艹", "艸", "cǎo", "THẢO", "Cỏ cây, hoa lá, rau", 3, "Xuất hiện trong >380 chữ", ["茶", "菜", "花", "藥", "藍", "蔬"], "Thảo đầu đặt phía trên chữ — liên quan thực vật, rau củ, trà, thuốc đông y."],
    ["言", "訁", "yán", "NGÔN", "Lời nói, ngôn ngữ", 7, "Xuất hiện trong >300 chữ", ["請", "謝", "說", "話", "語", "課"], "Trong chữ Phồn thể giữ nguyên nét 言 (khác Giản thể 讠) — chỉ giao tiếp, ngôn từ, học thuật."],
    ["女", "女", "nǚ", "NỮ", "Phụ nữ, mẹ, họ hàng", 3, "Xuất hiện trong >250 chữ", ["媽", "姐", "妹", "好", "姓", "奶"], "Chỉ phụ nữ, người thân nữ giới, họ tộc (姓) và sự tốt đẹp (好 = nữ + tử)."],
    ["心", "忄、⺗", "xīn", "TÂM", "Trái tim, cảm xúc, tư duy", 4, "Xuất hiện trong >320 chữ", ["想", "忙", "快", "懂", "忘", "感"], "Đứng trái viết 忄 (tâm đứng), đứng dưới viết 心 — chỉ tâm lý, tình cảm, suy nghĩ."],
    ["日", "日", "rì", "NHẬT", "Mặt trời, thời gian, ngày", 4, "Xuất hiện trong >220 chữ", ["明", "時", "早", "晚", "晴", "春"], "Hình mặt trời — chỉ ánh sáng, ngày tháng, thời gian, thời tiết."],
    ["月", "⺼", "yuè / ròu", "NGUYỆT / NHỤC", "Mặt trăng / Cơ thể thịt", 4, "Xuất hiện trong >240 chữ", ["朋", "期", "服", "肚", "腳", "臉"], "Khi đứng cạnh chỉ thời gian là Trăng (月), khi chỉ bộ phận cơ thể là biến thể của Thịt (肉)."],
    ["土", "土", "tǔ", "THỔ", "Đất đai, địa điểm", 3, "Xuất hiện trong >220 chữ", ["在", "地", "場", "城", "坐", "塊"], "Chỉ đất, nơi chốn, kiến trúc, diện tích."],
    ["火", "灬", "huǒ", "HỎA", "Lửa, nhiệt độ, nấu nướng", 4, "Xuất hiện trong >200 chữ", ["熱", "照", "燒", "烤", "煮", "煙"], "Đặt dưới chữ biến thành 4 chấm hỏa 灬 (ví dụ 熱, 照, 煮) — chỉ lửa và sức nóng."],
    ["辶", "辵", "chuò", "SƯỚC", "Bước đi, di chuyển, đường", 3, "Xuất hiện trong >230 chữ", ["這", "進", "遠", "近", "運", "送"], "Bộ Sước ôm góc trái dưới — chỉ sự di chuyển, khoảng cách, tiến lùi."],
    ["門", "門", "mén", "MÔN", "Cánh cửa, cổng", 8, "Xuất hiện trong >120 chữ", ["問", "間", "開", "關", "閃", "聞"], "Hình hai cánh cửa đối xứng (Phồn thể 門) — liên quan không gian phòng, đóng mở, hỏi thăm."],
    ["宀", "宀", "mián", "MIÊN", "Mái nhà, gia đình", 3, "Xuất hiện trong >160 chữ", ["家", "安", "室", "客", "字", "完"], "Hình mái nhà che chở — liên quan nhà cửa, bình an, gia đình, sự trú ngụ."],
    ["糸", "糹", "mì", "MỊCH", "Sợi tơ, dây, liên kết", 6, "Xuất hiện trong >280 chữ", ["紅", "綠", "網", "練", "給", "紙"], "Trong Phồn thể viết 糹 — chỉ vải vóc, màu sắc nhuộm tơ, kết nối, luyện tập."],
    ["金", "釒", "jīn", "KIM", "Kim loại, tiền bạc, sắc bén", 8, "Xuất hiện trong >260 chữ", ["錢", "銀", "鐵", "鐘", "錯", "錄"], "Trong Phồn thể giữ nguyên bộ 金 — chỉ kim loại, tiền tệ, đồng hồ, công cụ."],
    ["食", "飠", "shí", "THỰC", "Thức ăn, ăn uống", 8, "Xuất hiện trong >130 chữ", ["飯", "飲", "館", "餅", "飽", "餓"], "Phồn thể viết 飠 bên trái — liên quan cơm nước, nhà hàng, no đói."],
    ["車", "車", "chē", "XA", "Xe cộ, giao thông", 7, "Xuất hiện trong >110 chữ", ["轉", "較", "輕", "輪", "輛", "載"], "Hình bánh xe và trục xe — chỉ phương tiện, chuyển hướng, vận tải."],
    ["目", "目", "mù", "MỤC", "Con mắt, nhìn ngắm", 5, "Xuất hiện trong >140 chữ", ["看", "眼", "睡", "睛", "相", "省"], "Hình con mắt đứng — liên quan thị giác, giấc ngủ, quan sát."],
    ["耳", "耳", "ěr", "NHĨ", "Lỗ tai, nghe", 6, "Xuất hiện trong >70 chữ", ["聽", "聊", "聯", "職", "聞", "聰"], "Chỉ thính giác, trò chuyện, liên kết (như 聰明 tai thính mắt sáng)."],
    ["足", "⻊", "zú", "TÚC", "Bàn chân, bước chạy", 7, "Xuất hiện trong >160 chữ", ["路", "跑", "踢", "跳", "跟", "跨"], "Động từ liên quan đôi chân, bước đi, đường sá đều dùng bộ Túc."],
    ["竹", "⺮", "zhú", "TRÚC", "Cây tre, đồ đan, sách vở", 6, "Xuất hiện trong >180 chữ", ["筆", "籃", "笑", "第", "算", "等"], "Đặt phía trên chữ — ngày xưa viết sách trên thẻ tre nên từ liên quan bút, giấy, số thứ tự hay có bộ 竹."],
    ["貝", "貝", "bèi", "BỐI", "Vỏ sò, tiền tệ, tài sản", 7, "Xuất hiện trong >130 chữ", ["貴", "買", "賣", "費", "賀", "財"], "Cổ đại dùng vỏ sò làm tiền — mọi chữ về mua bán, giá cả, chi phí đều có bộ 貝 Phồn thể."],
    ["雨", "雨", "yǔ", "VŨ", "Mưa, hiện tượng thời tiết", 8, "Xuất hiện trong >90 chữ", ["電", "雲", "雪", "需", "露", "霧"], "Mây mưa, sấm sét (電 điện = mưa + tia chớp), khí tượng."],
    ["山", "山", "shān", "SƠN", "Núi non, địa hình", 3, "Xuất hiện trong >110 chữ", ["島", "歲", "峰", "嶺", "岸", "崇"], "Hình ba ngọn núi — chỉ núi đồi, hòn đảo (島 = chim trên núi biển)."],
    ["广", "广", "yǎn", "NGHIỄM", "Mái che, tòa nhà công cộng", 3, "Xuất hiện trong >110 chữ", ["店", "度", "座", "府", "康", "應"], "Chỉ cửa hàng (店), chỗ ngồi (座), phòng ốc rộng."],
    ["疒", "疒", "nè", "NẠCH", "Bệnh tật, đau ốm", 5, "Xuất hiện trong >140 chữ", ["病", "痛", "瘦", "療", "疲", "症"], "Hình người nằm trên giường — hầu hết từ vựng y tế, đau bệnh đều mang bộ 疒."],
    ["王", "玉", "yù", "NGỌC", "Đá quý, ngọc bích", 4, "Xuất hiện trong >140 chữ", ["現", "球", "珍", "珠", "玩", "班"], "Biến thể bên trái của chữ 玉 (ngọc) — vật tròn đẹp, quý giá, âm nhạc."],
    ["衣", "衤", "yī", "Y", "Quần áo, trang phục", 6, "Xuất hiện trong >130 chữ", ["裙", "褲", "襯", "衫", "袋", "裝"], "Chú ý phân biệt 衤 (2 nét chấm, bộ Y: quần áo) với 礻 (1 nét chấm, bộ Thị: lễ nghi)."],
    ["示", "礻", "shì", "THỊ", "Thần linh, lễ nghi, chúc phúc", 5, "Xuất hiện trong >110 chữ", ["祝", "福", "禮", "社", "視", "票"], "Chỉ cầu chúc, nghi lễ, xã hội, tấm vé."],
    ["馬", "馬", "mǎ", "MÃ", "Con ngựa, chạy nhanh", 10, "Xuất hiện trong >100 chữ", ["騎", "驗", "驚", "駕", "駐", "騙"], "Liên quan cưỡi xe/ngựa, kiểm nghiệm, tốc độ."],
    ["鳥", "鳥", "niǎo", "ĐIỂU", "Loài chim", 11, "Xuất hiện trong >120 chữ", ["雞", "鴨", "鳴", "鵝", "鵬", "鴿"], "Chỉ các loài chim và gia cầm (雞 gà, 鴨 vịt)."],
    ["魚", "魚", "yú", "NGƯ", "Loài cá, hải sản", 11, "Xuất hiện trong >130 chữ", ["鮮", "魚", "魯", "鮑", "鯨", "鮭"], "Chữ 鮮 (tươi ngon) = Cá 魚 + Cừu 羊 ghép lại!"],
    ["阝", "阜/邑", "fù / yì", "PHỤ / ẤP", "Gò đất (trái) / Vùng đất (phải)", 3, "Xuất hiện trong >210 chữ", ["院", "陽", "陰", "陳", "都", "郵"], "Nằm bên trái là gò đất/cơ quan (院, 陽), nằm bên phải là vùng đất/bưu cục (都, 郵)."],
    ["彳", "彳", "chì", "XÍCH", "Bước chân nhỏ, hành trình", 3, "Xuất hiện trong >80 chữ", ["很", "得", "行", "往", "律", "復"], "Nửa trái của chữ 行 — chỉ đi lại, tuần hoàn, quy luật."],
    ["力", "力", "lì", "LỰC", "Sức mạnh, nỗ lực", 2, "Xuất hiện trong >90 chữ", ["動", "加", "努", "辦", "助", "功"], "Chỉ hành động dùng sức, giúp đỡ, làm việc."],
    ["頁", "頁", "yè", "HIỆT", "Cái đầu, khuôn mặt, trang giấy", 9, "Xuất hiện trong >100 chữ", ["題", "顏", "順", "預", "頭", "領"], "Trong Phồn thể giữ trọn bộ 頁 — chỉ đầu mặt, đề mục, thuận lợi, dẫn dắt."],
    ["見", "見", "jiàn", "KIẾN", "Nhìn thấy, gặp mặt", 7, "Xuất hiện trong >50 chữ", ["覺", "觀", "視", "親", "規", "覽"], "Phồn thể gồm 目 (mắt) trên 儿 (người) — nhìn nhận, cảm giác, quan sát."],
    ["禾", "禾", "hé", "HÒA", "Cây lúa, mùa màng", 5, "Xuất hiện trong >100 chữ", ["秋", "種", "租", "科", "程", "移"], "Hình bông lúa cúi đầu — mùa thu (秋 = lúa + lửa), thuê mướn, khoa học."],
    ["米", "米", "mǐ", "MỄ", "Hạt gạo, ngũ cốc", 6, "Xuất hiện trong >80 chữ", ["粉", "糖", "粽", "精", "類", "粗"], "Chỉ lương thực, bánh trái, sự tinh túy (精) và phân loại (類)."],
    ["穴", "穴", "xué", "HUYỆT", "Hang động, khoảng trống", 5, "Xuất hiện trong >70 chữ", ["穿", "空", "窗", "突", "究", "窮"], "Chữ 窗 (cửa sổ), 穿 (mặc/xuyên qua), 究 (nghiên cứu đào sâu)."],
    ["囗", "囗", "wéi", "VI", "Bao vây, biên giới", 3, "Xuất hiện trong >50 chữ", ["國", "園", "圖", "回", "團", "因"], "Khung vuông bao kín bên ngoài — quốc gia, công viên, đoàn viên."],
    ["走", "走", "zǒu", "TẨU", "Chạy, di chuyển", 7, "Xuất hiện trong >60 chữ", ["起", "越", "超", "趕", "趣", "赴"], "Chỉ hành động vươn lên, vượt qua (越南), thú vị (興趣)."],
    ["石", "石", "shí", "THẠCH", "Đá, cứng rắn", 5, "Xuất hiện trong >110 chữ", ["碗", "破", "研", "碼", "確", "硬"], "Bát sứ (碗), nghiên cứu mài giũa (研究), chính xác (確定)."],
    ["刀", "刂", "dāo", "ĐAO", "Con dao, cắt chia", 2, "Xuất hiện trong >110 chữ", ["分", "切", "到", "別", "利", "刻"], "Đặt bên phải viết thành đao đứng 刂 — phân chia, sắc bén, thời khắc."],
    ["犬", "犭", "quǎn", "KHUYỂN", "Loài thú, chó, mèo", 3, "Xuất hiện trong >120 chữ", ["狗", "貓", "獨", "猜", "猶", "獅"], "Biến thể bên trái 犭 — chỉ động vật 4 chân và sự độc lập (獨)."],
    ["尸", "尸", "shī", "THI", "Thân thể, chỗ ở", 3, "Xuất hiện trong >60 chữ", ["居", "屋", "層", "展", "局", "尺"], "Chỉ nơi cư trú (居留證), tầng lầu, bưu cục."],
    ["欠", "欠", "qiàn", "KHIẾM", "Há miệng, cảm thán, thiếu", 4, "Xuất hiện trong >60 chữ", ["歡", "歌", "飲", "次", "欣", "歐"], "Hình người mở miệng reo hát — hoan nghênh (歡), ca hát (歌), uống (飲)."]
  ].map((r, i) => ({
    id: `rad_${i + 1}`,
    rank: i + 1,
    char: r[0],
    variants: r[1],
    py: r[2],
    hv: r[3],
    vi: r[4],
    strokes: r[5],
    freqNote: r[6],
    examples: r[7],
    tip: r[8]
  }));

  // ==========================================================================
  // 30 ESSENTIAL MEASURE WORDS (量詞)
  // [hz, py, hv, type('noun'|'verb'), vi, usage, phrases[[zh, py, vi]]]
  // ==========================================================================
  const CLASSIFIERS_30 = [
    ["個", "ge / gè", "CÁ", "noun", "Cái, người (lượng từ vạn năng)", "Dùng cho người, trái cây, sự việc, thời gian, khái niệm trừu tượng.", [["三個人", "sān ge rén", "ba người"], ["一個蘋果", "yí ge píngguǒ", "một quả táo"], ["兩個小時", "liǎng ge xiǎoshí", "hai tiếng đồng hồ"]]],
    ["位", "wèi", "VỊ", "noun", "Vị (chỉ người lịch sự)", "Dùng tôn trọng cho thầy cô, khách hàng, bác sĩ, người lớn tuổi.", [["兩位老師", "liǎng wèi lǎoshī", "hai vị giáo viên"], ["請問幾位？", "qǐngwèn jǐ wèi?", "xin hỏi mấy vị?"], ["這位小姐", "zhè wèi xiǎojiě", "vị tiểu thư này"]]],
    ["張", "zhāng", "TRƯƠNG", "noun", "Tấm, bức, tờ, chiếc (vật phẳng)", "Dùng cho ảnh, giấy, vé, thẻ, bàn, giường, miệng.", [["一張照片", "yì zhāng zhàopiàn", "một bức ảnh"], ["兩張高鐵票", "liǎng zhāng gāotiěpiào", "hai tấm vé cao tốc"], ["一張悠遊卡", "yì zhāng Yōuyóukǎ", "một thẻ EasyCard"]]],
    ["本", "běn", "BỔN", "noun", "Quyển, cuốn", "Dùng cho sách, vở, từ điển, tạp chí, hộ chiếu.", [["三本書", "sān běn shū", "ba quyển sách"], ["一本字典", "yì běn zìdiǎn", "một cuốn từ điển"], ["一本護照", "yì běn hùzhào", "một quyển hộ chiếu"]]],
    ["杯", "bēi", "BÔI", "noun", "Cốc, ly", "Dùng cho đồ uống: trà, cà phê, trà sữa, nước ép.", [["一杯烏龍茶", "yì bēi wūlóngchá", "một ly trà Ô Long"], ["兩杯珍珠奶茶", "liǎng bēi zhēnzhū nǎichá", "hai ly trà sữa trân châu"], ["一杯熱咖啡", "yì bēi rè kāfēi", "một ly cà phê nóng"]]],
    ["碗", "wǎn", "OẢN", "noun", "Bát, tô", "Dùng cho cơm, mì, phở, canh, chè.", [["一碗牛肉麵", "yì wǎn niúròumiàn", "một tô mì bò"], ["兩碗白飯", "liǎng wǎn báifàn", "hai bát cơm trắng"], ["一碗熱湯", "yì wǎn rètāng", "một bát canh nóng"]]],
    ["盤", "pán", "BÀN", "noun", "Đĩa (thức ăn)", "Dùng cho món ăn bày trên đĩa: rau xào, hoa quả cắt.", [["一盤青菜", "yì pán qīngcài", "một đĩa rau xanh"], ["一盤臭豆腐", "yì pán chòudòufu", "một đĩa đậu phụ thối"], ["一盤水果", "yì pán shuǐguǒ", "một đĩa trái cây"]]],
    ["支 / 枝", "zhī", "CHI", "noun", "Chiếc, cây (vật dài thon, điện thoại)", "Tại Đài Loan: 支 dùng rất phổ biến cho điện thoại (手機), ô, đội; 枝 dùng cho bút, hoa.", [["一支手機", "yì zhī shǒujī", "một chiếc điện thoại"], ["兩枝原子筆", "liǎng zhī yuánzǐbǐ", "hai cây bút bi"], ["一支雨傘", "yì zhī yǔsǎn", "một chiếc ô"]]],
    ["隻", "zhī", "CHÍCH", "noun", "Con (động vật), chiếc (1 bên trong đôi)", "Dùng cho chó, mèo, chim, tay, chân, giày chiếc lẻ.", [["一隻小貓", "yì zhī xiǎomāo", "một chú mèo con"], ["兩隻狗", "liǎng zhī gǒu", "hai con chó"], ["一隻手", "yì zhī shǒu", "một bàn tay"]]],
    ["件", "jiàn", "KIỆN", "noun", "Chiếc (áo), chuyện/việc, kiện hành lý", "Dùng cho áo trên (áo khoác, sơ mi), sự việc, hành lý.", [["一件外套", "yí jiàn wàitào", "một chiếc áo khoác"], ["一件事", "yí jiàn shì", "một việc"], ["兩件行李", "liǎng jiàn xínglǐ", "hai kiện hành lý"]]],
    ["條", "tiáo", "ĐIỀU", "noun", "Chiếc (quần/váy), con (đường/sông/cá)", "Dùng cho vật dài mềm hoặc tuyến đường.", [["一條裙子", "yì tiáo qúnzi", "một chiếc váy"], ["一條褲子", "yì tiáo kùzi", "một chiếc quần"], ["這條路", "zhè tiáo lù", "con đường này"]]],
    ["雙", "shuāng", "SONG", "noun", "Đôi, cặp", "Dùng cho vật đi theo đôi: giày, tất, đũa, găng tay, mắt.", [["一雙運動鞋", "yì shuāng yùndòngxié", "một đôi giày thể thao"], ["一雙筷子", "yì shuāng kuàizi", "một đôi đũa"], ["兩雙襪子", "liǎng shuāng wàzi", "hai đôi tất"]]],
    ["間", "jiān", "GIAN", "noun", "Căn, gian (phòng), tiệm (khẩu ngữ Đài)", "Dùng cho phòng học, phòng trọ, nhà vệ sinh, công ty.", [["一間套房", "yì jiān tàofáng", "một phòng khép kín"], ["這間教室", "zhè jiān jiàoshì", "phòng học này"], ["一間咖啡店", "yì jiān kāfēidiàn", "một quán cà phê"]]],
    ["家", "jiā", "GIA", "noun", "Cửa hàng, nhà hàng, công ty, bệnh viện", "Dùng cho cơ sở kinh doanh, tổ chức, gia đình.", [["這家餐廳", "zhè jiā cāntīng", "nhà hàng này"], ["一家科技公司", "yì jiā kējì gōngsī", "một công ty công nghệ"], ["那家書店", "nà jiā shūdiàn", "hiệu sách kia"]]],
    ["台 / 臺", "tái", "ĐÀI", "noun", "Chiếc, cái (máy móc, thiết bị điện tử)", "Dùng cho máy tính, tivi, máy ảnh, máy lạnh, ô tô/xe máy (Đài Loan).", [["一台電腦", "yì tái diànnǎo", "một chiếc máy tính"], ["一台照相機", "yì tái zhàoxiàngjī", "một chiếc máy ảnh"], ["一台機車", "yì tái jīchē", "một chiếc xe máy"]]],
    ["輛", "liàng", "LƯỢNG", "noun", "Chiếc (xe cộ có bánh)", "Dùng chuẩn cho ô tô, xe buýt, xe đạp, taxi.", [["一輛公車", "yí liàng gōngchē", "một chiếc xe buýt"], ["兩輛腳踏車", "liǎng liàng jiǎotàchē", "hai chiếc xe đạp"], ["一輛計程車", "yí liàng jìchéngchē", "một chiếc taxi"]]],
    ["部", "bù", "BỘ", "noun", "Bộ (phim, tác phẩm, máy móc)", "Chuyên dùng cho phim điện ảnh, phim truyền hình, tác phẩm lớn.", [["一部臺灣電影", "yí bù Táiwān diànyǐng", "một bộ phim Đài Loan"], ["兩部電視劇", "liǎng bù diànshìjù", "hai bộ phim truyền hình"]]],
    ["場", "chǎng", "TRƯỜNG", "noun", "Trận, buổi (thi đấu, hòa nhạc, mưa)", "Dùng cho sự kiện thể thao, biểu diễn, cơn mưa, bài diễn thuyết.", [["一場棒球比賽", "yì chǎng bàngqiú bǐsài", "một trận bóng chày"], ["一場音樂會", "yì chǎng yīnyuèhuì", "một buổi hòa nhạc"], ["一場大雨", "yì chǎng dàyǔ", "một trận mưa to"]]],
    ["份", "fèn", "PHẬN", "noun", "Phần, suất, bản (công việc, bữa ăn, tài liệu)", "Dùng cho công việc, báo cáo, suất ăn sáng, tờ báo.", [["一份工作", "yí fèn gōngzuò", "một công việc"], ["一份早餐", "yí fèn zǎocān", "một suất ăn sáng"], ["一份報告", "yí fèn bàogào", "một bản báo cáo"]]],
    ["盒", "hé", "HẠP", "noun", "Hộp", "Dùng cho bánh kẹo, trà lá, quà tặng đóng hộp.", [["一盒鳳梨酥", "yì hé fènglísū", "một hộp bánh dứa"], ["兩盒月餅", "liǎng hé yuèbǐng", "hai hộp bánh Trung Thu"]]],
    ["瓶", "píng", "BÌNH", "noun", "Chai, lọ", "Dùng cho nước suối, sữa, nước tương, nước ngọt đóng chai.", [["一瓶礦泉水", "yì píng kuàngquánshuǐ", "một chai nước khoáng"], ["兩瓶鮮奶", "liǎng píng xiānnǎi", "hai chai sữa tươi"]]],
    ["顆", "kē", "KHỎA", "noun", "Quả, viên, hạt (vật tròn)", "Tại Đài Loan dùng rất phổ biến cho dứa, dưa hấu, táo, trứng, trân châu.", [["一顆鳳梨", "yì kē fènglí", "một quả dứa"], ["兩顆包子", "liǎng kē bāozi", "hai cái bánh bao"], ["一顆西瓜", "yì kē xīguā", "một quả dưa hấu"]]],
    ["道", "dào", "ĐẠO", "noun", "Món (ăn), câu (hỏi thi)", "Dùng trang trọng cho món ăn và câu hỏi bài thi.", [["三道臺灣菜", "sān dào Táiwāncài", "ba món ăn Đài Loan"], ["這道題目", "zhè dào tímù", "câu hỏi này"]]],
    ["封", "fēng", "PHONG", "noun", "Bức (thư, email)", "Dùng cho thư tay và thư điện tử.", [["一封信", "yì fēng xìn", "một bức thư"], ["兩封電子郵件", "liǎng fēng diànzǐ yóujiàn", "hai bức email"]]],
    ["次", "cì", "THỨ", "verb", "Lần (động lượng từ)", "Đếm số lần thực hiện một hành động bất kỳ.", [["去過兩次臺灣", "qù guo liǎng cì Táiwān", "từng đi Đài Loan hai lần"], ["再說一次", "zài shuō yí cì", "nói lại một lần nữa"]]],
    ["遍", "biàn", "BIẾN", "verb", "Lượt, lần (từ đầu đến cuối)", "Nhấn mạnh làm trọn vẹn toàn bộ quá trình (đọc hết cả bài, xem trọn bộ phim).", [["把課文念三遍", "bǎ kèwén niàn sān biàn", "đọc trọn bài khóa ba lượt"], ["這部電影我看了兩遍", "zhè bù diànyǐng wǒ kàn le liǎng biàn", "bộ phim này tôi xem trọn hai lượt"]]],
    ["趟", "tàng", "THÁNG", "verb", "Chuyến (đi lại khứ hồi)", "Dùng cho chuyến đi du lịch, đi công tác hoặc ghé thăm đâu đó.", [["跑一趟郵局", "pǎo yí tàng yóujú", "chạy một chuyến ra bưu điện"], ["這趟環島旅行", "zhè tàng huándǎo lǚxíng", "chuyến du lịch vòng quanh đảo này"]]],
    ["下", "xià", "HẠ", "verb", "Cái, một chút (động tác ngắn)", "Dùng với động tác nhanh hoặc làm nhẹ nhàng (一下).", [["等一下", "děng yíxià", "đợi một chút"], ["按兩下電鈴", "àn liǎng xià diànlíng", "bấm chuông cửa hai cái"]]],
    ["頓", "dùn", "ĐỐN", "verb", "Bữa (ăn)", "Đếm số bữa cơm.", [["一天吃三頓飯", "yì tiān chī sān dùn fàn", "một ngày ăn ba bữa cơm"], ["請你吃一頓大餐", "qǐng nǐ chī yí dùn dàcān", "mời bạn ăn một bữa tiệc lớn"]]],
    ["場", "chǎng", "TRƯỜNG", "verb", "Cơn, trận (trải nghiệm kéo dài)", "Dùng cho giấc ngủ say, trận bệnh, cuộc thảo luận dài.", [["睡了一場好覺", "shuì le yì chǎng hǎojiào", "ngủ một giấc thật ngon"], ["生了一場大病", "shēng le yì chǎng dàbìng", "bị một trận ốm nặng"]]]
  ].map((c, i) => ({
    id: `clf_${i + 1}`,
    hz: c[0],
    py: c[1],
    hv: c[2],
    type: c[3],
    vi: c[4],
    usage: c[5],
    phrases: c[6].map((p) => ({ zh: p[0], py: p[1], vi: p[2] }))
  }));

  // ==========================================================================
  // OFFICIAL SC-TOP TOCFL SCORE CONVERSION TABLE (MOE TAIWAN)
  // ==========================================================================
  const TOCFL_LEVELS = [
    { level: "精通級 TOCFL 6 (C2)", band: "Band C", minListen: 620, minRead: 655, minTotal: 1345, color: "#7c3aed" },
    { level: "流利級 TOCFL 5 (C1)", band: "Band C", minListen: 580, minRead: 585, minTotal: 1210, color: "#6d28d9" },
    { level: "高階級 TOCFL 4 (B2)", band: "Band B", minListen: 515, minRead: 530, minTotal: 1125, color: "#0f766e" },
    { level: "進階級 TOCFL 3 (B1)", band: "Band B", minListen: 460, minRead: 470, minTotal: 970, color: "#0284c7" },
    { level: "基礎級 TOCFL 2 (A2)", band: "Band A", minListen: 395, minRead: 415, minTotal: 885, color: "#d97706" },
    { level: "入門級 TOCFL 1 (A1)", band: "Band A", minListen: 335, minRead: 340, minTotal: 710, color: "#ea580c" },
    { level: "準備級二級 NOVICE 2", band: "Novice", minListen: 0, minRead: 0, minTotal: 600, color: "#64748b" },
    { level: "準備級一級 NOVICE 1", band: "Novice", minListen: 0, minRead: 0, minTotal: 385, color: "#94a3b8" }
  ];

  function evaluateTOCFLScore(listenScore, readScore) {
    const l = Math.max(0, Math.min(800, Number(listenScore) || 0));
    const r = Math.max(0, Math.min(800, Number(readScore) || 0));
    const total = l + r;
    for (const lv of TOCFL_LEVELS) {
      if (total >= lv.minTotal && l >= lv.minListen && r >= lv.minRead) {
        return { ...lv, total, listen: l, read: r };
      }
    }
    return {
      level: "Chưa đạt chuẩn Novice 1 (< 385)",
      band: "Pre-Novice",
      minListen: 0,
      minRead: 0,
      minTotal: 0,
      color: "#94a3b8",
      total,
      listen: l,
      read: r
    };
  }

  // ==========================================================================
  // TOCFL MOCK EXAM BANK (48 Authentic Questions: 24 Listening + 24 Reading)
  // Spanning Band A (A1/A2), Band B (B1/B2), Band C (C1) — Supports CAT IRT!
  // ==========================================================================
  const TOCFL_BANK = [
    // --- LISTENING BAND A (A1: diff 1, A2: diff 2) ---
    {
      id: "tl_a1_1", skill: "listening", band: "A", level: "A1", diff: 1,
      part: "Nghe hiểu Phần 1 • Hội thoại ngắn",
      audioTurns: [["F", "請問你要喝熱咖啡還是冰烏龍茶？"], ["M", "今天天氣很熱，我要一杯冰烏龍茶，無糖去冰。"]],
      question: "請問這位先生最後點了什麼？",
      options: ["無糖去冰的烏龍茶", "熱咖啡", "全糖珍珠奶茶", "一杯熱水"],
      correctIdx: 0,
      explain: "Người nam nói: 「今天天氣很熱，我要一杯冰烏龍茶，無糖去冰。」 (Trà Ô Long lạnh không đường bỏ đá)."
    },
    {
      id: "tl_a1_2", skill: "listening", band: "A", level: "A1", diff: 1,
      part: "Nghe hiểu Phần 1 • Hội thoại ngắn",
      audioTurns: [["M", "陳小姐，請問妳家有幾個人？"], ["F", "我家有五個人：爸爸、媽媽、一個哥哥、一個妹妹和我。"]],
      question: "陳小姐有幾個兄弟姐妹？",
      options: ["兩個（一個哥哥和一個妹妹）", "五個", "一個弟弟", "沒有兄弟姐妹"],
      correctIdx: 0,
      explain: "Gia đình có 5 người gồm bố mẹ, 1 anh trai, 1 em gái và cô ấy ➔ có 2 anh chị em."
    },
    {
      id: "tl_a1_3", skill: "listening", band: "A", level: "A1", diff: 1,
      part: "Nghe hiểu Phần 1 • Mua sắm",
      audioTurns: [["F", "老闆，兩個包子五十塊，一杯豆漿二十五塊，一共多少錢？"], ["M", "一共七十五塊！收您一百塊，找您二十五塊。"]],
      question: "這位小姐買東西一共花了多少錢？",
      options: ["七十五塊", "五十塊", "二十五塊", "一百塊"],
      correctIdx: 0,
      explain: "50 tệ (2 bánh bao) + 25 tệ (1 đậu nành) = 75 tệ (七十五塊)."
    },
    {
      id: "tl_a1_4", skill: "listening", band: "A", level: "A1", diff: 1,
      part: "Nghe hiểu Phần 1 • Thời gian",
      audioTurns: [["M", "我們星期六早上九點去KTV唱歌，好不好？"], ["F", "九點太早了，我還沒起床！我們十點半見面吧！"]],
      question: "他們最後約幾點見面？",
      options: ["早上十點半", "早上九點", "中午十二點", "下午三點"],
      correctIdx: 0,
      explain: "Người nữ thấy 9 giờ quá sớm và hẹn lại 10 giờ rưỡi sáng (十點半)."
    },
    {
      id: "tl_a1_5", skill: "listening", band: "A", level: "A1", diff: 1,
      part: "Nghe hiểu Phần 1 • Vị trí",
      audioTurns: [["F", "請問圖書館在哪裡？"], ["M", "圖書館在餐廳後面，咖啡店旁邊。"]],
      question: "圖書館在哪裡？",
      options: ["餐廳後面、咖啡店旁邊", "餐廳前面", "學校外面", "三樓教室裡"],
      correctIdx: 0,
      explain: "Câu thoại nêu rõ: 「圖書館在餐廳後面，咖啡店旁邊。」"
    },
    {
      id: "tl_a2_1", skill: "listening", band: "A", level: "A2", diff: 2,
      part: "Nghe hiểu Phần 2 • Giao thông Đài Bắc",
      audioTurns: [["M", "現在是下班時間，外面一定很塞車，我們別坐公車了，還是搭捷運去夜市吧！"], ["F", "好啊，從這裡搭綠線可以直接到，不用換車，只要十五分鐘。"]],
      question: "他們為什麼決定搭捷運？",
      options: ["怕下班時間塞車，而且搭捷運直達不用換車", "因為公車已經停開了", "因為捷運免費", "因為外面下大雨"],
      correctIdx: 0,
      explain: "Họ tránh kẹt xe giờ tan tầm và tuyến xanh MRT đi thẳng không cần đổi tàu."
    },
    {
      id: "tl_a2_2", skill: "listening", band: "A", level: "A2", diff: 2,
      part: "Nghe hiểu Phần 2 • Thuê nhà",
      audioTurns: [["F", "請問這間套房一個月九千塊，包含水費和網路嗎？"], ["M", "包含水費和無線網路，但是電費另外算，押金要付兩個月。"]],
      question: "關於這間套房，下面哪一個說法是對的？",
      options: ["電費不包含在房租裡", "不用付押金", "沒有無線網路", "一個月只要五千塊"],
      correctIdx: 0,
      explain: "Chủ nhà nói rõ tiền nước và wifi đã bao gồm, nhưng tiền điện tính riêng (電費另外算)."
    },
    {
      id: "tl_a2_3", skill: "listening", band: "A", level: "A2", diff: 2,
      part: "Nghe hiểu Phần 2 • Khám bệnh",
      audioTurns: [["M", "醫生，我從昨晚開始發燒、咳嗽又喉嚨痛。"], ["F", "你感冒了。我開三天的藥給你，每天三餐飯後吃，回去要多喝水、不要熬夜。"]],
      question: "醫生提醒這位先生要怎麼吃藥？",
      options: ["每天三餐飯後吃", "睡覺前吃一次", "發燒的時候才吃", "早上空腹吃"],
      correctIdx: 0,
      explain: "Bác sĩ dặn uống thuốc sau 3 bữa ăn mỗi ngày (每天三餐飯後吃)."
    },
    {
      id: "tl_a2_4", skill: "listening", band: "A", level: "A2", diff: 2,
      part: "Nghe hiểu Phần 2 • Mua sắm & Giảm giá",
      audioTurns: [["F", "這件藍色外套原價一千塊，今天週年慶打八折，請問可以試穿嗎？"], ["M", "當然可以，試衣間在左邊。您穿這件非常合身！"]],
      question: "這件外套今天打折以後賣多少錢？",
      options: ["八百塊", "兩百塊", "一千塊", "五百塊"],
      correctIdx: 0,
      explain: "打八折 (tính 80%) của 1.000 tệ là 800 tệ (八百塊) — một bẫy cực kinh điển trong đề TOCFL!"
    },
    {
      id: "tl_a2_5", skill: "listening", band: "A", level: "A2", diff: 2,
      part: "Nghe hiểu Phần 2 • Thông báo",
      audioTurns: [["F", "各位旅客您好，開往臺南的高鐵列車即將在第三月台出發，請尚未上車的旅客儘速上車。"]],
      question: "這段廣播最可能在哪裡聽到？",
      options: ["高鐵車站", "電影院", "醫院診所", "傳統市場"],
      correctIdx: 0,
      explain: "Nhắc đến 高鐵列車 (tàu cao tốc) và 第三月台 (sân ga số 3) ➔ Ga tàu cao tốc."
    },
    // --- LISTENING BAND B (B1: diff 3, B2: diff 4) ---
    {
      id: "tl_b1_1", skill: "listening", band: "B", level: "B1", diff: 3,
      part: "Nghe hiểu Band B • Đời sống Đài Loan",
      audioTurns: [["M", "昨天我把錢包忘在捷運上，本來以為找不回來了，沒想到不到兩小時服務台就打電話通知我去領！"], ["F", "臺灣人的熱心真的讓人很感動，以後下車前還是要多檢查一下隨身物品喔。"]],
      question: "這位先生發生了什麼事？",
      options: ["錢包遺失在捷運上，但很快就被好心人送回服務台", "他的手機在超商被偷了", "他坐錯了捷運路線", "他忘了帶悠遊卡"],
      correctIdx: 0,
      explain: "Ví để quên trên MRT nhưng chưa đầy 2 tiếng quầy dịch vụ đã gọi điện trả lại."
    },
    {
      id: "tl_b1_2", skill: "listening", band: "B", level: "B1", diff: 3,
      part: "Nghe hiểu Band B • Môi trường & Văn hóa",
      audioTurns: [["F", "在臺灣丟垃圾不但要聽音樂追垃圾車，還得做好資源回收分類，剛開始我常搞錯，現在已經完全習慣了。"], ["M", "對啊，而且現在去飲料店自備環保杯還會折五塊錢，既省錢又環保！"]],
      question: "關於臺灣的環保習慣，對話中沒提到哪一項？",
      options: ["搭公車免費優惠", "丟垃圾要分類回收", "帶環保杯買飲料折五塊", "聽音樂出來倒垃圾"],
      correctIdx: 0,
      explain: "Hội thoại chỉ nói về xe rác có nhạc, phân loại tái chế và mang cốc cá nhân giảm 5 tệ — không nói đi xe buýt miễn phí."
    },
    {
      id: "tl_b1_3", skill: "listening", band: "B", level: "B1", diff: 3,
      part: "Nghe hiểu Band B • Công việc & Phỏng vấn",
      audioTurns: [["M", "下星期我要去一家科技公司面試，你有什麼建議嗎？"], ["F", "除了先了解公司背景和產品以外，自我介紹要簡潔有力，重點放在你的專長和團隊合作經驗。"]],
      question: "這位小姐建議面試時自我介紹應該把重點放在哪裡？",
      options: ["個人專長與團隊合作經驗", "背誦整本教科書", "討論薪水越高越好", "抱怨以前的工作"],
      correctIdx: 0,
      explain: "Cô ấy khuyên nhấn mạnh vào sở trường (專長) và kinh nghiệm làm việc nhóm (團隊合作經驗)."
    },
    {
      id: "tl_b2_1", skill: "listening", band: "B", level: "B2", diff: 4,
      part: "Nghe hiểu Band B2 • Thảo luận xã hội",
      audioTurns: [["F", "線上學習雖然打破了時間與空間的限制，但如果學習者缺乏自律，很容易被手機訊息分心。"], ["M", "沒錯，所以我習慣每學二十五分鐘休息五分鐘，並把手機調成靜音，學習效率反而比以前更高。"]],
      question: "這位先生如何提升線上學習的效率？",
      options: ["分段專注學習並將手機調成靜音", "一邊看影片一邊回訊息", "每天連續讀八小時不休息", "改回完全不用電腦"],
      correctIdx: 0,
      explain: "Anh ấy áp dụng quy tắc 25 phút học - 5 phút nghỉ (Pomodoro) và tắt chuông điện thoại."
    },
    {
      id: "tl_b2_2", skill: "listening", band: "B", level: "B2", diff: 4,
      part: "Nghe hiểu Band B2 • Thông tin & Truyền thông",
      audioTurns: [["M", "現在網路上充斥著標題聳動的假消息，很多人連內容都沒看完就急著轉發。"], ["F", "確實如此，培養媒體素養的關鍵，在於看到任何驚人消息前，先冷靜查證多方來源。"]],
      question: "這段對話主要想強調什麼觀點？",
      options: ["面對網路資訊應先查證來源再分享", "應該完全禁止使用社群媒體", "標題越長的新聞越可信", "轉發速度快比較受歡迎"],
      correctIdx: 0,
      explain: "Trọng tâm là năng lực tiếp nhận thông tin (媒體素養): bình tĩnh kiểm chứng nhiều nguồn trước khi chia sẻ."
    },
    // --- LISTENING BAND C (C1: diff 5) ---
    {
      id: "tl_c1_1", skill: "listening", band: "C", level: "C1", diff: 5,
      part: "Nghe hiểu Band C • Kinh tế & Đời sống",
      audioTurns: [["F", "近年來臺灣許多傳統工藝品牌透過與年輕設計師跨界合作，不僅保留了百年技法，更成功打入國際文創市場。"], ["M", "這正說明傳統與創新並非互相排斥，而是能相輔相成，創造出更高的文化價值。"]],
      question: "根據對話，傳統工藝如何成功拓展市場？",
      options: ["保留傳統技法並與現代設計跨界創新", "完全放棄手工改由機器大量生產", "大幅降低價格進行促銷", "只針對老年族群販售"],
      correctIdx: 0,
      explain: "Hợp tác chéo với nhà thiết kế trẻ (跨界合作), giữ kỹ thuật trăm năm kết hợp sáng tạo hiện đại."
    },
    {
      id: "tl_c1_2", skill: "listening", band: "C", level: "C1", diff: 5,
      part: "Nghe hiểu Band C • Chính sách đô thị",
      audioTurns: [["M", "完善的公共運輸系統加上普及的共享單車，大幅降低了市民對私人汽機車的依賴，是臺北邁向低碳城市的重要里程碑。"]],
      question: "這段話的主要結論是什麼？",
      options: ["大眾運輸與共享單車推動臺北邁向低碳城市", "臺北市民不再騎腳踏車", "私人汽車數量大幅上升", "捷運票價即將漲價"],
      correctIdx: 0,
      explain: "Giao thông công cộng hoàn thiện + xe đạp chia sẻ (YouBike) giúp giảm phụ thuộc xe cá nhân, hướng tới đô thị ít carbon."
    },

    // --- READING BAND A (A1: diff 1, A2: diff 2) ---
    {
      id: "tr_a1_1", skill: "reading", band: "A", level: "A1", diff: 1,
      part: "Đọc hiểu Phần 1 • Điền từ ngữ pháp",
      passage: "王先生家有五個人，他們＿＿喜歡喝臺灣烏龍茶。",
      question: "請選出最適合填入空格的詞：",
      options: ["都", "嗎", "二", "呢"],
      correctIdx: 0,
      explain: "Phó từ 都 (đều) đứng sau chủ ngữ số nhiều 他們 và trước động từ 喜歡."
    },
    {
      id: "tr_a1_2", skill: "reading", band: "A", level: "A1", diff: 1,
      part: "Đọc hiểu Phần 1 • Lượng từ & Số từ",
      passage: "這張照片很漂亮！我有＿＿家人的照片。",
      question: "請選出語法完全正確的選項：",
      options: ["兩張", "二張", "兩本", "二個"],
      correctIdx: 0,
      explain: "Trước lượng từ phải dùng 兩 (không dùng 二), và lượng từ của bức ảnh (照片) là 張 ➔ 兩張."
    },
    {
      id: "tr_a1_3", skill: "reading", band: "A", level: "A1", diff: 1,
      part: "Đọc hiểu Phần 1 • Câu hỏi lựa chọn",
      passage: "請問你今天晚上想吃臺灣菜＿＿越南菜？",
      question: "請選出最適合填入空格的詞：",
      options: ["還是", "或者", "嗎", "可是"],
      correctIdx: 0,
      explain: "Trong câu hỏi lựa chọn 'A hay là B?' bắt buộc dùng 還是 (không dùng 或者)."
    },
    {
      id: "tr_a1_4", skill: "reading", band: "A", level: "A1", diff: 1,
      part: "Đọc hiểu Phần 2 • Biển báo đời sống",
      passage: "【公告】本圖書館開放時間：星期一至星期六 08:30–21:00，星期日公休。館內請保持安靜，禁止飲食。",
      question: "根據公告，下面哪一項是正確的？",
      options: ["星期日圖書館沒有開門", "可以在圖書館裡面喝珍珠奶茶", "星期六晚上十點還可以看書", "星期一公休"],
      correctIdx: 0,
      explain: "Thông báo ghi rõ 「星期日公休」 (Chủ nhật nghỉ)."
    },
    {
      id: "tr_a1_5", skill: "reading", band: "A", level: "A1", diff: 1,
      part: "Đọc hiểu Phần 2 • Tin nhắn ngắn",
      passage: "「小美：今天下午四點老師有事，中文課改到明天早上十點在302教室上課，請告訴其他同學！— 大衛」",
      question: "中文課改到什麼時候上課？",
      options: ["明天早上十點", "今天下午四點", "明天下午四點", "星期六早上"],
      correctIdx: 0,
      explain: "Tin nhắn ghi rõ: 「改到明天早上十點在302教室上課」."
    },
    {
      id: "tr_a2_1", skill: "reading", band: "A", level: "A2", diff: 2,
      part: "Đọc hiểu Band A2 • So sánh & Liên từ",
      passage: "臺北的夏天非常熱，我覺得＿＿春天那麼舒服。",
      question: "請選出最正確的語法結構：",
      options: ["沒有", "不有", "不是", "不用"],
      correctIdx: 0,
      explain: "Cấu trúc so sánh kém hơn chuẩn xác: A + 沒有 + B + 那麼 + Tính từ (không bao giờ dùng 不有)."
    },
    {
      id: "tr_a2_2", skill: "reading", band: "A", level: "A2", diff: 2,
      part: "Đọc hiểu Band A2 • Câu chữ 把",
      passage: "外面快下雨了，請你＿＿陽台上的衣服收進來吧！",
      question: "請選出最適合的介詞：",
      options: ["把", "被", "跟", "離"],
      correctIdx: 0,
      explain: "Câu chữ 把 diễn tả việc xử lý, di chuyển đối tượng (thu quần áo vào nhà)."
    },
    {
      id: "tr_a2_3", skill: "reading", band: "A", level: "A2", diff: 2,
      part: "Đọc hiểu Band A2 • Thông báo cửa hàng",
      passage: "【好茶飲料店優惠】即日起自備環保杯購買任何飲品現折5元！買五杯再送一杯招牌烏龍茶（限外帶，不與其他折扣併用）。",
      question: "如果你自己帶環保杯外帶一杯40元的烏龍茶，要付多少錢？",
      options: ["35元", "40元", "20元", "免費"],
      correctIdx: 0,
      explain: "Tự mang cốc bảo vệ môi trường được giảm ngay 5 tệ: 40 - 5 = 35 tệ."
    },
    {
      id: "tr_a2_4", skill: "reading", band: "A", level: "A2", diff: 2,
      part: "Đọc hiểu Band A2 • Đoạn văn ngắn",
      passage: "我來臺灣半年了，最喜歡這裡的便利商店。不管是半夜肚子餓想買熱便當、列印報告、繳水電費，還是網路購物取貨，走下樓三分鐘就能解決，真的方便極了！",
      question: "作者為什麼這麼喜歡臺灣的便利商店？",
      options: ["24小時提供多元生活服務，非常方便", "所有商品都免費", "裡面可以上中文課", "只有白天營業"],
      correctIdx: 0,
      explain: "Đoạn văn liệt kê đủ tiện ích 24h: mua cơm nóng nửa đêm, in tài liệu, đóng tiền điện nước, nhận hàng online."
    },
    {
      id: "tr_a2_5", skill: "reading", band: "A", level: "A2", diff: 2,
      part: "Đọc hiểu Band A2 • Ngữ pháp 只要...就...",
      passage: "去故宮博物院參觀，＿＿出示有效的學生證，＿＿可以購買半價學生票。",
      question: "請選出最恰當的關聯詞：",
      options: ["只要……就……", "雖然……但是……", "因為……所以……", "與其……不如……"],
      correctIdx: 0,
      explain: "只要...就... diễn tả điều kiện đủ: Chỉ cần xuất trình thẻ sinh viên là được mua vé giảm nửa giá."
    },
    // --- READING BAND B (B1: diff 3, B2: diff 4) ---
    {
      id: "tr_b1_1", skill: "reading", band: "B", level: "B1", diff: 3,
      part: "Đọc hiểu Band B1 • Cấu trúc nghị luận",
      passage: "學好繁體中文沒有捷徑，＿＿每天臨時抱佛腳，＿＿養成每天花十五分鐘複習閃卡的習慣。",
      question: "請選出最符合句意的關聯詞：",
      options: ["與其……不如……", "既然……就……", "不但……而且……", "除了……以外……"],
      correctIdx: 0,
      explain: "與其 A，不如 B = Thay vì nước đến chân mới nhảy (臨時抱佛腳), thà rèn thói quen ôn flashcard 15 phút mỗi ngày."
    },
    {
      id: "tr_b1_2", skill: "reading", band: "B", level: "B1", diff: 3,
      part: "Đọc hiểu Band B1 • Đọc hiểu đoạn văn",
      passage: "臺灣的垃圾車文化讓許多外國旅客大開眼界。每當傍晚街頭響起《給愛麗絲》或《少女的祈禱》的旋律時，居民就會提著分類好的垃圾和資源回收物下樓排隊。這種「垃圾不落地」的制度大幅改善了市容環境。",
      question: "「垃圾不落地」制度帶來了什麼成果？",
      options: ["大幅改善城市的街道整潔與市容環境", "讓垃圾車不用播放音樂", "居民可以隨時把垃圾丟在路邊", "取消了資源回收制度"],
      correctIdx: 0,
      explain: "Câu cuối đoạn văn khẳng định: 「大幅改善了市容環境」 (cải thiện rõ rệt mỹ quan và vệ sinh đô thị)."
    },
    {
      id: "tr_b1_3", skill: "reading", band: "B", level: "B1", diff: 3,
      part: "Đọc hiểu Band B1 • Thành ngữ & Ngữ cảnh",
      passage: "剛到異國生活時，由於語言隔閡和文化差異，難免會感到孤單；但只要主動參加社團、勇敢開口交流，就能很快＿＿新環境。",
      question: "空格中最適合填入哪個動詞？",
      options: ["融入", "拒絕", "放棄", "逃避"],
      correctIdx: 0,
      explain: "融入新環境 = hòa nhập vào môi trường mới."
    },
    {
      id: "tr_b2_1", skill: "reading", band: "B", level: "B2", diff: 4,
      part: "Đọc hiểu Band B2 • Phân tích đoạn văn",
      passage: "間隔重複系統（SRS）之所以能大幅提升語言記憶效率，在於它依據人類的「遺忘曲線」，精準計算出每個詞彙在「即將遺忘前」的最佳複習時機。如此一來，學習者不必把時間浪費在已經爛熟於心的單字上，而能把精力集中在真正困難的詞彙。",
      question: "根據本文，SRS 演算法的核心優勢是什麼？",
      options: ["在詞彙即將遺忘前精準安排複習，節省重複時間", "讓學習者每天把全部單字從頭背十遍", "不需要記憶漢字筆順", "只適用於記憶數字"],
      correctIdx: 0,
      explain: "Đoạn văn chỉ rõ SRS dựa vào đường cong quên lãng để nhắc ôn đúng thời điểm sắp quên, tập trung vào từ khó."
    },
    {
      id: "tr_b2_2", skill: "reading", band: "B", level: "B2", diff: 4,
      part: "Đọc hiểu Band B2 • Từ vựng học thuật",
      passage: "這項針對外籍留學生的調查顯示，超過八成受訪者認為，臺灣民眾的友善態度與便利的健保制度，是他們願意長期留臺發展的主要＿＿。",
      question: "請選出最精準的書面語詞彙：",
      options: ["誘因", "障礙", "後果", "負擔"],
      correctIdx: 0,
      explain: "誘因 (yòuyīn - yếu tố hấp dẫn/động lực thu hút) phù hợp hoàn hảo với ngữ cảnh tích cực."
    },
    // --- READING BAND C (C1: diff 5) ---
    {
      id: "tr_c1_1", skill: "reading", band: "C", level: "C1", diff: 5,
      part: "Đọc hiểu Band C • Văn bản báo chí",
      passage: "數位轉型對傳統產業而言既是嚴峻的考驗，亦是脫胎換骨的契機。唯有正視消費行為的結構性變遷，將百年職人精神與數據分析、品牌敘事深度融合，方能在瞬息萬變的全球市場中立於不敗之地。",
      question: "作者對傳統產業面對數位轉型的態度最接近下列何者？",
      options: ["應將危機化為契機，結合工藝底蘊與數位創新", "傳統產業不應導入任何科技工具", "數位轉型對品牌價值毫無幫助", "只要降價即可解決市場變遷問題"],
      correctIdx: 0,
      explain: "Tác giả nhận định chuyển đổi số vừa là thử thách vừa là cơ hội lột xác (脫胎換骨的契機), cần kết hợp tinh thần nghệ nhân với dữ liệu và đổi mới."
    },
    {
      id: "tr_c1_2", skill: "reading", band: "C", level: "C1", diff: 5,
      part: "Đọc hiểu Band C • Thành ngữ & Ngữ dụng",
      passage: "在資訊爆炸且真偽難辨的社群時代，若缺乏獨立思考能力而＿＿，不僅容易誤信謠言，更可能無意間成為散播假訊息的幫兇。",
      question: "空格中最恰當的成語是：",
      options: ["人云亦云", "一舉兩得", "實事求是", "精益求精"],
      correctIdx: 0,
      explain: "人云亦云 (rén yún yì yún) = người ta nói sao mình hùa theo vậy (thiếu chính kiến độc lập)."
    }
  ];

  // ==========================================================================
  // TRADITIONAL <-> SIMPLIFIED CONVERSION & PINYIN / TONE SANDHI ENGINE
  // ==========================================================================
  const TC_SC_PAIRS = [
    ["們", "们"], ["請", "请"], ["問", "问"], ["貴", "贵"], ["什", "什"], ["麼", "么"],
    ["嗎", "吗"], ["國", "国"], ["來", "来"], ["對", "对"], ["沒", "没"], ["關", "关"],
    ["係", "系"], ["謝", "谢"], ["喜", "喜"], ["歡", "欢"], ["臺", "台"], ["灣", "湾"],
    ["張", "张"], ["兩", "两"], ["個", "个"], ["這", "这"], ["誰", "谁"], ["師", "师"],
    ["醫", "医"], ["學", "学"], ["習", "习"], ["漂", "漂"], ["週", "周"], ["網", "网"],
    ["電", "电"], ["視", "视"], ["影", "影"], ["聽", "听"], ["樂", "乐"], ["書", "书"],
    ["運", "运"], ["動", "动"], ["時", "时"], ["還", "还"], ["飯", "饭"], ["點", "点"],
    ["覺", "觉"], ["熱", "热"], ["風", "风"], ["氣", "气"], ["說", "说"], ["話", "话"],
    ["漢", "汉"], ["語", "语"], ["號", "号"], ["碼", "码"], ["錢", "钱"], ["媽", "妈"],
    ["籃", "篮"], ["烏", "乌"], ["龍", "龙"], ["愛", "爱"], ["會", "会"], ["買", "买"],
    ["賣", "卖"], ["東", "东"], ["車", "车"], ["飛", "飞"], ["機", "机"], ["場", "场"],
    ["館", "馆"], ["裡", "里"], ["邊", "边"], ["遠", "远"], ["歲", "岁"], ["幾", "几"],
    ["塊", "块"], ["萬", "万"], ["給", "给"], ["紅", "红"], ["綠", "绿"], ["藍", "蓝"],
    ["黃", "黄"], ["長", "长"], ["興", "兴"], ["認", "认"], ["識", "识"], ["幫", "帮"],
    ["題", "题"], ["闆", "板"], ["務", "务"], ["員", "员"], ["鐵", "铁"], ["遊", "游"],
    ["護", "护"], ["簽", "签"], ["證", "证"], ["銀", "银"], ["麵", "面"], ["雞", "鸡"],
    ["魚", "鱼"], ["華", "华"], ["體", "体"], ["繁", "繁"], ["簡", "简"], ["寫", "写"],
    ["讀", "读"], ["聽", "听"], ["進", "进"], ["過", "过"], ["選", "选"], ["開", "开"],
    ["門", "门"], ["間", "间"], ["鬧", "闹"], ["轉", "转"], ["燈", "灯"], ["線", "线"],
    ["錯", "错"], ["錄", "录"], ["複", "复"], ["預", "预"], ["譯", "译"], ["經", "经"],
    ["驗", "验"], ["試", "试"], ["賺", "赚"], ["結", "结"], ["雙", "双"], ["數", "数"],
    ["感", "感"], ["丟", "丢"], ["擔", "担"], ["專", "专"], ["環", "环"], ["衛", "卫"],
    ["排", "排"], ["隊", "队"], ["聞", "闻"], ["壓", "压"], ["鬆", "松"], ["決", "决"],
    ["適", "适"], ["團", "团"], ["圓", "圆"], ["聯", "联"], ["傳統", "传统"], ["傳", "传"],
    ["統", "统"], ["點", "点"], ["薦", "荐"], ["營", "营"], ["養", "养"], ["膩", "腻"],
    ["規", "规"], ["購", "购"], ["貨", "货"], ["退", "退"], ["評", "评"], ["價", "价"],
    ["展", "展"], ["覽", "览"], ["賞", "赏"], ["費", "费"], ["歷", "历"], ["實", "实"],
    ["獨", "独"], ["溝", "沟"], ["戰", "战"], ["負", "负"], ["責", "责"], ["舉", "举"],
    ["辦", "办"], ["際", "际"], ["準", "准"], ["備", "备"], ["資", "资"], ["資", "资"],
    ["訊", "讯"], ["執", "执"], ["當", "当"], ["響", "响"], ["鄉", "乡"], ["氣", "气"],
    ["節", "节"], ["約", "约"], ["減", "减"], ["落", "落"], ["履", "履"], ["競", "竞"],
    ["爭", "争"], ["禮", "礼"], ["儀", "仪"], ["罰", "罚"], ["讓", "让"], ["儲", "储"],
    ["帳", "账"], ["銷", "销"], ["藝", "艺"], ["創", "创"], ["靈", "灵"], ["隱", "隐"],
    ["斷", "断"], ["觀", "观"], ["發", "发"], ["燒", "烧"], ["藥", "药"], ["請", "请"],
    ["郵", "邮"], ["隻", "只"], ["條", "条"], ["輛", "辆"], ["張", "张"], ["鐘", "钟"],
    ["餅", "饼"], ["湯", "汤"], ["鮮", "鲜"], ["廳", "厅"], ["導", "导"], ["稱", "称"],
    ["衛", "卫"], ["廳", "厅"], ["鳳", "凤"], ["櫻", "樱"], ["報", "报"], ["夢", "梦"],
    ["願", "愿"], ["標", "标"], ["順", "顺"], ["練", "练"], ["詞", "词"], ["測", "测"]
  ];

  const SC_TO_TC = {};
  const TC_TO_SC = {};
  TC_SC_PAIRS.forEach(([tc, sc]) => {
    if (tc.length === 1 && sc.length === 1) {
      SC_TO_TC[sc] = tc;
      TC_TO_SC[tc] = sc;
    }
  });

  function toTraditional(str) {
    if (!str) return "";
    let out = "";
    for (const ch of str) out += SC_TO_TC[ch] || ch;
    return out;
  }

  function toSimplified(str) {
    if (!str) return "";
    let out = "";
    for (const ch of str) out += TC_TO_SC[ch] || ch;
    return out;
  }

  // Format text according to global script mode ("tc" | "sc")
  function formatScript(str, mode) {
    return mode === "sc" ? toSimplified(str) : str;
  }

  // Build CHAR_PINYIN_MAP from core table + auto-extract single-char vocab
  const CHAR_PINYIN_MAP = {
    "你": "nǐ", "妳": "nǐ", "好": "hǎo", "請": "qǐng", "問": "wèn", "貴": "guì", "姓": "xìng", "叫": "jiào",
    "什": "shén", "麼": "me", "名": "míng", "字": "zì", "我": "wǒ", "是": "shì", "越": "Yuè", "南": "nán",
    "人": "rén", "臺": "Tái", "灣": "wān", "中": "Zhōng", "文": "wén", "華": "Huá", "李": "Lǐ", "陳": "Chén",
    "月": "yuè", "美": "měi", "王": "Wáng", "開": "kāi", "東": "dōng", "健": "jiàn", "馬": "mǎ", "安": "ān",
    "同": "tóng", "明": "míng", "很": "hěn", "喜": "xǐ", "歡": "huān", "喝": "hē", "茶": "chá", "咖": "kā",
    "啡": "fēi", "烏": "wū", "龍": "lóng", "珍": "zhēn", "珠": "zhū", "奶": "nǎi", "嗎": "ma", "呢": "ne",
    "不": "bù", "也": "yě", "都": "dōu", "這": "zhè", "那": "nà", "張": "zhāng", "照": "zhào", "片": "piàn",
    "有": "yǒu", "沒": "méi", "兩": "liǎng", "個": "ge", "五": "wǔ", "家": "jiā", "爸": "bà", "媽": "mā",
    "哥": "gē", "姐": "jiě", "妹": "mèi", "弟": "dì", "老": "lǎo", "師": "shī", "醫": "yī", "生": "shēng",
    "大": "dà", "學": "xué", "漂": "piào", "亮": "liàng", "謝": "xiè", "和": "hé", "週": "zhōu", "末": "mò",
    "常": "cháng", "跟": "gēn", "朋": "péng", "友": "yǒu", "去": "qù", "打": "dǎ", "網": "wǎng", "球": "qiú",
    "籃": "lán", "看": "kàn", "電": "diàn", "影": "yǐng", "視": "shì", "聽": "tīng", "音": "yīn", "樂": "yuè",
    "書": "shū", "運": "yùn", "動": "dòng", "時": "shí", "候": "hou", "吃": "chī", "菜": "cài", "飯": "fàn",
    "今": "jīn", "天": "tiān", "晚": "wǎn", "上": "shàng", "客": "kè", "一": "yī", "起": "qǐ", "吧": "ba",
    "太": "tài", "了": "le", "裡": "lǐ", "的": "de", "夏": "xià", "春": "chūn", "秋": "qiū", "冬": "dōng",
    "非": "fēi", "熱": "rè", "冷": "lěng", "覺": "jué", "得": "de", "舒": "shū", "服": "fu", "氣": "qì",
    "杯": "bēi", "共": "gòng", "多": "duō", "少": "shǎo", "錢": "qián", "您": "nín", "日": "rì", "本": "běn",
    "哪": "nǎ", "國": "guó", "迎": "yíng", "來": "lái", "便": "pián", "宜": "yi", "想": "xiǎng", "要": "yào",
    "會": "huì", "能": "néng", "可": "kě", "以": "yǐ", "買": "mǎi", "賣": "mài", "西": "xī", "店": "diàn",
    "館": "guǎn", "北": "běi", "高": "gāo", "雄": "xióng", "火": "huǒ", "車": "chē", "站": "zhàn", "飛": "fēi",
    "機": "jī", "場": "chǎng", "捷": "jié", "鐵": "tiě", "路": "lù", "走": "zǒu", "到": "dào", "在": "zài",
    "從": "cóng", "往": "wǎng", "左": "zuǒ", "右": "yòu", "前": "qián", "後": "hòu", "早": "zǎo", "午": "wǔ",
    "下": "xià", "現": "xiàn", "點": "diǎn", "分": "fēn", "鐘": "zhōng", "年": "nián", "歲": "suì", "幾": "jǐ",
    "二": "èr", "三": "sān", "四": "sì", "六": "liù", "七": "qī", "八": "bā", "九": "jiǔ", "十": "shí",
    "百": "bǎi", "千": "qiān", "萬": "wàn", "塊": "kuài", "元": "yuán", "支": "zhī", "手": "shǒu", "水": "shuǐ",
    "果": "guǒ", "牛": "niú", "肉": "ròu", "麵": "miàn", "包": "bāo", "冰": "bīng", "甜": "tián", "辣": "là",
    "說": "shuō", "話": "huà", "語": "yǔ", "漢": "Hàn", "繁": "fán", "體": "tǐ", "寫": "xiě", "讀": "dú",
    "工": "gōng", "作": "zuò", "公": "gōng", "司": "sī", "校": "xiào", "先": "xiān", "小": "xiǎo", "他": "tā",
    "她": "tā", "們": "men", "誰": "shéi", "怎": "zěn", "樣": "yàng", "為": "wèi", "因": "yīn", "所": "suǒ",
    "但": "dàn", "還": "hái", "真": "zhēn", "最": "zuì", "更": "gèng", "比": "bǐ", "給": "gěi", "找": "zhǎo",
    "知": "zhī", "道": "dào", "認": "rèn", "識": "shí", "興": "xìng", "幫": "bāng", "忙": "máng", "對": "duì",
    "關": "guān", "係": "xì", "旅": "lǚ", "行": "xíng", "遊": "yóu", "愛": "ài", "心": "xīn", "全": "quán",
    "親": "qīn", "切": "qiè", "夜": "yè", "市": "shì", "山": "shān", "海": "hǎi", "房": "fáng", "租": "zū",
    "新": "xīn", "舊": "jiù", "快": "kuài", "慢": "màn", "遠": "yuǎn", "近": "jìn", "票": "piào", "卡": "kǎ",
    "病": "bìng", "藥": "yào", "痛": "tòng", "穿": "chuān", "衣": "yī", "紅": "hóng", "藍": "lán", "白": "bái",
    "黑": "hēi", "綠": "lǜ", "貓": "māo", "狗": "gǒu", "寄": "jì", "郵": "yóu", "局": "jú", "轉": "zhuǎn",
    "考": "kǎo", "試": "shì", "練": "liàn", "習": "xí", "進": "jìn", "步": "bù", "健": "jiàn", "康": "kāng",
    "花": "huā", "蓮": "lián", "風": "fēng", "景": "jǐng", "漂": "piào", "帥": "shuài", "坐": "zuò", "接": "jiē"
  };

  ALL_WORDS.forEach((w) => {
    const chars = Array.from(w.hz);
    if (chars.length === 1 && !CHAR_PINYIN_MAP[chars[0]]) {
      CHAR_PINYIN_MAP[chars[0]] = w.py;
    }
  });

  const HOMOPHONE_GROUPS = [
    ["姓", "性", "興", "信", "星", "心"],
    ["陳", "成", "程", "城", "乘"],
    ["張", "章", "長", "常"],
    ["兩", "想", "講"],
    ["照", "叫", "教", "覺"],
    ["片", "騙", "遍", "便"],
    ["網", "往", "忘", "望", "王"],
    ["球", "求", "秋"],
    ["週", "州", "洲", "粥"],
    ["請", "情", "晴", "親", "清"],
    ["客", "課", "刻", "克"],
    ["越", "月", "樂", "悅"],
    ["是", "事", "市", "試", "視", "室", "師", "十", "四"],
    ["和", "合", "河", "何", "喝"],
    ["在", "再", "載"],
    ["她", "他", "它", "牠"],
    ["你", "妳", "里", "理", "李"],
    ["嗎", "媽", "馬", "罵"],
    ["買", "賣"],
    ["喜", "洗", "起"]
  ];

  const SANDHI_QUIZ_DB = [
    { hz: "你好", basePy: "nǐ hǎo (T3 + T3)", spokenPy: "ní hǎo (T2 + T3)", vi: "Xin chào", rule: "Hai Thanh 3 (ˇ + ˇ) đi liền nhau ➔ chữ đầu biến điệu thành Thanh 2: ní hǎo.", options: ["ní hǎo (T2 + T3)", "nǐ hǎo (T3 + T3)", "nì hǎo (T4 + T3)", "nī hǎo (T1 + T3)"], correctIdx: 0 },
    { hz: "小姐", basePy: "xiǎo jiě (T3 + T3)", spokenPy: "xiáo jiě (T2 + T3)", vi: "Cô, tiểu thư", rule: "Hai Thanh 3 『小姐』 đi liền nhau ➔ 『小』 đọc nâng lên Thanh 2: xiáo jiě.", options: ["xiáo jiě (T2 + T3)", "xiǎo jiě (T3 + T3)", "xiào jiě (T4 + T3)", "xiāo jiē (T1 + T1)"], correctIdx: 0 },
    { hz: "一個", basePy: "yī ge / yī gè", spokenPy: "yí ge (T2 + nhẹ)", vi: "Một cái / người", rule: "Chữ 『一』 trước Thanh 4 gốc 『個』 ➔ đọc thành Thanh 2: yí ge.", options: ["yí ge (T2 + nhẹ)", "yī ge (T1 + nhẹ)", "yì ge (T4 + nhẹ)", "yǐ ge (T3 + nhẹ)"], correctIdx: 0 },
    { hz: "一共", basePy: "yī gòng (T1 + T4)", spokenPy: "yí gòng (T2 + T4)", vi: "Tổng cộng", rule: "Chữ 『一』 đứng trước Thanh 4 『共』 ➔ biến điệu thành Thanh 2: yí gòng.", options: ["yí gòng (T2 + T4)", "yī gòng (T1 + T4)", "yì gòng (T4 + T4)", "yǐ gòng (T3 + T4)"], correctIdx: 0 },
    { hz: "一起", basePy: "yī qǐ (T1 + T3)", spokenPy: "yì qǐ (T4 + T3)", vi: "Cùng nhau", rule: "Chữ 『一』 đứng trước Thanh 1/2/3 (『起』 là T3) ➔ đọc thành Thanh 4: yì qǐ.", options: ["yì qǐ (T4 + T3)", "yī qǐ (T1 + T3)", "yí qǐ (T2 + T3)", "yǐ qǐ (T3 + T3)"], correctIdx: 0 },
    { hz: "不貴", basePy: "bù guì (T4 + T4)", spokenPy: "bú guì (T2 + T4)", vi: "Không đắt", rule: "Chữ 『不』 (bù) đứng trước Thanh 4 『貴』 ➔ đọc thành Thanh 2: bú guì.", options: ["bú guì (T2 + T4)", "bù guì (T4 + T4)", "bū guì (T1 + T4)", "bǔ guì (T3 + T4)"], correctIdx: 0 },
    { hz: "打網球", basePy: "dǎ wǎng qiú (T3+T3+T2)", spokenPy: "dá wǎng qiú (T2+T3+T2)", vi: "Đánh quần vợt", rule: "Hai Thanh 3 『打網』 liền nhau ➔ 『打』 biến thành Thanh 2: dá wǎng qiú.", options: ["dá wǎng qiú (T2 + T3 + T2)", "dǎ wǎng qiú (T3 + T3 + T2)", "dà wàng qiú (T4 + T4 + T2)", "dā wāng qiú (T1 + T1 + T2)"], correctIdx: 0 },
    { hz: "很好", basePy: "hěn hǎo (T3 + T3)", spokenPy: "hén hǎo (T2 + T3)", vi: "Rất tốt", rule: "Hai Thanh 3 『很好』 đi liền nhau ➔ 『很』 đọc nâng lên Thanh 2: hén hǎo.", options: ["hén hǎo (T2 + T3)", "hěn hǎo (T3 + T3)", "hèn hǎo (T4 + T3)", "hēn hāo (T1 + T1)"], correctIdx: 0 }
  ];

  function detectToneNumber(py) {
    if (!py) return 0;
    if (/[āēīōūǖ]/.test(py)) return 1;
    if (/[áéíóúǘ]/.test(py)) return 2;
    if (/[ǎěǐǒǔǚ]/.test(py)) return 3;
    if (/[àèìòùǜ]/.test(py)) return 4;
    return 0;
  }

  function analyzeSentenceTones(zhText) {
    const cleanChars = Array.from(toTraditional(zhText || "")).filter(
      (c) => !/[，。？！、；：「」『』（）()\s,.?!\-—0-9A-Za-z]/.test(c)
    );
    const items = cleanChars.map((ch) => {
      const py = CHAR_PINYIN_MAP[ch] || "";
      const baseTone = detectToneNumber(py);
      return { ch, py, baseTone, spokenTone: baseTone, sandhiRule: "" };
    });
    const sandhiAlerts = [];
    for (let i = 0; i < items.length - 1; i++) {
      const cur = items[i];
      const nxt = items[i + 1];
      if (cur.baseTone === 3 && nxt.baseTone === 3) {
        cur.spokenTone = 2;
        cur.sandhiRule = "Biến điệu 3+3 ➔ Thanh 2";
        sandhiAlerts.push(`🔄 Biến điệu hai thanh 3: 『${cur.ch}${nxt.ch}』 ➔ chữ 『${cur.ch}』 đọc nâng lên Thanh 2 (ˊ)!`);
      }
      if (cur.ch === "不" && nxt.baseTone === 4) {
        cur.spokenTone = 2;
        cur.py = "bú";
        cur.sandhiRule = "不 + Thanh 4 ➔ bú";
        sandhiAlerts.push(`🔄 Biến điệu của 不: Trước thanh 4 『${nxt.ch}』, chữ 『不』 đọc là bú (Thanh 2)!`);
      }
      if (cur.ch === "一") {
        if (nxt.baseTone === 4 || nxt.ch === "個") {
          cur.spokenTone = 2;
          cur.py = "yí";
          cur.sandhiRule = "一 + Thanh 4 ➔ yí";
          sandhiAlerts.push(`🔄 Biến điệu của 一: Trong 『${cur.ch}${nxt.ch}』, chữ 『一』 đọc là yí (Thanh 2)!`);
        } else if (nxt.baseTone >= 1 && nxt.baseTone <= 3) {
          cur.spokenTone = 4;
          cur.py = "yì";
          cur.sandhiRule = "一 + Thanh 1/2/3 ➔ yì";
          sandhiAlerts.push(`🔄 Biến điệu của 一: Trước thanh ${nxt.baseTone} 『${nxt.ch}』, chữ 『一』 đọc là yì (Thanh 4)!`);
        }
      }
    }
    return { items, sandhiAlerts };
  }

  function generateSentencePinyin(zhText) {
    const trad = toTraditional((zhText || "").trim());
    if (!trad) return "";
    const exactWord = ALL_WORDS.find((w) => w.hz === trad);
    if (exactWord) return exactWord.py;
    for (const dlg of ALL_DIALOGUES) {
      const hit = dlg.lines.find((l) => l.zh === trad);
      if (hit) return hit.py;
    }
    const analysis = analyzeSentenceTones(trad);
    let idx = 0;
    const out = [];
    for (const ch of Array.from(trad)) {
      if (/[，。？！、；：,.?!]/.test(ch)) {
        if (out.length) out[out.length - 1] += ch;
        else out.push(ch);
      } else if (!/\s/.test(ch)) {
        const it = analysis.items[idx++];
        out.push((it && it.py) || CHAR_PINYIN_MAP[ch] || ch);
      }
    }
    return out.join(" ");
  }

  const TONE_VOWEL_TABLE = {
    a: ["a", "ā", "á", "ǎ", "à"],
    e: ["e", "ē", "é", "ě", "è"],
    i: ["i", "ī", "í", "ǐ", "ì"],
    o: ["o", "ō", "ó", "ǒ", "ò"],
    u: ["u", "ū", "ú", "ǔ", "ù"],
    v: ["ü", "ǖ", "ǘ", "ǚ", "ǜ"]
  };

  function replaceSyllableTone(syllable, targetTone) {
    if (!syllable) return syllable;
    const lower = syllable
      .replace(/[āáǎà]/g, "a")
      .replace(/[ēéěè]/g, "e")
      .replace(/[īíǐì]/g, "i")
      .replace(/[ōóǒò]/g, "o")
      .replace(/[ūúǔù]/g, "u")
      .replace(/[ǖǘǚǜü]/g, "v");
    let vowelChar = "";
    let pos = -1;
    if (lower.includes("a")) { vowelChar = "a"; pos = lower.indexOf("a"); }
    else if (lower.includes("e")) { vowelChar = "e"; pos = lower.indexOf("e"); }
    else if (lower.includes("ou")) { vowelChar = "o"; pos = lower.indexOf("o"); }
    else {
      for (let i = lower.length - 1; i >= 0; i--) {
        if ("iouv".includes(lower[i])) { vowelChar = lower[i]; pos = i; break; }
      }
    }
    if (pos === -1 || !TONE_VOWEL_TABLE[vowelChar]) return syllable;
    const rep = TONE_VOWEL_TABLE[vowelChar][targetTone] || vowelChar;
    return (lower.slice(0, pos) + rep + lower.slice(pos + 1)).replace(/v/g, "ü");
  }

  function makePinyinToneDistractors(correctPy) {
    const clean = (correctPy || "").trim();
    if (!clean) return ["qīngwèn", "qíngwén", "qìngwěn"];
    const parts = clean.split(/\s+/);
    const set = new Set();
    for (const t of [1, 2, 3, 4]) {
      const pCopy = parts.slice();
      pCopy[0] = replaceSyllableTone(pCopy[0], t);
      const j = pCopy.join(" ");
      if (j.toLowerCase() !== clean.toLowerCase()) set.add(j);
    }
    for (const t of [1, 2, 3, 4]) {
      if (parts.length > 1) {
        const pCopy = parts.slice();
        pCopy[pCopy.length - 1] = replaceSyllableTone(pCopy[pCopy.length - 1], t);
        const j = pCopy.join(" ");
        if (j.toLowerCase() !== clean.toLowerCase()) set.add(j);
      } else {
        const half = Math.ceil(clean.length / 2);
        const j = clean.slice(0, half) + replaceSyllableTone(clean.slice(half), t);
        if (j.toLowerCase() !== clean.toLowerCase()) set.add(j);
      }
    }
    const arr = Array.from(set);
    while (arr.length < 3) arr.push(clean + ` (${arr.length + 1})`);
    return arr.slice(0, 3);
  }

  function getWordEtymology(hz) {
    const chars = Array.from(toTraditional(hz || ""));
    const notes = [];
    chars.forEach((ch) => {
      const rad = RADICALS_50.find((r) => r.examples.includes(ch) || r.char === ch);
      if (rad) {
        notes.push(`Chữ 『${ch}』 liên hệ Bộ ${rad.char} (${rad.hv} — ${rad.vi}): ${rad.tip}`);
      }
    });
    if (!notes.length) {
      notes.push(`Phân tách từng chữ trong 『${hz}』 theo quy tắc bút thuận Phồn thể: ngang trước sổ sau, trên trước dưới sau, trái trước phải sau.`);
    }
    return notes;
  }

  function getThreeExamplesFor(queryStr) {
    const q = toTraditional((queryStr || "").trim());
    if (!q) return { query: "", compounds: [], examples: [] };
    const compounds = ALL_WORDS.filter((w) => w.hz.includes(q))
      .filter((w, i, arr) => arr.findIndex((x) => x.hz === w.hz) === i)
      .slice(0, 10);

    const collected = [];
    const seen = new Set();
    function add(level, zh, py, vi) {
      if (!zh || seen.has(zh) || !zh.includes(q)) return;
      seen.add(zh);
      collected.push({ level, zh, py, vi });
    }

    ALL_WORDS.forEach((w) => {
      if (w.exZh && w.exZh.includes(q)) {
        add(`${w.bookTitle} • Bài ${w.lessonNum}`, w.exZh, w.exPy, w.exVi);
      }
    });
    ALL_DIALOGUES.forEach((dlg) => {
      dlg.lines.forEach((l) => {
        if (l.zh.includes(q)) {
          add(`Hội thoại ${dlg.bookTitle} B.${dlg.lessonNum}`, l.zh, l.py, l.vi);
        }
      });
    });
    ALL_GRAMMAR.forEach((gr) => {
      gr.examples.forEach((e) => {
        if (e.zh.includes(q)) add(`Ngữ pháp ${gr.bookTitle} B.${gr.lessonNum}`, e.zh, e.py, e.vi);
      });
    });

    const fallbacks = [
      { level: "Giao tiếp 1", zh: `我很喜歡學「${q}」這個詞。`, py: `Wǒ hěn xǐhuān xué "${CHAR_PINYIN_MAP[q] || q}" zhège cí.`, vi: `Tôi rất thích học từ "${q}" này.` },
      { level: "Giao tiếp 2", zh: `請問「${q}」怎麼唸？`, py: `Qǐngwèn "${CHAR_PINYIN_MAP[q] || q}" zěnme niàn?`, vi: `Xin hỏi "${q}" đọc như thế nào?` },
      { level: "Giao tiếp 3", zh: `我們今天一起複習「${q}」吧！`, py: `Wǒmen jīntiān yìqǐ fùxí "${CHAR_PINYIN_MAP[q] || q}" ba!`, vi: `Hôm nay chúng ta cùng ôn "${q}" nhé!` }
    ];
    for (const fb of fallbacks) {
      if (collected.length >= 3) break;
      add(fb.level, fb.zh, fb.py, fb.vi);
    }

    return {
      query: q,
      compounds,
      examples: collected.slice(0, 3)
    };
  }

  function getBook(bookId) {
    return TEXTBOOKS.find((b) => b.id === bookId) || TEXTBOOKS[0];
  }

  function getLesson(bookId, lessonNum) {
    const book = getBook(bookId);
    return book.lessons.find((l) => l.num === Number(lessonNum)) || book.lessons[0];
  }

  function getTopicWords(topicId) {
    const t = LIFE_TOPICS.find((x) => x.id === topicId);
    if (!t) return [];
    const seen = new Set();
    return ALL_WORDS.filter((w) => {
      if (seen.has(w.hz)) return false;
      const hit = t.keywords.some((kw) => w.hz.includes(kw));
      if (hit) seen.add(w.hz);
      return hit;
    });
  }

  return {
    TEXTBOOKS,
    ALL_WORDS,
    WORD_BY_ID,
    ALL_GRAMMAR,
    ALL_DIALOGUES,
    LIFE_TOPICS,
    RADICALS_50,
    CLASSIFIERS_30,
    TOCFL_LEVELS,
    TOCFL_BANK,
    CHAR_PINYIN_MAP,
    HOMOPHONE_GROUPS,
    SANDHI_QUIZ_DB,
    getBook,
    getLesson,
    getTopicWords,
    evaluateTOCFLScore,
    toTraditional,
    toSimplified,
    formatScript,
    detectToneNumber,
    analyzeSentenceTones,
    generateSentencePinyin,
    makePinyinToneDistractors,
    getWordEtymology,
    getThreeExamplesFor
  };
})();
// Maintain backward compatibility alias for SpeechService
window.CurriculumDB = window.PlatformDB;
