// Bài 50 (Minna no Nihongo Sơ cấp 2, N4): từ vựng, mẫu câu, ví dụ, hội thoại và kanji. Sửa trực tiếp ở đây.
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
    ["参ります","まいります","đi, đến (khiêm nhường ngữ của いきます, きます)","あしたじゅうじにそちらへまいります。","Ngày mai 10 giờ tôi sẽ đến chỗ anh chị.","Động từ nhóm I","参る"],
    ["おります","おります","ở (khiêm nhường ngữ của います)","にちようびはたいていいえにおります。","Chủ nhật thường thì tôi ở nhà.","Động từ nhóm I","おる"],
    ["いただきます","いただきます","ăn, uống, nhận (khiêm nhường ngữ của たべます, のみます, もらいます)","ぶちょうにおみやげをいただきました。","Tôi đã nhận được quà của trưởng phòng.","Động từ nhóm I"],
    ["申します","もうします","nói, tên là ～ (khiêm nhường ngữ của いいます)","はじめまして、リンともうします。","Xin chào, tôi tên là Linh.","Động từ nhóm I","申す"],
    ["いたします","いたします","làm (khiêm nhường ngữ của します)","そのしごとはわたしがいたします。","Công việc đó để tôi làm ạ.","Động từ nhóm I","いたす"],
    ["拝見します","はいけんします","xem (khiêm nhường ngữ của みます)","せんせいのさくひんをはいけんしました。","Em đã được xem tác phẩm của thầy.","Danh động từ (する)","拝見する"],
    ["存じます","ぞんじます","biết (khiêm nhường ngữ của しります)","そのけんはよくぞんじております。","Về việc đó tôi biết rõ ạ.","Động từ nhóm II","存じる"],
    ["伺います","うかがいます","hỏi, đến thăm (khiêm nhường ngữ của ききます, いきます)","はい、すぐうかがいます。","Vâng, tôi đến ngay ạ.","Động từ nhóm I","伺う"],
    ["お目にかかります","おめにかかります","gặp (khiêm nhường ngữ của あいます)","はじめておめにかかります。リンともうします。","Lần đầu được gặp anh chị. Tôi tên là Linh.","Động từ nhóm I","お目にかかる"],
    ["いれます","いれます","pha [cà phê] [コーヒーを〜]","","","Động từ nhóm II"],
    ["用意します","よういします","chuẩn bị sẵn","パーティーののみものはわたしがよういします。","Đồ uống cho bữa tiệc thì tôi sẽ chuẩn bị.","Danh động từ (する)","用意する"],
    ["私","わたくし","tôi (khiêm nhường ngữ của わたし)","わたくしがごあんないいたします。","Tôi xin phép dẫn đường ạ.","Đại từ"],
    ["ガイド","ガイド","hướng dẫn viên du lịch","ガイドさんがまちをあんないしてくれました。","Hướng dẫn viên đã dẫn chúng tôi đi tham quan thành phố.","Danh từ"],
    ["メールアドレス","メールアドレス","địa chỉ email","","","Danh từ"],
    ["スケジュール","スケジュール","lịch làm việc","らいしゅうのスケジュールをかくにんしてください。","Hãy kiểm tra lịch trình tuần sau.","Danh từ"],
    ["さ来週","さらいしゅう","tuần sau nữa","しけんはさらいしゅうのきんようびです。","Kỳ thi vào thứ sáu tuần sau nữa.","Danh từ"],
    ["さ来月","さらいげつ","tháng sau nữa","さらいげつ、ひっこすよていです。","Tôi dự định chuyển nhà vào tháng sau nữa.","Danh từ"],
    ["さ来年","さらいねん","năm sau nữa","おとうとはさらいねんだいがくをそつぎょうします。","Em trai tôi sẽ tốt nghiệp đại học vào năm sau nữa.","Danh từ"],
    ["初めに","はじめに","trước hết, đầu tiên","はじめになまえをかいてください。","Trước hết hãy viết tên.","Trạng từ"],
    ["緊張します","きんちょうします","hồi hộp","めんせつのとき、とてもきんちょうしました。","Lúc phỏng vấn tôi rất căng thẳng.","Danh động từ (する)","緊張する"],
    ["賞金","しょうきん","tiền thưởng","スピーチたいかいでゆうしょうして、しょうきんをもらいました。","Tôi đoạt giải nhất cuộc thi hùng biện và nhận được tiền thưởng.","Danh từ"],
    ["きりん","きりん","hươu cao cổ","どうぶつえんできりんをみました。","Tôi đã xem hươu cao cổ ở sở thú.","Danh từ"],
    ["ころ","ころ","lúc, thời","こどものころ、よくかわでおよぎました。","Hồi nhỏ tôi hay bơi ở sông.","Danh từ"],
    ["かないます","かないます","thành hiện thực [mơ ước ～] [夢が〜]","ちいさいころからのゆめがやっとかないました。","Ước mơ từ thuở nhỏ cuối cùng đã thành hiện thực.","Động từ nhóm I","かなう"],
    ["応援します","おうえんします","động viên","","","Danh động từ (する)"],
    ["心から","こころから","từ đáy lòng","みなさまのごきょうりょくにこころからかんしゃいたします。","Tôi chân thành cảm ơn sự hợp tác của quý vị.","Trạng từ"],
    ["感謝します","かんしゃします","cám ơn","りょうしんにはとてもかんしゃしています。","Tôi rất biết ơn bố mẹ.","Danh động từ (する)","感謝する"],
    ["お礼","おれい","cám ơn","てつだってくれたともだちにおれいをいいました。","Tôi đã cảm ơn người bạn đã giúp mình.","Danh từ"],
    ["お元気でいらっしゃいますか。","おげんきでいらっしゃいますか","Anh/Chị có khỏe không ạ? (kính ngữ của おげんきですか)","せんせい、おげんきでいらっしゃいますか。","Thưa thầy, thầy có khỏe không ạ?","Cụm / Thành ngữ","お元気でいらっしゃいますか"],
    ["迷惑をかけます","めいわくをかけます","làm phiền","まわりのひとにめいわくをかけないようにしてください。","Hãy cố gắng đừng làm phiền người xung quanh.","Động từ nhóm II","迷惑をかける"],
    ["生かします","いかします","phát huy","にほんでまなんだことをくにでいかしたいです。","Tôi muốn vận dụng những gì đã học ở Nhật khi về nước.","Động từ nhóm I","生かす"],
  ],
  bunkei: [
    ["Tôi xin gửi lịch làm việc tháng này.","今月[こんげつ]の スケジュールを お送[おく]りします。"],
    ["Ngày mai 3 giờ, tôi sẽ đến.","あした 3時[じ]に 伺[うかが]います。"],
    ["Tôi đến từ Mỹ.","わたしは アメリカから 参[まい]りました。"],
  ],
  reibun: [
    [["Trông có vẻ nặng quá nhỉ. Tôi mang giúp anh/chị nhé?","重[おも]そうですね。お持[も]ちしましょうか。"],["Xin lỗi, nhờ anh/chị.","すみません。お願[ねが]いします。"]],
    [["Anh/Chị hướng dẫn viên ơi, sau khi xem ở đây thì chúng ta đi đâu?","ガイドさん、ここを 見[み]た あとで、どこへ 行[い]くんですか。"],["Chúng tôi sẽ dẫn các vị đến Bảo tàng Edo-Tokyo.","江戸東京博物館[えどとうきょうはくぶつかん]へ ご案内[あんない]します。"]],
    [["Anh Gupta sẽ đến vào lúc 2 giờ nhỉ. Có ai đi đón không?","グプタさんは 2時[じ]に 着[つ]きますね。だれか 迎[むか]えに 行[い]くんですか。"],["Vâng, tôi sẽ đi đón.","はい、わたしが 参[まい]ります。"]],
    [["Xin phép kiểm tra vé.","切符[きっぷ]を 拝見[はいけん]します。"],["Vâng.","はい。"],["Xin cám ơn.","どうも ありがとう ございました。"]],
    [["Đây là anh Miller.","こちらは ミラーさんです。"],["Xin chào anh/chị. Tôi là Miller. Rất hân hạnh được làm quen với anh/chị.","初[はじ]めまして。ミラーと 申[もう]します。どうぞ よろしく お願[ねが]いします。"]],
    [["Gia đình của anh/chị ở đâu ạ?","ご家族[かぞく]は どちらに いらっしゃいますか。"],["Gia đình tôi ở New York.","ニューヨークに おります。"]],
  ],
  kaiwa: {
    title: "Từ đáy lòng mình tôi xin cám ơn",
    titleJa: "心[こころ]から 感謝[かんしゃ]いたします",
    checked: false,
    voice: {"Người dẫn chương trình":"女","Miller":"男"},
    lines: [
      ["Người dẫn chương trình","Xin chúc mừng anh đã giành giải nhất. Bài nói chuyện của anh rất tuyệt vời.","優勝[ゆうしょう] おめでとう ございます。すばらしい スピーチでした。"],
      ["Miller","Cám ơn anh.","ありがとう ございます。"],
      ["Người dẫn chương trình","Lúc đó anh có hồi hộp lắm không?","緊張[きんちょう]なさいましたか。"],
      ["Miller","Có, tôi đã rất hồi hộp.","はい、とても 緊張[きんちょう]いたしました。"],
      ["Người dẫn chương trình","Anh luyện tập có vất vả không?","練習[れんしゅう]は 大変[たいへん]でしたか。"],
      ["Miller","Vâng. Vì công việc của tôi bận nên không có mấy thời gian để luyện tập.","ええ。仕事[しごと]が 忙[いそが]しくて、なかなか 練習[れんしゅう]の 時間[じかん]が ありませんでした。"],
      ["Người dẫn chương trình","Anh sẽ dùng tiền thưởng vào việc gì?","賞金[しょうきん]は 何[なに]に お使[つか]いに なりますか。"],
      ["Miller","À.... Tôi thích động vật, và từ nhỏ tôi đã mơ ước được đi châu Phi.","そうですね。わたしは 動物[どうぶつ]が 好[す]きで、子[こ]どもの ときから アフリカへ 行[い]くのが 夢[ゆめ]でした。"],
      ["Người dẫn chương trình","Thế là anh sẽ đi châu Phi à?","じゃ、アフリカへ 行[い]かれるんですか。"],
      ["Miller","Vâng. Tôi muốn được ngắm hươu cao cổ và voi trong khung cảnh thiên nhiên ở châu Phi.","はい。アフリカの 自然[しぜん]の 中[なか]で きりんや 象[ぞう]を 見[み]たいと 思[おも]います。"],
      ["Người dẫn chương trình","Ước mơ thời nhỏ của anh sẽ trở thành hiện thực nhỉ.","子[こ]どもの ころの 夢[ゆめ]が かなうんですね。"],
      ["Miller","Vâng. Tôi rất vui. Từ đáy lòng mình tôi xin cám ơn tất cả mọi người đã động viên tôi. Xin cám ơn mọi người.","はい。うれしいです。応援[おうえん]して くださった 皆様[みなさま]に 心[こころ]から 感謝[かんしゃ]いたします。どうも ありがとう ございました。"],
    ],
    words: ["緊張します","賞金","きりん","ころ","かないます","応援します","心から","感謝します"],
  },
  kanji: [
    ["私","TƯ","tôi; riêng tư, cá nhân","シ","わたくし, わたし",[["私","わたくし","tôi (cũng đọc わたし)"],["私立大学","しりつだいがく","đại học tư thục"],["私鉄","してつ","đường sắt tư nhân"],["私用","しよう","việc riêng"],["私有","しゆう","sở hữu tư nhân"],["私生活","しせいかつ","đời tư"],["私書箱","ししょばこ","hộp thư bưu điện"]],"禾 + 厶","Cây lúa 禾 bên trái, 厶 (vòng tay khép về mình, cũng chỉ âm) bên phải — phần lúa giữ riêng cho mình, nghĩa là 'riêng tư', rồi thành 'tôi'."],
    ["送","TỐNG","gửi; tiễn","ソウ","おく(る)",[["送る","おくる","gửi; tiễn"],["放送","ほうそう","phát sóng"],["郵送する","ゆうそうする","gửi qua bưu điện"],["送料","そうりょう","phí vận chuyển"],["送別会","そうべつかい","tiệc chia tay"],["送信する","そうしんする","gửi (tin nhắn, dữ liệu)"],["見送る","みおくる","tiễn"],["回送電車","かいそうでんしゃ","tàu chạy không đón khách"]],"辶 + 关","Bộ sước 辶 (bước đi) chỉ nghĩa, phần 关 vốn là hình hai tay nâng vật — mang đồ đi trao cho người, tức là gửi, tiễn."],
    ["感","CẢM","cảm thấy; cảm xúc","カン","",[["感じる","かんじる","cảm thấy"],["感じ","かんじ","cảm giác, ấn tượng"],["感動する","かんどうする","cảm động"],["感謝","かんしゃ","cảm tạ, biết ơn"],["感想","かんそう","cảm tưởng"],["感激する","かんげきする","xúc động mạnh"],["感心する","かんしんする","khâm phục, thán phục"]],"咸 + 心","Chữ 咸 (tất cả) trên trái tim 心. Mẹo nhớ: mọi điều đều chạm tới trái tim — cảm nhận, cảm xúc."],
    ["最","TỐI","nhất; tột cùng","サイ","もっと(も)",[["最初","さいしょ","đầu tiên"],["最後","さいご","cuối cùng"],["最近","さいきん","gần đây"],["最高","さいこう","cao nhất, tuyệt nhất"],["最低","さいてい","thấp nhất, tệ nhất"],["最新","さいしん","mới nhất"],["最も","もっとも","nhất"],["最終電車","さいしゅうでんしゃ","chuyến tàu cuối ngày"]],"曰 + 取","Phần trên là 曰 (trông như 日), phần dưới là 取 (lấy). Mẹo nhớ: ngày nào cũng giành lấy phần hơn — thành 'nhất'."],
    ["放","PHÓNG","thả, buông ra; phát ra","ホウ","はな(す), はな(つ), はな(れる), ばな(す), ほう(る)",[["放す","はなす","thả ra, buông ra"],["放送","ほうそう","phát sóng"],["開放する","かいほうする","mở cửa (cho mọi người vào)"],["解放する","かいほうする","giải phóng"],["追放","ついほう","trục xuất"],["手放す","てばなす","buông bỏ, nhượng lại"],["放射能","ほうしゃのう","phóng xạ"],["放火","ほうか","phóng hỏa, cố ý đốt"]],"方 + 攵","Chữ 方 (phương hướng) cạnh 攵 (tay cầm roi — thúc giục). Xua cho đi về bốn phương — thả ra, buông ra; phát đi khắp nơi là 放送 (phát sóng)."],
  ],
};
