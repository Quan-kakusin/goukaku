// Bài 48 (Minna no Nihongo Sơ cấp 2, N4): từ vựng, mẫu câu, ví dụ, hội thoại và kanji. Sửa trực tiếp ở đây.
// Từ vựng và hội thoại chép từ sách Minna no Nihongo Sơ cấp 2 (bản dịch tiếng Việt), đúng thứ tự in: danh sách chính, mục 会話, mục 読み物
// (bỏ tên riêng ※). Câu ví dụ và loại từ lấy lại từ dữ liệu KOTOBA cũ khi trùng từ. Kanji: KOTOBA.
// vocab: [chữ, cách đọc, nghĩa, câu ví dụ (kana), nghĩa câu ví dụ, loại từ, mã cũ (nếu có: id tiến độ của từ cũ cùng nghĩa, để không mất tiến độ)]
// kaiwa: { title, titleJa, checked, voice, lines: [[người nói, lời tiếng Việt, câu tiếng Nhật]], words: [chữ của các từ thuộc mục 会話] }
//   lời tiếng Việt chép từ bản dịch trong sách. Câu tiếng Nhật viết lại theo sách nhưng chưa dò với bản in (checked: false;
//   dò xong thì đổi thành true để bỏ dòng nhắc). Furigana ghi ngay sau cụm chữ Hán: 引[ひ]っ越[こ]し. voice: giọng đọc (男 nam, 女 nữ).
// bunkei (mẫu câu): [[câu tiếng Việt, câu tiếng Nhật], ...]; reibun (ví dụ): mỗi ví dụ là các lượt [[câu Việt, câu Nhật], ...],
//   hai người nói xen kẽ: lượt 1, 3 của người hỏi, lượt 2 là câu đáp (dòng "…" trong sách). Câu Việt chép từ sách, câu Nhật như hội thoại.
// kanji: [chữ, Hán Việt, nghĩa, âm On, âm Kun, [[từ ví dụ, cách đọc, nghĩa], ...], cấu tạo, mẹo nhớ]

export default {
  meta: { title: '' },
  vocab: [
    ["降ろします、下ろします","おろします","lấy xuống","すみません、あのかどでおろしてください。","Xin lỗi, cho tôi xuống ở góc đường kia.","Động từ nhóm I","降ろす"],
    ["届けます","とどけます","đưa đến, chuyển đến","ひろったさいふをこうばんにとどけました。","Tôi đã nộp cái ví nhặt được cho đồn cảnh sát.","Động từ nhóm II","届ける"],
    ["世話をします","せわをします","chăm sóc","あねがにわのはなのせわをしています。","Chị tôi chăm sóc hoa trong vườn.","Danh động từ (する)","世話をします#48"],
    ["録音します","ろくおんします","ghi âm","","","Danh động từ (する)"],
    ["嫌","いや","chán, không thích","きのう、いやなゆめをみました。","Hôm qua tôi gặp một giấc mơ khó chịu.","Tính từ な","嫌#48"],
    ["塾","じゅく","lò luyện thi, nơi học thêm","むすこはしゅうにさんかいじゅくにかよっています。","Con trai tôi đi học thêm 3 buổi một tuần.","Danh từ"],
    ["生徒","せいと","học sinh","このがっこうにはせいとがごひゃくにんいます。","Trường này có 500 học sinh.","Danh từ"],
    ["ファイル","ファイル","fai tài liệu, kẹp tài liệu","かいぎのしょるいはこのファイルにいれておいてください。","Hãy cho tài liệu cuộc họp vào cái bìa hồ sơ này.","Danh từ"],
    ["自由に","じゆうに","một cách tự do, một cách thoải mái","","","Trạng từ","自由に#48"],
    ["〜間","かん","trong khoảng ～","みっかかんかいしゃをやすませていただけませんか。","Cho phép tôi nghỉ làm 3 ngày được không ạ?","Hậu tố"],
    ["いいことですね。","いいことですね","Điều đó hay quá nhỉ!","まいあさはしっているんですか。いいことですね。","Sáng nào anh cũng chạy bộ à? Hay quá nhỉ.","Cụm / Thành ngữ","いいことですね"],
    ["お忙しいですか。","おいそがしいですか","Anh/Chị có bận không ạ? (được dùng khi hỏi người trên)","ぶちょう、いまおいそがしいですか。ちょっとごそうだんしたいことがあるんですが。","Trưởng phòng, bây giờ anh có bận không ạ? Tôi có chút việc muốn xin ý kiến.","Cụm / Thành ngữ","お忙しいですか"],
    ["営業","えいぎょう","kinh doanh","あにはかいしゃでえいぎょうのしごとをしています。","Anh tôi làm kinh doanh ở công ty.","Danh từ"],
    ["それまでに","それまでに","cho đến lúc đấy","かいぎはさんじからです。それまでにしりょうをじゅんびしてください。","Cuộc họp bắt đầu lúc 3 giờ. Trước lúc đó hãy chuẩn bị tài liệu.","Cụm / Thành ngữ"],
    ["かまいません。","かまいません","Không sao.","ここでしゃしんをとってもかまいませんか。…ええ、かまいません。","Chụp ảnh ở đây có được không ạ? … Vâng, không sao.","Cụm / Thành ngữ","かまいません"],
    ["楽しみます","たのしみます","tận hưởng","しゅうまつはかぞくとつりをたのしみました。","Cuối tuần tôi vui vẻ đi câu cá cùng gia đình.","Động từ nhóm I","楽しむ"],
    ["親","おや","bố mẹ","","","Danh từ"],
    ["小学生","しょうがくせい","học sinh tiểu học","","","Danh từ"],
    ["－パーセント","パーセント","－ phần trăm","","","Trợ số từ"],
    ["その次","そのつぎ","tiếp theo đó","","","Cụm / Thành ngữ"],
    ["習字","しゅうじ","học viết chữ bằng bút lông","","","Danh từ"],
    ["普通の","ふつうの","thông thường, bình thường","","","Danh từ"],
  ],
  bunkei: [
    ["Tôi cho con trai đi du học ở Anh.","息子[むすこ]を イギリスへ 留学[りゅうがく]させます。"],
    ["Tôi cho con gái học đàn piano.","娘[むすめ]に ピアノを 習[なら]わせます。"],
  ],
  reibun: [
    [["Nghe nói là ở lớp học bóng đá này việc tập luyện nghiêm khắc lắm ạ?","この サッカー教室[きょうしつ]は 練習[れんしゅう]が 厳[きび]しいそうですね。"],["Vâng, hàng ngày chúng tôi cho bọn trẻ chạy 1 ki-lô-mét.","ええ、毎日[まいにち] 子[こ]どもたちを 1キロ 走[はし]らせて います。"]],
    [["Tôi chuẩn bị về đây.","そろそろ 失礼[しつれい]します。"],["A, anh/chị chờ một chút. Tôi sẽ cho con trai đưa anh/chị đến tận ga.","あ、ちょっと 待[ま]って ください。息子[むすこ]に 駅[えき]まで 送[おく]らせますから。"]],
    [["Em Hans ngoài việc học ở trường thì có đang học gì khác nữa không?","ハンス君[くん]は 学校[がっこう]の 勉強[べんきょう]の ほかに 何[なに]か 習[なら]って いるんですか。"],["Vâng, vì cháu nói là thích chơi Judo nên tôi đang cho cháu đi học ở lớp Judo.","ええ、柔道[じゅうどう]を やりたいと 言[い]ったので、柔道教室[じゅうどうきょうしつ]に 行[い]かせて います。"]],
    [["Cô Ito là giáo viên như thế nào?","伊藤先生[いとうせんせい]は どんな 先生[せんせい]ですか。"],["Cô ấy là một cô giáo tốt. Cô ấy cho học sinh đọc những quyển sách mà các em thích, và cho các em tự do phát biểu ý kiến.","いい 先生[せんせい]ですよ。生徒[せいと]に 好[す]きな 本[ほん]を 読[よ]ませて、自由[じゆう]に 意見[いけん]を 言[い]わせるんです。"]],
    [["Xin lỗi, làm ơn cho tôi để xe ở đây một lát có được không ạ?","すみません。しばらく ここに 車[くるま]を 止[と]めさせて いただけませんか。"],["Vâng, được ạ.","ええ、いいですよ。"]],
  ],
  kaiwa: {
    title: "Cho phép tôi nghỉ có được không?",
    titleJa: "休[やす]ませて いただけませんか",
    checked: false,
    voice: {"Miller":"男","Tổ trưởng Nakamura":"女"},
    lines: [
      ["Miller","Tổ trưởng bây giờ có bận không ạ?","課長[かちょう]、今[いま] お忙[いそが]しいですか。"],
      ["Tổ trưởng Nakamura","Không. Mời cậu.","いいえ、どうぞ。"],
      ["Miller","Tôi có chuyện muốn xin phép....","ちょっと お願[ねが]いが あるんですが……。"],
      ["Tổ trưởng Nakamura","Chuyện gì thế?","何[なん]ですか。"],
      ["Miller","À, từ ngày mồng 7 tháng sau, cho tôi xin phép nghỉ 10 ngày có được không ạ?","あのう、来月[らいげつ] 7日[なのか]から 10日[とおか]ほど 休[やす]みを 取[と]らせて いただけませんか。"],
      ["Tổ trưởng Nakamura","10 ngày cơ à.","10日間[とおかかん]ですか。"],
      ["Miller","Thực ra là bạn của tôi ở Mỹ lập gia đình.","実[じつ]は アメリカの 友達[ともだち]が 結婚[けっこん]するんです。"],
      ["Tổ trưởng Nakamura","Thế à. Ừ...m, tháng sau vào ngày 20 có cuộc họp về kinh doanh, thế cậu có thể trở lại trước thời điểm đó được chứ nhỉ?","そうですか。うーん、来月[らいげつ]は 20日[はつか]に 営業会議[えいぎょうかいぎ]が ありますね。それまでに 帰[かえ]れますね。"],
      ["Miller","Vâng ạ.","はい。"],
      ["Tổ trưởng Nakamura","Thế thì không có vấn đề gì. Chúc cậu có một chuyến đi vui vẻ.","じゃ、かまいませんよ。楽[たの]しんで 来[き]て ください。"],
      ["Miller","Cám ơn tổ trưởng.","ありがとう ございます。"],
    ],
    words: ["お忙しいですか。","営業","それまでに","かまいません。","楽しみます"],
  },
  kanji: [
    ["降","GIÁNG","xuống (xe); rơi (mưa, tuyết); đầu hàng","コウ","お(りる), お(ろす), ふ(る), ぶ(り)",[["降ろします","おろします","lấy xuống"],["降りる","おりる","xuống (xe, tàu)"],["降る","ふる","(mưa, tuyết) rơi"],["以降","いこう","từ đó về sau"],["下降","かこう","đi xuống, giảm xuống"],["降水量","こうすいりょう","lượng mưa"],["飛び降りる","とびおりる","nhảy xuống"],["土砂降り","どしゃぶり","mưa như trút nước"]],"阝 + 夂","Bộ phụ 阝 (gò đất, bậc dốc) cạnh hình hai bàn chân hướng xuống (夂 và nét bên dưới) — bước chân đi xuống dốc, nên nghĩa là 'đi xuống', 'rơi xuống'."],
    ["徒","ĐỒ","đi bộ; học trò, môn đồ; vô ích","ト","",[["生徒","せいと","học sinh"],["徒歩で","とほで","bằng cách đi bộ"],["イスラム教徒","イスラムきょうと","tín đồ Hồi giáo"],["キリスト教徒","キリストきょうと","tín đồ Cơ Đốc giáo"]],"彳 + 走","Bước chân 彳 cạnh 走 (chạy) — đi bằng chính đôi chân, không dùng xe ngựa; từ đó có nghĩa đi bộ, người đi theo (môn đồ, học trò)."],
    ["字","TỰ","chữ, chữ viết","ジ","あざ",[["習字","しゅうじ","học viết chữ bằng bút lông"],["字","じ","chữ"],["漢字","かんじ","chữ Hán"],["文字","もじ","chữ, ký tự"],["名字","みょうじ","họ (tên họ)"],["数字","すうじ","chữ số"],["活字","かつじ","chữ in"],["ローマ字","ローマじ","chữ La-tinh (Romaji)"]],"宀 + 子","Đứa trẻ 子 (cũng chỉ âm) dưới mái nhà 宀 — nghĩa gốc là sinh con, nuôi con; chữ ghép sinh ra từ chữ đơn như con cháu nên được gọi là 字."],
  ],
};
