// Bài 45 (Minna no Nihongo Sơ cấp 2, N4): từ vựng, mẫu câu, ví dụ, hội thoại và kanji. Sửa trực tiếp ở đây.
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
    ["信じます","しんじます","tin","かれのはなしはしんじられません。","Tôi không thể tin chuyện của anh ta.","Động từ nhóm II","信じる"],
    ["キャンセルします","キャンセルします","hủy","きゅうにねつがでたので、ホテルのよやくをキャンセルしました。","Đột nhiên bị sốt nên tôi đã hủy đặt phòng khách sạn.","Danh động từ (する)","キャンセルする"],
    ["知らせます","しらせます","thông báo","しけんのけっかがわかったら、しらせてください。","Khi biết kết quả thi thì báo cho tôi nhé.","Động từ nhóm II","知らせる"],
    ["保証書","ほしょうしょ","phiếu bảo hành","しゅうりにだすときは、ほしょうしょをもってきてください。","Khi mang đi sửa, hãy mang theo giấy bảo hành.","Danh từ"],
    ["領収書","りょうしゅうしょ","hóa đơn","すみません、りょうしゅうしょをおねがいします。","Xin lỗi, cho tôi xin hóa đơn.","Danh từ"],
    ["キャンプ","キャンプ","cắm trại","なつやすみにかぞくでやまへキャンプにいきました。","Kỳ nghỉ hè cả nhà tôi đi cắm trại trên núi.","Danh từ; Danh động từ (する)"],
    ["中止","ちゅうし","hủy","あめでうんどうかいがちゅうしになりました。","Vì mưa nên hội thao đã bị hủy.","Danh từ; Danh động từ (する)"],
    ["点","てん","điểm, điểm số","にほんごのテストで90てんをとりました。","Tôi được 90 điểm bài kiểm tra tiếng Nhật.","Danh từ"],
    ["梅","うめ","hoa mơ","","","Danh từ"],
    ["110番","ひゃくとおばん","số điện thoại báo cảnh sát khi khẩn cấp","","","Danh từ"],
    ["119番","ひゃくじゅうきゅうばん","số điện thoại báo cháy khi khẩn cấp","","","Danh từ"],
    ["急に","きゅうに","đột nhiên","きゅうにあめがふってきました。","Trời đột nhiên đổ mưa.","Trạng từ","急に#45"],
    ["無理に","むりに","cố, gắng (làm không hợp lý)","","","Trạng từ"],
    ["楽しみにしています","たのしみにしています","tôi rất mong chờ","らいげつのりょこうをたのしみにしています。","Tôi rất mong chờ chuyến du lịch tháng sau.","Cụm / Thành ngữ"],
    ["以上です。","いじょうです","Xin hết.","きょうのほうこくはいじょうです。","Báo cáo hôm nay xin hết.","Cụm / Thành ngữ","以上です"],
    ["係員","かかりいん","người phụ trách","わからないばあいは、ちかくのかかりいんにきいてください。","Trường hợp không hiểu, xin hãy hỏi nhân viên gần đó.","Danh từ"],
    ["コース","コース","đường chạy ma-ra-tông","このマラソンのコースはさかがおおくてたいへんです。","Đường chạy marathon này nhiều dốc nên rất vất vả.","Danh từ"],
    ["スタート","スタート","xuất phát","マラソンはあさ9じにスタートします。","Cuộc thi marathon xuất phát lúc 9 giờ sáng.","Danh từ; Danh động từ (する)"],
    ["－位","い","thứ －","マラソンたいかいで3いになりました。","Tôi đã về thứ ba trong cuộc thi marathon.","Hậu tố","〜位"],
    ["優勝します","ゆうしょうします","chiến thắng","わたしたちのチームがサッカーたいかいでゆうしょうしました。","Đội chúng tôi đã vô địch giải bóng đá.","Danh động từ (する)","優勝する"],
    ["悩み","なやみ","điều bận tâm, điều khổ tâm","なにかなやみがあったら、いつでもそうだんしてください。","Nếu có điều gì phiền lòng, hãy tâm sự với tôi bất cứ lúc nào.","Danh từ"],
    ["目覚まし[時計]","めざましどけい; めざまし","[đồng hồ] báo thức","めざましどけいを6じにセットしました。","Tôi đã đặt đồng hồ báo thức lúc 6 giờ.","Danh từ","目覚まし時計"],
    ["目が覚めます","めがさめます","tỉnh giấc, thức giấc","けさはごじにめがさめました。","Sáng nay tôi tỉnh giấc lúc 5 giờ.","Động từ nhóm II"],
    ["大学生","だいがくせい","sinh viên đại học","あにはだいがくせいで、とうきょうにすんでいます。","Anh trai tôi là sinh viên đại học, đang sống ở Tokyo.","Danh từ"],
    ["回答","かいとう","câu trả lời (～します: trả lời)","アンケートのかいとうをあつめて、けっかをまとめました。","Tôi đã thu thập câu trả lời khảo sát và tổng hợp kết quả.","Danh từ; Danh động từ (する)"],
    ["鳴ります","なります","kêu","かいぎのとちゅうでけいたいでんわがなってしまいました。","Điện thoại di động reo lên giữa cuộc họp.","Động từ nhóm I","鳴る"],
    ["セットします","セットします","đặt (giờ)","ねるまえにめざましどけいをセットするのをわすれました。","Tôi quên đặt đồng hồ báo thức trước khi ngủ.","Danh động từ (する)","セットする"],
    ["それでも","それでも","kể cả như thế, mặc dù như thế","なんどもせつめいしました。それでも、かれはわかってくれませんでした。","Tôi đã giải thích nhiều lần. Dù vậy anh ấy vẫn không hiểu cho.","Liên từ"],
  ],
  bunkei: [
    ["Trong trường hợp đánh mất thẻ thì hãy liên lạc với công ty thẻ ngay.","カードを なくした 場合[ばあい]は、すぐ カード会社[がいしゃ]に 連絡[れんらく]して ください。"],
    ["Tôi đã hẹn với cô ấy, thế mà cô ấy không đến.","約束[やくそく]を したのに、彼女[かのじょ]は 来[き]ませんでした。"],
  ],
  reibun: [
    [["Trường hợp tàu điện không hoạt động do động đất thì anh/chị đừng cố về nhà mà hãy ở lại công ty.","地震[じしん]で 電車[でんしゃ]が 止[と]まった 場合[ばあい]は、無理[むり]に 帰[かえ]らないで、会社[かいしゃ]に 泊[と]まって ください。"],["Vâng, tôi biết rồi.","はい、わかりました。"]],
    [["Đây là giấy bảo hành của cái máy vi tính này. Nếu máy có trục trặc thì hãy gọi cho số điện thoại này.","これは この パソコンの 保証書[ほしょうしょ]です。調子[ちょうし]が おかしい 場合[ばあい]は、この 番号[ばんごう]に 電話[でんわ]して ください。"],["Vâng ạ.","はい。"]],
    [["Xin lỗi, cho tôi hỏi ở thư viện này có lấy được tờ hóa đơn khi photocopy không?","すみません、この 図書館[としょかん]では コピーの 領収書[りょうしゅうしょ]が もらえますか。"],["Có. Khi cần thì anh/chị cứ nói nhé.","ええ。必要[ひつよう]な 場合[ばあい]は 言[い]って くださいね。"]],
    [["Trong trường hợp có hỏa hoạn hoặc động đất thì tuyệt đối không sử dụng thang máy.","火事[かじ]や 地震[じしん]の 場合[ばあい]は、絶対[ぜったい]に エレベーターを 使[つか]わないで ください。"],["Vâng ạ.","はい。"]],
    [["Bài phát biểu của anh/chị tốt chứ ạ?","スピーチは うまく いきましたか。"],["Không. Tôi đã luyện tập kỹ và học thuộc, thế mà đến giữa chừng lại quên mất.","いいえ。一生懸命[いっしょうけんめい] 練習[れんしゅう]して 覚[おぼ]えたのに、途中[とちゅう]で 忘[わす]れて しまいました。"]],
    [["Mùa đông mà hoa anh đào vẫn nở nhỉ.","冬[ふゆ]なのに、桜[さくら]が 咲[さ]いて いますね。"],["Há..., đấy không phải là hoa anh đào. Hoa mơ đấy.","えっ、あれは 桜[さくら]じゃ ありませんよ。梅[うめ]ですよ。"]],
  ],
  kaiwa: {
    title: "Tôi đã luyện tập nhiều, thế mà...",
    titleJa: "一生懸命[いっしょうけんめい] 練習[れんしゅう]したのに",
    checked: false,
    voice: {"Người phụ trách":"男","Tất cả mọi người tham gia":"男","Người tham gia 1":"男","Người tham gia 2":"女","Suzuki":"男","Miller":"男"},
    lines: [
      ["Người phụ trách","Thưa các vị, cuộc thi ma-ra-tông này là ma-ra-tông vì sức khỏe, mong các vị đừng cố quá sức mình. Nếu thấy người khó chịu thì hãy nói với người phụ trách nhé.","皆[みな]さん、この マラソンは 健康[けんこう]マラソンですから、無理[むり]を しないで ください。もし 気分[きぶん]が 悪[わる]く なったら、係員[かかりいん]に 言[い]って ください。"],
      ["Tất cả mọi người tham gia","Vâng.","はい。"],
      ["Người tham gia 1","Xin lỗi, trường hợp nhầm đường chạy thì phải làm thế nào?","すみません。コースを 間違[まちが]えた 場合[ばあい]は、どう したら いいですか。"],
      ["Người phụ trách","Vậy thì anh/chị hãy quay trở lại nơi đã nhầm và tiếp tục chạy.","元[もと]の 所[ところ]に 戻[もど]って、続[つづ]けて ください。"],
      ["Người tham gia 2","Cho tôi hỏi, nếu muốn bỏ cuộc giữa chừng thì sao?","あのう、途中[とちゅう]で やめたい 場合[ばあい]は？"],
      ["Người phụ trách","Trường hợp đó thì anh/chị hãy nói tên của mình cho người phụ trách ở gần nhất và ra về. Bây giờ đã đến giờ xuất phát.","その 場合[ばあい]は、近[ちか]くの 係員[かかりいん]に 名前[なまえ]を 言[い]ってから、帰[かえ]って ください。では、スタートの 時間[じかん]です。"],
      ["Suzuki","Anh Miller, cuộc thi ma-ra-tông thế nào?","ミラーさん、マラソンは どうでしたか。"],
      ["Miller","Tôi xếp thứ 2.","2位[い]でした。"],
      ["Suzuki","Thứ 2 ấy à? Anh giỏi quá nhỉ.","2位[い]ですか。すごいですね。"],
      ["Miller","Không đâu, tôi đã luyện tập nhiều, thế mà thật đáng tiếc là đã không thể về nhất.","いいえ、一生懸命[いっしょうけんめい] 練習[れんしゅう]したのに、優勝[ゆうしょう]できなくて、残念[ざんねん]です。"],
      ["Suzuki","Sang năm lại có nữa mà.","また 来年[らいねん]が ありますよ。"],
    ],
    words: ["係員","コース","スタート","－位","優勝します"],
  },
  kanji: [
    ["信","TÍN","tin, tin tưởng; tín hiệu; thư tín","シン","",[["信じます","しんじます","tin"],["信号","しんごう","đèn giao thông, tín hiệu"],["自信","じしん","sự tự tin"],["信用","しんよう","tín nhiệm, tin dùng"],["信頼","しんらい","tin cậy"],["信仰","しんこう","tín ngưỡng, đức tin"],["受信","じゅしん","nhận (tin, thư, sóng)"]],"亻 + 言","Người 亻 đứng cạnh lời nói 言. Người giữ đúng lời mình nói thì đáng tin — nên nghĩa là tin, tín nhiệm; mở rộng thành tin tức, tín hiệu (信号)."],
    ["勝","THẮNG","thắng; vượt trội, hơn","ショウ","か(つ), かっ, まさ(る)",[["優勝します","ゆうしょうします","chiến thắng"],["勝つ","かつ","thắng"],["勝負","しょうぶ","thắng thua, trận đấu"],["勝手に","かってに","tự ý, tùy tiện"],["一勝","いっしょう","một trận thắng"],["決勝","けっしょう","trận chung kết"],["勝る","まさる","vượt trội, hơn"]],"月 + 龹 + 力","Chữ gồm phần 朕 (bên trái 月, bên phải 龹) và bộ lực 力 (sức mạnh) ở dưới. Mẹo nhớ: dốc hết sức lực 力 thì giành được chiến thắng."],
  ],
};
