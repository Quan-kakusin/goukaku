// Bài 49 (Minna no Nihongo Sơ cấp 2, N4): từ vựng, mẫu câu, ví dụ, hội thoại và kanji. Sửa trực tiếp ở đây.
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
    ["利用します","りようします","sử dụng","このとしょかんはだれでもむりょうでりようできます。","Ai cũng có thể sử dụng thư viện này miễn phí.","Danh động từ (する)"],
    ["勤めます","つとめます","làm việc [ở công ty] [会社に〜]","ちちはぎんこうにつとめています。","Bố tôi làm việc ở ngân hàng.","Động từ nhóm II","勤める"],
    ["掛けます","かけます","ngồi xuống [ghế] [いすに〜]","コートはここにかけてください。","Áo khoác hãy treo ở đây.","Động từ nhóm II","掛けます#49"],
    ["過ごします","すごします","trải qua","なつやすみはどうすごしましたか。","Kỳ nghỉ hè bạn đã trải qua thế nào?","Động từ nhóm I","過ごす"],
    ["いらっしゃいます","いらっしゃいます","ở, đi, đến (kính ngữ của います, いきます, きます)","ぶちょうはなんじごろいらっしゃいますか。","Trưởng phòng khoảng mấy giờ sẽ đến ạ?","Động từ nhóm I"],
    ["召し上がります","めしあがります","ăn, uống (kính ngữ của たべます, のみます)","つめたいうちにめしあがってください。","Xin mời dùng khi còn lạnh ạ.","Động từ nhóm I","召し上がる"],
    ["おっしゃいます","おっしゃいます","nói, tên là ～ (kính ngữ của いいます)","せんせいがおっしゃったとおりにしました。","Tôi đã làm đúng như thầy nói.","Động từ nhóm I","おっしゃる"],
    ["なさいます","なさいます","làm (kính ngữ của します)","おのみものはなにになさいますか。","Quý khách dùng đồ uống gì ạ?","Động từ nhóm I","なさる"],
    ["ご覧になります","ごらんになります","xem (kính ngữ của みます)","こちらのしりょうをごらんください。","Xin mời xem tài liệu này ạ.","Động từ nhóm I","ご覧になる"],
    ["ご存じです","ごぞんじです","biết (kính ngữ của しって います)","やまだせんせいのでんわばんごうをごぞんじですか。","Anh/chị có biết số điện thoại của thầy Yamada không ạ?","Cụm / Thành ngữ"],
    ["あいさつ","あいさつ","chào hỏi (～を します: chào), lời chào mừng","あさあったら、げんきにあいさつしましょう。","Buổi sáng gặp nhau thì hãy chào hỏi thật vui vẻ.","Danh từ","あいさつ#49"],
    ["旅館","りょかん","nhà khách kiểu Nhật truyền thống","きょうとではふるいりょかんにとまりました。","Ở Kyoto tôi đã trọ tại một lữ quán cổ.","Danh từ"],
    ["バス停","バスてい","bến xe buýt","いえのまえにバスていがあるので、べんりです。","Trước nhà có trạm xe buýt nên tiện lợi.","Danh từ"],
    ["奥様","おくさま","vợ của người khác (kính ngữ của おくさん)","","","Danh từ"],
    ["〜様","さま","(kính ngữ của ～さん)","おきゃくさま、こちらへどうぞ。","Thưa quý khách, xin mời đi lối này.","Hậu tố","〜様#49"],
    ["たまに","たまに","thi thoảng","りょうりはたまにしかしません。","Thỉnh thoảng tôi mới nấu ăn.","Trạng từ"],
    ["どなたでも","どなたでも","vị nào cũng (kính ngữ của だれでも)","","","Đại từ"],
    ["〜といいます","といいます","tên là ～","はじめまして。ミンといいます。よろしくおねがいします。","Rất vui được gặp anh chị. Tôi tên là Minh. Rất mong được giúp đỡ.","Cụm / Thành ngữ"],
    ["－年－組","ねんくみ","tổ － năm thứ －","むすこはにねんさんくみです。","Con trai tôi học lớp 3 khối 2.","Cụm / Thành ngữ","〜年〜組"],
    ["出します","だします","bị [sốt] [熱を〜]","もえるごみはげつ・すい・きんにだしてください。","Rác cháy được hãy đem ra vào thứ Hai, thứ Tư, thứ Sáu.","Động từ nhóm I"],
    ["よろしくお伝えください。","よろしくおつたえください","Cho tôi gửi lời hỏi thăm.","おかあさんによろしくおつたえください。","Cho tôi gửi lời hỏi thăm mẹ bạn nhé.","Cụm / Thành ngữ","よろしくお伝えください"],
    ["失礼いたします。","しつれいいたします","Xin phép thầy tôi cúp máy ạ. (kính ngữ của しつれいします)","では、しつれいいたします。","Vậy tôi xin phép ạ.","Cụm / Thành ngữ","失礼いたします"],
    ["経歴","けいれき","lí lịch","","","Danh từ"],
    ["医学部","いがくぶ","khoa y","","","Danh từ"],
    ["目指します","めざします","hướng đến, muốn trở thành","","","Động từ nhóm I"],
    ["進みます","すすみます","học lên","","","Động từ nhóm I"],
    ["iPS細胞","アイピーエスさいぼう","tế bào iPS","","","Danh từ"],
    ["開発します","かいはつします","phát triển","","","Danh động từ (する)"],
    ["マウス","マウス","chuột","","","Danh từ"],
    ["ヒト","ヒト","người","","","Danh từ"],
    ["受賞します","じゅしょうします","nhận giải thưởng","やまだせんせいのしょうせつがぶんがくしょうをじゅしょうしました。","Tiểu thuyết của thầy Yamada đã đoạt giải thưởng văn học.","Danh động từ (する)","受賞する"],
    ["講演会","こうえんかい","buổi nói chuyện","","","Danh từ"],
  ],
  bunkei: [
    ["Tổ trưởng đã về nhà rồi.","課長[かちょう]は 帰[かえ]られました。"],
    ["Giám đốc đã về nhà rồi.","社長[しゃちょう]は もう お帰[かえ]りに なりました。"],
    ["Trưởng phòng đi công tác ở Mỹ.","部長[ぶちょう]は アメリカへ 出張[しゅっちょう]なさいます。"],
    ["Xin anh/chị đợi một lát.","しばらく お待[ま]ち ください。"],
  ],
  reibun: [
    [["Anh/Chị đã đọc quyển sách này chưa?","この 本[ほん]は もう お読[よ]みに なりましたか。"],["Vâng, tôi đã đọc rồi.","ええ、もう 読[よ]みました。"]],
    [["Trưởng phòng đâu rồi ạ?","部長[ぶちょう]は どちらですか。"],["Trưởng phòng đã đi ra ngoài lúc nãy.","さっき お出[で]かけに なりました。"]],
    [["Anh/Chị có hay xem phim không?","よく 映画[えいが]を ご覧[らん]に なりますか。"],["Ừ, thi thoảng tôi đi xem với vợ.","そうですね。たまに 妻[つま]と 見[み]に 行[い]きます。"]],
    [["Anh/Chị có biết con trai của anh Ogawa đã đỗ vào trường Đại học Sakura không?","小川[おがわ]さんの 息子[むすこ]さんが さくら大学[だいがく]に 合格[ごうかく]したのを ご存[ぞん]じですか。"],["Không, tôi không biết.","いいえ、知[し]りませんでした。"]],
    [["Tên anh là gì ạ?","お名前[なまえ]は 何[なん]と おっしゃいますか。"],["Tôi là Watt.","ワットと いいます。"]],
    [["Anh/Chị làm nghề gì ạ?","お仕事[しごと]は 何[なに]を なさって いますか。"],["Tôi là nhân viên ngân hàng. Tôi làm ở ngân hàng Apple.","銀行員[ぎんこういん]です。アップル銀行[ぎんこう]に 勤[つと]めて います。"]],
    [["Trưởng phòng Matsumoto có ở đây không?","松本部長[まつもとぶちょう]は いらっしゃいますか。"],["Có, ở phòng này ạ. Mời anh/chị vào.","ええ、こちらの お部屋[へや]です。どうぞ お入[はい]り ください。"]],
  ],
  kaiwa: {
    title: "Nhờ thầy nhắn giúp",
    titleJa: "よろしく お伝[つた]え ください",
    checked: false,
    voice: {"Giáo viên":"男","Klara":"女"},
    lines: [
      ["Giáo viên","Vâng, trường Tiểu học Himawari nghe đây ạ.","はい、ひまわり小学校[しょうがっこう]です。"],
      ["Klara","Xin chào. Tôi là mẹ của Hans Schmidt ở tổ 2 năm thứ 5, xin hỏi cô Ito có ở đó không ạ?","おはよう ございます。5年[ねん]2組[くみ]の ハンス・シュミットの 母[はは]ですが、伊藤先生[いとうせんせい]は いらっしゃいますか。"],
      ["Giáo viên","Cô ấy chưa đến ạ....","まだ 来[き]て いないんですが……。"],
      ["Klara","Thế thì nhờ thầy nhắn lại với cô Ito có được không ạ?","では、伊藤先生[いとうせんせい]に 伝[つた]えて いただけませんか。"],
      ["Giáo viên","Vâng. Có gì thế ạ?","はい、何[なん]でしょうか。"],
      ["Klara","Thực ra là tối qua Hans bị sốt, đến sáng nay nhiệt độ vẫn chưa hạ.","実[じつ]は ゆうべ ハンスが 熱[ねつ]を 出[だ]しまして、けさに なっても まだ 下[さ]がらないんです。"],
      ["Giáo viên","Thế thì gay nhỉ.","それは いけませんね。"],
      ["Klara","Vì thế hôm nay tôi cho cháu nghỉ ở nhà, nhờ thầy nhắn lại với cô Ito giúp.","それで きょうは 学校[がっこう]を 休[やす]ませますので、伊藤先生[いとうせんせい]に よろしく お伝[つた]え ください。"],
      ["Giáo viên","Vâng, được rồi ạ. Mong cháu mau khỏi bệnh.","わかりました。どうぞ お大事[だいじ]に。"],
      ["Klara","Cám ơn thầy. Chào thầy.","ありがとう ございます。失礼[しつれい]いたします。"],
    ],
    words: ["－年－組","出します","よろしくお伝えください。","失礼いたします。"],
  },
  kanji: [
    ["奥","ÁO","phía trong cùng; sâu bên trong; vợ (người khác)","オウ","おく",[["奥様","おくさま","vợ của người khác (kính ngữ của おくさん)"],["奥","おく","phía trong, sâu bên trong"],["奥さん","おくさん","vợ (của người khác), bà"],["奥歯","おくば","răng hàm"],["奥ゆかしい","おくゆかしい","thanh nhã, kín đáo"],["奥行き","おくゆき","chiều sâu"]],"冂 + 米 + 大","Khung 冂 (gian nhà) bao lấy 米, bên dưới là 大. Nghĩa gốc là góc sâu kín nhất trong nhà — 'phía trong cùng'; người vợ ở gian trong nên được gọi là 奥さん."],
    ["部","BỘ","bộ phận; phòng, ban; phần","ブ","",[["医学部","いがくぶ","khoa y"],["全部","ぜんぶ","toàn bộ, tất cả"],["部屋","へや","căn phòng"],["部長","ぶちょう","trưởng phòng"],["一部","いちぶ","một phần"],["テニス部","テニスぶ","câu lạc bộ quần vợt"],["工学部","こうがくぶ","khoa kỹ thuật"],["大部分","だいぶぶん","phần lớn"]],"立 + 口 + 阝","Bên trái là 咅 (trông như 立 đặt trên 口), bên phải là bộ ấp 阝 (vùng đất). Mẹo nhớ: vùng đất được chia thành từng khu, từng phần — nên chữ mang nghĩa 'bộ phận, phòng ban'."],
    ["進","TIẾN","tiến lên; tiến bộ","シン","すす(む), すす(める)",[["進みます","すすみます","học lên"],["進める","すすめる","xúc tiến, đẩy (công việc)"],["進学","しんがく","học lên cao"],["進歩","しんぽ","tiến bộ"],["進化","しんか","tiến hóa"],["昇進","しょうしん","thăng chức"],["先進国","せんしんこく","nước phát triển"]],"辶 + 隹","Bộ sước 辶 (bước đi) chỉ nghĩa, 隹 (chim đuôi ngắn) là phần còn lại của chữ cổ; nghĩa là tiến lên. Các chữ có 辶 như 近, 遠, 運, 送, 通 đều liên quan đến di chuyển."],
  ],
};
