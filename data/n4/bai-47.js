// Bài 47 (Minna no Nihongo Sơ cấp 2, N4): từ vựng, mẫu câu, ví dụ, hội thoại và kanji. Sửa trực tiếp ở đây.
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
    ["吹きます","ふきます","thổi [gió ～] [風が〜]","きょうはつよいかぜがふいています。","Hôm nay gió thổi mạnh.","Động từ nhóm I","吹く"],
    ["燃えます","もえます","cháy [rác ～] [ごみが〜]","もえるごみはかようびときんようびです。","Rác cháy được thì đổ vào thứ Ba và thứ Sáu.","Động từ nhóm II"],
    ["亡くなります","なくなります","qua đời (từ nói tránh của しにます)","そぼはきょねん、きゅうじゅっさいでなくなりました。","Bà tôi mất năm ngoái, thọ 90 tuổi.","Động từ nhóm I","亡くなる"],
    ["集まります","あつまります","tập trung [người ～] [人が〜]","あしたはくじにえきのまえにあつまってください。","Ngày mai hãy tập trung trước ga lúc 9 giờ.","Động từ nhóm I","集まる"],
    ["別れます","わかれます","chia tay [người ～] [人が〜]","えきでともだちとわかれて、ひとりでかえりました。","Tôi chia tay bạn ở ga rồi về một mình.","Động từ nhóm II"],
    ["します","します","có [tiếng/âm thanh], có [vị], có [mùi] [音／声が〜、味が〜、においが〜]","","","Động từ nhóm III"],
    ["厳しい","きびしい","nghiêm khắc","ちちはじかんにきびしいひとです。","Bố tôi là người rất nghiêm khắc về giờ giấc.","Tính từ い"],
    ["ひどい","ひどい","khủng khiếp","きのうはひどいあめでしたね。","Hôm qua mưa dữ quá nhỉ.","Tính từ い"],
    ["怖い","こわい","sợ, đáng sợ","わたしはたかいところがこわいです。","Tôi sợ độ cao.","Tính từ い","怖い#47"],
    ["実験","じっけん","thực nghiệm","りかのじゅぎょうでじっけんをしました。","Chúng tôi đã làm thí nghiệm trong giờ khoa học.","Danh từ"],
    ["データ","データ","dữ liệu","このデータをつかって、グラフをつくってください。","Hãy dùng số liệu này để vẽ biểu đồ.","Danh từ"],
    ["人口","じんこう","dân số","とうきょうはにほんでいちばんじんこうがおおいとしです。","Tokyo là thành phố đông dân nhất Nhật Bản.","Danh từ"],
    ["におい","におい","mùi","だいどころからいいにおいがします。","Từ bếp bay ra mùi thơm.","Danh từ"],
    ["科学","かがく","khoa học","かがくがしんぽして、せいかつがべんりになりました。","Khoa học tiến bộ nên cuộc sống trở nên tiện lợi.","Danh từ"],
    ["医学","いがく","y học","あにはだいがくでいがくをべんきょうしています。","Anh trai tôi đang học y ở đại học.","Danh từ"],
    ["文学","ぶんがく","văn học","だいがくでにほんのぶんがくをけんきゅうしたいです。","Tôi muốn nghiên cứu văn học Nhật ở đại học.","Danh từ"],
    ["パトカー","パトカー","xe tuần tra cảnh sát","じこがあって、パトカーがきました。","Có tai nạn nên xe cảnh sát đã đến.","Danh từ"],
    ["救急車","きゅうきゅうしゃ","xe cấp cứu","みちでひとがたおれていたので、きゅうきゅうしゃをよびました。","Có người ngã gục trên đường nên tôi đã gọi xe cấp cứu.","Danh từ"],
    ["賛成","さんせい","tán thành","わたしはやまださんのいけんにさんせいです。","Tôi tán thành ý kiến của anh Yamada.","Danh từ"],
    ["反対","はんたい","phản đối","りょうしんはわたしのりゅうがくにはんたいしました。","Bố mẹ tôi đã phản đối việc tôi đi du học.","Danh từ"],
    ["大統領","だいとうりょう","tổng thống","","","Danh từ"],
    ["〜によると","によると","theo ～ (biểu thị nguồn thông tin)","ニュースによると、きのうおおきいじしんがあったそうです。","Theo tin tức, hôm qua đã có một trận động đất lớn.","Cụm / Thành ngữ"],
    ["婚約します","こんやくします","đính ước, ăn hỏi","あねはきょねんかいしゃのひととこんやくしました。","Chị tôi năm ngoái đã đính hôn với một người cùng công ty.","Danh động từ (する)","婚約する"],
    ["どうも","どうも","có vẻ như (được dùng khi biểu thị sự suy đoán)","どうもかぜをひいたようです。","Hình như tôi bị cảm rồi.","Trạng từ"],
    ["恋人","こいびと","người yêu","こいびとといっしょにはなびをみにいきました。","Tôi đi xem pháo hoa cùng người yêu.","Danh từ","恋人#47"],
    ["相手","あいて","đối phương, hôn phu, hôn thê","はなすときは、あいてのめをみてください。","Khi nói chuyện hãy nhìn vào mắt người đối diện.","Danh từ","相手#47"],
    ["知り合います","しりあいます","quen biết","つまとはだいがくでしりあいました。","Tôi quen vợ ở trường đại học.","Động từ nhóm I","知り合う"],
    ["化粧","けしょう","trang điểm (～を します: trang điểm)","あねはまいあささんじゅっぷんかけてけしょうをします。","Sáng nào chị tôi cũng mất 30 phút để trang điểm.","Danh từ"],
    ["世話をします","せわをします","chăm sóc","あねがにわのはなのせわをしています。","Chị tôi chăm sóc hoa trong vườn.","Danh động từ (する)"],
    ["女性","じょせい","phụ nữ, nữ","はたらくじょせいがふえています。","Số phụ nữ đi làm đang tăng lên.","Danh từ"],
    ["男性","だんせい","nam giới, nam","うけつけにわかいだんせいがきています。","Có một người đàn ông trẻ đang ở quầy lễ tân.","Danh từ"],
    ["長生き","ながいき","thọ (～します: sống lâu)","","","Danh từ"],
    ["理由","りゆう","lý do","かいしゃをやすんだりゆうをせつめいしてください。","Hãy giải thích lý do bạn nghỉ làm.","Danh từ","理由#47"],
    ["関係","かんけい","quan hệ","てんきときぶんにはかんけいがあるとおもいます。","Tôi nghĩ thời tiết và tâm trạng có liên quan đến nhau.","Danh từ","関係#47"],
  ],
  bunkei: [
    ["Theo dự báo thời tiết thì ngày mai trời trở lạnh.","天気予報[てんきよほう]に よると、あしたは 寒[さむ]く なるそうです。"],
    ["Hình như ở phòng bên cạnh có ai đó.","隣[となり]の 部屋[へや]に だれか いるようです。"],
  ],
  reibun: [
    [["Tôi đọc trên báo thấy nói là tháng 1 sẽ có cuộc thi hùng biện tiếng Nhật. Anh Miller có tham gia thử xem sao không?","新聞[しんぶん]で 読[よ]んだんですが、1月[がつ]に 日本語[にほんご]の スピーチ大会[たいかい]が あるそうですよ。ミラーさんも 出[で]て みませんか。"],["Thế à. Để tôi sẽ cân nhắc thử xem.","そうですか。考[かんが]えて みます。"]],
    [["Nghe nói thời nhỏ chị Klara sống ở Pháp.","クララさんは 子[こ]どもの とき、フランスに 住[す]んで いたそうです。"],["Thảo nào chị ấy biết tiếng Pháp.","それで、フランス語[ご]も わかるんですね。"]],
    [["Nghe nói từ điển điện tử mới của Công ty Điện Power dễ sử dụng và tốt lắm đấy.","パワー電気[でんき]の 新[あたら]しい 電子辞書[でんしじしょ]は とても 使[つか]いやすくて、いいそうですよ。"],["Vâng, tôi đã mua rồi.","ええ、わたしは もう 買[か]いました。"]],
    [["Nghe nói thầy Watt là một giáo viên nghiêm khắc nhỉ?","ワット先生[せんせい]は 厳[きび]しい 先生[せんせい]だそうですね。"],["Ừ, nhưng giờ học của thầy thú vị lắm đấy.","ええ。でも、授業[じゅぎょう]は とても おもしろいですよ。"]],
    [["Tiếng người nghe vui nhộn nhỉ.","にぎやかな 声[こえ]が しますね。"],["Vâng. Có lẽ họ đang có tiệc hay gì đấy.","ええ。パーティーでも して いるようですね。"]],
    [["Đông người tập trung nhỉ.","人[ひと]が 大勢[おおぜい] 集[あつ]まって いますね。"],["Hình như có tai nạn nhỉ. Có xe ô-tô cảnh sát và xe cấp cứu ở đây đấy.","事故[じこ]のようですね。パトカーと 救急車[きゅうきゅうしゃ]が 来[き]て いますよ。"]],
  ],
  kaiwa: {
    title: "Nghe nói chị ấy đã đính hôn",
    titleJa: "婚約[こんやく]したそうです",
    checked: false,
    voice: {"Watanabe":"女","Takahashi":"男","Hayashi":"女"},
    lines: [
      ["Watanabe","Xin phép tôi về trước.","お先[さき]に 失礼[しつれい]します。"],
      ["Takahashi","A, chị Watanabe, đợi một chút. Tôi cũng về luôn.","あ、渡辺[わたなべ]さん、ちょっと 待[ま]って ください。僕[ぼく]も 帰[かえ]ります。"],
      ["Watanabe","Xin lỗi, tôi rất vội.","すみません。ちょっと 急[いそ]ぎますので。"],
      ["Takahashi","Chị Watanabe dạo này về sớm nhỉ. Có vẻ như là chị ấy mới có người yêu.","渡辺[わたなべ]さん、このごろ 早[はや]く 帰[かえ]りますね。どうも 恋人[こいびと]が できたようですね。"],
      ["Hayashi","Ô, anh không biết à. Gần đây nghe nói chị ấy mới đính hôn đấy.","あら、知[し]らなかったんですか。この間[あいだ] 婚約[こんやく]したそうですよ。"],
      ["Takahashi","Thế á? Ai? Bạn trai của chị ấy là ai thế?","えっ、だれですか、相手[あいて]は。"],
      ["Hayashi","Là anh Suzuki ở Công ty IMC.","IMCの 鈴木[すずき]さんですよ。"],
      ["Takahashi","Ô, anh Suzuki ấy à?","えっ、鈴木[すずき]さん？"],
      ["Hayashi","Nghe nói họ đã quen nhau trong đám cưới của anh Watt đấy.","ワットさんの 結婚式[けっこんしき]で 知[し]り合[あ]ったそうですよ。"],
      ["Takahashi","Thế à.","そうですか。"],
      ["Hayashi","Anh Takahashi, thế còn anh thì thế nào?","ところで、高橋[たかはし]さんは？"],
      ["Takahashi","Tôi ấy à? Đối với tôi thì công việc là người yêu.","僕[ぼく]ですか。僕[ぼく]は 仕事[しごと]が 恋人[こいびと]です。"],
    ],
    words: ["婚約します","どうも","恋人","相手","知り合います"],
  },
  kanji: [
    ["医","Y","y, y học; chữa bệnh","イ","",[["医者","いしゃ","bác sĩ"],["医学","いがく","y học"],["歯医者","はいしゃ","nha sĩ"],["医院","いいん","phòng khám"],["医療","いりょう","y tế, chữa trị"],["医師","いし","bác sĩ (trang trọng)"],["医薬品","いやくひん","dược phẩm"]],"匸 + 矢","Gồm 匸 (cái hộp hở một bên) bao lấy 矢 (mũi tên) — vốn là hộp đựng tên; tiếng Nhật dùng chữ này làm dạng giản lược của 醫 (chữa bệnh). Gặp trong 医者, 医学, 医院."],
    ["比","TỶ","so sánh; tỷ lệ","ヒ","くら(べる)",[["比べる","くらべる","so sánh"],["比較","ひかく","sự so sánh"],["比較的","ひかくてき","tương đối, khá là"],["対比","たいひ","đối chiếu, tương phản"],["比例","ひれい","tỷ lệ thuận"]],"匕","Hai hình người 匕 đứng sát cạnh nhau, cùng quay về một hướng — đặt cạnh nhau để so sánh. Phân biệt với 北, nơi hai người quay lưng vào nhau."],
    ["約","ƯỚC","ước hẹn; khoảng, chừng; rút gọn","ヤク","",[["約束","やくそく","lời hứa, cuộc hẹn"],["予約","よやく","đặt trước"],["約百人","やくひゃくにん","khoảng một trăm người"],["婚約","こんやく","đính hôn"],["節約する","せつやくする","tiết kiệm"],["契約","けいやく","hợp đồng"],["要約","ようやく","tóm tắt"]],"糸 + 勺","Bộ mịch 糸 (sợi tơ) cạnh 勺 (cái muôi). Mẹo nhớ: thắt một nút dây để ghi nhớ lời hẹn ước."],
    ["賛","TÁN","tán thành; khen ngợi","サン","",[["賛成する","さんせいする","tán thành, đồng ý"],["賞賛する","しょうさんする","khen ngợi, tán dương"],["賛否","さんぴ","tán thành hay phản đối"],["絶賛","ぜっさん","hết lời khen ngợi"]],"夫 + 貝","Dạng cũ là 贊: hai người tiến lên dâng 貝 (vỏ sò, lễ vật) để góp sức — gợi nghĩa giúp đỡ, đồng tình; nay viết gọn thành hai chữ 夫 trên 貝."],
  ],
};
