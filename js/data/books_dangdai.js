/**
 * ============================================================================
 * DATA MODULE A: GIÁO TRÌNH ĐƯƠNG ĐẠI (當代中文課程 1, 2, 3)
 * 42 bài học chuẩn MTC Đại học Sư phạm Quốc lập Đài Loan (NTNU)
 * Gồm đầy đủ: Từ vựng Phồn thể, Pinyin, Hán-Việt, Từ loại, Cấp TOCFL,
 * Ví dụ, Hội thoại ngữ cảnh (có giới tính nhân vật), Câu hỏi nghe hiểu & Ngữ pháp.
 * ============================================================================
 */
window.BOOKS_DANGDAI = (function () {
  "use strict";

  // Helper to construct concise lesson vocab objects
  // Tuple: [hz, py, hv, pos, vi, tocfl, exZh, exPy, exVi]
  function v(arr, prefix, lessonNum) {
    return arr.map((t, i) => ({
      id: `${prefix}_l${lessonNum}_w${i + 1}`,
      hz: t[0],
      py: t[1],
      hv: t[2],
      pos: t[3],
      vi: t[4],
      tocfl: t[5] || "A1",
      exZh: t[6] || "",
      exPy: t[7] || "",
      exVi: t[8] || ""
    }));
  }

  // Helper for dialogue lines: [speaker, gender('F'|'M'), zh, py, vi]
  function d(lines) {
    return lines.map((l, idx) => ({
      idx,
      speaker: l[0],
      gender: l[1],
      zh: l[2],
      py: l[3],
      vi: l[4]
    }));
  }

  // Helper for dialogue comprehension questions: [qZh, qVi, options[], correctIdx, explain]
  function q(items) {
    return items.map((x) => ({
      qZh: x[0],
      qVi: x[1],
      options: x[2],
      correctIdx: x[3],
      explain: x[4]
    }));
  }

  // Helper for grammar: [title, formula, level, note, examples[[zh,py,vi]]]
  function g(items, prefix, lessonNum) {
    return items.map((x, i) => ({
      id: `${prefix}_l${lessonNum}_g${i + 1}`,
      title: x[0],
      formula: x[1],
      tocfl: x[2] || "A1",
      note: x[3],
      examples: (x[4] || []).map((e) => ({ zh: e[0], py: e[1], vi: e[2] }))
    }));
  }

  const DANGDAI_1 = {
    id: "dd1",
    series: "Đương Đại",
    seriesZh: "當代中文課程",
    title: "Đương Đại 1",
    titleZh: "當代中文課程 1",
    subtitle: "Sơ cấp 1 • Giao tiếp đời sống Đài Loan",
    publisher: "NTNU MTC (ĐH Sư phạm Đài Loan)",
    tocflBand: "Band A1",
    color: "#c83e2b",
    badge: "Phổ biến nhất",
    description:
      "Bộ giáo trình chuẩn số 1 tại các trung tâm Hoa ngữ Đài Loan. 15 bài học nền tảng về chào hỏi, gia đình, ăn uống, mua sắm, đi lại, thuê nhà và sức khỏe.",
    lessons: [
      {
        num: 1,
        titleZh: "歡迎你來臺灣！",
        titleVi: "Chào mừng bạn đến Đài Loan!",
        topic: "Chào hỏi, giới thiệu bản thân, quốc tịch & đồ uống",
        vocab: v(
          [
            ["請問", "qǐngwèn", "THỈNH VẤN", "Động từ", "Xin hỏi", "A1", "請問您貴姓？", "Qǐngwèn nín guìxìng?", "Xin hỏi quý danh của ngài là gì?"],
            ["貴姓", "guìxìng", "QUÝ TÍNH", "Danh/Động", "Quý danh (hỏi họ lịch sự)", "A1", "請問王先生貴姓？", "Qǐngwèn Wáng xiānsheng guìxìng?", "Xin hỏi ông Vương họ gì?"],
            ["名字", "míngzi", "DANH TỰ", "Danh từ", "Tên", "A1", "請問你叫什麼名字？", "Qǐngwèn nǐ jiào shénme míngzi?", "Xin hỏi bạn tên là gì?"],
            ["先生", "xiānsheng", "TIÊN SINH", "Danh từ", "Ông, ngài, anh", "A1", "王先生是臺灣人。", "Wáng xiānsheng shì Táiwānrén.", "Ông Vương là người Đài Loan."],
            ["小姐", "xiǎojiě", "TIỂU TỶ", "Danh từ", "Cô, tiểu thư", "A1", "陳小姐你好！", "Chén xiǎojiě nǐ hǎo!", "Xin chào cô Trần!"],
            ["歡迎", "huānyíng", "HOAN NGHÊNH", "Động từ", "Chào mừng, hoan nghênh", "A1", "歡迎你來臺灣！", "Huānyíng nǐ lái Táiwān!", "Chào mừng bạn đến Đài Loan!"],
            ["臺灣", "Táiwān", "ĐÀI LOAN", "Danh từ riêng", "Đài Loan", "A1", "臺灣的茶很好喝。", "Táiwān de chá hěn hǎohē.", "Trà Đài Loan rất ngon."],
            ["越南", "Yuènán", "VIỆT NAM", "Danh từ riêng", "Việt Nam", "A1", "我是越南學生。", "Wǒ shì Yuènán xuéshēng.", "Tôi là sinh viên Việt Nam."],
            ["接", "jiē", "TIẾP", "Động từ", "Đón, tiếp đón", "A1", "謝謝你來接我們。", "Xièxie nǐ lái jiē wǒmen.", "Cảm ơn bạn đã đến đón chúng tôi."],
            ["喜歡", "xǐhuān", "HỶ HOAN", "Động từ", "Thích", "A1", "我很喜歡喝臺灣茶。", "Wǒ hěn xǐhuān hē Táiwān chá.", "Tôi rất thích uống trà Đài Loan."],
            ["烏龍茶", "wūlóngchá", "Ô LONG TRÀ", "Danh từ", "Trà Ô Long", "A1", "我要一杯烏龍茶。", "Wǒ yào yì bēi wūlóngchá.", "Tôi muốn một ly trà Ô Long."],
            ["咖啡", "kāfēi", "GIA PHÊ", "Danh từ", "Cà phê", "A1", "他不喝咖啡，他喝茶。", "Tā bù hē kāfēi, tā hē chá.", "Anh ấy không uống cà phê, anh ấy uống trà."],
            ["好喝", "hǎohē", "HẢO HÁT", "Tính từ", "Ngon (đồ uống)", "A1", "珍珠奶茶真好喝！", "Zhēnzhū nǎichá zhēn hǎohē!", "Trà sữa trân châu ngon thật đấy!"],
            ["哪國人", "nǎ guó rén", "NA QUỐC NHÂN", "Cụm danh từ", "Người nước nào", "A1", "請問你是哪國人？", "Qǐngwèn nǐ shì nǎ guó rén?", "Xin hỏi bạn là người nước nào?"],
            ["不好意思", "bù hǎoyìsi", "BẤT HẢO Ý TỨ", "Thành ngữ", "Ngại quá, xin lỗi nhẹ", "A1", "不好意思，請問這是王先生嗎？", "Bù hǎoyìsi, qǐngwèn zhè shì Wáng xiānsheng ma?", "Ngại quá, xin hỏi đây có phải ông Vương không?"],
            ["不客氣", "bú kèqi", "BẤT KHÁCH KHÍ", "Thành ngữ", "Không có gì, đừng khách sáo", "A1", "謝謝你！— 不客氣。", "Xièxie nǐ! — Bú kèqi.", "Cảm ơn bạn! — Không có gì."]
          ],
          "dd1",
          1
        ),
        dialogue: d([
          ["陳月美", "F", "請問你是王開文先生嗎？", "Qǐngwèn nǐ shì Wáng Kāiwén xiānsheng ma?", "Xin hỏi anh có phải là anh Vương Khai Văn không?"],
          ["王開文", "M", "是的，我姓王，叫王開文。請問妳貴姓？", "Shì de, wǒ xìng Wáng, jiào Wáng Kāiwén. Qǐngwèn nǐ guìxìng?", "Đúng vậy, tôi họ Vương, tên là Vương Khai Văn. Xin hỏi quý danh của cô?"],
          ["陳月美", "F", "我姓陳，叫陳月美。歡迎你來臺灣！", "Wǒ xìng Chén, jiào Chén Yuèměi. Huānyíng nǐ lái Táiwān!", "Tôi họ Trần, tên là Trần Nguyệt Mỹ. Chào mừng anh đến Đài Loan!"],
          ["王開文", "M", "謝謝陳小姐來接我！請問妳喜歡喝茶還是喝咖啡？", "Xièxie Chén xiǎojiě lái jiē wǒ! Qǐngwèn nǐ xǐhuān hē chá háishì hē kāfēi?", "Cảm ơn cô Trần đã đến đón tôi! Xin hỏi cô thích uống trà hay uống cà phê?"],
          ["陳月美", "F", "我很喜歡喝臺灣烏龍茶，非常好喝！你呢？", "Wǒ hěn xǐhuān hē Táiwān wūlóngchá, fēicháng hǎohē! Nǐ ne?", "Tôi rất thích uống trà Ô Long Đài Loan, cực kỳ ngon! Còn anh thì sao?"],
          ["王開文", "M", "我也喜歡喝烏龍茶，我也喜歡喝越南咖啡。", "Wǒ yě xǐhuān hē wūlóngchá, wǒ yě xǐhuān hē Yuènán kāfēi.", "Tôi cũng thích uống trà Ô Long, tôi cũng thích uống cà phê Việt Nam nữa."]
        ]),
        questions: q([
          ["陳月美來做什麼？", "Trần Nguyệt Mỹ đến để làm gì?", ["來接王開文", "來買咖啡", "來上課", "來找老師"], 0, "Trong hội thoại, Vương Khai Văn nói: 「謝謝陳小姐來接我！」"],
          ["陳月美最喜歡喝什麼？", "Trần Nguyệt Mỹ thích uống gì?", ["臺灣烏龍茶", "可樂", "熱水", "牛奶"], 0, "Cô Trần nói: 「我很喜歡喝臺灣烏龍茶，非常好喝！」"]
        ]),
        grammar: g(
          [
            ["Câu hỏi Yes/No với trợ từ 嗎", "Chủ ngữ + Động từ + Tân ngữ + 嗎？", "A1", "Đặt 嗎 ở cuối câu trần thuật để tạo thành câu hỏi Có/Không. Không dùng 嗎 khi trong câu đã có từ để hỏi như 什麼, 哪.", [["請問你是越南人嗎？", "Qǐngwèn nǐ shì Yuènánrén ma?", "Xin hỏi bạn là người Việt Nam phải không?"], ["你喜歡喝烏龍茶嗎？", "Nǐ xǐhuān hē wūlóngchá ma?", "Bạn có thích uống trà Ô Long không?"]]],
            ["Câu hỏi rút gọn với 呢", "Danh từ / Đại từ + 呢？", "A1", "Dùng để hỏi ngược lại cùng nội dung vừa nhắc ở câu trước (... thì sao?).", [["我是越南人，你呢？", "Wǒ shì Yuènánrén, nǐ ne?", "Tôi là người Việt Nam, còn bạn thì sao?"], ["我喝咖啡，王先生呢？", "Wǒ hē kāfēi, Wáng xiānsheng ne?", "Tôi uống cà phê, còn ông Vương thì sao?"]]]
          ],
          "dd1",
          1
        )
      },
      {
        num: 2,
        titleZh: "我的家人",
        titleVi: "Gia đình của tôi",
        topic: "Thành viên gia đình, nghề nghiệp, lượng từ 張 / 個 / 本",
        vocab: v(
          [
            ["家人", "jiārén", "GIA NHÂN", "Danh từ", "Người nhà, gia đình", "A1", "他們都是我的家人。", "Tāmen dōu shì wǒ de jiārén.", "Họ đều là người nhà của tôi."],
            ["照片", "zhàopiàn", "CHIẾU PHIẾN", "Danh từ", "Bức ảnh", "A1", "這張照片很漂亮。", "Zhè zhāng zhàopiàn hěn piàoliang.", "Bức ảnh này rất đẹp."],
            ["張", "zhāng", "TRƯƠNG", "Lượng từ", "Tấm, bức (vật phẳng)", "A1", "我有兩張家人的照片。", "Wǒ yǒu liǎng zhāng jiārén de zhàopiàn.", "Tôi có hai bức ảnh gia đình."],
            ["漂亮", "piàoliang", "PHIẾU LƯỢNG", "Tính từ", "Xinh đẹp, đẹp", "A1", "妳姐姐非常漂亮。", "Nǐ jiějie fēicháng piàoliang.", "Chị gái của bạn vô cùng xinh đẹp."],
            ["帥", "shuài", "SOÁI", "Tính từ", "Đẹp trai", "A1", "我哥哥很帥。", "Wǒ gēge hěn shuài.", "Anh trai tôi rất đẹp trai."],
            ["房子", "fángzi", "PHÒNG TỬ", "Danh từ", "Ngôi nhà, căn nhà", "A1", "你們家的房子很大。", "Nǐmen jiā de fángzi hěn dà.", "Nhà của gia đình bạn rất lớn."],
            ["請進", "qǐngjìn", "THỈNH TIẾN", "Động từ", "Mời vào", "A1", "請進，請坐！", "Qǐngjìn, qǐngzuò!", "Mời vào, mời ngồi!"],
            ["照相", "zhàoxiàng", "CHIẾU TƯỚNG", "Động từ", "Chụp ảnh", "A1", "我哥哥喜歡照相。", "Wǒ gēge xǐhuān zhàoxiàng.", "Anh trai tôi thích chụp ảnh."],
            ["兩", "liǎng", "LƯỠNG", "Số từ", "Hai (đi trước lượng từ)", "A1", "我有兩個哥哥。", "Wǒ yǒu liǎng ge gēge.", "Tôi có hai người anh trai."],
            ["兄弟姐妹", "xiōngdì jiěmèi", "HUYNH ĐỆ TỶ MUỘI", "Danh từ", "Anh chị em", "A1", "你有沒有兄弟姐妹？", "Nǐ yǒu méiyǒu xiōngdì jiěmèi?", "Bạn có anh chị em không?"],
            ["沒有", "méiyǒu", "MỘT HỮU", "Động từ", "Không có", "A1", "我沒有弟弟，我有妹妹。", "Wǒ méiyǒu dìdi, wǒ yǒu mèimei.", "Tôi không có em trai, tôi có em gái."],
            ["都", "dōu", "ĐÔ", "Phó từ", "Đều, tất cả", "A1", "我們都是大學生。", "Wǒmen dōu shì dàxuéshēng.", "Chúng tôi đều là sinh viên đại học."],
            ["老師", "lǎoshī", "LÃO SƯ", "Danh từ", "Giáo viên", "A1", "我媽媽是中文老師。", "Wǒ māma shì Zhōngwén lǎoshī.", "Mẹ tôi là giáo viên tiếng Trung."],
            ["看書", "kànshū", "KHÁN THƯ", "Động-Tân", "Đọc sách", "A1", "他喜歡在家看書。", "Tā xǐhuān zài jiā kànshū.", "Anh ấy thích đọc sách ở nhà."]
          ],
          "dd1",
          2
        ),
        dialogue: d([
          ["張怡君", "F", "安同，請進！請坐，喝茶。", "Āntóng, qǐngjìn! Qǐngzuò, hē chá.", "An Đồng, mời vào! Mời ngồi, uống trà nhé."],
          ["馬安同", "M", "謝謝！怡君，你們家的房子真漂亮！這張照片是誰？", "Xièxie! Yíjūn, nǐmen jiā de fángzi zhēn piàoliang! Zhè zhāng zhàopiàn shì shéi?", "Cảm ơn! Di Quân, nhà bạn đẹp thật đấy! Bức ảnh này là ai vậy?"],
          ["張怡君", "F", "這張照片是我的家人。這是我爸爸、媽媽，這是我哥哥和妹妹。", "Zhè zhāng zhàopiàn shì wǒ de jiārén. Zhè shì wǒ bàba, māma, zhè shì wǒ gēge hé mèimei.", "Bức ảnh này là gia đình mình. Đây là bố mẹ mình, đây là anh trai và em gái."],
          ["馬安同", "M", "你哥哥好帥！你家有五個人。你爸爸媽媽做什麼工作？", "Nǐ gēge hǎo shuài! Nǐ jiā yǒu wǔ ge rén. Nǐ bàba māma zuò shénme gōngzuò?", "Anh trai bạn đẹp trai quá! Nhà bạn có 5 người. Bố mẹ bạn làm nghề gì?"],
          ["張怡君", "F", "我爸爸是醫生，我媽媽是老師。我和妹妹都是大學生。", "Wǒ bàba shì yīshēng, wǒ māma shì lǎoshī. Wǒ hé mèimei dōu shì dàxuéshēng.", "Bố mình là bác sĩ, mẹ mình là giáo viên. Mình và em gái đều là sinh viên đại học."],
          ["馬安同", "M", "我沒有哥哥，也沒有姐姐，我只有一個弟弟。", "Wǒ méiyǒu gēge, yě méiyǒu jiějie, wǒ zhǐ yǒu yí ge dìdi.", "Mình không có anh trai cũng không có chị gái, mình chỉ có một em trai thôi."]
        ]),
        questions: q([
          ["張怡君家有幾個人？", "Gia đình Trương Di Quân có mấy người?", ["五個人", "三個人", "四個人", "兩個人"], 0, "Gồm bố, mẹ, anh trai, Di Quân và em gái (五個人)."],
          ["馬安同有幾個兄弟姐妹？", "Mã An Đồng có mấy anh chị em?", ["一個弟弟", "兩個哥哥", "一個妹妹", "沒有兄弟姐妹"], 0, "An Đồng nói: 「我只有一個弟弟。」"]
        ]),
        grammar: g(
          [
            ["Phân biệt 二 (èr) và 兩 (liǎng)", "兩 + Lượng từ + Danh từ", "A1", "Trước lượng từ (個, 張, 本, 杯...) số 2 bắt buộc dùng 兩, không dùng 二.", [["我有兩張照片。", "Wǒ yǒu liǎng zhāng zhàopiàn.", "Tôi có hai bức ảnh."], ["他有兩個姐姐。", "Tā yǒu liǎng ge jiějie.", "Anh ấy có hai người chị gái."]]],
            ["Vị trí của phó từ 都 (đều)", "Chủ ngữ số nhiều + 都 + Động từ / Tính từ", "A1", "Phó từ 都 luôn đứng SAU chủ ngữ và TRƯỚC động từ. Không bao giờ đặt 都 ở đầu câu.", [["他們都是臺灣人。", "Tāmen dōu shì Táiwānrén.", "Họ đều là người Đài Loan."], ["我和妹妹都喜歡看書。", "Wǒ hé mèimei dōu xǐhuān kànshū.", "Tôi và em gái đều thích đọc sách."]]]
          ],
          "dd1",
          2
        )
      },
      {
        num: 3,
        titleZh: "週末做什麼？",
        titleVi: "Cuối tuần làm gì?",
        topic: "Thể thao, sở thích cuối tuần, hẹn xem phim & ăn tối",
        vocab: v(
          [
            ["週末", "zhōumò", "CHU MẠT", "Danh từ", "Cuối tuần", "A1", "這個週末你做什麼？", "Zhège zhōumò nǐ zuò shénme?", "Cuối tuần này bạn làm gì?"],
            ["常", "cháng", "THƯỜNG", "Phó từ", "Thường, hay", "A1", "我週末常去運動。", "Wǒ zhōumò cháng qù yùndòng.", "Cuối tuần tôi thường đi tập thể thao."],
            ["聽音樂", "tīng yīnyuè", "THÍNH ÂM NHẠC", "Động-Tân", "Nghe nhạc", "A1", "我喜歡在家聽音樂。", "Wǒ xǐhuān zài jiā tīng yīnyuè.", "Tôi thích ở nhà nghe nhạc."],
            ["運動", "yùndòng", "VẬN ĐỘNG", "Động/Danh", "Tập thể thao, vận động", "A1", "你常做什麼運動？", "Nǐ cháng zuò shénme yùndòng?", "Bạn thường chơi môn thể thao gì?"],
            ["打網球", "dǎ wǎngqiú", "ĐẢ VÕNG CẦU", "Động-Tân", "Đánh quần vợt (tennis)", "A1", "他常跟朋友打網球。", "Tā cháng gēn péngyou dǎ wǎngqiú.", "Anh ấy thường đánh tennis với bạn."],
            ["打籃球", "dǎ lánqiú", "ĐẢ LAM CẦU", "Động-Tân", "Chơi bóng rổ", "A1", "我們下午去打籃球吧！", "Wǒmen xiàwǔ qù dǎ lánqiú ba!", "Chiều nay chúng mình đi chơi bóng rổ nhé!"],
            ["踢足球", "tī zúqiú", "THÍCH TÚC CẦU", "Động-Tân", "Đá bóng", "A1", "我覺得踢足球很好玩。", "Wǒ juéde tī zúqiú hěn hǎowán.", "Tôi thấy đá bóng rất vui."],
            ["游泳", "yóuyǒng", "DU VỊNH", "Động từ ly hợp", "Bơi lội", "A1", "明天早上我們去游泳。", "Míngtiān zǎoshang wǒmen qù yóuyǒng.", "Sáng mai chúng mình đi bơi."],
            ["看電影", "kàn diànyǐng", "KHÁN ĐIỆN ẢNH", "Động-Tân", "Xem phim", "A1", "今天晚上去看電影好不好？", "Jīntiān wǎnshàng qù kàn diànyǐng hǎo bu hǎo?", "Tối nay đi xem phim có được không?"],
            ["還是", "háishì", "HOÀN THỊ", "Liên từ", "Hay là (câu hỏi lựa chọn)", "A1", "你想看臺灣電影還是美國電影？", "Nǐ xiǎng kàn Táiwān diànyǐng háishì Měiguó diànyǐng?", "Bạn muốn xem phim Đài Loan hay phim Mỹ?"],
            ["一起", "yìqǐ", "NHẤT KHỞI", "Phó từ", "Cùng nhau", "A1", "我們一起吃晚飯吧！", "Wǒmen yìqǐ chī wǎnfàn ba!", "Chúng mình cùng ăn tối nhé!"],
            ["覺得", "juéde", "GIÁC ĐẮC", "Động từ", "Cảm thấy, cho rằng", "A1", "我覺得看電影可以學中文。", "Wǒ juéde kàn diànyǐng kěyǐ xué Zhōngwén.", "Tôi thấy xem phim có thể học tiếng Trung."],
            ["好玩", "hǎowán", "HẢO NGOẠN", "Tính từ", "Vui, thú vị", "A1", "臺灣的夜市很好玩。", "Táiwān de yèshì hěn hǎowán.", "Chợ đêm Đài Loan rất vui."],
            ["怎麼樣", "zěnmeyàng", "CHẨM MA DẠNG", "Đại từ nghi vấn", "Như thế nào?", "A1", "明天去打網球，怎麼樣？", "Míngtiān qù dǎ wǎngqiú, zěnmeyàng?", "Ngày mai đi đánh tennis, thấy sao?"]
          ],
          "dd1",
          3
        ),
        dialogue: d([
          ["馬安同", "M", "如玉，這個週末妳常做什麼？", "Rúyù, zhège zhōumò nǐ cháng zuò shénme?", "Như Ngọc, cuối tuần bạn thường làm gì?"],
          ["白如玉", "F", "我週末喜歡聽音樂、游泳，也常跟朋友去看電影。你呢？", "Wǒ zhōumò xǐhuān tīng yīnyuè, yóuyǒng, yě cháng gēn péngyou qù kàn diànyǐng. Nǐ ne?", "Cuối tuần mình thích nghe nhạc, đi bơi và cũng thường đi xem phim với bạn. Còn bạn?"],
          ["馬安同", "M", "我喜歡運動，常打籃球、踢足球。我覺得運動很好玩。", "Wǒ xǐhuān yùndòng, cháng dǎ lánqiú, tī zúqiú. Wǒ juéde yùndòng hěn hǎowán.", "Mình thích thể thao, thường chơi bóng rổ và đá bóng. Mình thấy thể thao rất vui."],
          ["白如玉", "F", "今天晚上我們一起去看電影，好不好？", "Jīntiān wǎnshàng wǒmen yìqǐ qù kàn diànyǐng, hǎo bu hǎo?", "Tối nay chúng mình cùng đi xem phim có được không?"],
          ["馬安同", "M", "好啊！妳想看臺灣電影還是美國電影？", "Hǎo a! Nǐ xiǎng kàn Táiwān diànyǐng háishì Měiguó diànyǐng?", "Được thôi! Bạn muốn xem phim Đài Loan hay phim Mỹ?"],
          ["白如玉", "F", "我們看臺灣電影吧！看臺灣電影可以學中文，看完再一起吃晚飯。", "Wǒmen kàn Táiwān diànyǐng ba! Kàn Táiwān diànyǐng kěyǐ xué Zhōngwén, kàn wán zài yìqǐ chī wǎnfàn.", "Chúng mình xem phim Đài Loan đi! Xem phim Đài Loan có thể học tiếng Trung, xem xong lại đi ăn tối cùng nhau."]
        ]),
        questions: q([
          ["白如玉為什麼想看臺灣電影？", "Tại sao Bạch Như Ngọc muốn xem phim Đài Loan?", ["因為可以學中文", "因為比較便宜", "因為她不喜歡美國電影", "因為不用買票"], 0, "Cô ấy nói: 「看臺灣電影可以學中文」."],
          ["他們看完電影以後要做什麼？", "Sau khi xem phim xong họ sẽ làm gì?", ["一起吃晚飯", "去打籃球", "去游泳", "回家看書"], 0, "Câu cuối hội thoại: 「看完再一起吃晚飯」."]
        ]),
        grammar: g(
          [
            ["Câu hỏi lựa chọn A 還是 B", "Chủ ngữ + Động từ + A + 還是 + B？", "A1", "Dùng 還是 trong câu hỏi lựa chọn (không thêm 嗎 ở cuối câu).", [["你想喝茶還是咖啡？", "Nǐ xiǎng hē chá háishì kāfēi?", "Bạn muốn uống trà hay cà phê?"], ["你常打網球還是打籃球？", "Nǐ cháng dǎ wǎngqiú háishì dǎ lánqiú?", "Bạn thường đánh tennis hay chơi bóng rổ?"]]],
            ["Trạng ngữ thời gian & Cùng ai làm gì", "Chủ ngữ + Thời gian + 跟 ai + 一起 + Động từ", "A1", "Thời gian và cụm giới từ '跟...' luôn đặt TRƯỚC động từ chính.", [["我週末常跟朋友一起去運動。", "Wǒ zhōumò cháng gēn péngyou yìqǐ qù yùndòng.", "Cuối tuần tôi thường cùng bạn đi tập thể thao."], ["今天晚上我們一起吃臺灣菜吧！", "Jīntiān wǎnshàng wǒmen yìqǐ chī Táiwāncài ba!", "Tối nay chúng ta cùng ăn món Đài Loan nhé!"]]]
          ],
          "dd1",
          3
        )
      },
      {
        num: 4,
        titleZh: "請問一共多少錢？",
        titleVi: "Xin hỏi tổng cộng bao nhiêu tiền?",
        topic: "Mua đồ tại cửa hàng tiện lợi & mua điện thoại di động",
        vocab: v(
          [
            ["一共", "yígòng", "NHẤT CỘNG", "Phó từ", "Tổng cộng", "A1", "請問一共多少錢？", "Qǐngwèn yígòng duōshǎo qián?", "Xin hỏi tổng cộng bao nhiêu tiền?"],
            ["多少錢", "duōshǎo qián", "ĐA THIỂU TIỀN", "Cụm nghi vấn", "Bao nhiêu tiền", "A1", "這杯咖啡多少錢？", "Zhè bēi kāfēi duōshǎo qián?", "Ly cà phê này bao nhiêu tiền?"],
            ["老闆", "lǎobǎn", "LÃO BẢN", "Danh từ", "Ông/bà chủ", "A1", "老闆，我要買兩個包子。", "Lǎobǎn, wǒ yào mǎi liǎng ge bāozi.", "Ông chủ ơi, tôi muốn mua hai cái bánh bao."],
            ["杯", "bēi", "BÔI", "Lượng từ", "Cốc, ly", "A1", "我要一杯大杯熱咖啡。", "Wǒ yào yì bēi dàbēi rè kāfēi.", "Tôi muốn một ly cà phê nóng cỡ lớn."],
            ["包子", "bāozi", "BAO TỬ", "Danh từ", "Bánh bao", "A1", "請幫我微波兩個包子。", "Qǐng bāng wǒ wēibō liǎng ge bāozi.", "Làm ơn quay lò vi sóng giúp tôi hai cái bánh bao."],
            ["幫", "bāng", "BANG", "Giới/Động từ", "Giúp, hộ", "A1", "你可以幫我嗎？", "Nǐ kěyǐ bāng wǒ ma?", "Bạn có thể giúp tôi không?"],
            ["微波", "wēibō", "VI BA", "Động từ", "Quay lò vi sóng", "A1", "這個包子要微波嗎？", "Zhège bāozi yào wēibō ma?", "Cái bánh bao này có cần quay vi sóng không?"],
            ["外帶", "wàidài", "NGOẠI ĐỚI", "Động từ", "Mang đi (take away)", "A1", "請問外帶還是內用？", "Qǐngwèn wàidài háishì nèiyòng?", "Xin hỏi mang đi hay dùng tại chỗ?"],
            ["內用", "nèiyòng", "NỘI DỤNG", "Động từ", "Dùng tại chỗ", "A1", "我們要內用，謝謝。", "Wǒmen yào nèiyòng, xièxie.", "Chúng tôi dùng tại chỗ, cảm ơn."],
            ["塊", "kuài", "KHỐI", "Lượng từ", "Đồng, Đài tệ (NTD)", "A1", "一共一百二十塊。", "Yígòng yìbǎi èrshí kuài.", "Tổng cộng 120 tệ."],
            ["手機", "shǒujī", "THỦ CƠ", "Danh từ", "Điện thoại di động", "A1", "我想買一支新手機。", "Wǒ xiǎng mǎi yì zhī xīn shǒujī.", "Tôi muốn mua một chiếc điện thoại mới."],
            ["太...了", "tài ... le", "THÁI ... LIỄU", "Cấu trúc", "Quá ... rồi!", "A1", "這支手機太貴了！", "Zhè zhī shǒujī tài guì le!", "Chiếc điện thoại này đắt quá rồi!"],
            ["便宜", "piányi", "TIỆN NGHI", "Tính từ", "Rẻ", "A1", "那種手機比較便宜。", "Nà zhǒng shǒujī bǐjiào piányi.", "Loại điện thoại đó rẻ hơn."],
            ["上網", "shàngwǎng", "THƯỢNG VÕNG", "Động-Tân", "Lên mạng, vào internet", "A1", "這支手機能照相也能上網。", "Zhè zhī shǒujī néng zhàoxiàng yě néng shàngwǎng.", "Chiếc điện thoại này vừa chụp ảnh vừa lên mạng được."]
          ],
          "dd1",
          4
        ),
        dialogue: d([
          ["店員", "F", "歡迎光臨！請問要買什麼？", "Huānyíng guānglín! Qǐngwèn yào mǎi shénme?", "Chào mừng quý khách! Xin hỏi quý khách muốn mua gì?"],
          ["陳月美", "F", "我要一杯中杯熱咖啡和兩個包子，請幫我微波。", "Wǒ yào yì bēi zhōngbēi rè kāfēi hé liǎng ge bāozi, qǐng bāng wǒ wēibō.", "Cho tôi một ly cà phê nóng cỡ vừa và hai cái bánh bao, làm ơn quay lò vi sóng giúp tôi."],
          ["店員", "F", "好的，請問內用還是外帶？", "Hǎo de, qǐngwèn nèiyòng háishì wàidài?", "Vâng ạ, xin hỏi dùng tại chỗ hay mang đi?"],
          ["陳月美", "F", "外帶。請問一共多少錢？", "Wàidài. Qǐngwèn yígòng duōshǎo qián?", "Mang đi ạ. Xin hỏi tổng cộng bao nhiêu tiền?"],
          ["店員", "F", "咖啡四十五塊，兩個包子五十塊，一共九十五塊。", "Kāfēi sìshíwǔ kuài, liǎng ge bāozi wǔshí kuài, yígòng jiǔshíwǔ kuài.", "Cà phê 45 tệ, hai cái bánh bao 50 tệ, tổng cộng 95 tệ."],
          ["陳月美", "F", "給你一百塊。謝謝！", "Gěi nǐ yìbǎi kuài. Xièxie!", "Gửi bạn 100 tệ. Cảm ơn nhé!"]
        ]),
        questions: q([
          ["陳月美買的東西一共多少錢？", "Đồ Trần Nguyệt Mỹ mua tổng cộng bao nhiêu tiền?", ["九十五塊", "四十五塊", "五十塊", "一百塊"], 0, "Cà phê 45 tệ + 2 bánh bao 50 tệ = 95 tệ (九十五塊)."],
          ["陳月美要內用還是外帶？", "Cô ấy dùng tại chỗ hay mang đi?", ["外帶", "內用", "還沒決定", "不買了"], 0, "Cô ấy trả lời rõ: 「外帶。」"]
        ]),
        grammar: g(
          [
            ["Cấu trúc cảm thán 太 + Tính từ + 了", "Chủ ngữ + 太 + Tính từ + 了！", "A1", "Nhấn mạnh mức độ quá mức (quá đắt, quá ngon). Phủ định là 不太 + Tính từ (không có 了).", [["這支手機太貴了！", "Zhè zhī shǒujī tài guì le!", "Chiếc điện thoại này đắt quá rồi!"], ["這家店的咖啡不太貴。", "Zhè jiā diàn de kāfēi bú tài guì.", "Cà phê của quán này không đắt lắm."]]],
            ["Giới từ 幫 (làm giúp ai việc gì)", "Chủ ngữ + 幫 + Tân ngữ (người) + Động từ", "A1", "Diễn tả hành động làm hộ hoặc nhờ ai đó làm giúp.", [["請幫我微波這個包子。", "Qǐng bāng wǒ wēibō zhège bāozi.", "Làm ơn quay lò vi sóng giúp tôi chiếc bánh bao này."], ["我幫你買一杯茶。", "Wǒ bāng nǐ mǎi yì bēi chá.", "Tôi mua giúp bạn một ly trà."]]]
          ],
          "dd1",
          4
        )
      },
      {
        num: 5,
        titleZh: "牛肉麵真好吃",
        titleVi: "Mì bò thật là ngon",
        topic: "Ẩm thực Đài Loan, gọi món tại quán ăn, hương vị cay/mặn/ngọt",
        vocab: v(
          [
            ["牛肉麵", "niúròumiàn", "NGƯU NHỤC MIẾN", "Danh từ", "Mì bò (đặc sản Đài Loan)", "A1", "這家店的牛肉麵真好吃！", "Zhè jiā diàn de niúròumiàn zhēn hǎochī!", "Mì bò quán này ngon thật đấy!"],
            ["點菜", "diǎncài", "ĐIỂM THÁI", "Động-Tân", "Gọi món ăn", "A1", "請問現在可以點菜嗎？", "Qǐngwèn xiànzài kěyǐ diǎncài ma?", "Xin hỏi bây giờ có thể gọi món được chưa?"],
            ["菜單", "càidān", "THÁI ĐƠN", "Danh từ", "Thực đơn (menu)", "A1", "請給我菜單。", "Qǐng gěi wǒ càidān.", "Làm ơn đưa cho tôi thực đơn."],
            ["碗", "wǎn", "OẢN", "Lượng từ", "Bát, tô", "A1", "我們要兩碗牛肉麵。", "Wǒmen yào liǎng wǎn niúròumiàn.", "Chúng tôi lấy hai tô mì bò."],
            ["盤", "pán", "BÀN", "Lượng từ", "Đĩa (thức ăn)", "A1", "再來一盤青菜。", "Zài lái yì pán qīngcài.", "Thêm một đĩa rau xanh nữa."],
            ["辣", "là", "LẠT", "Tính từ", "Cay", "A1", "這碗麵有一點辣。", "Zhè wǎn miàn yǒu yìdiǎn là.", "Tô mì này hơi cay một chút."],
            ["甜", "tián", "ĐIỀM", "Tính từ", "Ngọt", "A1", "臺灣菜有一點甜。", "Táiwāncài yǒu yìdiǎn tián.", "Món Đài Loan hơi ngọt một chút."],
            ["小籠包", "xiǎolóngbāo", "TIỂU LUNG BAO", "Danh từ", "Bánh bao Tiểu Long Bao", "A1", "小籠包非常有名。", "Xiǎolóngbāo fēicháng yǒumíng.", "Tiểu Long Bao vô cùng nổi tiếng."],
            ["有名", "yǒumíng", "HỮU DANH", "Tính từ", "Nổi tiếng", "A1", "這家餐廳很有名。", "Zhè jiā cāntīng hěn yǒumíng.", "Nhà hàng này rất nổi tiếng."],
            ["好吃", "hǎochī", "HẢO NGẬT", "Tính từ", "Ngon (đồ ăn)", "A1", "這盤青菜很好吃。", "Zhè pán qīngcài hěn hǎochī.", "Đĩa rau xanh này rất ngon."]
          ],
          "dd1",
          5
        ),
        dialogue: d([
          ["王開文", "M", "這家餐廳在臺北非常有名，我們進去點菜吧！", "Zhè jiā cāntīng zài Táiběi fēicháng yǒumíng, wǒmen jìnqù diǎncài ba!", "Nhà hàng này ở Đài Bắc vô cùng nổi tiếng, chúng ta vào gọi món thôi!"],
          ["陳月美", "F", "好啊！看看菜單，這裡有牛肉麵和小籠包。", "Hǎo a! Kànkan càidān, zhèlǐ yǒu niúròumiàn hé xiǎolóngbāo.", "Được đấy! Xem thực đơn nào, ở đây có mì bò và tiểu long bao."],
          ["王開文", "M", "老闆，我們要兩碗牛肉麵、一籠小籠包和一盤青菜。", "Lǎobǎn, wǒmen yào liǎng wǎn niúròumiàn, yì lóng xiǎolóngbāo hé yì pán qīngcài.", "Ông chủ ơi, cho chúng tôi 2 tô mì bò, 1 xửng tiểu long bao và 1 đĩa rau xanh."],
          ["陳月美", "F", "請問牛肉麵辣不辣？我不太敢吃辣。", "Qǐngwèn niúròumiàn là bu là? Wǒ bú tài gǎn chī là.", "Xin hỏi mì bò có cay không? Tôi không ăn được cay lắm."],
          ["王開文", "M", "一碗不辣，一碗有一點辣，謝謝老闆！", "Yì wǎn bú là, yì wǎn yǒu yìdiǎn là, xièxie lǎobǎn!", "Một tô không cay, một tô hơi cay một chút, cảm ơn ông chủ!"]
        ]),
        questions: q([
          ["他們點了幾碗牛肉麵？", "Họ đã gọi mấy tô mì bò?", ["兩碗", "一碗", "三碗", "四碗"], 0, "Vương Khai Văn gọi 「兩碗牛肉麵」."],
          ["陳月美吃不吃辣？", "Trần Nguyệt Mỹ có ăn cay không?", ["她不太敢吃辣", "她最喜歡很辣的麵", "她只吃甜的", "她不吃麵"], 0, "Cô ấy nói: 「我不太敢吃辣。」"]
        ]),
        grammar: g(
          [
            ["Phó từ 有一點 (hơi... một chút)", "Chủ ngữ + 有一點 + Tính từ (mang sắc thái không vừa ý)", "A1", "有一點 đứng TRƯỚC tính từ, thường dùng để phàn nàn nhẹ (hơi đắt, hơi cay, hơi lạnh).", [["這碗麵有一點辣。", "Zhè wǎn miàn yǒu yìdiǎn là.", "Tô mì này hơi cay một chút."], ["這支手機有一點貴。", "Zhè zhī shǒujī yǒu yìdiǎn guì.", "Chiếc điện thoại này hơi đắt một chút."]]],
            ["Phó từ 真 (thật là)", "Chủ ngữ + 真 + Tính từ！", "A1", "Dùng trong câu cảm thán thể hiện sự khen ngợi hoặc bất ngờ chân thành.", [["牛肉麵真好吃！", "Niúròumiàn zhēn hǎochī!", "Mì bò ngon thật đấy!"], ["這裡的風景真美！", "Zhèlǐ de fēngjǐng zhēn měi!", "Phong cảnh ở đây đẹp thật!"]]]
          ],
          "dd1",
          5
        )
      },
      {
        num: 6,
        titleZh: "他們學校在山上",
        titleVi: "Trường học của họ ở trên núi",
        topic: "Vị trí phương hướng (上/下/前/後/旁邊/對面) & miêu tả địa điểm",
        vocab: v(
          [
            ["學校", "xuéxiào", "HỌC HIỆU", "Danh từ", "Trường học", "A1", "他們學校在陽明山上。", "Tāmen xuéxiào zài Yángmíngshān shàng.", "Trường họ ở trên núi Dương Minh."],
            ["山上", "shānshàng", "SƠN THƯỢNG", "Phương vị", "Trên núi", "A1", "山上的風景很漂亮。", "Shānshàng de fēngjǐng hěn piàoliang.", "Phong cảnh trên núi rất đẹp."],
            ["前面", "qiánmiàn", "TIỀN DIỆN", "Phương vị", "Phía trước", "A1", "圖書館在餐廳前面。", "Túshūguǎn zài cāntīng qiánmiàn.", "Thư viện ở phía trước nhà ăn."],
            ["後面", "hòumiàn", "HẬU DIỆN", "Phương vị", "Phía sau", "A1", "學校後面有一個公園。", "Xuéxiào hòumiàn yǒu yí ge gōngyuán.", "Phía sau trường có một công viên."],
            ["旁邊", "pángbiān", "BÀNG BIÊN", "Phương vị", "Bên cạnh", "A1", "捷運站旁邊有便利商店。", "Jiéyùnzhàn pángbiān yǒu biànlì shāngdiàn.", "Bên cạnh ga MRT có cửa hàng tiện lợi."],
            ["對面", "duìmiàn", "ĐỐI DIỆN", "Phương vị", "Đối diện", "A1", "銀行在郵局對面。", "Yínháng zài yóujú duìmiàn.", "Ngân hàng ở đối diện bưu điện."],
            ["風景", "fēngjǐng", "PHONG CẢNH", "Danh từ", "Phong cảnh", "A1", "臺灣的風景非常美。", "Táiwān de fēngjǐng fēicháng měi.", "Phong cảnh Đài Loan vô cùng đẹp."],
            ["圖書館", "túshūguǎn", "ĐỒ THƯ QUÁN", "Danh từ", "Thư viện", "A1", "我常去圖書館看書。", "Wǒ cháng qù túshūguǎn kànshū.", "Tôi thường đến thư viện đọc sách."],
            ["樓", "lóu", "LÂU", "Danh từ", "Tầng, tòa lầu", "A1", "教室在三樓。", "Jiàoshì zài sānlóu.", "Phòng học ở tầng 3."],
            ["離", "lí", "LY", "Giới từ", "Cách (khoảng cách)", "A1", "我家離學校很近。", "Wǒ jiā lí xuéxiào hěn jìn.", "Nhà tôi cách trường rất gần."]
          ],
          "dd1",
          6
        ),
        dialogue: d([
          ["林愛麗", "F", "請問你的學校在哪裡？離市區遠不遠？", "Qǐngwèn nǐ de xuéxiào zài nǎlǐ? Lí shìqū yuǎn bu yuǎn?", "Xin hỏi trường bạn ở đâu? Cách trung tâm thành phố có xa không?"],
          ["王開文", "M", "我們學校在山上，離市區有一點遠，可是風景非常漂亮！", "Wǒmen xuéxiào zài shānshàng, lí shìqū yǒu yìdiǎn yuǎn, kěshì fēngjǐng fēicháng piàoliang!", "Trường mình ở trên núi, cách trung tâm hơi xa một chút nhưng phong cảnh cực kỳ đẹp!"],
          ["林愛麗", "F", "學校附近有餐廳和圖書館嗎？", "Xuéxiào fùjìn yǒu cāntīng hé túshūguǎn ma?", "Gần trường có quán ăn và thư viện không?"],
          ["王開文", "M", "有！圖書館在教室後面，咖啡店在圖書館旁邊，學生餐廳在對面。", "Yǒu! Túshūguǎn zài jiàoshì hòumiàn, kāfēidiàn zài túshūguǎn pángbiān, xuéshēng cāntīng zài duìmiàn.", "Có chứ! Thư viện ở phía sau lớp học, quán cà phê ở bên cạnh thư viện, căn tin sinh viên ở đối diện."]
        ]),
        questions: q([
          ["咖啡店在哪裡？", "Quán cà phê ở đâu?", ["在圖書館旁邊", "在教室前面", "在公園裡面", "在三樓"], 0, "Khai Văn nói: 「咖啡店在圖書館旁邊」."],
          ["王開文的學校有什麼特色？", "Trường của Vương Khai Văn có đặc điểm gì?", ["在山上，風景很漂亮", "在市區裡面", "沒有餐廳", "離公園很遠"], 0, "Trường ở trên núi và phong cảnh rất đẹp."]
        ]),
        grammar: g(
          [
            ["Câu chỉ vị trí với 在 và 有", "A 在 B + Phương vị / B + Phương vị + 有 + A", "A1", "Dùng 在 khi chủ ngữ A đã xác định; dùng 有 khi giới thiệu sự tồn tại của vật mới ở vị trí B.", [["圖書館在咖啡店旁邊。", "Túshūguǎn zài kāfēidiàn pángbiān.", "Thư viện ở bên cạnh quán cà phê."], ["學校前面有一個公園。", "Xuéxiào qiánmiàn yǒu yí ge gōngyuán.", "Phía trước trường có một công viên."]]],
            ["Khoảng cách với giới từ 離", "A 離 B + 很近 / 很遠 / 不遠", "A1", "Diễn tả khoảng cách từ địa điểm A đến địa điểm B.", [["我家離捷運站很近。", "Wǒ jiā lí jiéyùnzhàn hěn jìn.", "Nhà tôi cách ga MRT rất gần."], ["學校離市區有一點遠。", "Xuéxiào lí shìqū yǒu yìdiǎn yuǎn.", "Trường học cách trung tâm hơi xa."]]]
          ],
          "dd1",
          6
        )
      },
      {
        num: 7,
        titleZh: "早上九點去KTV",
        titleVi: "Chín giờ sáng đi KTV",
        topic: "Cách nói giờ giấc, lịch trình hàng ngày & văn hóa hát KTV Đài Loan",
        vocab: v(
          [
            ["點", "diǎn", "ĐIỂM", "Lượng từ", "Giờ", "A1", "現在幾點？— 早上九點。", "Xiànzài jǐ diǎn? — Zǎoshang jiǔ diǎn.", "Bây giờ mấy giờ? — 9 giờ sáng."],
            ["分", "fēn", "PHÂN", "Lượng từ", "Phút", "A1", "八點十五分上課。", "Bā diǎn shíwǔ fēn shàngkè.", "8 giờ 15 phút vào học."],
            ["半", "bàn", "BÁN", "Số từ", "Rưỡi, một nửa", "A1", "下午兩點半見面。", "Xiàwǔ liǎng diǎn bàn jiànmiàn.", "2 giờ rưỡi chiều gặp nhau."],
            ["唱歌", "chànggē", "XƯỚNG CA", "Động-Tân", "Ca hát", "A1", "臺灣人很喜歡去KTV唱歌。", "Táiwānrén hěn xǐhuān qù KTV chànggē.", "Người Đài Loan rất thích đi KTV hát."],
            ["上課", "shàngkè", "THƯỢNG KHÓA", "Động-Tân", "Lên lớp, đi học", "A1", "我每天早上八點上課。", "Wǒ měitiān zǎoshang bā diǎn shàngkè.", "Mỗi sáng 8 giờ tôi lên lớp."],
            ["下課", "xiàkè", "HẠ KHÓA", "Động-Tân", "Tan học", "A1", "中午十二點下課。", "Zhōngwǔ shí'èr diǎn xiàkè.", "12 giờ trưa tan học."],
            ["從...到...", "cóng ... dào ...", "TÙNG ... ĐÁO ...", "Cấu trúc", "Từ ... đến ...", "A1", "我從九點到十二點有課。", "Wǒ cóng jiǔ diǎn dào shí'èr diǎn yǒu kè.", "Tôi có tiết từ 9 giờ đến 12 giờ."],
            ["見面", "jiànmiàn", "KIẾN DIỆN", "Động-Tân", "Gặp mặt", "A1", "我們在哪裡見面？", "Wǒmen zài nǎlǐ jiànmiàn?", "Chúng ta gặp nhau ở đâu?"],
            ["先...再...", "xiān ... zài ...", "TIÊN ... TÁI ...", "Cấu trúc", "Trước tiên... rồi mới...", "A1", "我們先吃午飯，再去唱歌。", "Wǒmen xiān chī wǔfàn, zài qù chànggē.", "Chúng mình ăn trưa trước rồi mới đi hát."],
            ["有空", "yǒukòng", "HỮU KHÔNG", "Động-Tân", "Có thời gian rảnh", "A1", "你明天下午有空嗎？", "Nǐ míngtiān xiàwǔ yǒukòng ma?", "Chiều mai bạn có rảnh không?"]
          ],
          "dd1",
          7
        ),
        dialogue: d([
          ["張怡君", "F", "明華，你星期六早上有空嗎？我們去KTV唱歌吧！", "Mínghuá, nǐ xīngqīliù zǎoshang yǒukòng ma? Wǒmen qù KTV chànggē ba!", "Minh Hoa, sáng thứ Bảy bạn có rảnh không? Chúng mình đi KTV hát nhé!"],
          ["李明華", "M", "早上九點去唱歌？那麼早！", "Zǎoshang jiǔ diǎn qù chànggē? Nàme zǎo!", "9 giờ sáng đi hát à? Sớm thế sao!"],
          ["張怡君", "F", "對啊！臺灣的KTV早上比較便宜，從九點到十二點只要兩百塊。", "Duì a! Táiwān de KTV zǎoshang bǐjiào piányi, cóng jiǔ diǎn dào shí'èr diǎn zhǐ yào liǎngbǎi kuài.", "Đúng rồi! KTV ở Đài Loan buổi sáng rẻ hơn, từ 9 giờ đến 12 giờ chỉ tốn 200 tệ thôi."],
          ["李明華", "M", "太好了！我們先去唱歌，中午十二點半再一起吃牛肉麵！", "Tài hǎo le! Wǒmen xiān qù chànggē, zhōngwǔ shí'èr diǎn bàn zài yìqǐ chī niúròumiàn!", "Tuyệt quá! Mình đi hát trước, 12 giờ rưỡi trưa lại cùng đi ăn mì bò nhé!"]
        ]),
        questions: q([
          ["為什麼他們早上九點去KTV？", "Tại sao họ đi KTV lúc 9 giờ sáng?", ["因為早上比較便宜", "因為晚上沒有開", "因為下午要考試", "因為早上人最多"], 0, "Di Quân giải thích: 「臺灣的KTV早上比較便宜」."],
          ["他們十二點半要做什麼？", "12 giờ rưỡi họ sẽ làm gì?", ["一起吃牛肉麵", "去上課", "回家睡覺", "去圖書館"], 0, "Minh Hoa đề nghị: 「中午十二點半再一起吃牛肉麵！」"]
        ]),
        grammar: g(
          [
            ["Cấu trúc trình tự 先...再...", "Chủ ngữ + 先 + V1，再 + V2", "A1", "Diễn tả hai hành động xảy ra nối tiếp nhau trong tương lai hoặc thói quen.", [["我先吃早餐，再去學校。", "Wǒ xiān chī zǎocān, zài qù xuéxiào.", "Tôi ăn sáng trước rồi mới đến trường."], ["我們先看電影，再喝咖啡。", "Wǒmen xiān kàn diànyǐng, zài hē kāfēi.", "Chúng mình xem phim trước rồi uống cà phê."]]],
            ["Khoảng thời gian 從 A 到 B", "從 + Thời điểm A + 到 + Thời điểm B", "A1", "Biểu thị mốc bắt đầu và kết thúc của thời gian hoặc không gian.", [["我從早上九點到十二點上課。", "Wǒ cóng zǎoshang jiǔ diǎn dào shí'èr diǎn shàngkè.", "Tôi học từ 9 giờ sáng đến 12 giờ trưa."]]]
          ],
          "dd1",
          7
        )
      },
      {
        num: 8,
        titleZh: "坐火車去臺南",
        titleVi: "Đi tàu hỏa đến Đài Nam",
        topic: "Phương tiện giao thông Đài Loan (高鐵, 火車, 捷運, 公車, 騎機車)",
        vocab: v(
          [
            ["火車", "huǒchē", "HỎA XA", "Danh từ", "Tàu hỏa", "A1", "我坐火車去臺南玩。", "Wǒ zuò huǒchē qù Táinán wán.", "Tôi đi tàu hỏa đến Đài Nam chơi."],
            ["高鐵", "gāotiě", "CAO THIẾT", "Danh từ", "Tàu cao tốc Đài Loan (THSR)", "A1", "坐高鐵到臺南只要一個半小時。", "Zuò gāotiě dào Táinán zhǐ yào yí ge bàn xiǎoshí.", "Đi tàu cao tốc đến Đài Nam chỉ mất 1 tiếng rưỡi."],
            ["捷運", "jiéyùn", "TIỆP VẬN", "Danh từ", "Tàu điện ngầm MRT (Đài Loan)", "A1", "臺北的捷運很方便。", "Táiběi de jiéyùn hěn fāngbiàn.", "Tàu điện ngầm Đài Bắc rất tiện lợi."],
            ["公車", "gōngchē", "CÔNG XA", "Danh từ", "Xe buýt", "A1", "我每天坐公車上學。", "Wǒ měitiān zuò gōngchē shàngxué.", "Mỗi ngày tôi đi xe buýt đến trường."],
            ["騎", "qí", "KỴ", "Động từ", "Lái, cưỡi (xe máy, xe đạp)", "A1", "臺灣很多人騎機車。", "Táiwān hěn duō rén qí jīchē.", "Ở Đài Loan rất nhiều người đi xe máy."],
            ["方便", "fāngbiàn", "PHƯƠNG TIỆN", "Tính từ", "Tiện lợi, thuận tiện", "A1", "坐高鐵既快又方便。", "Zuò gāotiě jì kuài yòu fāngbiàn.", "Đi tàu cao tốc vừa nhanh vừa tiện."],
            ["快", "kuài", "KHOÁI", "Tính từ", "Nhanh", "A1", "高鐵比火車快很多。", "Gāotiě bǐ huǒchē kuài hěn duō.", "Tàu cao tốc nhanh hơn tàu hỏa nhiều."],
            ["慢", "màn", "MẠN", "Tính từ", "Chậm", "A1", "坐公車有一點慢。", "Zuò gōngchē yǒu yìdiǎn màn.", "Đi xe buýt hơi chậm một chút."],
            ["票", "piào", "PHIẾU", "Danh từ", "Vé (tàu, xe, phim)", "A1", "我已經買了火車票。", "Wǒ yǐjīng mǎi le huǒchēpiào.", "Tôi đã mua vé tàu hỏa rồi."],
            ["小時", "xiǎoshí", "TIỂU THỜI", "Danh từ", "Tiếng đồng hồ, giờ", "A1", "坐火車要四個小時。", "Zuò huǒchē yào sì ge xiǎoshí.", "Đi tàu hỏa mất 4 tiếng đồng hồ."]
          ],
          "dd1",
          8
        ),
        dialogue: d([
          ["馬安同", "M", "你這個週末怎麼去臺南？坐高鐵還是坐火車？", "Nǐ zhège zhōumò zěnme qù Táinán? Zuò gāotiě háishì zuò huǒchē?", "Cuối tuần này bạn đi Đài Nam bằng gì? Đi tàu cao tốc hay tàu hỏa?"],
          ["白如玉", "F", "高鐵最快，可是票有一點貴。我想坐火車去。", "Gāotiě zuì kuài, kěshì piào yǒu yìdiǎn guì. Wǒ xiǎng zuò huǒchē qù.", "Tàu cao tốc nhanh nhất nhưng vé hơi đắt. Mình muốn đi tàu hỏa."],
          ["馬安同", "M", "坐火車到臺南要幾個小時？", "Zuò huǒchē dào Táinán yào jǐ ge xiǎoshí?", "Đi tàu hỏa đến Đài Nam mất mấy tiếng?"],
          ["白如玉", "F", "大概要四個小時，可是可以在車上看風景、吃鐵路便當，也很方便！", "Dàgài yào sì ge xiǎoshí, kěshì kěyǐ zài chēshàng kàn fēngjǐng, chī tiělù biàndāng, yě hěn fāngbiàn!", "Khoảng 4 tiếng, nhưng trên tàu có thể ngắm cảnh, ăn cơm hộp đường sắt, cũng tiện lắm!"]
        ]),
        questions: q([
          ["白如玉為什麼選擇坐火車？", "Tại sao Bạch Như Ngọc chọn đi tàu hỏa?", ["高鐵票有一點貴，而且坐火車可以看風景", "高鐵沒有到臺南", "火車比高鐵快", "她不會坐高鐵"], 0, "Vì vé cao tốc hơi đắt và trên tàu hỏa có thể ngắm cảnh ăn cơm hộp."],
          ["坐火車到臺南大概要多久？", "Đi tàu hỏa tới Đài Nam mất khoảng bao lâu?", ["四個小時", "一個小時", "半個小時", "十個小時"], 0, "Như Ngọc nói: 「大概要四個小時」."]
        ]),
        grammar: g(
          [
            ["Hỏi phương thức di chuyển 怎麼 + 去", "Chủ ngữ + 怎麼 + 去 + Địa điểm？ / 坐 (騎) + Phương tiện + 去", "A1", "Dùng 坐 cho phương tiện ngồi bên trong (高鐵, 捷運, 公車), dùng 騎 cho xe đạp/xe máy (機車, 腳踏車).", [["你怎麼去學校？— 我坐捷運去。", "Nǐ zěnme qù xuéxiào? — Wǒ zuò jiéyùn qù.", "Bạn đến trường bằng gì? — Tôi đi MRT."], ["他每天騎機車上班。", "Tā měitiān qí jīchē shàngbān.", "Anh ấy đi làm bằng xe máy mỗi ngày."]]],
            ["Phó từ 雖然...可是... (Tuy... nhưng...)", "雖然..., 可是...", "A1", "Nối hai mệnh đề tương phản ý nghĩa.", [["高鐵雖然有點貴，可是非常快。", "Gāotiě suīrán yǒudiǎn guì, kěshì fēicháng kuài.", "Tàu cao tốc tuy hơi đắt nhưng vô cùng nhanh."]]]
          ],
          "dd1",
          8
        )
      },
      {
        num: 9,
        titleZh: "放假去哪裡玩？",
        titleVi: "Nghỉ lễ đi đâu chơi?",
        topic: "Du lịch Đài Loan (花蓮, 墾丁, 日月潭), trải nghiệm 過 & kế hoạch",
        vocab: v(
          [
            ["放假", "fàngjià", "PHÓNG GIÁ", "Động-Tân", "Nghỉ lễ, nghỉ hè/đông", "A1", "下個月我們要放假了！", "Xià ge yuè wǒmen yào fàngjià le!", "Tháng sau chúng ta được nghỉ lễ rồi!"],
            ["旅行", "lǚxíng", "LỮ HÀNH", "Động từ", "Du lịch", "A1", "我喜歡跟朋友去旅行。", "Wǒ xǐhuān gēn péngyou qù lǚxíng.", "Tôi thích đi du lịch cùng bạn bè."],
            ["花蓮", "Huālián", "HOA LIÊN", "Danh từ riêng", "Hoa Liên (miền Đông Đài Loan)", "A1", "你去過花蓮嗎？", "Nǐ qù guo Huālián ma?", "Bạn đã từng đi Hoa Liên chưa?"],
            ["旅館", "lǚguǎn", "LỮ QUÁN", "Danh từ", "Khách sạn", "A1", "我們要先訂旅館。", "Wǒmen yào xiān dìng lǚguǎn.", "Chúng ta phải đặt khách sạn trước."],
            ["訂", "dìng", "ĐÍNH", "Động từ", "Đặt trước (vé, phòng)", "A1", "我已經上網訂票了。", "Wǒ yǐjīng shàngwǎng dìngpiào le.", "Tôi đã lên mạng đặt vé rồi."],
            ["海邊", "hǎibiān", "HẢI BIÊN", "Danh từ", "Bờ biển, bãi biển", "A1", "夏天去海邊游泳很舒服。", "Xiàtiān qù hǎibiān yóuyǒng hěn shūfu.", "Mùa hè đi bãi biển bơi rất thoải mái."],
            ["溫泉", "wēnquán", "ÔN TUYỀN", "Danh từ", "Suối nước nóng", "A1", "冬天去北投泡溫泉。", "Dōngtiān qù Běitóu pào wēnquán.", "Mùa đông đi Bắc Đầu tắm suối nước nóng."],
            ["準備", "zhǔnbèi", "CHUẨN BỊ", "Động từ", "Chuẩn bị", "A1", "你準備好行李了嗎？", "Nǐ zhǔnbèi hǎo xínglǐ le ma?", "Bạn đã chuẩn bị xong hành lý chưa?"],
            ["護照", "hùzhào", "HỘ CHIẾU", "Danh từ", "Hộ chiếu", "A1", "出國旅行一定要帶護照。", "Chūguó lǚxíng yídìng yào dài hùzhào.", "Đi du lịch nước ngoài nhất định phải mang hộ chiếu."],
            ["過", "guo", "QUÁ", "Trợ từ động thái", "Đã từng (trải nghiệm)", "A1", "我吃過臺灣的臭豆腐。", "Wǒ chī guo Táiwān de chòudòufu.", "Tôi đã từng ăn đậu phụ thối Đài Loan."]
          ],
          "dd1",
          9
        ),
        dialogue: d([
          ["陳月美", "F", "快要放假了，你計畫去哪裡玩？", "Kuàiyào fàngjià le, nǐ jìhuà qù nǎlǐ wán?", "Sắp nghỉ lễ rồi, bạn dự định đi đâu chơi?"],
          ["王開文", "M", "我還沒去過花蓮，我想去花蓮看海、泡溫泉！", "Wǒ hái méi qù guo Huālián, wǒ xiǎng qù Huālián kànhǎi, pào wēnquán!", "Mình chưa từng đi Hoa Liên, mình muốn đi Hoa Liên ngắm biển và tắm suối nước nóng!"],
          ["陳月美", "F", "花蓮的風景非常美！你訂好火車票和旅館了嗎？", "Huālián de fēngjǐng fēicháng měi! Nǐ dìng hǎo huǒchēpiào hé lǚguǎn le ma?", "Phong cảnh Hoa Liên cực kỳ đẹp! Bạn đã đặt vé tàu và khách sạn chưa?"],
          ["王開文", "M", "旅館訂好了，明天早上我要上網訂火車票。", "Lǚguǎn dìng hǎo le, míngtiān zǎoshang wǒ yào shàngwǎng dìng huǒchēpiào.", "Khách sạn đặt xong rồi, sáng mai mình sẽ lên mạng đặt vé tàu hỏa."]
        ]),
        questions: q([
          ["王開文去過花蓮嗎？", "Vương Khai Văn đã từng đến Hoa Liên chưa?", ["還沒去過", "去過兩次", "每年都去", "他住在花蓮"], 0, "Anh ấy nói: 「我還沒去過花蓮」."],
          ["王開文已經訂好了什麼？", "Vương Khai Văn đã đặt xong thứ gì?", ["旅館", "火車票", "機票", "餐廳"], 0, "Anh ấy nói: 「旅館訂好了，明天早上我要上網訂火車票。」"]
        ]),
        grammar: g(
          [
            ["Trợ từ trải nghiệm 過 (đã từng)", "Chủ ngữ + Động từ + 過 + Tân ngữ / 沒 + Động từ + 過", "A1", "Diễn tả kinh nghiệm từng làm gì trong quá khứ. Phủ định dùng 沒(有) + V + 過.", [["你去過臺南嗎？— 我去過一次。", "Nǐ qù guo Táinán ma? — Wǒ qù guo yí cì.", "Bạn đã từng đi Đài Nam chưa? — Tôi từng đi một lần."], ["我沒吃過臭豆腐。", "Wǒ méi chī guo chòudòufu.", "Tôi chưa từng ăn đậu phụ thối."]]],
            ["Sắp xảy ra 快要...了", "快要 + Động từ / Thời gian + 了", "A1", "Biểu thị sự việc sắp sửa xảy ra trong thời gian rất gần.", [["快要放假了，大家都很開心。", "Kuàiyào fàngjià le, dàjiā dōu hěn kāixīn.", "Sắp nghỉ lễ rồi, mọi người đều rất vui."]]]
          ],
          "dd1",
          9
        )
      },
      {
        num: 10,
        titleZh: "臺灣的水果很好吃",
        titleVi: "Trái cây Đài Loan rất ngon",
        topic: "Hoa quả Đài Loan (芒果, 鳳梨, 西瓜), mua bán cân lạng & so sánh",
        vocab: v(
          [
            ["水果", "shuǐguǒ", "THỦY QUẢ", "Danh từ", "Trái cây, hoa quả", "A1", "臺灣的水果又甜又好吃。", "Táiwān de shuǐguǒ yòu tián yòu hǎochī.", "Trái cây Đài Loan vừa ngọt vừa ngon."],
            ["芒果", "mángguǒ", "MANG QUẢ", "Danh từ", "Xoài", "A1", "夏天的芒果冰超好吃！", "Xiàtiān de mángguǒbīng chāo hǎochī!", "Đá bào xoài mùa hè siêu ngon!"],
            ["鳳梨", "fènglí", "PHƯỢNG LÊ", "Danh từ", "Quả dứa / thơm (từ chuẩn Đài Loan)", "A1", "鳳梨酥是臺灣的名產。", "Fènglísū shì Táiwān de míngchǎn.", "Bánh dứa là đặc sản của Đài Loan."],
            ["西瓜", "xīguā", "TÂY QUA", "Danh từ", "Dưa hấu", "A1", "我想喝一杯西瓜汁。", "Wǒ xiǎng hē yì bēi xīguāzhī.", "Tôi muốn uống một ly nước ép dưa hấu."],
            ["蘋果", "píngguǒ", "BÌNH QUẢ", "Danh từ", "Quả táo", "A1", "這些蘋果怎麼賣？", "Zhèxiē píngguǒ zěnme mài?", "Những quả táo này bán thế nào?"],
            ["市場", "shìchǎng", "THỊ TRƯỜNG", "Danh từ", "Chợ truyền thống", "A1", "傳統市場的水果很新鮮。", "Chuántǒng shìchǎng de shuǐguǒ hěn xīnxiān.", "Trái cây ở chợ truyền thống rất tươi."],
            ["新鮮", "xīnxiān", "TÂN TIÊN", "Tính từ", "Tươi, mới", "A1", "今天的芒果非常新鮮。", "Jīntiān de mángguǒ fēicháng xīnxiān.", "Xoài hôm nay vô cùng tươi."],
            ["斤", "jīn", "CÂN", "Lượng từ", "Cân Đài Loan (600g)", "A1", "芒果一斤多少錢？", "Mángguǒ yì jīn duōshǎo qián?", "Xoài một cân Đài Loan bao nhiêu tiền?"],
            ["算便宜一點", "suàn piányi yìdiǎn", "TOÁN TIỆN NGHI NHẤT ĐIỂM", "Cụm động từ", "Tính rẻ một chút (mặc cả)", "A1", "老闆，算便宜一點吧！", "Lǎobǎn, suàn piányi yìdiǎn ba!", "Ông chủ ơi, tính rẻ chút đi mà!"],
            ["送", "sòng", "TỐNG", "Động từ", "Tặng, biếu", "A1", "買五個送一個。", "Mǎi wǔ ge sòng yí ge.", "Mua 5 tặng 1."]
          ],
          "dd1",
          10
        ),
        dialogue: d([
          ["林愛麗", "F", "老闆，請問這個芒果怎麼賣？", "Lǎobǎn, qǐngwèn zhège mángguǒ zěnme mài?", "Bà chủ ơi, xin hỏi xoài này bán thế nào ạ?"],
          ["老闆娘", "F", "這是臺南的愛文芒果，很新鮮也很甜，一斤八十塊！", "Zhè shì Táinán de Àiwén mángguǒ, hěn xīnxiān yě hěn tián, yì jīn bāshí kuài!", "Đây là xoài Ái Văn Đài Nam, vừa tươi vừa ngọt, một cân 80 tệ!"],
          ["林愛麗", "F", "我買兩斤芒果，再買一顆鳳梨。老闆，算便宜一點吧！", "Wǒ mǎi liǎng jīn mángguǒ, zài mǎi yì kē fènglí. Lǎobǎn, suàn piányi yìdiǎn ba!", "Cháu mua 2 cân xoài, thêm 1 quả dứa. Cô tính rẻ hơn một chút nhé!"],
          ["老闆娘", "F", "好啦！一共兩百塊，再送妳兩根香蕉！", "Hǎo la! Yígòng liǎngbǎi kuài, zài sòng nǐ liǎng gēn xiāngjiāo!", "Được rồi! Tổng cộng 200 tệ, tặng thêm cháu hai quả chuối nữa nhé!"]
        ]),
        questions: q([
          ["芒果一斤多少錢？", "Xoài một cân bao nhiêu tiền?", ["八十塊", "五十塊", "兩百塊", "一百塊"], 0, "Bà chủ báo giá: 「一斤八十塊」."],
          ["老闆娘最後送了愛麗什麼？", "Cuối cùng bà chủ tặng thêm Ái Lệ thứ gì?", ["兩根香蕉", "一顆西瓜", "兩個蘋果", "一杯果汁"], 0, "Câu cuối: 「再送妳兩根香蕉！」"]
        ]),
        grammar: g(
          [
            ["Cấu trúc vừa... vừa... 又 A 又 B", "Chủ ngữ + 又 + Adj1 + 又 + Adj2", "A1", "Miêu tả sự vật đồng thời có 2 đặc điểm (cùng tích cực hoặc cùng tiêu cực).", [["臺灣的水果又甜又便宜。", "Táiwān de shuǐguǒ yòu tián yòu piányi.", "Trái cây Đài Loan vừa ngọt vừa rẻ."], ["這家店又乾淨又舒服。", "Zhè jiā diàn yòu gānjìng yòu shūfu.", "Quán này vừa sạch sẽ vừa thoải mái."]]],
            ["Nhấn mạnh Tính từ + 一點 (hơn một chút)", "Tính từ / Động từ + 一點", "A1", "Đặt 一點 SAU tính từ để đề nghị nhẹ nhàng hoặc so sánh mức độ.", [["老闆，算便宜一點吧！", "Lǎobǎn, suàn piányi yìdiǎn ba!", "Ông chủ ơi, tính rẻ một chút đi!"], ["請說慢一點。", "Qǐng shuō màn yìdiǎn.", "Xin hãy nói chậm một chút."]]]
          ],
          "dd1",
          10
        )
      },
      {
        num: 11,
        titleZh: "我要租房子",
        titleVi: "Tôi muốn thuê nhà",
        topic: "Thuê phòng trọ Đài Loan (套房, 雅房), nội thất, tiền nhà & tiền cọc",
        vocab: v(
          [
            ["租", "zū", "TÔ", "Động từ", "Thuê", "A1", "我想在學校附近租房子。", "Wǒ xiǎng zài xuéxiào fùjìn zū fángzi.", "Tôi muốn thuê nhà gần trường học."],
            ["房東", "fángdōng", "PHÒNG ĐÔNG", "Danh từ", "Chủ nhà trọ", "A1", "房東太太人很好。", "Fángdōng tàitai rén hěn hǎo.", "Bà chủ nhà rất tốt bụng."],
            ["房租", "fángzū", "PHÒNG TÔ", "Danh từ", "Tiền thuê nhà", "A1", "一個月的房租多少錢？", "Yí ge yuè de fángzū duōshǎo qián?", "Tiền thuê nhà một tháng bao nhiêu?"],
            ["套房", "tàofáng", "SÁO PHÒNG", "Danh từ", "Phòng khép kín (có WC riêng)", "A2", "我想租一間安靜的套房。", "Wǒ xiǎng zū yì jiān ānjìng de tàofáng.", "Tôi muốn thuê một phòng khép kín yên tĩnh."],
            ["間", "jiān", "GIAN", "Lượng từ", "Căn, gian (phòng)", "A1", "這間房間有窗戶。", "Zhè jiān fángjiān yǒu chuānghù.", "Căn phòng này có cửa sổ."],
            ["安靜", "ānjìng", "AN TĨNH", "Tính từ", "Yên tĩnh", "A1", "這附近非常安靜。", "Zhè fùjìn fēicháng ānjìng.", "Khu vực gần đây vô cùng yên tĩnh."],
            ["家具", "jiājù", "GIA CỤ", "Danh từ", "Đồ nội thất", "A2", "房間裡有書桌、床等家具。", "Fángjiān lǐ yǒu shūzhuō, chuáng děng jiājù.", "Trong phòng có bàn học, giường và đồ nội thất."],
            ["冷氣", "lěngqì", "LÃNH KHÍ", "Danh từ", "Máy điều hòa / máy lạnh (Đài Loan)", "A1", "臺灣夏天一定要開冷氣。", "Táiwān xiàtiān yídìng yào kāi lěngqì.", "Mùa hè ở Đài Loan nhất định phải bật máy lạnh."],
            ["網路", "wǎnglù", "VÕNG LỘ", "Danh từ", "Mạng Internet (chuẩn Đài Loan)", "A1", "房租包含水電和網路嗎？", "Fángzū bāohán shuǐdiàn hé wǎnglù ma?", "Tiền nhà có bao gồm điện nước và internet không?"],
            ["押金", "yājīn", "ÁP KIM", "Danh từ", "Tiền đặt cọc", "A2", "押金是兩個月的房租。", "Yājīn shì liǎng ge yuè de fángzū.", "Tiền cọc là 2 tháng tiền thuê nhà."]
          ],
          "dd1",
          11
        ),
        dialogue: d([
          ["王開文", "M", "房東太太你好，我想看您出租的套房。", "Fángdōng tàitai nǐ hǎo, wǒ xiǎng kàn nín chūzū de tàofáng.", "Chào bà chủ nhà, cháu muốn xem căn phòng khép kín bà cho thuê ạ."],
          ["房東太太", "F", "請進！這間套房在三樓，很安靜，有冷氣、床、書桌和網路。", "Qǐngjìn! Zhè jiān tàofáng zài sānlóu, hěn ānjìng, yǒu lěngqì, chuáng, shūzhuō hé wǎnglù.", "Mời vào! Phòng khép kín này ở tầng 3, rất yên tĩnh, có máy lạnh, giường, bàn học và mạng internet."],
          ["王開文", "M", "請問一個月房租多少錢？包含水電費嗎？", "Qǐngwèn yí ge yuè fángzū duōshǎo qián? Bāohán shuǐdiànfèi ma?", "Xin hỏi tiền nhà một tháng bao nhiêu? Có bao gồm điện nước không ạ?"],
          ["房東太太", "F", "一個月八千五百塊，包含水費和網路，電費另外算，押金兩個月。", "Yí ge yuè bāqiān wǔbǎi kuài, bāohán shuǐfèi hé wǎnglù, diànfèi lìngwài suàn, yājīn liǎng ge yuè.", "Một tháng 8.500 tệ, bao gồm tiền nước và mạng, tiền điện tính riêng, đặt cọc 2 tháng."]
        ]),
        questions: q([
          ["這間套房一個月房租多少錢？", "Tiền thuê phòng này một tháng bao nhiêu?", ["八千五百塊", "五千塊", "一萬塊", "六千五百塊"], 0, "Bà chủ nhà nói: 「一個月八千五百塊」."],
          ["房租不包含哪一項費用？", "Tiền thuê nhà KHÔNG bao gồm khoản nào?", ["電費", "水費", "網路", "家具"], 0, "Tiền điện tính riêng: 「電費另外算」."]
        ]),
        grammar: g(
          [
            ["Câu so sánh A 比 B + Tính từ", "A + 比 + B + Tính từ (+ 多了 / 一點)", "A1", "Dùng để so sánh hơn giữa hai đối tượng. Không dùng 很 trong câu chữ 比.", [["這間套房比那間安靜多了。", "Zhè jiān tàofáng bǐ nà jiān ānjìng duō le.", "Phòng khép kín này yên tĩnh hơn phòng kia nhiều."], ["房租比以前貴一點。", "Fángzū bǐ yǐqián guì yìdiǎn.", "Tiền nhà đắt hơn trước đây một chút."]]],
            ["Phó từ 除了...以外，還... (Ngoài... ra còn...)", "除了 A 以外，還 / 也 B", "A2", "Bổ sung thêm điều kiện hoặc đặc điểm kèm theo.", [["房間裡除了冷氣以外，還有免費網路。", "Fángjiān lǐ chúle lěngqì yǐwài, hái yǒu miǎnfèi wǎnglù.", "Trong phòng ngoài máy lạnh ra còn có mạng miễn phí."]]]
          ],
          "dd1",
          11
        )
      },
      {
        num: 12,
        titleZh: "你計畫在臺灣學多久的中文？",
        titleVi: "Bạn dự định học tiếng Trung ở Đài Loan bao lâu?",
        topic: "Kế hoạch học tập, thời lượng (多久, 一年, 三個月), du học Đài Loan",
        vocab: v(
          [
            ["計畫", "jìhuà", "KẾ HOẠCH", "Danh/Động", "Kế hoạch, dự định", "A1", "你畢業以後有什麼計畫？", "Nǐ bìyè yǐhòu yǒu shénme jìhuà?", "Sau khi tốt nghiệp bạn có kế hoạch gì?"],
            ["多久", "duōjiǔ", "ĐA CỬU", "Nghi vấn", "Bao lâu", "A1", "你學中文學了多久？", "Nǐ xué Zhōngwén xué le duōjiǔ?", "Bạn học tiếng Trung được bao lâu rồi?"],
            ["練習", "liànxí", "LUYỆN TẬP", "Động/Danh", "Luyện tập", "A1", "每天都要練習說中文。", "Měitiān dōu yào liànxí shuō Zhōngwén.", "Mỗi ngày đều phải luyện nói tiếng Trung."],
            ["考試", "kǎoshì", "KHẢO THÍ", "Động/Danh", "Thi cử, kỳ thi", "A1", "下個月我要參加TOCFL考試。", "Xià ge yuè wǒ yào cānjiā TOCFL kǎoshì.", "Tháng sau tôi sẽ tham gia kỳ thi TOCFL."],
            ["獎學金", "jiǎngxuéjīn", "TƯỞNG HỌC KIM", "Danh từ", "Học bổng", "A2", "我申請了臺灣獎學金。", "Wǒ shēnqǐng le Táiwān jiǎngxuéjīn.", "Tôi đã nộp hồ sơ xin học bổng Đài Loan."],
            ["申請", "shēnqǐng", "THÂN THỈNH", "Động từ", "Đăng ký, nộp đơn xin", "A2", "我想申請臺大的研究所。", "Wǒ xiǎng shēnqǐng Táidà de yánjiūsuǒ.", "Tôi muốn nộp đơn học cao học tại Đại học Quốc lập Đài Loan."],
            ["進步", "jìnbù", "TIẾN BỘ", "Động/Danh", "Tiến bộ", "A1", "你的中文進步很快！", "Nǐ de Zhōngwén jìnbù hěn kuài!", "Tiếng Trung của bạn tiến bộ rất nhanh!"],
            ["開始", "kāishǐ", "KHAI THỦY", "Động từ", "Bắt đầu", "A1", "我從去年開始學繁體中文。", "Wǒ cóng qùnián kāishǐ xué fántǐ Zhōngwén.", "Tôi bắt đầu học tiếng Trung Phồn thể từ năm ngoái."],
            ["結束", "jiéshù", "KẾT THÚC", "Động từ", "Kết thúc", "A2", "課程下星期五結束。", "Kèchéng xià xīngqīwǔ jiéshù.", "Khóa học kết thúc vào thứ Sáu tuần sau."],
            ["希望", "xīwàng", "HY VỌNG", "Động từ", "Hy vọng", "A1", "我希望明年考過TOCFL B1。", "Wǒ xīwàng míngnián kǎoguò TOCFL B1.", "Tôi hy vọng năm sau thi đậu TOCFL B1."]
          ],
          "dd1",
          12
        ),
        dialogue: d([
          ["老師", "F", "明華，你來臺灣學中文學了多久了？", "Mínghuá, nǐ lái Táiwān xué Zhōngwén xué le duōjiǔ le?", "Minh Hoa, em đến Đài Loan học tiếng Trung được bao lâu rồi?"],
          ["李明華", "M", "老師，我學了六個月了。我計畫在臺灣學一年的中文。", "Lǎoshī, wǒ xué le liù ge yuè le. Wǒ jìhuà zài Táiwān xué yì nián de Zhōngwén.", "Thưa cô, em học được 6 tháng rồi ạ. Em dự định học tiếng Trung ở Đài Loan 1 năm."],
          ["老師", "F", "你每天認真練習，進步得非常快！以後打算申請大學嗎？", "Nǐ měitiān rènzhēn liànxí, jìnbù de fēicháng kuài! Yǐhòu dǎsuàn shēnqǐng dàxué ma?", "Em mỗi ngày chăm chỉ luyện tập, tiến bộ nhanh lắm! Sau này em có dự định nộp đơn vào đại học không?"],
          ["李明華", "M", "是的！我希望今年考過TOCFL，明年申請臺灣獎學金讀研究所。", "Shì de! Wǒ xīwàng jīnnián kǎoguò TOCFL, míngnián shēnqǐng Táiwān jiǎngxuéjīn dú yánjiūsuǒ.", "Vâng ạ! Em hy vọng năm nay thi đỗ TOCFL, năm sau xin học bổng Đài Loan học thạc sĩ."]
        ]),
        questions: q([
          ["明華已經在臺灣學了多久的中文？", "Minh Hoa đã học tiếng Trung ở Đài Loan bao lâu rồi?", ["六個月", "一年", "三個月", "兩年"], 0, "Minh Hoa trả lời: 「我學了六個月了」."],
          ["明華明年的目標是什麼？", "Mục tiêu năm sau của Minh Hoa là gì?", ["申請臺灣獎學金讀研究所", "回國工作", "去日本旅行", "換房間"], 0, "Cậu ấy nói: 「明年申請臺灣獎學金讀研究所」."]
        ]),
        grammar: g(
          [
            ["Bổ ngữ thời lượng (Làm việc gì bao lâu)", "S + V + 了 + Thời lượng (+ 的) + O (+ 了)", "A1", "Đặt cụm thời lượng (六個月, 一年) sau động từ; nếu có 了 ở cuối câu nghĩa là vẫn đang tiếp tục đến hiện tại.", [["我在臺灣學了六個月的中文了。", "Wǒ zài Táiwān xué le liù ge yuè de Zhōngwén le.", "Tôi đã học tiếng Trung ở Đài Loan được 6 tháng rồi (và vẫn đang học)."]]],
            ["Bổ ngữ trạng thái với 得", "Động từ + 得 + 很 / 非常 + Tính từ", "A1", "Đánh giá mức độ hoặc kết quả của hành động.", [["他中文說得非常標準。", "Tā Zhōngwén shuō de fēicháng biāozhǔn.", "Anh ấy nói tiếng Trung vô cùng chuẩn."]]]
          ],
          "dd1",
          12
        )
      },
      {
        num: 13,
        titleZh: "生日快樂",
        titleVi: "Chúc mừng sinh nhật",
        topic: "Ngày tháng, tổ chức tiệc sinh nhật, tặng quà & phong tục Đài Loan",
        vocab: v(
          [
            ["生日", "shēngrì", "SINH NHẬT", "Danh từ", "Sinh nhật", "A1", "祝你生日快樂！", "Zhù nǐ shēngrì kuàilè!", "Chúc bạn sinh nhật vui vẻ!"],
            ["快樂", "kuàilè", "KHOÁI LẠC", "Tính từ", "Vui vẻ, hạnh phúc", "A1", "祝大家新年快樂！", "Zhù dàjiā xīnnián kuàilè!", "Chúc mọi người năm mới vui vẻ!"],
            ["禮物", "lǐwù", "LỄ VẬT", "Danh từ", "Món quà", "A1", "這是送給你的生日禮物。", "Zhè shì sòng gěi nǐ de shēngrì lǐwù.", "Đây là quà sinh nhật tặng cho bạn."],
            ["蛋糕", "dàngāo", "ĐẢN CAO", "Danh từ", "Bánh kem, bánh sinh nhật", "A1", "我們一起吃生日蛋糕吧！", "Wǒmen yìqǐ chī shēngrì dàngāo ba!", "Chúng mình cùng ăn bánh sinh nhật nhé!"],
            ["豬腳麵線", "zhūjiǎo miànxiàn", "TRƯ CƯỚC MIẾN TUYẾN", "Danh từ", "Mì sợi giò heo (ăn sinh nhật Đài Loan)", "A2", "臺灣人生日的時候常吃豬腳麵線。", "Táiwānrén shēngrì de shíhou cháng chī zhūjiǎo miànxiàn.", "Người Đài Loan dịp sinh nhật thường ăn mì sợi giò heo."],
            ["卡片", "kǎpiàn", "TẠP PHIẾN", "Danh từ", "Thiệp chúc mừng", "A1", "我在卡片上寫了祝福的話。", "Wǒ zài kǎpiàn shàng xiě le zhùfú de huà.", "Tôi đã viết lời chúc lên tấm thiệp."],
            ["祝", "zhù", "CHÚC", "Động từ", "Chúc", "A1", "祝你身體健康、學習順利！", "Zhù nǐ shēntǐ jiànkāng, xuéxí shùnlì!", "Chúc bạn mạnh khỏe, học tập thuận lợi!"],
            ["歲", "suì", "TUẾ", "Lượng từ", "Tuổi", "A1", "你今年幾歲？", "Nǐ jīnnián jǐ suì?", "Năm nay bạn bao nhiêu tuổi?"],
            ["月", "yuè", "NGUYỆT", "Danh từ", "Tháng", "A1", "我的生日是十月十五號。", "Wǒ de shēngrì shì shíyuè shíwǔ hào.", "Sinh nhật tôi là ngày 15 tháng 10."],
            ["號", "hào", "HIỆU", "Danh từ", "Ngày (dương lịch, khẩu ngữ)", "A1", "今天是幾月幾號？", "Jīntiān shì jǐ yuè jǐ hào?", "Hôm nay là ngày mấy tháng mấy?"]
          ],
          "dd1",
          13
        ),
        dialogue: d([
          ["白如玉", "F", "怡君，生日快樂！這張卡片和禮物送給妳！", "Yíjūn, shēngrì kuàilè! Zhè zhāng kǎpiàn hé lǐwù sòng gěi nǐ!", "Di Quân, sinh nhật vui vẻ! Tấm thiệp và món quà này tặng bạn!"],
          ["張怡君", "F", "哇，謝謝妳！你們還買了這麼大的巧克力蛋糕！", "Wa, xièxie nǐ! Nǐmen hái mǎi le zhème dà de qiǎokèlì dàngāo!", "Oa, cảm ơn bạn! Các bạn còn mua cả bánh kem sô-cô-la to thế này nữa!"],
          ["馬安同", "M", "我們還準備了豬腳麵線！聽說在臺灣過生日要吃麵線，代表長壽。", "Wǒmen hái zhǔnbèi le zhūjiǎo miànxiàn! Tīngshuō zài Táiwān guò shēngrì yào chī miànxiàn, dàibiǎo chángshòu.", "Bọn mình còn chuẩn bị cả mì sợi giò heo! Nghe nói ở Đài Loan đón sinh nhật ăn mì sợi tượng trưng cho trường thọ."],
          ["張怡君", "F", "太感動了！謝謝大家幫我過生日！", "Tài gǎndòng le! Xièxie dàjiā bāng wǒ guò shēngrì!", "Cảm động quá! Cảm ơn mọi người đã tổ chức sinh nhật cho mình!"]
        ]),
        questions: q([
          ["在臺灣過生日吃豬腳麵線代表什麼？", "Ở Đài Loan ăn mì sợi giò heo ngày sinh nhật tượng trưng cho điều gì?", ["代表長壽", "代表很有錢", "代表考試第一名", "代表天氣很好"], 0, "An Đồng giải thích: 「代表長壽」 (tượng trưng cho trường thọ)."],
          ["誰今天過生日？", "Hôm nay là sinh nhật ai?", ["張怡君", "白如玉", "馬安同", "王開文"], 0, "Bạch Như Ngọc chúc: 「怡君，生日快樂！」"]
        ]),
        grammar: g(
          [
            ["Cấu trúc 送給 (tặng cho ai)", "Chủ ngữ + 送給 + Người nhận + Món quà", "A1", "Dùng 給 sau các động từ chuyển giao (送給, 寄給, 買給, 借給).", [["我買了一本書送給朋友。", "Wǒ mǎi le yì běn shū sòng gěi péngyou.", "Tôi mua một quyển sách tặng cho bạn."]]],
            ["Nhấn mạnh thời gian bằng 的時候", "Sự việc / Thời gian + 的時候，...", "A1", "Đặt ở đầu câu với nghĩa 'Khi..., vào lúc...'.", [["過生日的時候，我們一起切蛋糕。", "Guò shēngrì de shíhou, wǒmen yìqǐ qiē dàngāo.", "Lúc đón sinh nhật, chúng tôi cùng nhau cắt bánh kem."]]]
          ],
          "dd1",
          13
        )
      },
      {
        num: 14,
        titleZh: "天氣這麼冷！",
        titleVi: "Thời tiết lạnh thế này!",
        topic: "Thời tiết bốn mùa Đài Loan, bão (颱風), dự báo thời tiết & trang phục",
        vocab: v(
          [
            ["天氣", "tiānqì", "THIÊN KHÍ", "Danh từ", "Thời tiết", "A1", "今天的天氣非常舒服。", "Jīntiān de tiānqì fēicháng shūfu.", "Thời tiết hôm nay vô cùng dễ chịu."],
            ["春天", "chūntiān", "XUÂN THIÊN", "Danh từ", "Mùa xuân", "A1", "春天花開得很漂亮。", "Chūntiān huā kāi de hěn piàoliang.", "Mùa xuân hoa nở rất đẹp."],
            ["夏天", "xiàtiān", "HẠ THIÊN", "Danh từ", "Mùa hè", "A1", "臺灣的夏天常常下雨。", "Táiwān de xiàtiān chángcháng xiàyǔ.", "Mùa hè Đài Loan thường xuyên mưa."],
            ["秋天", "qiūtiān", "THU THIÊN", "Danh từ", "Mùa thu", "A1", "我覺得秋天最舒服。", "Wǒ juéde qiūtiān zuì shūfu.", "Tôi thấy mùa thu dễ chịu nhất."],
            ["冬天", "dōngtiān", "ĐÔNG THIÊN", "Danh từ", "Mùa đông", "A1", "臺北的冬天又濕又冷。", "Táiběi de dōngtiān yòu shī yòu lěng.", "Mùa đông Đài Bắc vừa ẩm vừa lạnh."],
            ["舒服", "shūfu", "THƯ PHỤC", "Tính từ", "Dễ chịu, thoải mái", "A1", "春天沒有夏天那麼熱，很舒服。", "Chūntiān méiyǒu xiàtiān nàme rè, hěn shūfu.", "Mùa xuân không nóng như mùa hè, rất dễ chịu."],
            ["下雨", "xiàyǔ", "HẠ VŨ", "Động-Tân", "Trời mưa", "A1", "外面下雨了，記得帶雨傘。", "Wàimiàn xiàyǔ le, jìde dài yǔsǎn.", "Ngoài trời mưa rồi, nhớ mang ô nhé."],
            ["颱風", "táifēng", "ĐÀI PHONG", "Danh từ", "Bão", "A2", "臺灣夏天和秋天常有颱風。", "Táiwān xiàtiān hé qiūtiān cháng yǒu táifēng.", "Mùa hè và mùa thu Đài Loan hay có bão."],
            ["冷", "lěng", "LÃNH", "Tính từ", "Lạnh", "A1", "今天怎麼這麼冷！", "Jīntiān zěnme zhème lěng!", "Hôm nay sao mà lạnh thế này!"],
            ["穿", "chuān", "XUYÊN", "Động từ", "Mặc (quần áo)", "A1", "天氣冷，要多穿一件外套。", "Tiānqì lěng, yào duō chuān yí jiàn wàitào.", "Trời lạnh, phải mặc thêm một chiếc áo khoác."]
          ],
          "dd1",
          14
        ),
        dialogue: d([
          ["王開文", "M", "今天的氣象預報說會變冷，外面還下雨了！", "Jīntiān de qìxiàng yùbào shuō huì biàn lěng, wàimiàn hái xiàyǔ le!", "Dự báo thời tiết hôm nay nói trời sẽ trở lạnh, bên ngoài còn mưa rồi!"],
          ["陳月美", "F", "對啊，臺北的冬天又濕又冷，你出門要多穿一件外套，記得帶雨傘。", "Duì a, Táiběi de dōngtiān yòu shī yòu lěng, nǐ chūmén yào duō chuān yí jiàn wàitào, jìde dài yǔsǎn.", "Đúng vậy, mùa đông Đài Bắc vừa ẩm vừa lạnh, ra ngoài bạn nhớ mặc thêm áo khoác và mang ô nhé."],
          ["王開文", "M", "臺灣四個季節中，妳最喜歡哪個季節？", "Táiwān sì ge jìjié zhōng, nǐ zuì xǐhuān nǎ ge jìjié?", "Trong 4 mùa ở Đài Loan, bạn thích mùa nào nhất?"],
          ["陳月美", "F", "我最喜歡秋天，沒有夏天那麼熱，也沒有颱風，天氣非常舒服！", "Wǒ zuì xǐhuān qiūtiān, méiyǒu xiàtiān nàme rè, yě méiyǒu táifēng, tiānqì fēicháng shūfu!", "Mình thích mùa thu nhất, không nóng như mùa hè, cũng không có bão, thời tiết vô cùng dễ chịu!"]
        ]),
        questions: q([
          ["陳月美提醒王開文出門要帶什麼？", "Trần Nguyệt Mỹ nhắc Khai Văn ra ngoài cần mang gì?", ["多穿外套、帶雨傘", "帶護照", "帶泳衣", "買冷氣"], 0, "Cô ấy nhắc: 「多穿一件外套，記得帶雨傘」."],
          ["陳月美最喜歡哪個季節？", "Trần Nguyệt Mỹ thích mùa nào nhất?", ["秋天", "夏天", "冬天", "都不喜歡"], 0, "Cô ấy nói: 「我最喜歡秋天」."]
        ]),
        grammar: g(
          [
            ["So sánh kém hơn A 沒有 B 那麼 + Tính từ", "A + 沒有 + B + 那麼 + Tính từ", "A1", "Diễn tả A không đạt bằng B về một tính chất nào đó.", [["秋天沒有夏天那麼熱。", "Qiūtiān méiyǒu xiàtiān nàme rè.", "Mùa thu không nóng bằng mùa hè."], ["這支手機沒有那支那麼貴。", "Zhè zhī shǒujī méiyǒu nà zhī nàme guì.", "Chiếc điện thoại này không đắt như chiếc kia."]]],
            ["Biến đổi trạng thái với 會 (sẽ) & 了", "Chủ ngữ + 會 + Động từ / Tính từ", "A1", "Dự đoán thời tiết hoặc sự việc có khả năng xảy ra.", [["明天下午會下雨。", "Míngtiān xiàwǔ huì xiàyǔ.", "Chiều mai trời sẽ mưa."]]]
          ],
          "dd1",
          14
        )
      },
      {
        num: 15,
        titleZh: "我很不舒服",
        titleVi: "Tôi thấy rất khó chịu (Đi khám bệnh)",
        topic: "Sức khỏe, triệu chứng cảm cúm, khám bác sĩ & thẻ bảo hiểm Y tế 健保卡",
        vocab: v(
          [
            ["生病", "shēngbìng", "SINH BỆNH", "Động-Tân", "Bị ốm, bị bệnh", "A1", "天氣變冷，很容易生病。", "Tiānqì biàn lěng, hěn róngyì shēngbìng.", "Trời trở lạnh rất dễ bị ốm."],
            ["感冒", "gǎnmào", "CẢM MẠO", "Động/Danh", "Bị cảm cúm", "A1", "我好像感冒了。", "Wǒ hǎoxiàng gǎnmào le.", "Tôi hình như bị cảm rồi."],
            ["發燒", "fāshāo", "PHÁT THIÊU", "Động-Tân", "Bị sốt", "A1", "他發燒到三十八度半。", "Tā fāshāo dào sānshíbā dù bàn.", "Anh ấy sốt lên tới 38,5 độ."],
            ["頭痛", "tóutòng", "ĐẦU THỐNG", "Động/Tính", "Đau đầu", "A1", "我今天有點頭痛。", "Wǒ jīntiān yǒudiǎn tóutòng.", "Hôm nay tôi hơi đau đầu."],
            ["看醫生", "kàn yīshēng", "KHÁN Y SINH", "Động-Tân", "Đi khám bác sĩ", "A1", "不舒服要趕快去看醫生。", "Bù shūfu yào gǎnkuài qù kàn yīshēng.", "Không khỏe phải nhanh đi khám bác sĩ."],
            ["醫院", "yīyuàn", "Y VIỆN", "Danh từ", "Bệnh viện", "A1", "學校附近有一家大醫院。", "Xuéxiào fùjìn yǒu yì jiā dà yīyuàn.", "Gần trường có một bệnh viện lớn."],
            ["健保卡", "jiànbǎokǎ", "KIỆN BẢO TẠP", "Danh từ", "Thẻ bảo hiểm y tế (Đài Loan)", "A2", "在臺灣看醫生要帶健保卡。", "Zài Táiwān kàn yīshēng yào dài jiànbǎokǎ.", "Ở Đài Loan đi khám bệnh phải mang thẻ bảo hiểm y tế."],
            ["吃藥", "chīyào", "NGẬT DƯỢC", "Động-Tân", "Uống thuốc", "A1", "醫生說飯後要吃藥。", "Yīshēng shuō fànhòu yào chīyào.", "Bác sĩ bảo sau khi ăn phải uống thuốc."],
            ["休息", "xiūxi", "HƯU TỨC", "Động từ", "Nghỉ ngơi", "A1", "你應該多喝水、多休息。", "Nǐ yīnggāi duō hē shuǐ, duō xiūxi.", "Bạn nên uống nhiều nước và nghỉ ngơi nhiều."],
            ["請假", "qǐngjià", "THỈNH GIÁ", "Động-Tân", "Xin nghỉ phép / nghỉ học", "A1", "我今天生病，得跟老師請假。", "Wǒ jīntiān shēngbìng, děi gēn lǎoshī qǐngjià.", "Hôm nay tôi bị ốm, phải xin phép thầy nghỉ học."]
          ],
          "dd1",
          15
        ),
        dialogue: d([
          ["醫生", "M", "請問你哪裡不舒服？", "Qǐngwèn nǐ nǎlǐ bù shūfu?", "Xin hỏi em thấy khó chịu ở đâu?"],
          ["李明華", "M", "醫生，我從昨天晚上開始頭痛、咳嗽，好像發燒了。", "Yīshēng, wǒ cóng zuótiān wǎnshàng kāishǐ tóutòng, késòu, hǎoxiàng fāshāo le.", "Thưa bác sĩ, từ tối hôm qua em bắt đầu đau đầu, ho và hình như bị sốt ạ."],
          ["醫生", "M", "你感冒了，有點發燒。我開三天的藥給你，每天三餐飯後吃。", "Nǐ gǎnmào le, yǒudiǎn fāshāo. Wǒ kāi sān tiān de yào gěi nǐ, měitiān sāncān fànhòu chī.", "Em bị cảm rồi, hơi sốt một chút. Bác sĩ kê 3 ngày thuốc cho em, mỗi ngày uống sau 3 bữa ăn."],
          ["李明華", "M", "謝謝醫生！請問要付多少掛號費？我有健保卡。", "Xièxie yīshēng! Qǐngwèn yào fù duōshǎo guàhàofèi? Wǒ yǒu jiànbǎokǎ.", "Cảm ơn bác sĩ! Xin hỏi phí khám bao nhiêu ạ? Em có thẻ bảo hiểm y tế."],
          ["醫生", "M", "有健保卡只要一百五十塊。回去記得多喝熱水、多休息！", "Yǒu jiànbǎokǎ zhǐ yào yìbǎi wǔshí kuài. Huíqù jìde duō hē rèshuǐ, duō xiūxi!", "Có thẻ bảo hiểm y tế chỉ tốn 150 tệ thôi. Về nhà nhớ uống nhiều nước ấm và nghỉ ngơi nhé!"]
        ]),
        questions: q([
          ["明華每天什麼時候吃藥？", "Minh Hoa uống thuốc vào lúc nào mỗi ngày?", ["三餐飯後", "睡覺以前", "早上起床前", "只有發燒時"], 0, "Bác sĩ dặn: 「每天三餐飯後吃」."],
          ["在臺灣有健保卡看診費是多少？", "Ở Đài Loan có thẻ BHYT thì phí khám trong bài là bao nhiêu?", ["一百五十塊", "五百塊", "一千塊", "不用錢"], 0, "Bác sĩ nói: 「有健保卡只要一百五十塊」."]
        ]),
        grammar: g(
          [
            ["Động từ năng nguyện 應該 (nên) & 得 děi (phải)", "Chủ ngữ + 應該 / 得 + Động từ", "A1", "應該 dùng để khuyên bảo; 得 (děi) diễn tả sự bắt buộc do hoàn cảnh.", [["生病了應該多休息。", "Shēngbìng le yīnggāi duō xiūxi.", "Bị ốm rồi nên nghỉ ngơi nhiều."], ["我發燒了，得去看醫生。", "Wǒ fāshāo le, děi qù kàn yīshēng.", "Tôi bị sốt rồi, phải đi khám bác sĩ."]]],
            ["Phó từ 多 / 少 + Động từ", "多 / 少 + Động từ (+ Tân ngữ)", "A1", "Khuyên làm nhiều hơn hoặc ít đi một việc gì đó.", [["多喝水，少喝冰飲料。", "Duō hē shuǐ, shǎo hē bīng yǐnliào.", "Uống nhiều nước, uống ít đồ uống lạnh thôi."]]]
          ],
          "dd1",
          15
        )
      }
    ]
  };

  // ============================================================================
  // ĐƯƠNG ĐẠI 2 (當代中文課程 2 — 15 bài, Band A2)
  // ============================================================================
  const DD2_SPECS = [
    [1, "請問，到師大怎麼走？", "Xin hỏi đi đến ĐH Sư Phạm thế nào?", "Hỏi đường, đèn giao thông, rẽ trái/phải",
      [["路口", "lùkǒu", "LỘ KHẨU", "Danh từ", "Ngã tư, giao lộ", "A2", "在第二個路口右轉。", "Zài dì èr ge lùkǒu yòuzhuǎn.", "Rẽ phải ở ngã tư thứ hai."],
       ["紅綠燈", "hónglǜdēng", "HỒNG LỤC ĐĂNG", "Danh từ", "Đèn xanh đèn đỏ", "A2", "過了紅綠燈一直走。", "Guò le hónglǜdēng yìzhí zǒu.", "Qua đèn đỏ cứ đi thẳng."],
       ["右轉", "yòuzhuǎn", "HỮU CHUYỂN", "Động từ", "Rẽ phải", "A2", "前面右轉就到了。", "Qiánmiàn yòuzhuǎn jiù dào le.", "Phía trước rẽ phải là tới."],
       ["左轉", "zuǒzhuǎn", "TẢ CHUYỂN", "Động từ", "Rẽ trái", "A2", "看到銀行就左轉。", "Kàndào yínháng jiù zuǒzhuǎn.", "Thấy ngân hàng thì rẽ trái."],
       ["一直走", "yìzhí zǒu", "NHẤT TRỰC TẨU", "Cụm động từ", "Đi thẳng một mạch", "A2", "這條路一直走五分鐘。", "Zhè tiáo lù yìzhí zǒu wǔ fēnzhōng.", "Đi thẳng con đường này 5 phút."],
       ["超商", "chāoshāng", "SIÊU THƯƠNG", "Danh từ", "Cửa hàng tiện lợi (7-11, FamilyMart)", "A2", "臺灣到處都有超商。", "Táiwān dàochù dōu yǒu chāoshāng.", "Ở Đài Loan khắp nơi đều có cửa hàng tiện lợi."],
       ["提款機", "tíkuǎnjī", "ĐỀ KHOẢN CƠ", "Danh từ", "Máy rút tiền ATM", "A2", "超商裡面有提款機。", "Chāoshāng lǐmiàn yǒu tíkuǎnjī.", "Trong cửa hàng tiện lợi có máy ATM."],
       ["迷路", "mílù", "MÊ LỘ", "Động-Tân", "Bị lạc đường", "A2", "下載地圖就不會迷路了。", "Xiàzǎi dìtú jiù bú huì mílù le.", "Tải bản đồ xuống sẽ không bị lạc đường nữa."]],
      [["路人", "M", "請問，到臺灣師範大學怎麼走？", "Qǐngwèn, dào Táiwān Shīfàn Dàxué zěnme zǒu?", "Xin hỏi đi đến Đại học Sư phạm Đài Loan đi như thế nào?"],
       ["張怡君", "F", "從這裡一直走，過了兩個紅綠燈，在和平東路左轉就到了。", "Cóng zhèlǐ yìzhí zǒu, guò le liǎng ge hónglǜdēng, zài Hépíng Dōnglù zuǒzhuǎn jiù dào le.", "Từ đây đi thẳng, qua hai đèn đỏ rồi rẽ trái vào đường Hòa Bình Đông là tới."],
       ["路人", "M", "走路大概要幾分鐘？附近有提款機嗎？", "Zǒulù dàgài yào jǐ fēnzhōng? Fùjìn yǒu tíkuǎnjī ma?", "Đi bộ mất khoảng mấy phút ạ? Gần đây có máy ATM không?"],
       ["張怡君", "F", "走十分鐘左右就到了。路口右轉那家超商裡面就有提款機！", "Zǒu shí fēnzhōng zuǒyòu jiù dào le. Lùkǒu yòuzhuǎn nà jiā chāoshāng lǐmiàn jiù yǒu tíkuǎnjī!", "Đi khoảng 10 phút là tới. Rẽ phải ở giao lộ, trong cửa hàng tiện lợi kia có máy ATM đấy!"]],
      [["從這裡走路到師大要多久？", "Đi bộ từ đây tới ĐH Sư Phạm mất bao lâu?", ["十分鐘左右", "半個小時", "一個小時", "兩分鐘"], 0, "Di Quân trả lời: 「走十分鐘左右就到了」."]],
      [["Bổ ngữ kết quả 過 & 一直 + V", "過了 + Địa điểm + 一直走 + 就到了", "A2", "Mẫu câu chỉ đường chuẩn xác khi sống tại Đài Loan.", [["過了銀行一直走，第二個路口右轉就到了。", "Guò le yínháng yìzhí zǒu, dì èr ge lùkǒu yòuzhuǎn jiù dào le.", "Qua ngân hàng đi thẳng, rẽ phải ở ngã tư thứ hai là tới."]]]]
    ],
    [2, "還是坐捷運吧！", "Hay là đi tàu điện ngầm MRT đi!", "Hệ thống MRT Đài Bắc, chuyển tuyến & hẹn gặp bạn",
      [["換車", "huànchē", "HOÁN XA", "Động-Tân", "Đổi tàu, chuyển tuyến xe", "A2", "我們在臺北車站換車。", "Wǒmen zài Táiběi Chēzhàn huànchē.", "Chúng ta đổi tàu ở Ga Đài Bắc."],
       ["路線", "lùxiàn", "LỘ TUYẾN", "Danh từ", "Tuyến đường, lộ trình", "A2", "臺北捷運的路線很清楚。", "Táiběi jiéyùn de lùxiàn hěn qīngchu.", "Tuyến đường MRT Đài Bắc rất rõ ràng."],
       ["班次", "bāncì", "BAN THỨ", "Danh từ", "Chuyến (tần suất chạy)", "A2", "尖峰時間班次很多。", "Jiānfēng shíjiān bāncì hěn duō.", "Giờ cao điểm rất nhiều chuyến."],
       ["悠遊卡", "Yōuyóukǎ", "DU DU TẠP", "Danh từ", "Thẻ EasyCard (đi MRT & mua đồ Đài Loan)", "A2", "用悠遊卡坐捷運很方便。", "Yòng Yōuyóukǎ zuò jiéyùn hěn fāngbiàn.", "Dùng thẻ EasyCard đi MRT rất tiện."],
       ["塞車", "sāichē", "TẮC XA", "Động-Tân", "Kẹt xe, tắc đường", "A2", "下班時間外面很會塞車。", "Xiàbān shíjiān wàimiàn hěn huì sāichē.", "Giờ tan tầm bên ngoài rất hay kẹt xe."],
       ["複雜", "fùzá", "PHỨC TẠP", "Tính từ", "Phức tạp", "A2", "臺北車站裡面有點複雜。", "Táiběi Chēzhàn lǐmiàn yǒudiǎn fùzá.", "Bên trong Ga Đài Bắc hơi phức tạp."],
       ["習慣", "xíguàn", "TẬP QUÁN", "Động/Danh", "Quen với, thói quen", "A2", "我已經習慣搭捷運了。", "Wǒ yǐjīng xíguàn dā jiéyùn le.", "Tôi đã quen đi tàu điện ngầm rồi."],
       ["約", "yuē", "ƯỚC", "Động từ", "Hẹn (gặp ai)", "A2", "我跟朋友約在出口見面。", "Wǒ gēn péngyou yuē zài chūkǒu jiànmiàn.", "Tôi hẹn bạn gặp nhau ở cửa ra."]],
      [["馬安同", "M", "我們去饒河夜市坐公車好不好？", "Wǒmen qù Ráohé Yèshì zuò gōngchē hǎo bu hǎo?", "Chúng mình đi chợ đêm Nhiêu Hà bằng xe buýt nhé?"],
       ["白如玉", "F", "現在是下班時間，外面一定很塞車，還是坐捷運吧！", "Xiànzài shì xiàbān shíjiān, wàimiàn yídìng hěn sāichē, háishì zuò jiéyùn ba!", "Giờ này là giờ tan tầm, bên ngoài chắc chắn kẹt xe, hay là đi MRT đi!"],
       ["馬安同", "M", "好主意！坐綠線直接到松山站，不用換車，帶悠遊卡就能刷。", "Hǎo zhǔyi! Zuò lǜxiàn zhíjiē dào Sōngshān Zhàn, búyòng huànchē, dài Yōuyóukǎ jiù néng shuā.", "Ý hay đấy! Đi tuyến Xanh thẳng tới ga Tùng Sơn không cần đổi tàu, mang thẻ EasyCard quẹt là xong."]],
      [["為什麼白如玉建議坐捷運？", "Tại sao Bạch Như Ngọc đề nghị đi MRT?", ["因為下班時間外面會塞車", "因為公車太貴了", "因為捷運免費", "因為他們迷路了"], 0, "Vì giờ tan tầm ngoài đường chắc chắn bị kẹt xe."]],
      [["Đề xuất lựa chọn tốt hơn 還是...吧", "（既然...）還是 + Hành động + 吧！", "A2", "Dùng để đưa ra lời khuyên hoặc lựa chọn tối ưu sau khi cân nhắc.", [["外面下雨了，我們還是坐捷運吧！", "Wàimiàn xiàyǔ le, wǒmen háishì zuò jiéyùn ba!", "Ngoài trời mưa rồi, chúng mình đi MRT cho tiện đi!"]]]]
    ],
    [3, "你的中文進步了！", "Tiếng Trung của bạn tiến bộ rồi!", "Phương pháp học ngoại ngữ, đọc báo & khen ngợi",
      [["發音", "fāyīn", "PHÁT ÂM", "Danh/Động", "Phát âm", "A2", "你的發音越來越標準了。", "Nǐ de fāyīn yuèláiyuè biāozhǔn le.", "Phát âm của bạn ngày càng chuẩn rồi."],
       ["聲調", "shēngdiào", "THANH ĐIỆU", "Danh từ", "Thanh điệu", "A2", "學中文要注意四個聲調。", "Xué Zhōngwén yào zhùyì sì ge shēngdiào.", "Học tiếng Trung cần chú ý 4 thanh điệu."],
       ["標準", "biāozhǔn", "TIÊU CHUẨN", "Tính từ", "Chuẩn xác", "A2", "他講得非常標準。", "Tā jiǎng de fēicháng biāozhǔn.", "Anh ấy nói cực kỳ chuẩn."],
       ["流利", "liúlì", "LƯU LỢI", "Tính từ", "Trôi chảy, lưu loát", "A2", "希望我的中文越說越流利。", "Xīwàng wǒ de Zhōngwén yuè shuō yuè liúlì.", "Hy vọng tiếng Trung của tôi càng nói càng trôi chảy."],
       ["複習", "fùxí", "PHỤC TẬP", "Động từ", "Ôn tập", "A2", "每天睡前我都複習生詞。", "Měitiān shuìqián wǒ dōu fùxí shēngcí.", "Mỗi ngày trước khi ngủ tôi đều ôn từ mới."],
       ["預習", "yùxí", "DỰ TẬP", "Động từ", "Xem bài trước", "A2", "上課前最好先預習課文。", "Shàngkè qián zuìhǎo xiān yùxí kèwén.", "Trước khi lên lớp tốt nhất xem trước bài khóa."],
       ["語法", "yǔfǎ", "NGỮ PHÁP", "Danh từ", "Ngữ pháp", "A2", "這個語法很有用。", "Zhège yǔfǎ hěn yǒuyòng.", "Ngữ pháp này rất hữu ích."],
       ["翻譯", "fānyì", "PHIÊN DỊCH", "Động/Danh", "Dịch thuật, phiên dịch", "A2", "請把這句話翻譯成中文。", "Qǐng bǎ zhè jù huà fānyì chéng Zhōngwén.", "Hãy dịch câu này sang tiếng Trung."]],
      [["老師", "F", "開文，你最近的中文進步得真快，發音跟聲調都標準多了！", "Kāiwén, nǐ zuìjìn de Zhōngwén jìnbù de zhēn kuài, fāyīn gēn shēngdiào dōu biāozhǔn duō le!", "Khai Văn, dạo này tiếng Trung của em tiến bộ nhanh thật, phát âm và thanh điệu đều chuẩn hơn nhiều!"],
       ["王開文", "M", "謝謝老師！我每天都用閃卡複習生詞，也常跟臺灣朋友練習聊天。", "Xièxie lǎoshī! Wǒ měitiān dōu yòng shǎnkǎ fùxí shēngcí, yě cháng gēn Táiwān péngyou liànxí liáotiān.", "Cảm ơn cô! Mỗi ngày em đều dùng flashcard ôn từ mới và hay trò chuyện với bạn Đài Loan."],
       ["老師", "F", "太棒了！多聽、多說，你的中文一定會越來越流利。", "Tài bàng le! Duō tīng, duō shuō, nǐ de Zhōngwén yídìng huì yuèláiyuè liúlì.", "Tuyệt vời! Nghe nhiều nói nhiều, tiếng Trung của em chắc chắn sẽ ngày càng lưu loát."]],
      [["王開文怎麼練習中文？", "Vương Khai Văn luyện tiếng Trung như thế nào?", ["每天複習生詞並跟臺灣朋友聊天", "只看英文書", "完全不複習", "只有在考試前看書"], 0, "Cậu ấy ôn từ mới bằng flashcard mỗi ngày và trò chuyện cùng bạn Đài Loan."]],
      [["Càng ngày càng... 越來越 + Tính từ", "Chủ ngữ + 越來越 + Tính từ / Động từ tâm lý", "A2", "Diễn tả mức độ thay đổi tăng dần theo thời gian (không thêm 很).", [["你的中文越來越流利了。", "Nǐ de Zhōngwén yuèláiyuè liúlì le.", "Tiếng Trung của bạn ngày càng lưu loát rồi."]]]]
    ],
    [4, "我打工，我教法文", "Tôi đi làm thêm, tôi dạy tiếng Pháp", "Làm thêm cho du học sinh tại Đài Loan, phỏng vấn & giấy phép lao động",
      [["打工", "dǎgōng", "ĐẢ CÔNG", "Động-Tân", "Làm thêm bán thời gian", "A2", "很多大學生在咖啡店打工。", "Hěn duō dàxuéshēng zài kāfēidiàn dǎgōng.", "Nhiều sinh viên làm thêm ở quán cà phê."],
       ["工作證", "gōngzuòzhèng", "CÔNG TÁC CHỨNG", "Danh từ", "Giấy phép làm việc", "A2", "外籍生打工要申請工作證。", "Wàijíshēng dǎgōng yào shēnqǐng gōngzuòzhèng.", "Du học sinh làm thêm phải xin giấy phép lao động."],
       ["薪水", "xīnshuǐ", "TÂN THỦY", "Danh từ", "Tiền lương", "A2", "這份工作的薪水不錯。", "Zhè fèn gōngzuò de xīnshuǐ búcuò.", "Lương của công việc này khá ổn."],
       ["經驗", "jīngyàn", "KINH NGHIỆM", "Danh từ", "Kinh nghiệm", "A2", "打工可以累積工作經驗。", "Dǎgōng kěyǐ lěijī gōngzuò jīngyàn.", "Làm thêm có thể tích lũy kinh nghiệm làm việc."],
       ["面試", "miànshì", "DIỆN THÍ", "Động/Danh", "Phỏng vấn xin việc", "A2", "我明天上午要去面試。", "Wǒ míngtiān shàngwǔ yào qù miànshì.", "Sáng mai tôi phải đi phỏng vấn."],
       ["家教", "jiājiào", "GIA GIÁO", "Danh từ", "Gia sư", "A2", "他在臺北當越南語家教。", "Tā zài Táiběi dāng Yuènányǔ jiājiào.", "Anh ấy làm gia sư tiếng Việt ở Đài Bắc."],
       ["介紹", "jièshào", "GIỚI THIỆU", "Động từ", "Giới thiệu", "A2", "朋友幫我介紹了一份工作。", "Péngyou bāng wǒ jièshào le yí fèn gōngzuò.", "Bạn bè giới thiệu cho tôi một công việc."],
       ["賺錢", "zhuànqián", "TRÁM TIỀN", "Động-Tân", "Kiếm tiền", "A2", "他一邊讀書，一邊打工賺錢。", "Tā yìbiān dúshū, yìbiān dǎgōng zhuànqián.", "Cậu ấy vừa học vừa làm thêm kiếm tiền."]],
      [["陳月美", "F", "安同，你最近怎麼這麼忙？", "Āntóng, nǐ zuìjìn zěnme zhème máng?", "An Đồng, dạo này sao bạn bận rộn thế?"],
       ["馬安同", "M", "我申請到工作證了，現在一邊學中文，一邊當語言家教打工。", "Wǒ shēnqǐng dào gōngzuòzhèng le, xiànzài yìbiān xué Zhōngwén, yìbiān dāng yǔyán jiājiào dǎgōng.", "Mình xin được giấy phép lao động rồi, giờ vừa học tiếng Trung vừa đi dạy gia sư làm thêm."],
       ["陳月美", "F", "真厲害！這樣不但可以賺生活費，還能交到很多臺灣朋友！", "Zhēn lìhai! Zhèyàng búdàn kěyǐ zhuàn shēnghuófèi, hái néng jiāodào hěn duō Táiwān péngyou!", "Giỏi thật! Thế này không chỉ kiếm được sinh hoạt phí mà còn kết giao thêm nhiều bạn Đài Loan!"]],
      [["馬安同現在做什麼打工？", "Mã An Đồng hiện đang làm thêm công việc gì?", ["當語言家教", "在超商上班", "開計程車", "在銀行實習"], 0, "An Đồng nói: 「一邊當語言家教打工」."]],
      [["Vừa làm A vừa làm B 一邊...一邊...", "Chủ ngữ + 一邊 + V1，一邊 + V2", "A2", "Diễn tả hai hành động diễn ra song song cùng lúc.", [["他一邊聽音樂，一邊複習漢字。", "Tā yìbiān tīng yīnyuè, yìbiān fùxí Hànzì.", "Anh ấy vừa nghe nhạc vừa ôn chữ Hán."]]]]
    ],
    [5, "吃喜酒", "Đi ăn tiệc cưới", "Phong tục đám cưới Đài Loan, mừng phong bì đỏ 紅包",
      [["結婚", "jiéhūn", "KẾT HÔN", "Động-Tân", "Kết hôn, cưới", "A2", "我表姐下個月要結婚了。", "Wǒ biǎojiě xià ge yuè yào jiéhūn le.", "Chị họ tôi tháng sau sẽ kết hôn."],
       ["喜酒", "xǐjiǔ", "HỶ TỬU", "Danh từ", "Tiệc cưới (ăn cỗ cưới)", "A2", "你去吃過臺灣的喜酒嗎？", "Nǐ qù chī guo Táiwān de xǐjiǔ ma?", "Bạn đã từng đi ăn tiệc cưới ở Đài Loan chưa?"],
       ["紅包", "hóngbāo", "HỒNG BAO", "Danh từ", "Phong bì đỏ / tiền mừng", "A2", "吃喜酒要包雙數的紅包。", "Chī xǐjiǔ yào bāo shuāngshù de hóngbāo.", "Đi tiệc cưới phải mừng tiền số chẵn."],
       ["熱鬧", "rènào", "NHIỆT NÁO", "Tính từ", "Náo nhiệt, đông vui", "A2", "婚禮現場非常熱鬧。", "Hūnlǐ xiànchǎng fēicháng rènào.", "Khung cảnh đám cưới vô cùng náo nhiệt."],
       ["恭喜", "gōngxǐ", "CUNG HỶ", "Động từ", "Chúc mừng", "A2", "恭喜你們百年好合！", "Gōngxǐ nǐmen bǎinián hǎohé!", "Chúc mừng hai bạn trăm năm hạnh phúc!"],
       ["雙數", "shuāngshù", "SONG SỐ", "Danh từ", "Số chẵn", "A2", "紅包的金額要包雙數，避免數字四。", "Hóngbāo de jīn'é yào bāo shuāngshù, bìmiǎn shùzì sì.", "Tiền mừng nên là số chẵn và tránh số 4."]],
      [["王開文", "M", "週末我第一次去吃臺灣的喜酒，要準備什麼呢？", "Zhōumò wǒ dì yī cì qù chī Táiwān de xǐjiǔ, yào zhǔnbèi shénme ne?", "Cuối tuần lần đầu tiên mình đi ăn tiệc cưới Đài Loan, cần chuẩn bị gì nhỉ?"],
       ["張怡君", "F", "記得包一個紅包，金額一定要雙數，例如兩千兩百或兩千六百，不要包四的數字！", "Jìde bāo yí ge hóngbāo, jīn'é yídìng yào shuāngshù, lìrú liǎngqiān liǎngbǎi huò liǎngqiān liùbǎi, búyào bāo sì de shùzì!", "Nhớ chuẩn bị phong bì đỏ, số tiền nhất định phải là số chẵn như 2.200 hoặc 2.600, đừng mừng số 4 nhé!"],
       ["王開文", "M", "原來如此！那我穿正式一點的衣服去，當面跟新郎新娘說恭喜！", "Yuánlái rúcǐ! Nà wǒ chuān zhèngshì yìdiǎn de yīfu qù, dāngmiàn gēn xīnláng xīnniáng shuō gōngxǐ!", "Thì ra là vậy! Thế mình mặc trang phục lịch sự chút rồi trực tiếp chúc mừng cô dâu chú rể!"]],
      [["在臺灣包結婚紅包要注意什麼？", "Mừng phong bì cưới ở Đài Loan cần chú ý gì?", ["包雙數金額，避免數字四", "一定要包單數", "不能穿正式衣服", "不用包紅包"], 0, "Phải mừng số chẵn và tránh số 4 (vì đồng âm với chữ 死)."]],
      [["Cấu trúc 不但...而且... (Không những... mà còn...)", "Chủ ngữ + 不但..., 而且...", "A2", "Nối hai mệnh đề tăng tiến ý nghĩa.", [["這場婚禮不但很熱鬧，而且菜也非常好喝好吃。", "Zhè chǎng hūnlǐ búdàn hěn rènào, érqiě cài yě fēicháng hǎochī.", "Đám cưới này không những náo nhiệt mà đồ ăn cũng cực kỳ ngon."]]]]
    ],
    [6, "這件事讓我很感動", "Chuyện này khiến tôi rất cảm động", "Cảm xúc, lòng tốt người Đài Loan & câu sai khiến 讓",
      [["感動", "gǎndòng", "CẢM ĐỘNG", "Tính/Động", "Cảm động", "A2", "臺灣人的熱情讓我很感動。", "Táiwānrén de rèqíng ràng wǒ hěn gǎndòng.", "Sự nhiệt tình của người Đài Loan khiến tôi rất cảm động."],
       ["熱情", "rèqíng", "NHIỆT TÌNH", "Tính từ", "Nhiệt tình", "A2", "這裡的人非常熱情親切。", "Zhèlǐ de rén fēicháng rèqíng qīnqiè.", "Người ở đây vô cùng nhiệt tình thân thiện."],
       ["丟", "diū", "ĐIÊU", "Động từ", "Đánh rơi, mất, vứt", "A2", "我昨天把錢包弄丟了。", "Wǒ zuótiān bǎ qiánbāo nòngdiū le.", "Hôm qua tôi làm mất ví tiền."],
       ["警察局", "jǐngchájú", "CẢNH SÁT CỤC", "Danh từ", "Đồn cảnh sát", "A2", "好心人把錢包送到警察局了。", "Hǎoxīnrén bǎ qiánbāo sòngdào jǐngchájú le.", "Người tốt bụng đã mang ví đến đồn cảnh sát."],
       ["感謝", "gǎnxiè", "CẢM TẠ", "Động từ", "Cảm ơn sâu sắc", "A2", "非常感謝您的幫忙！", "Fēicháng gǎnxiè nín de bāngmáng!", "Vô cùng cảm ơn sự giúp đỡ của ngài!"],
       ["擔心", "dānxīn", "ĐAM TÂM", "Động từ", "Lo lắng", "A2", "別擔心，一定找得到的。", "Bié dānxīn, yídìng zhǎo de dào de.", "Đừng lo lắng, nhất định sẽ tìm thấy."]],
      [["白如玉", "F", "你看起來很開心，發生什麼好事了嗎？", "Nǐ kàn qǐlái hěn kāixīn, fāshēng shénme hǎoshì le ma?", "Trông bạn vui thế, có chuyện gì tốt xảy ra à?"],
       ["李明華", "M", "昨天我把錢包忘在捷運上，本來很擔心，結果有好心人送到車站服務台，一塊錢都沒少！", "Zuótiān wǒ bǎ qiánbāo wàng zài jiéyùn shàng, běnlái hěn dānxīn, jiéguǒ yǒu hǎoxīnrén sòngdào chēzhàn fúwùtái, yí kuài qián dōu méi shǎo!", "Hôm qua mình để quên ví trên MRT, ban đầu lo lắm, ai ngờ có người tốt mang đến quầy dịch vụ nhà ga, không thiếu một xu!"],
       ["白如玉", "F", "太幸運了！臺灣人的熱心真的讓人非常感動！", "Tài xìngyùn le! Táiwānrén de rèxīn zhēn de ràng rén fēicháng gǎndòng!", "May mắn quá! Lòng tốt của người Đài Loan thật sự khiến người ta rất cảm động!"]],
      [["明華的錢包最後在哪裡找到的？", "Ví tiền của Minh Hoa cuối cùng tìm thấy ở đâu?", ["捷運車站服務台", "超商門口", "自己家裡", "公園椅子上"], 0, "Có người tốt đã nộp lại cho quầy dịch vụ ga MRT."]],
      [["Câu cầu khiến / tác động với 讓", "A + 讓 + B + Tính từ / Động từ", "A2", "Diễn tả A khiến cho / làm cho B cảm thấy hoặc thực hiện điều gì.", [["這件事讓我非常感動。", "Zhè jiàn shì ràng wǒ fēicháng gǎndòng.", "Chuyện này khiến tôi vô cùng cảm động."]]]]
    ],
    [7, "垃圾車來了！", "Xe rác đến rồi!", "Văn hóa đổ rác theo tiếng nhạc & phân loại rác tái chế tại Đài Loan",
      [["垃圾車", "lèsèchē", "LẠP SÁP XA", "Danh từ", "Xe chở rác (Đài Loan đọc lèsè)", "A2", "聽到音樂就知道垃圾車來了。", "Tīngdào yīnyuè jiù zhīdào lèsèchē lái le.", "Nghe thấy tiếng nhạc là biết xe rác đến rồi."],
       ["回收", "huíshōu", "HỒI THU", "Động/Danh", "Tái chế, thu hồi", "A2", "紙箱和塑膠瓶要資源回收。", "Zhǐxiāng hé sùjiāopíng yào zīyuán huíshōu.", "Thùng giấy và chai nhựa phải phân loại tái chế."],
       ["分類", "fēnlèi", "PHÂN LOẠI", "Động/Danh", "Phân loại", "A2", "在臺灣丟垃圾一定要分類。", "Zài Táiwān diū lèsè yídìng yào fēnlèi.", "Ở Đài Loan đổ rác nhất định phải phân loại."],
       ["專用垃圾袋", "zhuānyòng lèsèdài", "CHUYÊN DỤNG LẠP SÁP ĐẠI", "Danh từ", "Túi đựng rác chuyên dụng (Đài Bắc)", "A2", "臺北市要買專用垃圾袋。", "Táiběishì yào mǎi zhuānyòng lèsèdài.", "Thành phố Đài Bắc phải mua túi đựng rác chuyên dụng."],
       ["環保", "huánbǎo", "HOÀN BẢO", "Tính/Danh", "Bảo vệ môi trường", "A2", "大家出門都自備環保杯。", "Dàjiā chūmén dōu zìbèi huánbǎobēi.", "Mọi người ra ngoài đều tự mang cốc bảo vệ môi trường."],
       ["塑膠袋", "sùjiāodài", "TỐ GIAO ĐẠI", "Danh từ", "Túi ni-lông", "A2", "買東西少用塑膠袋比較環保。", "Mǎi dōngxi shǎo yòng sùjiāodài bǐjiào huánbǎo.", "Mua đồ hạn chế dùng túi ni-lông sẽ thân thiện môi trường hơn."]],
      [["王開文", "M", "咦，樓下怎麼在放鋼琴音樂？是有冰淇淋車嗎？", "Yí, lóuxià zěnme zài fàng gāngqín yīnyuè? Shì yǒu bīngqílínchē ma?", "Ủa, dưới nhà sao lại phát nhạc piano? Có xe bán kem à?"],
       ["陳月美", "F", "哈哈不是啦！那是臺灣的垃圾車來了！快把分類好的垃圾和回收拿下去倒吧！", "Hāhā búshì la! Nà shì Táiwān de lèsèchē lái le! Kuài bǎ fēnlèi hǎo de lèsè hé huíshōu ná xiàqù dào ba!", "Haha không phải đâu! Đó là xe rác Đài Loan đến rồi! Mau mang rác đã phân loại và đồ tái chế xuống đổ đi!"],
       ["王開文", "M", "好特別的文化！還要用臺北市專用垃圾袋，對嗎？", "Hǎo tèbié de wénhuà! Hái yào yòng Táiběishì zhuānyòng lèsèdài, duì ma?", "Văn hóa đặc biệt thật! Còn phải dùng túi rác chuyên dụng của Đài Bắc đúng không?"]],
      [["在臺灣聽到街上放古典音樂通常是什麼車來了？", "Ở Đài Loan nghe tiếng nhạc cổ điển ngoài phố thường là xe gì tới?", ["垃圾車", "冰淇淋車", "計程車", "校車"], 0, "Xe rác Đài Loan nổi tiếng với bản nhạc 'Für Elise' hoặc 'Lời cầu nguyện của thiếu nữ'."]],
      [["Câu chữ 把 (Xử lý đối tượng)", "Chủ ngữ + 把 + Tân ngữ + Động từ + Thành phần khác", "A2", "Nhấn mạnh việc tác động và làm thay đổi vị trí/trạng thái của đối tượng.", [["請把塑膠瓶拿去回收。", "Qǐng bǎ sùjiāopíng ná qù huíshōu.", "Hãy mang chai nhựa đi tái chế."]]]]
    ],
    [8, "夜市真熱鬧", "Chợ đêm thật náo nhiệt", "Văn hóa chợ đêm Đài Loan, món ăn vặt & chơi trò chơi",
      [["夜市", "yèshì", "DẠ THỊ", "Danh từ", "Chợ đêm", "A2", "士林夜市和饒河夜市很有名。", "Shìlín Yèshì hé Ráohé Yèshì hěn yǒumíng.", "Chợ đêm Sĩ Lâm và Nhiêu Hà rất nổi tiếng."],
       ["小吃", "xiǎochī", "TIỂU NGẬT", "Danh từ", "Đồ ăn vặt, đặc sản đường phố", "A2", "臺灣的夜市小吃種類超多。", "Táiwān de yèshì xiǎochī zhǒnglèi chāo duō.", "Đồ ăn vặt chợ đêm Đài Loan vô số loại."],
       ["臭豆腐", "chòudòufu", "XÚ ĐẬU HŨ", "Danh từ", "Đậu phụ thối", "A2", "臭豆腐聞起來臭，吃起來很香。", "Chòudòufu wén qǐlái chòu, chī qǐlái hěn xiāng.", "Đậu phụ thối ngửi thì hôi nhưng ăn lại rất thơm."],
       ["雞排", "jīpái", "KÊ BÀI", "Danh từ", "Gà rán miếng lớn Đài Loan", "A2", "這家店的炸雞排又大又酥脆。", "Zhè jiā diàn de zhá jīpái yòu dà yòu sūcuì.", "Gà rán miếng quán này vừa to vừa giòn rụm."],
       ["排隊", "páiduì", "BÀI ĐỘI", "Động-Tân", "Xếp hàng", "A2", "這攤胡椒餅每天都要排隊。", "Zhè tān hújiāobǐng měitiān dōu yào páiduì.", "Quầy bánh tiêu này ngày nào cũng phải xếp hàng."],
       ["聞起來", "wén qǐlái", "VĂN KHỞI LAI", "Cụm động từ", "Ngửi thấy có vẻ...", "A2", "這碗湯聞起來非常香。", "Zhè wǎn tāng wén qǐlái fēicháng xiāng.", "Bát canh này ngửi thấy thơm quá."]],
      [["馬安同", "M", "哇，這裡人山人海，排隊的人好多！那是什麼香味？", "Wa, zhèlǐ rénshān rénhǎi, páiduì de rén hǎo duō! Nà shì shénme xiāngwèi?", "Oa, ở đây đông nghịt người, xếp hàng dài quá! Mùi thơm gì thế nhỉ?"],
       ["張怡君", "F", "那是現烤的胡椒餅跟大雞排！前面還有臭豆腐，你要不要試試看？", "Nà shì xiànkǎo de hújiāobǐng gēn dà jīpái! Qiánmiàn hái yǒu chòudòufu, nǐ yào bu yào shìshìkàn?", "Đó là bánh tiêu nướng tại chỗ và gà rán miếng lớn đấy! Phía trước còn có đậu phụ thối, bạn thử không?"],
       ["馬安同", "M", "臭豆腐聞起來有點特別，可是吃起來真的外酥內嫩，太讚了！", "Chòudòufu wén qǐlái yǒudiǎn tèbié, kěshì chī qǐlái zhēn de wàisū nèinèn, tài zàn le!", "Đậu phụ thối ngửi hơi lạ chút nhưng ăn thật sự ngoài giòn trong mềm, đỉnh quá!"]],
      [["馬安同覺得臭豆腐吃起來怎麼樣？", "Mã An Đồng cảm thấy ăn đậu phụ thối thế nào?", ["外酥內嫩，很好吃", "太辣了吃不下", "太貴了不想買", "不敢吃"], 0, "Cậu ấy khen: 「吃起來真的外酥內嫩，太讚了！」"]],
      [["Bổ ngữ nhận xét giác quan V + 起來", "Chủ ngữ + 看/聽/聞/吃 + 起來 + Tính từ", "A2", "Đưa ra nhận xét sau khi nhìn, nghe, ngửi hoặc nếm thử.", [["這件衣服穿起來很舒服。", "Zhè jiàn yīfu chuān qǐlái hěn shūfu.", "Chiếc áo này mặc vào cảm thấy rất thoải mái."]]]]
    ],
    [9, "你平常怎麼放鬆？", "Bình thường bạn thư giãn thế nào?", "Áp lực học tập, giải tỏa stress, đi leo núi & dã ngoại",
      [["壓力", "yālì", "ÁP LỰC", "Danh từ", "Áp lực, stress", "A2", "考試前大家壓力都很大。", "Kǎoshì qián dàjiā yālì dōu hěn dà.", "Trước kỳ thi ai cũng áp lực lớn."],
       ["放鬆", "fàngsōng", "PHÓNG TÙNG", "Động từ", "Thư giãn, thả lỏng", "A2", "週末去爬山可以放鬆心情。", "Zhōumò qù páshān kěyǐ fàngsōng xīnqíng.", "Cuối tuần đi leo núi có thể thư giãn tâm trạng."],
       ["爬山", "páshān", "BA SƠN", "Động-Tân", "Leo núi", "A2", "臺北的象山很適合爬山看夜景。", "Táiběi de Xiàngshān hěn shìhé páshān kàn yèjǐng.", "Núi Tượng ở Đài Bắc rất hợp leo núi ngắm cảnh đêm."],
       ["心情", "xīnqíng", "TÂM TÌNH", "Danh từ", "Tâm trạng", "A2", "聽喜歡的歌會讓心情變好。", "Tīng xǐhuān de gē huì ràng xīnqíng biàn hǎo.", "Nghe bài hát yêu thích sẽ giúp tâm trạng tốt lên."],
       ["解決", "jiějué", "GIẢI QUYẾT", "Động từ", "Giải quyết", "A2", "遇到問題要冷靜解決。", "Yùdào wèntí yào lěngjìng jiějué.", "Gặp vấn đề cần bình tĩnh giải quyết."],
       ["適合", "shìhé", "THÍCH HỢP", "Động từ", "Phù hợp, thích hợp", "A2", "這個方法非常適合初學者。", "Zhège fāngfǎ fēicháng shìhé chūxuézhě.", "Phương pháp này rất phù hợp cho người mới học."]],
      [["白如玉", "F", "這星期報告和考試好多，我覺得壓力好大。", "Zhè xīngqī bàogào hé kǎoshì hǎo duō, wǒ juéde yālì hǎo dà.", "Tuần này nhiều báo cáo và bài thi quá, mình thấy áp lực ghê."],
       ["王開文", "M", "辛苦了！考完試我們去象山爬山看臺北101夜景，好好放鬆一下吧！", "Xīnkǔ le! Kǎowán shì wǒmen qù Xiàngshān páshān kàn Táiběi 101 yèjǐng, hǎohǎo fàngsōng yíxià ba!", "Vất vả rồi! Thi xong chúng mình đi leo núi Tượng ngắm cảnh đêm Taipei 101 thư giãn nhé!"]],
      [["他們考完試打算去哪裡放鬆？", "Thi xong họ dự định đi đâu thư giãn?", ["去象山爬山看夜景", "去游泳", "在家睡一整天", "去逛超市"], 0, "Khai Văn rủ đi leo núi Tượng ngắm cảnh đêm Taipei 101."]],
      [["Lặp lại động từ để giảm nhẹ sắc thái", "V + V / V + 一下", "A2", "Diễn tả hành động làm thử hoặc làm một chút cho thoải mái.", [["累了就休息一下吧。", "Lèi le jiù xiūxi yíxià ba.", "Mệt rồi thì nghỉ ngơi một chút đi."]]]]
    ],
    [10, "過年回老家", "Về quê ăn Tết Nguyên Đán", "Tết cổ truyền (過年), bữa cơm tất niên 圍爐 & lì xì",
      [["過年", "guònián", "QUÁ NIÊN", "Động-Tân", "Đón Tết Nguyên Đán", "A2", "農曆過年是最重要的節日。", "Nónglì guònián shì zuì zhòngyào de jiérì.", "Tết Âm lịch là dịp lễ quan trọng nhất."],
       ["團圓", "tuányuán", "ĐOÀN VIÊN", "Động/Tính", "Đoàn tụ, sum họp", "A2", "除夕夜全家一起吃團圓飯。", "Chúxìyè quánjiā yìqǐ chī tuányuánfàn.", "Đêm giao thừa cả nhà cùng ăn cơm đoàn viên."],
       ["春聯", "chūnlián", "XUÂN LIÊN", "Danh từ", "Câu đối đỏ ngày Tết", "A2", "家家戶戶門口都貼春聯。", "Jiājiā hùhù ménkǒu dōu tiē chūnlián.", "Nhà nhà đều dán câu đối đỏ trước cửa."],
       ["拜年", "bàinián", "BÁI NIÊN", "Động-Tân", "Chúc Tết", "A2", "大年初一去跟長輩拜年。", "Dànián chūyī qù gēn zhǎngbèi bàinián.", "Mùng 1 Tết đi chúc Tết người lớn tuổi."],
       ["傳統", "chuántǒng", "TRUYỀN THỐNG", "Danh/Tính", "Truyền thống", "A2", "臺灣和越南有很多相似的傳統習俗。", "Táiwān hé Yuènán yǒu hěn duō xiāngsì de chuántǒng xísú.", "Đài Loan và Việt Nam có nhiều phong tục truyền thống tương đồng."],
       ["祝福", "zhùfú", "CHÚC PHÚC", "Động/Danh", "Chúc phúc, lời chúc", "A2", "祝你新的一年萬事如意！", "Zhù nǐ xīn de yì nián wànshì rúyì!", "Chúc bạn năm mới vạn sự như ý!"]],
      [["陳月美", "F", "越南也過農曆新年嗎？你們過年吃什麼？", "Yuènán yě guò nónglì xīnnián ma? Nǐmen guònián chī shénme?", "Việt Nam cũng đón Tết Âm lịch đúng không? Ngày Tết các bạn ăn gì?"],
       ["李明華", "M", "對啊！越南和臺灣一樣，都會貼春聯、發紅包、全家團圓吃年夜飯！我們還會吃粽子。", "Duì a! Yuènán hé Táiwān yíyàng, dōu huì tiē chūnlián, fā hóngbāo, quánjiā tuányuán chī niányèfàn! Wǒmen hái huì chī zòngzi.", "Đúng rồi! Việt Nam giống Đài Loan, đều dán câu đối, lì xì, cả nhà sum họp ăn cơm tất niên! Bọn mình còn ăn bánh chưng nữa."]],
      [["越南和臺灣過年有什麼共同點？", "Tết Việt Nam và Đài Loan có điểm chung gì?", ["都貼春聯、發紅包、吃團圓飯", "都不放假", "只有夏天才過年", "都沒有習俗"], 0, "Cả hai nơi đều dán câu đối, mừng lì xì và ăn cơm đoàn viên."]],
      [["So sánh tương đồng A 跟 B 一樣", "A + 跟 / 和 + B + 一樣 (+ Tính từ / Động từ)", "A2", "Diễn tả sự giống nhau giữa hai đối tượng.", [["越南跟臺灣一樣都過農曆新年。", "Yuènán gēn Táiwān yíyàng dōu guò nónglì xīnnián.", "Việt Nam cũng giống Đài Loan đều đón Tết Âm lịch."]]]]
    ],
    [11, "臺灣好玩的地方真多", "Đài Loan thật nhiều nơi vui để đi", "Cảnh đẹp Đài Loan (日月潭, 阿里山, 墾丁, 九份) & chia sẻ hành trình",
      [["景點", "jǐngdiǎn", "CẢNH ĐIỂM", "Danh từ", "Điểm du lịch, thắng cảnh", "A2", "九份是觀光客必去的景點。", "Jiǔfèn shì guānguāngkè bìqù de jǐngdiǎn.", "Cửu Phần là điểm du lịch khách nhất định phải đi."],
       ["日月潭", "Rìyuètán", "NHẬT NGUYỆT ĐÀM", "Danh từ riêng", "Hồ Nhật Nguyệt (Nam Đầu)", "A2", "在日月潭騎腳踏車非常舒服。", "Zài Rìyuètán qí jiǎotàchē fēicháng shūfu.", "Đạp xe ở Hồ Nhật Nguyệt vô cùng dễ chịu."],
       ["阿里山", "Ālǐshān", "A LÝ SƠN", "Danh từ riêng", "Núi A Lý Sơn (Gia Nghĩa)", "A2", "很多人去阿里山看日出。", "Hěn duō rén qù Ālǐshān kàn rìchū.", "Nhiều người lên A Lý Sơn ngắm bình minh."],
       ["特色", "tèsè", "ĐẶC SẮC", "Danh từ", "Nét đặc sắc, đặc trưng", "A2", "每個城市都有自己的特色。", "Měi ge chéngshì dōu yǒu zìjǐ de tèsè.", "Mỗi thành phố đều có nét đặc sắc riêng."],
       ["印象", "yìnxiàng", "ẤN TƯỢNG", "Danh từ", "Ấn tượng", "A2", "太魯閣讓我印象最深刻。", "Tàilǔgé ràng wǒ yìnxiàng zuì shēnkè.", "Công viên Taroko để lại cho tôi ấn tượng sâu sắc nhất."],
       ["推薦", "tuījiàn", "THÔI TIẾN", "Động từ", "Giới thiệu, đề xuất", "A2", "請問你推薦哪裡看日落？", "Qǐngwèn nǐ tuījiàn nǎlǐ kàn rìluò?", "Xin hỏi bạn gợi ý chỗ nào ngắm hoàng hôn đẹp?"]],
      [["王開文", "M", "我家人下個月要來臺灣玩五天，你推薦哪些景點？", "Wǒ jiārén xià ge yuè yào lái Táiwān wán wǔ tiān, nǐ tuījiàn nǎxiē jǐngdiǎn?", "Tháng sau gia đình mình sang Đài Loan chơi 5 ngày, bạn gợi ý mấy điểm du lịch nào?"],
       ["張怡君", "F", "北部一定要去九份和淡水看夕陽，中部可以去日月潭騎腳踏車，每個地方都很有特色！", "Běibù yídìng yào qù Jiǔfèn hé Dànshuǐ kàn xīyáng, zhōngbù kěyǐ qù Rìyuètán qí jiǎotàchē, měi ge dìfang dōu hěn yǒu tèsè!", "Miền Bắc nhất định đi Cửu Phần và Đạm Thủy ngắm hoàng hôn, miền Trung có thể đi Hồ Nhật Nguyệt đạp xe, chỗ nào cũng rất đặc sắc!"]],
      [["張怡君推薦中部去哪裡？", "Trương Di Quân gợi ý miền Trung đi đâu?", ["日月潭", "墾丁", "花蓮", "高雄"], 0, "Cô ấy gợi ý miền Trung đi Hồ Nhật Nguyệt đạp xe."]],
      [["Nhấn mạnh trải nghiệm 連...都...", "連 + Đối tượng + 都 / 也 + Động từ", "A2", "Diễn tả mức độ đến mức 'ngay cả... cũng...'.", [["這裡連冬天都非常暖和。", "Zhèlǐ lián dōngtiān dōu fēicháng nuǎnhuo.", "Ở đây ngay cả mùa đông cũng vô cùng ấm áp."]]]]
    ],
    [12, "怎麼吃才健康？", "Ăn thế nào mới khỏe mạnh?", "Dinh dưỡng, thói quen ăn uống lành mạnh & tập thể dục",
      [["健康", "jiànkāng", "KIỆN KHANG", "Tính/Danh", "Khỏe mạnh, sức khỏe", "A2", "飲食均衡身體才健康。", "Yǐnshí jūnhéng shēntǐ cái jiànkāng.", "Ăn uống cân bằng cơ thể mới khỏe mạnh."],
       ["營養", "yíngyǎng", "DINH DƯỠNG", "Danh/Tính", "Dinh dưỡng", "A2", "早餐一定要吃得有營養。", "Zǎocān yídìng yào chī de yǒu yíngyǎng.", "Bữa sáng nhất định phải ăn đủ dinh dưỡng."],
       ["油膩", "yóunì", "DU NỊ", "Tính từ", "Nhiều dầu mỡ, ngấy", "A2", "少吃太油膩或太鹹的食物。", "Shǎo chī tài yóunì huò tài xián de shíwù.", "Ăn ít đồ quá dầu mỡ hoặc quá mặn."],
       ["蔬菜", "shūcài", "SƠ THÁI", "Danh từ", "Rau củ", "A2", "每天應該多吃蔬菜水果。", "Měitiān yīnggāi duō chī shūcài shuǐguǒ.", "Mỗi ngày nên ăn nhiều rau củ và trái cây."],
       ["熬夜", "áoyè", "NGAO DẠ", "Động-Tân", "Thức khuya", "A2", "常常熬夜對身體不好。", "Chángcháng áoyè duì shēntǐ bù hǎo.", "Thường xuyên thức khuya không tốt cho sức khỏe."],
       ["規律", "guīlǜ", "QUY LUẬT", "Tính/Danh", "Điều độ, có quy luật", "A2", "保持規律的運動習慣很重要。", "Bǎochí guīlǜ de yùndòng xíguàn hěn zhòngyào.", "Duy trì thói quen tập thể dục điều độ rất quan trọng."]],
      [["醫生", "M", "你平常飲食習慣怎麼樣？常喝含糖飲料嗎？", "Nǐ píngcháng yǐnshí xíguàn zěnmeyàng? Cháng hē hántáng yǐnliào ma?", "Thói quen ăn uống bình thường của bạn thế nào? Có hay uống đồ uống có đường không?"],
       ["馬安同", "M", "我幾乎每天喝一杯全糖珍珠奶茶，晚上也常熬夜吃炸雞排。", "Wǒ jīhū měitiān hē yì bēi quántáng zhēnzhū nǎichá, wǎnshàng yě cháng áoyè chī zhá jīpái.", "Gần như ngày nào tôi cũng uống một ly trà sữa 100% đường, tối còn hay thức khuya ăn gà rán."],
       ["醫生", "M", "這樣不太健康喔！多吃蔬菜、改喝無糖茶、不要熬夜，身體才會越來越好！", "Zhèyàng bú tài jiànkāng ō! Duō chī shūcài, gǎi hē wútángchá, búyào áoyè, shēntǐ cái huì yuèláiyuè hǎo!", "Như thế không lành mạnh đâu nhé! Ăn nhiều rau xanh, chuyển sang trà không đường, đừng thức khuya thì cơ thể mới ngày càng khỏe!"]],
      [["醫生給馬安同什麼建議？", "Bác sĩ cho Mã An Đồng lời khuyên gì?", ["多吃蔬菜、喝無糖茶、不要熬夜", "多吃炸雞排", "每天喝兩杯全糖奶茶", "不用吃早餐"], 0, "Bác sĩ khuyên ăn nhiều rau, uống trà không đường và không thức khuya."]],
      [["Điều kiện cần mới đạt kết quả ...才...", "Điều kiện + 才 + Kết quả", "A2", "Chỉ ra điều kiện cần thiết duy nhất để đạt được kết quả mong muốn.", [["早睡早起，精神才會好。", "Zǎoshuì zǎoqǐ, jīngshén cái huì hǎo.", "Ngủ sớm dậy sớm tinh thần mới tốt được."]]]]
    ],
    [13, "網路購物好方便", "Mua sắm trực tuyến thật tiện lợi", "Thương mại điện tử Đài Loan, nhận hàng tại siêu thị 超商取貨",
      [["網購", "wǎnggòu", "VÕNG CẤU", "Động/Danh", "Mua sắm trực tuyến", "A2", "臺灣人很喜歡網購。", "Táiwānrén hěn xǐhuān wǎnggòu.", "Người Đài Loan rất thích mua sắm online."],
       ["取貨", "qǔhuò", "THỦ HÓA", "Động-Tân", "Nhận hàng", "A2", "我可以選擇超商取貨付款。", "Wǒ kěyǐ xuǎnzé chāoshāng qǔhuò fùkuǎn.", "Tôi có thể chọn nhận hàng và thanh toán tại cửa hàng tiện lợi."],
       ["信用卡", "xìnyòngkǎ", "TÍN DỤNG TẠP", "Danh từ", "Thẻ tín dụng", "A2", "請問這裡可以刷信用卡嗎？", "Qǐngwèn zhèlǐ kěyǐ shuā xìnyòngkǎ ma?", "Xin hỏi ở đây có quẹt thẻ tín dụng được không?"],
       ["折扣", "zhékòu", "CHIẾT KHẤU", "Danh từ", "Giảm giá, chiết khấu", "A2", "週年慶的時候折扣很多。", "Zhōuniánqìng de shíhou zhékòu hěn duō.", "Dịp kỷ niệm có rất nhiều ưu đãi giảm giá."],
       ["退貨", "tuìhuò", "THOÁI HÓA", "Động-Tân", "Trả hàng", "A2", "尺寸不合可以在七天內退貨。", "Chǐcùn bù hé kěyǐ zài qī tiān nèi tuìhuò.", "Kích cỡ không vừa có thể trả hàng trong 7 ngày."],
       ["評價", "píngjià", "BÌNH GIÁ", "Danh/Động", "Đánh giá, review", "A2", "買之前要先看賣家的評價。", "Mǎi zhīqián yào xiān kàn màijiā de píngjià.", "Trước khi mua nên xem đánh giá của người bán."]],
      [["白如玉", "F", "這雙運動鞋真好看！妳在百貨公司買的嗎？", "Zhè shuāng yùndòngxié zhēn hǎokàn! Nǐ zài bǎihuò gōngsī mǎi de ma?", "Đôi giày thể thao này đẹp quá! Bạn mua ở trung tâm thương mại à?"],
       ["張怡君", "F", "不是，我是在網路上買的，不但比實體店便宜，還可以寄到樓下超商取貨付款，超方便！", "Búshì, wǒ shì zài wǎnglù shàng mǎi de, búdàn bǐ shítǐdiàn piányi, hái kěyǐ jì dào lóuxià chāoshāng qǔhuò fùkuǎn, chāo fāngbiàn!", "Không, mình mua online đấy, vừa rẻ hơn cửa hàng vừa gửi về siêu thị dưới nhà nhận hàng trả tiền, siêu tiện!"]],
      [["張怡君是在哪裡買運動鞋的？", "Trương Di Quân mua giày thể thao ở đâu?", ["在網路上買的", "在夜市買的", "在百貨公司買的", "在機場買的"], 0, "Cô ấy mua online và chọn giao tới cửa hàng tiện lợi."]],
      [["Nhấn mạnh chi tiết quá khứ 是...的", "Chủ ngữ + 是 + Thời gian/Địa điểm/Cách thức + Động từ + 的", "A2", "Nhấn mạnh ai, lúc nào, ở đâu, bằng cách nào đã làm một việc đã xảy ra.", [["這雙鞋是我昨天在網路上買的。", "Zhè shuāng xié shì wǒ zuótiān zài wǎnglù shàng mǎi de.", "Đôi giày này là tôi mua trên mạng hôm qua đấy."]]]]
    ],
    [14, "看展覽與藝文生活", "Xem triển lãm và đời sống nghệ thuật", "Viện Bảo tàng Cố Cung 故宮, khu sáng tạo Hoa Sơn & Tùng Sơn",
      [["展覽", "zhǎnlǎn", "TRIỂN LÃM", "Danh từ", "Triển lãm", "A2", "華山文創園區週末有攝影展覽。", "Huáshān Wénchuàng Yuánqū zhōumò yǒu shèyǐng zhǎnlǎn.", "Cuối tuần khu sáng tạo Hoa Sơn có triển lãm nhiếp ảnh."],
       ["博物館", "bówùguǎn", "BÁC VẬT QUÁN", "Danh từ", "Bảo tàng", "A2", "故宮博物院收藏很多珍貴文物。", "Gùgōng Bówùyuàn shōucáng hěn duō zhēnguì wénwù.", "Bảo tàng Cố Cung lưu giữ rất nhiều cổ vật quý giá."],
       ["門票", "ménpiào", "MÔN PHIẾU", "Danh từ", "Vé vào cổng", "A2", "帶學生證買門票可以打折。", "Dài xuéshēngzhèng mǎi ménpiào kěyǐ dǎzhé.", "Mang thẻ sinh viên mua vé cổng được giảm giá."],
       ["欣賞", "xīnshǎng", "HÂN THƯỞNG", "Động từ", "Thưởng thức, chiêm ngưỡng", "A2", "我很喜歡欣賞現場音樂會。", "Wǒ hěn xǐhuān xīnshǎng xiànchǎng yīnyuèhuì.", "Tôi rất thích thưởng thức hòa nhạc trực tiếp."],
       ["文化", "wénhuà", "VĂN HÓA", "Danh từ", "Văn hóa", "A2", "逛博物館能了解當地文化。", "Guàng bówùguǎn néng liǎojiě dāngdì wénhuà.", "Đi bảo tàng giúp hiểu thêm văn hóa bản địa."],
       ["免費", "miǎnfèi", "MIỄN PHÍ", "Tính từ", "Miễn phí", "A2", "這個展覽免費參觀。", "Zhège zhǎnlǎn miǎnfèi cānguān.", "Triển lãm này vào tham quan miễn phí."]],
      [["王開文", "M", "請問去故宮博物院參觀，學生買門票有優惠嗎？", "Qǐngwèn qù Gùgōng Bówùyuàn cānguān, xuéshēng mǎi ménpiào yǒu yōuhuì ma?", "Xin hỏi đi tham quan Bảo tàng Cố Cung, sinh viên mua vé có ưu đãi không?"],
       ["陳月美", "F", "有的！只要出示學生證就能買學生票，裡面還可以租中文導覽機，一邊看一邊聽故事。", "Yǒu de! Zhǐyào chūshì xuéshēngzhèng jiù néng mǎi xuéshēngpiào, lǐmiàn hái kěyǐ zū Zhōngwén dǎolǎnjī, yìbiān kàn yìbiān tīng gùshi.", "Có chứ! Chỉ cần xuất trình thẻ sinh viên là mua được vé sinh viên, bên trong còn thuê được máy thuyết minh tiếng Trung nữa."]],
      [["買故宮學生票需要出示什麼？", "Mua vé sinh viên Bảo tàng Cố Cung cần xuất trình gì?", ["學生證", "悠遊卡", "健保卡", "信用卡"], 0, "Chỉ cần xuất trình thẻ sinh viên (學生證)."]],
      [["Điều kiện đủ 只要...就...", "只要 + Điều kiện，就 + Kết quả", "A2", "Diễn tả chỉ cần thỏa mãn điều kiện đó thì kết quả chắc chắn đạt được.", [["只要帶學生證，就可以打折。", "Zhǐyào dài xuéshēngzhèng, jiù kěyǐ dǎzhé.", "Chỉ cần mang thẻ sinh viên là được giảm giá."]]]]
    ],
    [15, "認識臺灣的多元文化", "Tìm hiểu văn hóa đa dạng của Đài Loan", "Tổng kết Đương Đại 2 — Ẩm thực, ngôn ngữ, tôn giáo & lễ hội",
      [["多元", "duōyuán", "ĐA NGUYÊN", "Tính từ", "Đa dạng, đa nguyên", "A2", "臺灣是一個多元文化的社會。", "Táiwān shì yí ge duōyuán wénhuà de shèhuì.", "Đài Loan là một xã hội đa văn hóa."],
       ["熱情", "rèqíng", "NHIỆT TÌNH", "Tính từ", "Nhiệt tình", "A2", "這裡的朋友都非常熱情。", "Zhèlǐ de péngyou dōu fēicháng rèqíng.", "Bạn bè ở đây đều vô cùng nhiệt tình."],
       ["交流", "jiāoliú", "GIAO LƯU", "Động/Danh", "Giao lưu, trao đổi", "A2", "語言是最好的文化交流橋樑。", "Yǔyán shì zuìhǎo de wénhuà jiāoliú qiáoliáng.", "Ngôn ngữ là cầu nối giao lưu văn hóa tốt nhất."],
       ["體驗", "tǐyàn", "THỂ NGHIỆM", "Động/Danh", "Trải nghiệm", "A2", "這一年我在臺灣體驗了很多新鮮事。", "Zhè yì nián wǒ zài Táiwān tǐyàn le hěn duō xīnxiān shì.", "Một năm nay tôi đã trải nghiệm rất nhiều điều mới mẻ ở Đài Loan."],
       ["回憶", "huíyì", "HỒI ỨC", "Danh/Động", "Kỷ niệm, hồi ức", "A2", "留學生活留下了美好的回憶。", "Liúxué shēnghuó liúxià le měihǎo de huíyì.", "Cuộc sống du học để lại nhiều kỷ niệm đẹp."],
       ["收穫", "shōuhuò", "THU HOẠCH", "Danh/Động", "Thu hoạch, gặt hái", "A2", "學完這兩冊書，我收穫滿滿！", "Xuéwán zhè liǎng cè shū, wǒ shōuhuò mǎnmǎn!", "Học xong hai quyển sách này, tôi thu hoạch thật nhiều!"]],
      [["老師", "F", "這學期快結束了，大家在臺灣生活最大的收穫是什麼？", "Zhè xuéqī kuài jiéshù le, dàjiā zài Táiwān shēnghuó zuìdà de shōuhuò shì shénme?", "Học kỳ này sắp kết thúc rồi, thu hoạch lớn nhất của các em khi sống tại Đài Loan là gì?"],
       ["李明華", "M", "除了中文進步以外，我體驗了多元文化，還認識了來自世界各地的好朋友，留下了難忘的回憶！", "Chúle Zhōngwén jìnbù yǐwài, wǒ tǐyàn le duōyuán wénhuà, hái rènshi le láizì shìjiè gèdì de hǎo péngyou, liúxià le nánwàng de huíyì!", "Ngoài tiến bộ tiếng Trung ra, em còn trải nghiệm nền văn hóa đa dạng và quen nhiều bạn tốt từ khắp thế giới, để lại những kỷ niệm khó quên!"]],
      [["明華覺得在臺灣最大的收穫包括什麼？", "Minh Hoa thấy thu hoạch lớn nhất tại Đài Loan gồm những gì?", ["中文進步、體驗多元文化、認識朋友", "只學了開車", "每天待在房間", "沒有任何收穫"], 0, "Minh Hoa tiến bộ tiếng Trung, trải nghiệm đa văn hóa và kết bạn khắp thế giới."]],
      [["Câu bị động với 被 / 讓", "Chủ ngữ + 被 + Tác nhân + Động từ + Thành phần khác", "A2", "Diễn tả hành động chịu tác động từ chủ thể khác.", [["我的手機被朋友借走了。", "Wǒ de shǒujī bèi péngyou jièzǒu le.", "Điện thoại của tôi đã bị bạn mượn mất rồi."]]]]
    ]
  ];

  // ============================================================================
  // ĐƯƠNG ĐẠI 3 (當代中文課程 3 — 12 bài, Band B1)
  // ============================================================================
  const DD3_SPECS = [
    [1, "剛到臺灣的新生活", "Cuộc sống mới khi vừa đến Đài Loan", "Thích nghi văn hóa, cú sốc văn hóa & kết bạn",
      [["適應", "shìyìng", "THÍCH ỨNG", "Động từ", "Thích nghi", "B1", "他很快就適應了臺北的步調。", "Tā hěn kuài jiù shìyìng le Táiběi de bùdiào.", "Anh ấy rất nhanh đã thích nghi với nhịp sống Đài Bắc."],
       ["獨立", "dúlì", "ĐỘC LẬP", "Tính/Động", "Độc lập, tự lập", "B1", "出國留學讓我變得更獨立。", "Chūguó liúxué ràng wǒ biàn de gèng dúlì.", "Đi du học khiến tôi trở nên tự lập hơn."],
       ["克服", "kèfú", "KHẮC PHỤC", "Động từ", "Khắc phục, vượt qua", "B1", "只要堅持就能克服語言障礙。", "Zhǐyào jiānchí jiù néng kèfú yǔyán zhàng'ài.", "Chỉ cần kiên trì sẽ vượt qua rào cản ngôn ngữ."],
       ["溝通", "gōutōng", "CÂU THÔNG", "Động/Danh", "Giao tiếp, trao đổi", "B1", "多用中文溝通進步最快。", "Duō yòng Zhōngwén gōutōng jìnbù zuì kuài.", "Giao tiếp bằng tiếng Trung nhiều sẽ tiến bộ nhanh nhất."],
       ["環境", "huánjìng", "HOÀN CẢNH", "Danh từ", "Môi trường", "B1", "語言環境對學習非常關鍵。", "Yǔyán huánjìng duì xuéxí fēicháng guānjiàn.", "Môi trường ngôn ngữ cực kỳ quan trọng với việc học."],
       ["挑戰", "tiǎozhàn", "KHIÊU CHIẾN", "Danh/Động", "Thử thách", "B1", "我喜歡接受新的挑戰。", "Wǒ xǐhuān jiēshòu xīn de tiǎozhàn.", "Tôi thích đón nhận những thử thách mới."]],
      [["陳月美", "F", "你剛來臺灣留學的時候，有沒有遇到文化衝擊？", "Nǐ gāng lái Táiwān liúxué de shíhou, yǒu méiyǒu yùdào wénhuà chōngjī?", "Lúc bạn mới sang Đài Loan du học có gặp cú sốc văn hóa không?"],
       ["王開文", "M", "一開始確實不太適應，尤其是溝通和生活習慣；不過經過幾個月的調整，現在不但克服了困難，還變得更獨立了！", "Yì kāishǐ quèshí bú tài shìyìng, yóuqí shì gōutōng hé shēnghuó xíguàn; búguò jīngguò jǐ ge yuè de tiáozhěng, xiànzài búdàn kèfú le kùnnan, hái biàn de gèng dúlì le!", "Ban đầu đúng là chưa quen lắm, nhất là giao tiếp và nếp sống; nhưng sau vài tháng điều chỉnh, giờ không chỉ vượt qua khó khăn mà còn tự lập hơn nhiều!"]],
      [["王開文剛來臺灣時哪方面最不適應？", "Lúc mới sang Đài Loan, Khai Văn chưa quen nhất mặt nào?", ["溝通和生活習慣", "天氣太冷", "交通太慢", "不會用手機"], 0, "Cậu ấy nói: 「尤其是溝通和生活習慣」."]],
      [["Nhấn mạnh điểm đặc biệt 尤其是...", "Mệnh đề chung，尤其是 + Điểm nổi bật", "B1", "Nhấn mạnh yếu tố nổi bật nhất trong một nhóm.", [["臺灣小吃都很好吃，尤其是牛肉麵和臭豆腐。", "Táiwān xiǎochī dōu hěn hǎochī, yóuqí shì niúròumiàn hé chòudòufu.", "Đồ ăn vặt Đài Loan món nào cũng ngon, đặc biệt là mì bò và đậu phụ thối."]]]]
    ],
    [2, "校園社團與人際關係", "Câu lạc bộ trường học & quan hệ xã hội", "Hoạt động ngoại khóa, kỹ năng làm việc nhóm",
      [["社團", "shètuán", "XÃ ĐOÀN", "Danh từ", "Câu lạc bộ (trường học)", "B1", "大學生活一定要參加社團。", "Dàxué shēnghuó yídìng yào cānjiā shètuán.", "Đời sinh viên nhất định phải tham gia câu lạc bộ."],
       ["合作", "hézuò", "HỢP TÁC", "Động/Danh", "Hợp tác", "B1", "團隊合作比單打獨鬥有效率。", "Tuánduì hézuò bǐ dāndǎ dúdòu yǒu xiàolǜ.", "Làm việc nhóm hiệu quả hơn làm một mình."],
       ["負責", "fùzé", "PHỤ TRÁCH", "Động/Tính", "Phụ trách, có trách nhiệm", "B1", "這次活動由我負責聯絡場地。", "Zhè cì huódòng yóu wǒ fùzé liánluò chǎngdì.", "Sự kiện lần này do tôi phụ trách liên hệ địa điểm."],
       ["舉辦", "jǔbàn", "CỬ BIỆN", "Động từ", "Tổ chức (sự kiện)", "B1", "我們社團下週舉辦文化之夜。", "Wǒmen shètuán xiàzhōu jǔbàn wénhuà zhī yè.", "CLB chúng tôi tuần sau tổ chức Đêm Văn Hóa."],
       ["收穫", "shōuhuò", "THU HOẠCH", "Danh/Động", "Thành quả, thu hoạch", "B1", "參加社團讓我收穫非常多。", "Cānjiā shètuán ràng wǒ shōuhuò fēicháng duō.", "Tham gia CLB giúp tôi gặt hái được rất nhiều."],
       ["人際關係", "rénjì guānxi", "NHÂN TẾ QUAN HỆ", "Danh từ", "Quan hệ giao tiếp xã hội", "B1", "良好的人際關係對職場很有幫助。", "Liánghǎo de rénjì guānxi duì zhíchǎng hěn yǒu bāngzhù.", "Quan hệ xã hội tốt rất hữu ích cho công việc."]],
      [["白如玉", "F", "這學期你加入了哪個社團？", "Zhè xuéqī nǐ jiārù le nǎ ge shètuán?", "Học kỳ này bạn tham gia câu lạc bộ nào thế?"],
       ["李明華", "M", "我參加了國際交流社，下個月我們要舉辦越南文化展覽，我負責主持跟海報設計！", "Wǒ cānjiā le Guójì Jiāoliú Shè, xià ge yuè wǒmen yào jǔbàn Yuènán wénhuà zhǎnlǎn, wǒ fùzé zhǔchí gēn hǎibào shèjì!", "Mình tham gia CLB Giao lưu Quốc tế, tháng sau bọn mình tổ chức triển lãm văn hóa Việt Nam, mình phụ trách dẫn chương trình và thiết kế poster!"]],
      [["明華在文化展覽中負責什麼工作？", "Minh Hoa phụ trách việc gì trong triển lãm văn hóa?", ["主持跟海報設計", "買飲料", "開車接送", "拍照"], 0, "Cậu ấy phụ trách dẫn chương trình (主持) và thiết kế poster (海報設計)."]],
      [["Giao nhiệm vụ với 由...負責", "Việc + 由 + Người + 負責", "B1", "Cấu trúc trang trọng chỉ rõ người đảm nhận trách nhiệm.", [["這個簡報由我來負責準備。", "Zhège jiǎnbào yóu wǒ lái fùzé zhǔnbèi.", "Bài thuyết trình này do tôi phụ trách chuẩn bị."]]]]
    ],
    [3, "外套帶了沒有？", "Áo khoác đã mang theo chưa?", "Chuẩn bị hành lý, bổ ngữ khả năng & thời tiết thay đổi",
      [["外套", "wàitào", "NGOẠI SÁO", "Danh từ", "Áo khoác", "B1", "山上氣溫低，記得帶外套。", "Shānshàng qìwēn dī, jìde dài wàitào.", "Trên núi nhiệt độ thấp, nhớ mang áo khoác."],
       ["行李", "xínglǐ", "HÀNH LÝ", "Danh từ", "Hành lý", "B1", "你的行李都整理好了嗎？", "Nǐ de xínglǐ dōu zhěnglǐ hǎo le ma?", "Hành lý của bạn đã sắp xếp xong hết chưa?"],
       ["防曬", "fángshài", "PHÒNG SÁI", "Động/Danh", "Chống nắng", "B1", "去墾丁一定要擦防曬乳。", "Qù Kěndīng yídìng yào cā fángshàirǔ.", "Đi Khẩn Đinh nhất định phải bôi kem chống nắng."],
       ["溫差", "wēnchā", "ÔN SAI", "Danh từ", "Chênh lệch nhiệt độ", "B1", "秋天的日夜溫差非常大。", "Qiūtiān de rìyè wēnchā fēicháng dà.", "Chênh lệch nhiệt độ ngày đêm mùa thu rất lớn."],
       ["出發", "chūfā", "XUẤT PHÁT", "Động từ", "Xuất phát, khởi hành", "B1", "我們明天早上七點準時出發。", "Wǒmen míngtiān zǎoshang qī diǎn zhǔnshí chūfā.", "7 giờ sáng mai chúng ta khởi hành đúng giờ."],
       ["準備妥當", "zhǔnbèi tuǒdàng", "CHUẨN BỊ THỎA ĐÁNG", "Cụm từ", "Chuẩn bị chu đáo", "B1", "所有證件都準備妥當了。", "Suǒyǒu zhèngjiàn dōu zhǔnbèi tuǒdàng le.", "Tất cả giấy tờ đã chuẩn bị chu đáo rồi."]],
      [["張怡君", "F", "明天要去合歡山，你的保暖外套和雨衣帶了沒有？", "Míngtiān yào qù Héhuānshān, nǐ de bǎonuǎn wàitào hé yǔyī dài le méiyǒu?", "Ngày mai đi núi Hợp Hoan rồi, áo khoác giữ ấm và áo mưa bạn mang chưa?"],
       ["馬安同", "M", "都放進行李箱裡了！聽說山上日夜溫差很大，我還多帶了圍巾和保溫瓶。", "Dōu fàng jìn xínglǐxiāng lǐ le! Tīngshuō shānshàng rìyè wēnchā hěn dà, wǒ hái duō dài le wéijīn hé bǎowēnpíng.", "Cho hết vào vali rồi! Nghe nói trên núi chênh lệch nhiệt độ ngày đêm lớn, mình còn mang thêm khăn quàng và bình giữ nhiệt."]],
      [["為什麼馬安同要帶圍巾和保溫瓶？", "Tại sao An Đồng mang thêm khăn quàng và bình giữ nhiệt?", ["因為山上日夜溫差很大", "因為他喜歡購物", "因為飯店沒有水", "因為要去海邊"], 0, "Vì trên núi chênh lệch nhiệt độ ngày đêm rất lớn."]],
      [["Hỏi đã hoàn thành chưa V + 了沒有", "Chủ ngữ + (O) + V + 了沒有？", "B1", "Xác nhận một hành động đã được thực hiện hay chưa.", [["火車票買了沒有？— 已經買好了。", "Huǒchēpiào mǎi le méiyǒu? — Yǐjīng mǎihǎo le.", "Vé tàu đã mua chưa? — Mua xong rồi."]]]]
    ],
    [4, "數位時代的學習方式", "Phương pháp học thời đại số", "Học trực tuyến, AI & ứng dụng tự học ngôn ngữ",
      [["效率", "xiàolǜ", "HIỆU SUẤT", "Danh từ", "Hiệu suất, hiệu quả", "B1", "用間隔重複記憶法效率超高。", "Yòng jiàngé chóngfù jìyìfǎ xiàolǜ chāo gāo.", "Dùng phương pháp lặp lại ngắt quãng hiệu suất cực cao."],
       ["應用", "yìngyòng", "ỨNG DỤNG", "Động/Danh", "Ứng dụng", "B1", "現代科技廣泛應用在教育上。", "Xiàndài kējì guǎngfàn yìngyòng zài jiàoyù shàng.", "Công nghệ hiện đại ứng dụng rộng rãi trong giáo dục."],
       ["資源", "zīyuán", "TƯ NGUYÊN", "Danh từ", "Tài nguyên, nguồn tài liệu", "B1", "網路上的免費學習資源很豐富。", "Wǎnglù shàng de miǎnfèi xuéxí zīyuán hěn fēngfù.", "Tài liệu học miễn phí trên mạng rất phong phú."],
       ["專心", "zhuānxīn", "CHUYÊN TÂM", "Tính từ", "Tập trung, chuyên tâm", "B1", "線上學習最重要的是保持專心。", "Xiànshàng xuéxí zuì zhòngyào de shì bǎochí zhuānxīn.", "Học trực tuyến quan trọng nhất là giữ sự tập trung."],
       ["自律", "zìlǜ", "TỰ LUẬT", "Tính/Danh", "Kỷ luật tự giác", "B1", "自學需要高度的自律。", "Zìxué xūyào gāodù de zìlǜ.", "Tự học đòi hỏi tính tự giác cao."],
       ["互動", "hùdòng", "HỖ ĐỘNG", "Động/Danh", "Tương tác", "B1", "這個網站的跟讀互動功能很實用。", "Zhège wǎngzhàn de gēndú hùdòng gōngnéng hěn shíyòng.", "Tính năng tương tác đọc đuổi trên web này rất thiết thực."]],
      [["王開文", "M", "你覺得線上自學跟去教室上課有什麼差別？", "Nǐ juéde xiànshàng zìxué gēn qù jiàoshì shàngkè yǒu shénme chābié?", "Bạn thấy tự học trực tuyến và lên lớp có gì khác nhau?"],
       ["陳月美", "F", "線上學習時間彈性、資源豐富，隨時都能複習；只要夠自律，學習效率甚至比傳統方式更高！", "Xiànshàng xuéxí shíjiān tánxìng, zīyuán fēngfù, suíshí dōu néng fùxí; zhǐyào gòu zìlǜ, xuéxí xiàolǜ shènzhì bǐ chuántǒng fāngshì gèng gāo!", "Học online thời gian linh hoạt, tài nguyên phong phú, lúc nào cũng ôn được; chỉ cần đủ tự giác thì hiệu suất thậm chí cao hơn cách truyền thống!"]],
      [["陳月美認為線上自學成功最重要的條件是什麼？", "Trần Nguyệt Mỹ cho rằng điều kiện quan trọng nhất để tự học online hiệu quả là gì?", ["要夠自律", "電腦要最貴", "每天學十小時", "不用複習"], 0, "Cô ấy nói: 「只要夠自律，學習效率甚至比傳統方式更高！」"]],
      [["Tăng tiến mức độ 甚至 (thậm chí)", "Mệnh đề A，甚至 + Mức độ cao hơn", "B1", "Nhấn mạnh mức độ vượt xa dự đoán thông thường.", [["這個平台不僅免費，甚至還有AI發音評分。", "Zhège píngtái bùjǐn miǎnfèi, shènzhì hái yǒu AI fāyīn píngfēn.", "Nền tảng này không chỉ miễn phí mà thậm chí còn có AI chấm phát âm."]]]]
    ],
    [5, "現在流行什麼？", "Bây giờ đang thịnh hành gì?", "Xu hướng giới trẻ Đài Loan, mạng xã hội & tiêu dùng",
      [["流行", "liúxíng", "LƯU HÀNH", "Động/Tính", "Thịnh hành, phổ biến", "B1", "最近臺灣流行哪部電視劇？", "Zuìjìn Táiwān liúxíng nǎ bù diànshìjù?", "Gần đây ở Đài Loan đang thịnh hành bộ phim nào?"],
       ["趨勢", "qūshì", "XU THẾ", "Danh từ", "Xu hướng", "B1", "環保與健康是目前全球的趨勢。", "Huánbǎo yǔ jiànkāng shì mùqián quánqiú de qūshì.", "Bảo vệ môi trường và sức khỏe là xu hướng toàn cầu hiện nay."],
       ["風格", "fēnggé", "PHONG CÁCH", "Danh từ", "Phong cách", "B1", "我喜歡簡約實用的設計風格。", "Wǒ xǐhuān jiǎnyuē shíyòng de shèjì fēnggé.", "Tôi thích phong cách thiết kế tối giản, thực dụng."],
       ["影響", "yǐngxiǎng", "ẢNH HƯỞNG", "Động/Danh", "Ảnh hưởng", "B1", "社群媒體深深影響了年輕人的消費習慣。", "Shèqún méitǐ shēnshēn yǐngxiǎng le niánqīngrén de xiāofèi xíguàn.", "Mạng xã hội ảnh hưởng sâu sắc đến thói quen tiêu dùng giới trẻ."],
       ["理智", "lǐzhì", "LÝ TRÍ", "Tính từ", "Lý trí, sáng suốt", "B1", "購物時要保持理智，別衝動消費。", "Gòuwù shí yào bǎochí lǐzhì, bié chōngdòng xiāofèi.", "Khi mua sắm cần giữ lý trí, đừng mua theo cảm tính."],
       ["品牌", "pǐnpái", "PHẨM BÀI", "Danh từ", "Thương hiệu", "B1", "品質比名牌更重要。", "Pǐnzhì bǐ míngpái gèng zhòngyào.", "Chất lượng quan trọng hơn thương hiệu nổi tiếng."]],
      [["白如玉", "F", "現在社群媒體上每天都在推薦新商品，很容易讓人衝動購物！", "Xiànzài shèqún méitǐ shàng měitiān dōu zài tuījiàn xīn shāngpǐn, hěn róngyì ràng rén chōngdòng gòuwù!", "Giờ mạng xã hội ngày nào cũng giới thiệu đồ mới, dễ khiến người ta mua sắm bốc đồng quá!"],
       ["馬安同", "M", "所以我都先問自己：這是「需要」還是「想要」？這樣就能理智消費、省下不少錢。", "Suǒyǐ wǒ dōu xiān wèn zìjǐ: zhè shì 'xūyào' háishì 'xiǎngyào'? Zhèyàng jiù néng lǐzhì xiāofèi, shěngxià bùshǎo qián.", "Nên mình luôn tự hỏi: đây là 'cần' hay 'muốn'? Nhờ vậy có thể tiêu dùng lý trí và tiết kiệm được kha khá."]],
      [["馬安同怎麼避免衝動購物？", "An Đồng tránh mua sắm bốc đồng bằng cách nào?", ["先分辨是需要還是想要", "從來不買東西", "只買最貴的品牌", "每天看廣告"], 0, "Cậu ấy luôn tự hỏi món đồ là '需要' (cần) hay '想要' (muốn)."]],
      [["Đối lập tương phản 與其 A，不如 B", "與其 + A，不如 + B", "B1", "Thay vì làm A, thà làm B còn tốt hơn.", [["與其盲目追流行，不如找到適合自己的風格。", "Yǔqí mángmù zhuī liúxíng, bùrú zhǎodào shìhé zìjǐ de fēnggé.", "Thay vì chạy theo trào lưu mù quáng, thà tìm phong cách phù hợp với bản thân."]]]]
    ],
    [6, "到鄉下住一晚！", "Về nông thôn ở một đêm!", "Du lịch sinh thái, homestay 民宿 & đời sống làng quê Đài Loan",
      [["鄉下", "xiāngxià", "HƯƠNG HẠ", "Danh từ", "Nông thôn, vùng quê", "B1", "鄉下的空氣特別清新。", "Xiāngxià de kōngqì tèbié qīngxīn.", "Không khí vùng quê đặc biệt trong lành."],
       ["民宿", "mínsù", "DÂN TÚC", "Danh từ", "Homestay, nhà nghỉ gia đình", "B1", "宜蘭有很多特色民宿。", "Yílán yǒu hěn duō tèsè mínsù.", "Nghi Lan có rất nhiều homestay đặc sắc."],
       ["空氣", "kōngqì", "KHÔNG KHÍ", "Danh từ", "Không khí", "B1", "早起呼吸新鮮空氣真棒。", "Zǎoqǐ hūxī xīnxiān kōngqì zhēn bàng.", "Dậy sớm hít thở không khí trong lành thật tuyệt."],
       ["節奏", "jiézòu", "TIẾT TẤU", "Danh từ", "Nhịp điệu, nhịp sống", "B1", "鄉下的生活節奏比較悠閒。", "Xiāngxià de shēnghuó jiézòu bǐjiào yōuxián.", "Nhịp sống ở quê khá thong thả."],
       ["熱情好客", "rèqíng hàokè", "NHIỆT TÌNH HIẾU KHÁCH", "Thành ngữ", "Nhiệt tình hiếu khách", "B1", "民宿老闆一家非常熱情好客。", "Mínsù lǎobǎn yìjiā fēicháng rèqíng hàokè.", "Gia đình chủ homestay vô cùng nhiệt tình hiếu khách."],
       ["大自然", "dàzìrán", "ĐẠI TỰ NHIÊN", "Danh từ", "Thiên nhiên", "B1", "偶爾親近大自然可以充電。", "Ǒu'ěr qīnjìn dàzìrán kěyǐ chōngdiàn.", "Thỉnh thoảng gần gũi thiên nhiên giúp nạp lại năng lượng."]],
      [["陳月美", "F", "長假的時候你去哪裡玩了？", "Chángjià de shíhou nǐ qù nǎlǐ wán le?", "Kỳ nghỉ dài bạn đi đâu chơi thế?"],
       ["李明華", "M", "我跟朋友去宜蘭的鄉下民宿住了一晚！那裡不但空氣清新，晚上還能看到滿天星星，步調非常悠閒。", "Wǒ gēn péngyou qù Yílán de xiāngxià mínsù zhù le yì wǎn! Nàlǐ búdàn kōngqì qīngxīn, wǎnshàng hái néng kàndào mǎntiān xīngxing, bùdiào fēicháng yōuxián.", "Mình đi homestay ở vùng quê Nghi Lan cùng bạn một đêm! Ở đó không khí trong lành, tối còn ngắm được bầu trời đầy sao, nhịp sống thư thái lắm."]],
      [["明華去宜蘭住在哪裡？", "Minh Hoa đến Nghi Lan ở đâu?", ["鄉下的民宿", "市區的五星級飯店", "朋友家", "帳篷裡"], 0, "Cậu ấy ở homestay vùng quê Nghi Lan (鄉下民宿)."]],
      [["Vừa... lại vừa... 既...又...", "Chủ ngữ + 既 + A + 又 + B", "B1", "Cấu trúc trang trọng hơn 又...又..., dùng được với tính từ 2 âm tiết và cụm động từ.", [["這間民宿既溫馨又安靜。", "Zhè jiān mínsù jì wēnxīn yòu ānjìng.", "Homestay này vừa ấm cúng vừa yên tĩnh."]]]]
    ],
    [7, "環境保護從你我做起", "Bảo vệ môi trường bắt đầu từ chúng ta", "Giảm rác thải nhựa, biến đổi khí hậu & sống xanh",
      [["氣候", "qìhòu", "KHÍ HẬU", "Danh từ", "Khí hậu", "B1", "全球氣候變遷越來越嚴重。", "Quánqiú qìhòu biànqiān yuèláiyuè yánzhòng.", "Biến đổi khí hậu toàn cầu ngày càng nghiêm trọng."],
       ["節約", "jiéyuē", "TIẾT ƯỚC", "Động từ", "Tiết kiệm (tài nguyên, điện nước)", "B1", "隨手關燈可以節約能源。", "Suíshǒu guāndēng kěyǐ jiéyuē néngyuán.", "Tắt đèn khi ra khỏi phòng giúp tiết kiệm năng lượng."],
       ["能源", "néngyuán", "NĂNG NGUYÊN", "Danh từ", "Năng lượng", "B1", "太陽能是乾淨的再生能源。", "Tàiyángnéng shì gānjìng de zàishēng néngyuán.", "Năng lượng mặt trời là nguồn năng lượng tái tạo sạch."],
       ["減少", "jiǎnshǎo", "GIẢM THIỂU", "Động từ", "Giảm bớt, cắt giảm", "B1", "自備購物袋能減少塑膠垃圾。", "Zìbèi gòuwùdài néng jiǎnshǎo sùjiāo lèsè.", "Tự mang túi mua sắm giúp giảm rác thải nhựa."],
       ["責任", "zérèn", "TRÁCH NHIỆM", "Danh từ", "Trách nhiệm", "B1", "愛護地球是每個人的責任。", "Àihù dìqiú shì měi ge rén de zérèn.", "Bảo vệ Trái Đất là trách nhiệm của mỗi người."],
       ["落實", "luòshí", "LẠC THỰC", "Động từ", "Thực hiện nghiêm túc vào thực tế", "B1", "環保觀念要落實在日常生活中。", "Huánbǎo guānniàn yào luòshí zài rìcháng shēnghuó zhōng.", "Ý thức môi trường cần được áp dụng vào đời sống hàng ngày."]],
      [["張怡君", "F", "在臺灣帶環保杯買飲料，幾乎每家店都會折五塊錢！", "Zài Táiwān dài huánbǎobēi mǎi yǐnliào, jīhū měi jiā diàn dōu huì zhé wǔ kuài qián!", "Ở Đài Loan mang cốc cá nhân đi mua đồ uống, hầu như quán nào cũng giảm 5 tệ đấy!"],
       ["王開文", "M", "這個政策太棒了！既能幫大家省錢，又能大幅減少一次性杯子的垃圾。", "Zhège zhèngcè tài bàng le! Jì néng bāng dàjiā shěngqián, yòu néng dàfú jiǎnshǎo yícìxìng bēizi de lèsè.", "Chính sách này hay quá! Vừa giúp mọi người tiết kiệm tiền vừa giảm mạnh rác thải ly dùng một lần."]],
      [["在臺灣帶環保杯買飲料有什麼好處？", "Mang cốc bảo vệ môi trường mua đồ uống ở Đài Loan có lợi gì?", ["折五塊錢又減少垃圾", "免費喝飲料", "不用排隊", "可以換點心"], 0, "Được giảm 5 tệ và giảm rác thải ly dùng một lần."]],
      [["Cấu trúc 既然...就... (Đã... thì...)", "既然 + Thực tế đã rõ，就 + Kết luận/Đề nghị", "B1", "Dựa trên một sự thật hiển nhiên để suy ra hành động hợp lý.", [["既然環保這麼重要，我們就從今天開始自備環保杯吧！", "Jìrán huánbǎo zhème zhòngyào, wǒmen jiù cóng jīntiān kāishǐ zìbèi huánbǎobēi ba!", "Đã thấy bảo vệ môi trường quan trọng thế, chúng mình bắt đầu mang cốc cá nhân từ hôm nay đi!"]]]]
    ],
    [8, "職業規劃與求職面試", "Định hướng nghề nghiệp & phỏng vấn", "Viết CV 履歷, kỹ năng nghề nghiệp & văn hóa công sở Đài Loan",
      [["履歷", "lǚlì", "LỮ LỊCH", "Danh từ", "Sơ yếu lý lịch, CV", "B1", "投遞履歷前要仔細檢查錯字。", "Tóudì lǚlì qián yào zǐxì jiǎnchá cuòzì.", "Trước khi gửi CV phải kiểm tra kỹ lỗi chính tả."],
       ["專長", "zhuāncháng", "CHUYÊN TRƯỜNG", "Danh từ", "Sở trường, chuyên môn", "B1", "我的專長是軟體開發和雙語溝通。", "Wǒ de zhuāncháng shì ruǎntǐ kāifā hé shuāngyǔ gōutōng.", "Sở trường của tôi là phát triển phần mềm và giao tiếp song ngữ."],
       ["錄取", "lùqǔ", "LỤC THỦ", "Động từ", "Trúng tuyển, được nhận", "B1", "恭喜你被這家科技公司錄取了！", "Gōngxǐ nǐ bèi zhè jiā kējì gōngsī lùqǔ le!", "Chúc mừng bạn đã trúng tuyển vào công ty công nghệ này!"],
       ["職場", "zhíchǎng", "CHỨC TRƯỜNG", "Danh từ", "Môi trường công sở, thị trường lao động", "B1", "在職場上溝通能力非常重要。", "Zài zhíchǎng shàng gōutōng nénglì fēicháng zhòngyào.", "Nơi công sở kỹ năng giao tiếp vô cùng quan trọng."],
       ["競爭力", "jìngzhēnglì", "CẠNH TRANH LỰC", "Danh từ", "Năng lực cạnh tranh", "B1", "會多種語言能大幅提升競爭力。", "Huì duō zhǒng yǔyán néng dàfú tíshēng jìngzhēnglì.", "Biết nhiều ngoại ngữ giúp nâng cao năng lực cạnh tranh rõ rệt."],
       ["表現", "biǎoxiàn", "BIỂU HIỆN", "Động/Danh", "Thể hiện, biểu hiện", "B1", "他在面試時的表現十分從容。", "Tā zài miànshì shí de biǎoxiàn shífēn cóngróng.", "Biểu hiện của anh ấy lúc phỏng vấn rất điềm tĩnh."]],
      [["面試官", "F", "請簡單自我介紹一下，並說說您為什麼想應徵我們公司？", "Qǐng jiǎndān zìwǒ jièshào yíxià, bìng shuōshuo nín wèishénme xiǎng yìngzhēng wǒmen gōngsī?", "Mời bạn tự giới thiệu ngắn gọn và cho biết lý do muốn ứng tuyển vào công ty chúng tôi?"],
       ["李明華", "M", "您好，我叫李明華，畢業於資訊工程系。我的專長是系統開發，具備中越雙語能力，希望能為貴公司拓展東南亞市場貢獻力量！", "Nín hǎo, wǒ jiào Lǐ Mínghuá, bìyè yú Zīxùn Gōngchéng Xì. Wǒ de zhuāncháng shì xìtǒng kāifā, jùbèi Zhōng-Yuè shuāngyǔ nénglì, xīwàng néng wèi guì gōngsī tuòzhǎn Dōngnányà shìchǎng gòngxiàn lìliàng!", "Xin chào, tôi là Lý Minh Hoa, tốt nghiệp ngành Công nghệ Thông tin. Sở trường của tôi là phát triển hệ thống, có năng lực song ngữ Trung-Việt, hy vọng góp sức mở rộng thị trường Đông Nam Á cho quý công ty!"]],
      [["李明華的專長是什麼？", "Sở trường của Lý Minh Hoa là gì?", ["系統開發與中越雙語能力", "平面設計", "飯店管理", "醫學研究"], 0, "Cậu ấy tốt nghiệp CNTT, chuyên phát triển hệ thống và thông thạo song ngữ Trung-Việt."]],
      [["Bổ sung song song 具備...並...", "Chủ ngữ + 具備 + Năng lực A，並 + Hành động B", "B1", "Cách diễn đạt chuyên nghiệp khi viết CV và phỏng vấn.", [["他具備流利的中文能力，並有兩年實習經驗。", "Tā jùbèi liúlì de Zhōngwén nénglì, bìng yǒu liǎng nián shíxí jīngyàn.", "Anh ấy có năng lực tiếng Trung lưu loát và 2 năm kinh nghiệm thực tập."]]]]
    ],
    [9, "臺灣的交通與禮儀", "Giao thông và phép lịch sự Đài Loan", "Ghế ưu tiên 博愛座, xếp hàng lên xe & văn hóa đi MRT",
      [["禮儀", "lǐyí", "LỄ NGHI", "Danh từ", "Phép lịch sự, lễ nghi", "B1", "了解當地禮儀能避免尷尬。", "Liǎojiě dāngdì lǐyí néng bìmiǎn gāngà.", "Hiểu lễ nghi địa phương giúp tránh lúng túng."],
       ["博愛座", "bó'àizuò", "BÁC ÁI TỌA", "Danh từ", "Ghế ưu tiên (trên MRT/xe buýt Đài Loan)", "B1", "看到長輩或孕婦要讓出博愛座。", "Kàndào zhǎngbèi huò yùnfù yào ràngchū bó'àizuò.", "Thấy người lớn tuổi hoặc phụ nữ mang thai nên nhường ghế ưu tiên."],
       ["禁止", "jìnzhǐ", "CẤM CHỈ", "Động từ", "Cấm, nghiêm cấm", "B1", "臺北捷運車廂內禁止飲食。", "Táiběi jiéyùn chēxiāng nèi jìnzhǐ yǐnshí.", "Trong toa tàu MRT Đài Bắc nghiêm cấm ăn uống."],
       ["罰款", "fákuǎn", "PHẠT KHOẢN", "Danh/Động", "Tiền phạt, phạt tiền", "B1", "在捷運內喝水可能會被罰款。", "Zài jiéyùn nèi hēshuǐ kěnéng huì bèi fákuǎn.", "Uống nước trong khu vực MRT có thể bị phạt tiền."],
       ["禮讓", "lǐràng", "LỄ NHƯỢNG", "Động từ", "Nhường nhịn lịch sự", "B1", "開車經過斑馬線要禮讓行人。", "Kāichē jīngguò bānmǎxiàn yào lǐràng xíngrén.", "Lái xe qua vạch sang đường phải nhường người đi bộ."],
       ["秩序", "zhìxù", "TRẬT TỰ", "Danh từ", "Trật tự", "B1", "乘客都很有秩序地先下後上。", "Chéngkè dōu hěn yǒu zhìxù de xiānxià hòushàng.", "Hành khách đều rất trật tự, xuống trước lên sau."]],
      [["王開文", "M", "進捷運站以後連白開水也不能喝嗎？", "Jìn jiéyùnzhàn yǐhòu lián báikāishuǐ yě bù néng hē ma?", "Vào trong ga MRT rồi ngay cả nước lọc cũng không được uống à?"],
       ["陳月美", "F", "對喔！過了黃線就全面禁止飲食和嚼口香糖，違規會罰款一千五百塊以上！這也是臺北捷運這麼乾淨的原因。", "Duì ō! Guò le huángxiàn jiù quánmiàn jìnzhǐ yǐnshí hé jiáo kǒuxiāngtáng, wéiguī huì fákuǎn yìqiān wǔbǎi kuài yǐshàng! Zhè yě shì Táiběi jiéyùn zhème gānjìng de yuányīn.", "Đúng đấy! Qua vạch vàng là cấm hoàn toàn ăn uống và nhai kẹo cao su, vi phạm phạt từ 1.500 tệ trở lên! Đó cũng là lý do MRT Đài Bắc sạch sẽ đến vậy."]],
      [["在臺北捷運黃線內違規飲食會怎麼樣？", "Ăn uống trong khu vực vạch vàng MRT Đài Bắc sẽ bị sao?", ["會被罰款一千五百塊以上", "只會口頭提醒", "不用付錢", "可以喝白開水"], 0, "Vi phạm quy định cấm ăn uống bị phạt từ 1.500 tệ trở lên."]],
      [["Không ngoại lệ 無論...都...", "無論 + A 還是 B / Từ nghi vấn，都 + Kết quả", "B1", "Diễn tả kết quả không thay đổi trong mọi hoàn cảnh.", [["無論時間多趕，搭車都要排隊守秩序。", "Wúlùn shíjiān duō gǎn, dāchē dōu yào páiduì shǒu zhìxù.", "Dù vội đến mấy, đi xe cũng phải xếp hàng giữ trật tự."]]]]
    ],
    [10, "理財與儲蓄觀念", "Quản lý tài chính và tư duy tiết kiệm", "Lập ngân sách sinh viên, mở tài khoản ngân hàng & tiết kiệm",
      [["理財", "lǐcái", "LÝ TÀI", "Động-Tân", "Quản lý tài chính", "B1", "年輕時就要開始學習理財。", "Niánqīng shí jiù yào kāishǐ xuéxí lǐcái.", "Ngay từ lúc trẻ đã nên học quản lý tài chính."],
       ["儲蓄", "chǔxù", "TRỮ SÚC", "Động/Danh", "Tiết kiệm tiền", "B1", "每個月固定儲蓄一部分收入。", "Měi ge yuè gùdìng chǔxù yí bùfèn shōurù.", "Mỗi tháng cố định tiết kiệm một phần thu nhập."],
       ["預算", "yùsuàn", "DỰ TOÁN", "Danh từ", "Ngân sách", "B1", "出國旅行前要先規劃預算。", "Chūguó lǚxíng qián yào xiān guīhuà yùsuàn.", "Trước khi đi du lịch nước ngoài cần lập ngân sách."],
       ["記帳", "jìzhàng", "KÝ TRƯỚNG", "Động-Tân", "Ghi chép chi tiêu", "B1", "用手機記帳能清楚知道錢花去哪了。", "Yòng shǒujī jìzhàng néng qīngchu zhīdào qián huā qù nǎ le.", "Dùng điện thoại ghi chép chi tiêu biết rõ tiền tiêu vào đâu."],
       ["開銷", "kāixiāo", "KHAI TIÊU", "Danh từ", "Chi phí, khoản chi", "B1", "臺北的房租佔了生活開銷的一半。", "Táiběi de fángzū zhàn le shēnghuó kāixiāo de yíbàn.", "Tiền nhà ở Đài Bắc chiếm nửa chi phí sinh hoạt."],
       ["銀行帳戶", "yínháng zhànghù", "NGÂN HÀNG TRƯỚNG HỘ", "Danh từ", "Tài khoản ngân hàng", "B1", "開銀行帳戶需要帶居留證和護照。", "Kāi yínháng zhànghù xūyào dài jūliúzhèng hé hùzhào.", "Mở tài khoản ngân hàng cần mang thẻ cư trú và hộ chiếu."]],
      [["馬安同", "M", "月底還沒到，我的生活費就快花完了，真傷腦筋！", "Yuèdǐ hái méi dào, wǒ de shēnghuófèi jiù kuài huāwán le, zhēn shāngnǎojīn!", "Chưa đến cuối tháng mà sinh hoạt phí đã sắp hết rồi, đau đầu quá!"],
       ["白如玉", "F", "你可以養成每天記帳的習慣，月初先把固定儲蓄存起來，剩下的錢再分配成每週預算，就不會超支了。", "Nǐ kěyǐ yǎngchéng měitiān jìzhàng de xíguàn, yuèchū xiān bǎ gùdìng chǔxù cún qǐlái, shèngxià de qián zài fēnpèi chéng měizhōu yùsuàn, jiù bú huì chāozhī le.", "Bạn tập thói quen ghi chép chi tiêu hàng ngày đi, đầu tháng cất khoản tiết kiệm trước, số còn lại chia ngân sách từng tuần sẽ không bị lố nữa."]],
      [["白如玉建議怎麼管理每個月的錢？", "Bạch Như Ngọc khuyên cách quản lý tiền hàng tháng thế nào?", ["每天記帳並月初先儲蓄", "全部刷信用卡", "不要吃飯", "月底再算"], 0, "Ghi chép chi tiêu mỗi ngày và cất khoản tiết kiệm ngay từ đầu tháng."]],
      [["Hình thành thói quen 養成...的習慣", "養成 + Hành động + 的習慣", "B1", "Cấu trúc thông dụng nói về việc rèn luyện thói quen tốt.", [["我養成了每天記帳和背十個生詞的習慣。", "Wǒ yǎngchéng le měitiān jìzhàng hé bèi shí ge shēngcí de xíguàn.", "Tôi đã rèn được thói quen ghi chi tiêu và học 10 từ mới mỗi ngày."]]]]
    ],
    [11, "傳統工藝與現代創新", "Nghề thủ công truyền thống & đổi mới hiện đại", "Làng gốm Anh Ca 鶯歌, đèn trời Bình Khê & bảo tồn di sản",
      [["工藝", "gōngyì", "CÔNG NGHỆ", "Danh từ", "Thủ công mỹ nghệ", "B1", "鶯歌的陶瓷工藝聞名海內外。", "Yīnggē de táocí gōngyì wénmíng hǎinèiwài.", "Nghề gốm sứ Anh Ca nổi tiếng trong và ngoài nước."],
       ["創新", "chuàngxīn", "SÁNG TÂN", "Động/Danh", "Đổi mới sáng tạo", "B1", "傳統文化結合現代創新更有生命力。", "Chuántǒng wénhuà jiéhé xiàndài chuàngxīn gèng yǒu shēngmìnglì.", "Văn hóa truyền thống kết hợp sáng tạo hiện đại càng có sức sống."],
       ["保存", "bǎocún", "BẢO TỒN", "Động từ", "Lưu giữ, bảo tồn", "B1", "這些老建築被保存得很完整。", "Zhèxiē lǎo jiànzhú bèi bǎocún de hěn wánzhěng.", "Những kiến trúc cổ này được bảo tồn rất nguyên vẹn."],
       ["靈感", "línggǎn", "LINH CẢM", "Danh từ", "Cảm hứng sáng tạo", "B1", "旅行常常帶給設計師新的靈感。", "Lǚxíng chángcháng dàigěi shèjìshī xīn de línggǎn.", "Du lịch thường mang lại cảm hứng mới cho nhà thiết kế."],
       ["價值", "jiàzhí", "GIÁ TRỊ", "Danh từ", "Giá trị", "B1", "手工藝品擁有獨特的藝術價值。", "Shǒugōngyìpǐn yōngyǒu dútè de yìshù jiàzhí.", "Đồ thủ công có giá trị nghệ thuật độc đáo."],
       ["傳承", "chuánchéng", "TRUYỀN THỪA", "Động/Danh", "Kế thừa, truyền lại", "B1", "越來越多返鄉青年投入文化傳承。", "Yuèláiyuè duō fǎnxiāng qīngnián tóurù wénhuà chuánchéng.", "Ngày càng nhiều thanh niên về quê tham gia gìn giữ văn hóa."]],
      [["張怡君", "F", "這組手拉坏茶杯是我週末去鶯歌老街親手做的！", "Zhè zǔ shǒulāpī chábēi shì wǒ zhōumò qù Yīnggē Lǎojiē qīnshǒu zuò de!", "Bộ chén trà gốm này là cuối tuần mình đi phố cổ Anh Ca tự tay nặn đấy!"],
       ["王開文", "M", "太精緻了！臺灣很多老街把傳統工藝結合文創設計，讓年輕人也愛上傳統文化。", "Tài jīngzhì le! Táiwān hěn duō lǎojiē bǎ chuántǒng gōngyì jiéhé wénchuàng shèjì, ràng niánqīngrén yě àishàng chuántǒng wénhuà.", "Tinh xảo quá! Nhiều phố cổ Đài Loan kết hợp nghề truyền thống với thiết kế sáng tạo khiến giới trẻ cũng yêu văn hóa truyền thống."]],
      [["張怡君在哪裡親手做了茶杯？", "Di Quân tự tay làm chén trà ở đâu?", ["鶯歌老街", "士林夜市", "阿里山", "高雄港"], 0, "Cô ấy tự làm ở phố cổ Anh Ca (鶯歌老街)."]],
      [["Cấu trúc 結合 A 與 B (Kết hợp)", "把 A 結合 B / A 與 B 相結合", "B1", "Dùng để nói về sự hòa quyện giữa hai yếu tố.", [["這個品牌將傳統茶葉結合現代包裝設計。", "Zhège pǐnpái jiāng chuántǒng cháyè jiéhé xiàndài bāozhuāng shèjì.", "Thương hiệu này kết hợp trà truyền thống với thiết kế bao bì hiện đại."]]]]
    ],
    [12, "網路時代的媒體素養", "Năng lực tiếp nhận thông tin thời đại mạng", "Phân biệt tin giả 假新聞, tư duy phản biện & bảo mật cá nhân",
      [["資訊", "zīxùn", "TƯ TẤN", "Danh từ", "Thông tin (từ chuẩn Đài Loan)", "B1", "網路時代的資訊傳播非常迅速。", "Wǎnglù shídài de zīxùn chuánbō fēicháng xùnsù.", "Thời đại mạng thông tin lan truyền cực kỳ nhanh."],
       ["查證", "cházhèng", "TRA CHỨNG", "Động từ", "Kiểm chứng, xác minh", "B1", "轉發消息以前要先查證來源。", "Zhuǎnfā xiāoxi yǐqián yào xiān cházhèng láiyuán.", "Trước khi chia sẻ tin tức cần xác minh nguồn."],
       ["判斷", "pànduàn", "PHÁN ĐOÁN", "Động/Danh", "Phán đoán, đánh giá", "B1", "培養獨立思考與判斷的能力。", "Péiyǎng dúlì sīkǎo yǔ pànduàn de nénglì.", "Rèn luyện khả năng tư duy độc lập và phán đoán."],
       ["隱私", "yǐnsī", "ẨN TƯ", "Danh từ", "Quyền riêng tư", "B1", "上網時要保護好個人隱私。", "Shàngwǎng shí yào bǎohù hǎo gèrén yǐnsī.", "Khi lên mạng phải bảo vệ tốt quyền riêng tư cá nhân."],
       ["客觀", "kèguān", "KHÁCH QUAN", "Tính từ", "Khách quan", "B1", "看問題應該保持客觀的態度。", "Kàn wèntí yīnggāi bǎochí kèguān de tàidù.", "Nhìn nhận vấn đề nên giữ thái độ khách quan."],
       ["影響力", "yǐngxiǎnglì", "ẢNH HƯỞNG LỰC", "Danh từ", "Sức ảnh hưởng", "B1", "自媒體在現代社會擁有巨大的影響力。", "Zìméitǐ zài xiàndài shèhuì yōngyǒu jùdà de yǐngxiǎnglì.", "Truyền thông cá nhân có sức ảnh hưởng rất lớn trong xã hội hiện đại."]],
      [["老師", "F", "面對每天大量的網路資訊，我們該怎麼避免被假新聞誤導？", "Miànduì měitiān dàliàng de wǎnglù zīxùn, wǒmen gāi zěnme bìmiǎn bèi jiǎxīnwén wùdǎo?", "Trước lượng thông tin khổng lồ trên mạng mỗi ngày, làm sao để tránh bị tin giả dẫn dắt?"],
       ["陳月美", "F", "我覺得最重要的是多看不同媒體的報導，保持客觀思考，在分享之前一定要先查證消息來源！", "Wǒ juéde zuì zhòngyào de shì duō kàn bùtóng méitǐ de bàodǎo, bǎochí kèguān sīkǎo, zài fēnxiǎng zhīqián yídìng yào xiān cházhèng xiāoxi láiyuán!", "Em nghĩ quan trọng nhất là đọc đa chiều nhiều nguồn báo, giữ tư duy khách quan và nhất định kiểm chứng nguồn trước khi chia sẻ!"]],
      [["為了避免被假新聞誤導，陳月美建議怎麼做？", "Để tránh bị tin giả lừa, Nguyệt Mỹ khuyên làm gì?", ["多看不同報導並先查證來源", "看到就立刻分享", "完全不上網", "只看標題不看內容"], 0, "Đọc nhiều nguồn báo, giữ tư duy khách quan và xác minh nguồn trước khi chia sẻ."]],
      [["Cấu trúc 面對... (Đối mặt với...)", "面對 + Tình huống / Thử thách，Chủ ngữ + Hành động", "B1", "Mở đầu câu nghị luận trình bày thái độ hoặc giải pháp trước một vấn đề.", [["面對資訊爆炸的時代，獨立判斷格外重要。", "Miànduì zīxùn bàozhà de shídài, dúlì pànduàn géwài zhòngyào.", "Đối mặt với thời đại bùng nổ thông tin, phán đoán độc lập đặc biệt quan trọng."]]]]
    ]
  ];

  function buildBookFromSpecs(meta, specs) {
    return {
      ...meta,
      lessons: specs.map((sp) => ({
        num: sp[0],
        titleZh: sp[1],
        titleVi: sp[2],
        topic: sp[3],
        vocab: v(sp[4], meta.id, sp[0]),
        dialogue: d(sp[5]),
        questions: q(sp[6]),
        grammar: g(sp[7], meta.id, sp[0])
      }))
    };
  }

  const DANGDAI_2 = buildBookFromSpecs(
    {
      id: "dd2",
      series: "Đương Đại",
      seriesZh: "當代中文課程",
      title: "Đương Đại 2",
      titleZh: "當代中文課程 2",
      subtitle: "Sơ trung cấp • Hỏi đường, MRT, Việc làm & Văn hóa Đài Loan",
      publisher: "NTNU MTC (ĐH Sư phạm Đài Loan)",
      tocflBand: "Band A2",
      color: "#d97706",
      badge: "Nền tảng A2",
      description:
        "Tiếp nối Đương Đại 1 với 15 bài hội thoại dài & đoạn văn thực tế: hỏi đường ở Đài Bắc, chuyển tuyến MRT, đi làm thêm, văn hóa xe rác, chợ đêm và sức khỏe."
    },
    DD2_SPECS
  );

  const DANGDAI_3 = buildBookFromSpecs(
    {
      id: "dd3",
      series: "Đương Đại",
      seriesZh: "當代中文課程",
      title: "Đương Đại 3",
      titleZh: "當代中文課程 3",
      subtitle: "Trung cấp B1 • Chuyển tiếp khẩu ngữ sang văn viết & thảo luận",
      publisher: "NTNU MTC (ĐH Sư phạm Đài Loan)",
      tocflBand: "Band B1",
      color: "#0f766e",
      badge: "Mục tiêu TOCFL B1",
      description:
        "12 bài học chuẩn TOCFL Band B1 giúp mở rộng vốn từ học thuật và xã hội: thích nghi văn hóa, CLB đại học, môi trường, phỏng vấn việc làm và tư duy số."
    },
    DD3_SPECS
  );

  return [DANGDAI_1, DANGDAI_2, DANGDAI_3];
})();
