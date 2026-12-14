// Bài 46 (Minna no Nihongo Sơ cấp 2, N4): từ vựng, mẫu câu, ví dụ, hội thoại và kanji. Sửa trực tiếp ở đây.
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
    ["渡します","わたします","đưa, trao","このしょるいをたなかさんにわたしてください。","Hãy đưa tài liệu này cho anh Tanaka.","Động từ nhóm I","渡す"],
    ["帰って来ます","かえってきます","trở về","ちちはしちじごろかえってきます。","Bố tôi về nhà khoảng 7 giờ.","Động từ nhóm III","帰って来る"],
    ["出ます","でます","xuất phát, rời bến [xe buýt ～] [バスが〜]","らいげつ、はじめてサッカーのしあいにでます。","Tháng sau lần đầu tiên tôi ra sân thi đấu bóng đá.","Động từ nhóm II","出ます#46"],
    ["届きます","とどきます","đến [hành lý ～] [荷物が〜]","くにからにもつがとどきました。","Hàng gửi từ quê nhà đã đến.","Động từ nhóm I","届く"],
    ["入学します","にゅうがくします","nhập học [đại học] [大学に〜]","あにはことしのしがつにだいがくににゅうがくしました。","Anh trai tôi vào đại học tháng 4 năm nay.","Danh động từ (する)","入学する"],
    ["卒業します","そつぎょうします","tốt nghiệp [đại học] [大学を〜]","きょねん、だいがくをそつぎょうしました。","Năm ngoái tôi đã tốt nghiệp đại học.","Danh động từ (する)"],
    ["焼きます","やきます","nướng","まいあさ、パンをやいてたべます。","Sáng nào tôi cũng nướng bánh mì để ăn.","Động từ nhóm I","焼く"],
    ["焼けます","やけます","nướng chín [bánh mì ～], nướng chín [thịt ～] [パンが〜、肉が〜]","かじでいえがやけてしまいました。","Ngôi nhà đã bị cháy rụi vì hỏa hoạn.","Động từ nhóm II"],
    ["留守","るす","vắng nhà, đi vắng","らいしゅうはりょこうでいえをるすにします。","Tuần sau tôi đi du lịch, nhà sẽ vắng người.","Danh từ"],
    ["宅配便","たくはいびん","hàng được chuyển phát tận nhà, dịch vụ chuyển phát tận nhà","ともだちにたくはいびんでほんをおくりました。","Tôi đã gửi sách cho bạn bằng dịch vụ chuyển phát.","Danh từ"],
    ["原因","げんいん","nguyên nhân","かじのげんいんはまだわかっていません。","Nguyên nhân vụ hỏa hoạn vẫn chưa được làm rõ.","Danh từ"],
    ["こちら","こちら","phía tôi, tôi","では、こちらからでんわします。","Vậy thì phía tôi sẽ gọi điện lại.","Đại từ"],
    ["〜の所","のところ","chỗ ～","いま、えきのところにいます。すぐそちらへいきます。","Bây giờ tôi đang ở chỗ nhà ga. Tôi sẽ đến chỗ anh ngay.","Danh từ"],
    ["半年","はんとし","nửa năm","にほんにきてからはんとしになります。","Tôi đến Nhật đã được nửa năm.","Danh từ"],
    ["ちょうど","ちょうど","vừa đúng, đúng","いま、ちょうどじゅうにじです。","Bây giờ đúng 12 giờ.","Trạng từ"],
    ["たった今","たったいま","vừa mới (dùng với thể quá khứ, biểu thị sự hoàn thành)","たなかさんはたったいまでかけたところです。","Anh Tanaka vừa mới ra ngoài xong.","Trạng từ"],
    ["今いいですか。","いまいいですか","Bây giờ có nói chuyện được không?","","","Cụm / Thành ngữ"],
    ["ガスサービスセンター","ガスサービスセンター","trung tâm dịch vụ cung ứng ga","ガスレンジがこわれたので、ガスサービスセンターにでんわしました。","Bếp gas bị hỏng nên tôi đã gọi cho trung tâm dịch vụ gas.","Danh từ"],
    ["ガスレンジ","ガスレンジ","bếp ga","ガスレンジのひがつかないんですが。","Bếp gas không bật lửa được ạ.","Danh từ"],
    ["具合","ぐあい","tình trạng, trạng thái","あさからぐあいがわるいので、はやくかえります。","Từ sáng tôi thấy không khỏe nên sẽ về sớm.","Danh từ"],
    ["申し訳ありません。","もうしわけありません","Xin lỗi.","おくれてもうしわけありません。","Thành thật xin lỗi vì tôi đến muộn.","Cụm / Thành ngữ","申し訳ありません"],
    ["どちら様でしょうか。","どちらさまでしょうか","Ai đấy ạ?","すみませんが、どちらさまでしょうか。","Xin lỗi, xin hỏi ai đấy ạ?","Cụm / Thành ngữ","どちら様でしょうか"],
    ["お待たせしました。","おまたせしました","Xin lỗi đã bắt anh/chị chờ lâu.","おまたせしました。コーヒーです。","Xin lỗi đã để quý khách đợi. Cà phê của quý khách đây ạ.","Cụm / Thành ngữ","お待たせしました"],
    ["向かいます","むかいます","đi đến đấy","いま、えきにむかっています。","Bây giờ tôi đang trên đường đến ga.","Động từ nhóm I","向かう"],
    ["ついています","ついています","may","","","Động từ nhóm II"],
    ["床","ゆか","sàn","","","Danh từ"],
    ["転びます","ころびます","ngã","","","Động từ nhóm I"],
    ["ベル","ベル","chuông cửa","","","Danh từ"],
    ["鳴ります","なります","reng, kêu","かいぎのとちゅうでけいたいでんわがなってしまいました。","Điện thoại di động reo lên giữa cuộc họp.","Động từ nhóm I"],
    ["慌てて","あわてて","vội vàng","","","Trạng từ"],
    ["順番に","じゅんばんに","theo thứ tự","","","Trạng từ"],
    ["出来事","できごと","sự việc","","","Danh từ"],
  ],
  bunkei: [
    ["Cuộc họp sẽ bắt đầu bây giờ.","会議[かいぎ]は 今[いま]から 始[はじ]まる ところです。"],
    ["Anh ấy mới tốt nghiệp đại học vào tháng 3.","彼[かれ]は 3月[がつ]に 大学[だいがく]を 卒業[そつぎょう]した ばかりです。"],
    ["Anh Miller chắc chắn là có ở phòng họp.","ミラーさんは 会議室[かいぎしつ]に いる はずです。"],
  ],
  reibun: [
    [["A-lô, tôi là Tanaka đây, bây giờ có nói chuyện được không?","もしもし、田中[たなか]ですが、今[いま] いいでしょうか。"],["Xin lỗi, bây giờ tôi đang chuẩn bị lên tàu. Tí nữa, tôi sẽ gọi lại.","すみません。今[いま]から 電車[でんしゃ]に 乗[の]る ところなんです。あとで こちらから 電話[でんわ]します。"]],
    [["Anh/Chị đã biết nguyên nhân hỏng chưa?","故障[こしょう]の 原因[げんいん]は もう わかりましたか。"],["Chưa. Bây giờ tôi đang xem.","いいえ、今[いま] 調[しら]べて いる ところです。"]],
    [["Chị Watanabe có ở đây không?","渡辺[わたなべ]さんは いますか。"],["Ồ, chị ấy vừa mới về xong. Có thể chị ấy vẫn còn đang ở chỗ thang máy.","あ、たった今[いま] 帰[かえ]った ところです。まだ エレベーターの ところに いるかも しれません。"]],
    [["Công việc của anh/chị thế nào?","仕事[しごと]は どうですか。"],["Tôi mới vào công ty tháng trước nên vẫn chưa nắm được hết.","先月[せんげつ] 会社[かいしゃ]に 入[はい]った ばかりなので、まだ よく わかりません。"]],
    [["Cái máy quay video này tôi mới mua tuần trước, thế mà đã hỏng rồi.","この ビデオカメラ、先週[せんしゅう] 買[か]った ばかりなのに、もう 壊[こわ]れて しまいました。"],["Nào, đưa tôi xem nào.","じゃ、ちょっと 見[み]せて ください。"]],
    [["Anh Miller vẫn chưa đến à?","ミラーさんは まだですか。"],["Lúc nãy anh ấy có gọi cho tôi từ ga, nên chắc chắn là đến ngay bây giờ đấy.","さっき 駅[えき]から 電話[でんわ]が ありましたから、もうすぐ 来[く]る はずです。"]],
  ],
  kaiwa: {
    title: "Tuần trước mới nhờ người ta sửa cho, vậy mà...",
    titleJa: "先週[せんしゅう] 直[なお]して もらった ばかりなのに、また……",
    checked: false,
    voice: {"Nhân viên":"女","Thawaphon":"男"},
    lines: [
      ["Nhân viên","Vâng Trung tâm dịch vụ ga nghe đây ạ.","はい、ガスサービスセンターです。"],
      ["Thawaphon","Xin lỗi, cái bếp ga nhà tôi bị trục trặc....","あのう、ガスレンジの 具合[ぐあい]が おかしいんですが……。"],
      ["Nhân viên","Cụ thể như thế nào ạ?","どんな 具合[ぐあい]ですか。"],
      ["Thawaphon","Tuần trước mới nhờ người ta sửa cho thế mà lửa lại không lên. Vì nguy hiểm, nên nhờ các anh đến sửa giúp ngay cho có được không?","先週[せんしゅう] 直[なお]して もらった ばかりなのに、また 火[ひ]が つかないんです。危[あぶ]ないので、すぐ 見[み]に 来[き]て いただけませんか。"],
      ["Nhân viên","Được rồi ạ. Khoảng 5 giờ chúng tôi sẽ đến được. Xin anh cho biết tên và địa chỉ.","わかりました。5時[じ]ごろには 行[い]けると 思[おも]います。お名前[なまえ]と ご住所[じゅうしょ]を お願[ねが]いします。"],
      ["Thawaphon","A-lô, theo hẹn thì khoảng 5 giờ, nhân viên chắc chắn sẽ đến sửa giúp tôi bếp ga, thế mà vẫn chưa đến ạ?","もしもし、5時[じ]ごろ ガスレンジを 見[み]に 来[き]て くれる はずなんですが、まだですか。"],
      ["Nhân viên","Xin lỗi anh. Anh cho tôi xin tên của anh?","申[もう]し訳[わけ] ありません。どちら様[さま]でしょうか。"],
      ["Thawaphon","Tên tôi là Thawaphon.","タワポンと いいます。"],
      ["Nhân viên","Xin anh chờ cho một chút. Tôi sẽ liên lạc với người phụ trách.","少々[しょうしょう] お待[ま]ち ください。係[かかり]の 者[もの]に 連絡[れんらく]しますので。"],
      ["Nhân viên","Xin lỗi vì để anh phải chờ. Bây giờ nhân viên chúng tôi đang trên đường đến chỗ anh. Xin anh đợi thêm khoảng 10 phút nữa nhé.","お待[ま]たせしました。今[いま] 係[かかり]の 者[もの]が そちらに 向[む]かって いる ところです。あと 10分[ぷん]ぐらい お待[ま]ち ください。"],
    ],
    words: ["ガスサービスセンター","ガスレンジ","具合","申し訳ありません。","どちら様でしょうか。","お待たせしました。","向かいます"],
  },
  kanji: [
    ["帰","QUY","về, trở về","キ","かえ(る), かえ(す)",[["帰る","かえる","về"],["帰国","きこく","về nước"],["帰り","かえり","lúc về, đường về"]],"丨 + 丿 + 彐 + 冖 + 巾","Dạng giản lược của 歸; phần bên phải là cái chổi 帚 — xưa chỉ cô dâu cầm chổi về nhà chồng, từ đó có nghĩa 'trở về'."],
    ["宅","TRẠCH","nhà ở; nhà (của ai đó)","タク","",[["お宅","おたく","nhà (của người khác, cách nói lịch sự)"],["帰宅","きたく","về nhà"],["自宅","じたく","nhà riêng, nhà mình"],["住宅","じゅうたく","nhà ở"],["宅配便","たくはいびん","dịch vụ giao hàng tận nhà"],["社宅","しゃたく","nhà ở do công ty cấp"]],"宀 + 乇","Mái nhà 宀 che trên 乇 (cây non bám rễ, âm タク) — nơi con người bám trụ, sinh sống dưới mái nhà; nghĩa là nhà ở."],
    ["部","BỘ","bộ phận; phòng, ban; phần","ブ","",[["全部","ぜんぶ","toàn bộ, tất cả"],["部屋","へや","căn phòng"],["部長","ぶちょう","trưởng phòng"],["一部","いちぶ","một phần"],["テニス部","テニスぶ","câu lạc bộ quần vợt"],["工学部","こうがくぶ","khoa kỹ thuật"],["大部分","だいぶぶん","phần lớn"]],"立 + 口 + 阝","Bên trái là 咅 (trông như 立 đặt trên 口), bên phải là bộ ấp 阝 (vùng đất). Mẹo nhớ: vùng đất được chia thành từng khu, từng phần — nên chữ mang nghĩa 'bộ phận, phòng ban'."],
  ],
};
