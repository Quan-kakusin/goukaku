// Bài 43 (Minna no Nihongo Sơ cấp 2, N4): từ vựng, mẫu câu, ví dụ, hội thoại và kanji. Sửa trực tiếp ở đây.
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
    ["増えます","ふえます","tăng [xuất khẩu ～] [輸出が〜]","さいきん、にほんではたらくがいこくじんがふえています。","Gần đây, người nước ngoài làm việc ở Nhật đang tăng lên.","Động từ nhóm II","増える"],
    ["減ります","へります","giảm [xuất khẩu ～] [輸出が〜]","このむらはわかいひとがどんどんへっています。","Ở làng này người trẻ đang giảm dần.","Động từ nhóm I","減る"],
    ["上がります","あがります","tăng [giá cả ～] [値段が〜]","らいげつからでんしゃのりょうきんがあがるそうです。","Nghe nói từ tháng sau giá vé tàu sẽ tăng.","Động từ nhóm I","上がる"],
    ["下がります","さがります","giảm [giá cả ～] [値段が〜]","くすりをのんだら、ねつがさがりました。","Uống thuốc xong thì tôi hạ sốt.","Động từ nhóm I","下がる"],
    ["切れます","きれます","bị đứt [sợi dây ～] [ひもが〜]","にもつがおもすぎて、ひもがきれそうです。","Hành lý nặng quá, sợi dây trông như sắp đứt.","Động từ nhóm II","切れる"],
    ["とれます","とれます","bị đứt [cúc áo ～] [ボタンが〜]","シャツのボタンがとれそうですよ。","Cúc áo sơ mi của anh sắp bung ra rồi kìa.","Động từ nhóm II","とれる"],
    ["落ちます","おちます","bị rơi [hành lý ～] [荷物が〜]","たなのうえのにもつがおちそうです。","Đồ trên kệ trông như sắp rơi xuống.","Động từ nhóm II","落ちる"],
    ["なくなります","なくなります","hết [xăng], mất [ガソリンが〜]","ガソリンがなくなりそうですから、ガソリンスタンドによりましょう。","Xăng sắp hết rồi, ghé cây xăng thôi.","Động từ nhóm I","なくなる"],
    ["変","へん","lạ","くるまからへんなおとがします。","Có tiếng động lạ phát ra từ xe.","Tính từ な"],
    ["幸せ","しあわせ","hạnh phúc","ふたりはいつまでもしあわせにくらしました。","Hai người sống hạnh phúc mãi mãi về sau.","Tính từ な; Danh từ"],
    ["楽","らく","nhàn, nhàn nhã","くすりをのんだら、らくになりました。","Uống thuốc xong tôi thấy dễ chịu hơn.","Tính từ な"],
    ["うまい","うまい","ngon","このみせのラーメンはうまいなあ。","Ramen quán này ngon thật.","Tính từ い"],
    ["まずい","まずい","dở","このコーヒーはつめたくなって、まずくなりました。","Cà phê này nguội rồi nên uống dở đi.","Tính từ い"],
    ["つまらない","つまらない","chán, không hay, không đâu (lý do)","このえいがはつまらなそうですね。","Bộ phim này trông có vẻ chán nhỉ.","Tính từ い"],
    ["優しい","やさしい","hiền lành","やまださんはだれにでもやさしいです。","Anh Yamada tốt với tất cả mọi người.","Tính từ い","優しい#43"],
    ["ガソリン","ガソリン","xăng","ガソリンスタンドでガソリンをいれました。","Tôi đã đổ xăng ở cây xăng.","Danh từ"],
    ["火","ひ","lửa","でかけるときは、ひをけすのをわすれないでください。","Khi ra ngoài đừng quên tắt bếp.","Danh từ","火#43"],
    ["パンフレット","パンフレット","tờ rơi quảng cáo","えきでりょこうのパンフレットをもらいました。","Tôi đã lấy tờ giới thiệu du lịch ở nhà ga.","Danh từ"],
    ["今にも","いまにも","bất kỳ lúc nào (dùng khi miêu tả trạng thái ngay trước khi sự biến đổi xảy ra.)","そらがくらくて、いまにもあめがふりそうです。","Trời tối sầm, như sắp mưa đến nơi.","Trạng từ"],
    ["わあ","わあ","Ôi!","わあ、きれいなはなですね。","Ôi, hoa đẹp quá.","Thán từ"],
    ["ばら","ばら","hoa hồng","ははのたんじょうびにあかいばらをかいました。","Tôi mua hoa hồng đỏ nhân sinh nhật mẹ.","Danh từ"],
    ["ドライブ","ドライブ","lái xe ô tô (theo sở thích)","しゅうまつ、ともだちとうみまでドライブにいきました。","Cuối tuần tôi lái xe ra biển chơi cùng bạn.","Danh từ; Danh động từ (する)"],
    ["理由","りゆう","lý do","かいしゃをやすんだりゆうをせつめいしてください。","Hãy giải thích lý do bạn nghỉ làm.","Danh từ"],
    ["謝ります","あやまります","xin lỗi","やくそくのじかんにおくれたので、ともだちにあやまりました。","Tôi đến trễ giờ hẹn nên đã xin lỗi bạn.","Động từ nhóm I","謝る"],
    ["知り合います","しりあいます","quen biết","つまとはだいがくでしりあいました。","Tôi quen vợ ở trường đại học.","Động từ nhóm I"],
  ],
  bunkei: [
    ["Trời có vẻ sắp mưa đến nơi rồi.","今[いま]にも 雨[あめ]が 降[ふ]りそうです。"],
    ["Tôi đi mua vé một chút.","ちょっと 切符[きっぷ]を 買[か]って 来[き]ます。"],
  ],
  reibun: [
    [["Cái cúc áo khoác của anh có vẻ sắp tuột rồi đấy.","上着[うわぎ]の ボタンが 取[と]れそうですよ。"],["Ồ, đúng thế nhỉ. Cám ơn anh/chị.","あっ、本当[ほんとう]ですね。どうも ありがとう ございます。"]],
    [["Trời ấm lên nhỉ.","暖[あたた]かく なりましたね。"],["Vâng, hoa anh đào sắp nở rồi nhỉ.","ええ、もうすぐ 桜[さくら]が 咲[さ]きそうですね。"]],
    [["Đây là món bánh táo của Đức. Xin mời anh/chị.","ドイツの りんごの ケーキです。どうぞ。"],["Ôi, trông ngon quá nhỉ. Cám ơn anh/chị.","わあ、おいしそうですね。いただきます。"]],
    [["Việc làm thêm này có vẻ tốt nhỉ. Lương cao, công việc lại có vẻ nhàn.","この アルバイト、よさそうですね。給料[きゅうりょう]も いいし、仕事[しごと]も 楽[らく]そうだし。"],["Nhưng làm từ 12 giờ đêm đến 6 giờ sáng hôm sau đấy.","でも、夜[よる] 12時[じ]から 朝[あさ] 6時[じ]までですよ。"]],
    [["Tài liệu không đủ rồi.","資料[しりょう]が 足[た]りないんですが……。"],["Thiếu mấy tờ ạ? Tôi sẽ đi photo rồi trở lại ngay.","何枚[なんまい]ですか。すぐ コピーして 来[き]ます。"]],
    [["Tôi đi ra ngoài một chút.","ちょっと 出[で]かけて 来[き]ます。"],["Khoảng mấy giờ thì anh/chị về?","何時[なんじ]ごろ 帰[かえ]りますか。"],["Tôi sẽ về trước 4 giờ.","4時[じ]までに 帰[かえ]ります。"]],
  ],
  kaiwa: {
    title: "Hàng ngày có vẻ vui lắm",
    titleJa: "毎日[まいにち] 楽[たの]しそうです",
    checked: false,
    voice: {"Hayashi":"女","Schmidt":"男"},
    lines: [
      ["Hayashi","Đây là ảnh của ai thế?","これは だれの 写真[しゃしん]ですか。"],
      ["Schmidt","Là Hans, con trai tôi đấy. Tấm ảnh này chụp trong hội thi thể thao.","息子[むすこ]の ハンスです。運動会[うんどうかい]の とき 撮[と]った 写真[しゃしん]です。"],
      ["Hayashi","Cháu trông có vẻ khỏe mạnh nhỉ.","元気[げんき]そうですね。"],
      ["Schmidt","Vâng. Hans chạy rất nhanh đấy. Cháu đã quen với trường tiểu học của Nhật, đã có bạn, nên hàng ngày có vẻ vui lắm.","ええ。ハンスは 走[はし]るのが 速[はや]いんですよ。日本[にほん]の 小学校[しょうがっこう]にも 慣[な]れて、友達[ともだち]も できて、毎日[まいにち] 楽[たの]しそうです。"],
      ["Hayashi","Tốt quá nhỉ. Còn đây là vợ anh nhỉ? Chị nhà xinh quá.","よかったですね。こちらは 奥[おく]さんですか。きれいな 方[かた]ですね。"],
      ["Schmidt","Cám ơn chị. Vợ tôi thích và quan tâm nhiều thứ, nên khi ở cùng nhau rất là thú vị.","ありがとう ございます。妻[つま]は いろいろな ことに 興味[きょうみ]が あって、いっしょに いると おもしろいんです。"],
      ["Hayashi","Thế à.","そうですか。"],
      ["Schmidt","Đặc biệt là cô ấy rất thích lịch sử, nên cứ có thời gian là cô ấy đi lòng vòng các khu phố cổ.","特[とく]に 歴史[れきし]が 好[す]きで、時間[じかん]が あれば、古[ふる]い 町[まち]を 歩[ある]いて いるんです。"],
    ],
    words: [],
  },
  kanji: [
    ["夫","PHU","chồng; đàn ông trưởng thành","フ, フウ, ブ","おっと",[["夫","おっと","chồng (của mình)"],["夫妻","ふさい","hai vợ chồng (ông bà...)"],["夫婦","ふうふ","vợ chồng"],["大丈夫","だいじょうぶ","không sao, ổn"],["夫人","ふじん","phu nhân"],["工夫","くふう","tìm tòi cách làm, sáng kiến"],["丈夫な","じょうぶな","chắc chắn, bền; khỏe mạnh"]],"一 + 大","Người đàn ông 大 với nét ngang 一 trên đầu là cây trâm cài tóc — thời xưa con trai trưởng thành búi tóc cài trâm, nên nghĩa là 'đàn ông', 'chồng'."],
    ["幸","HẠNH","hạnh phúc; may mắn","コウ","しあわ(せ), さいわ(い), さち",[["幸せな","しあわせな","hạnh phúc"],["不幸","ふこう","bất hạnh"],["幸運","こううん","vận may"],["幸い","さいわい","may thay, may mắn"],["幸福な","こうふくな","hạnh phúc"],["幸","さち","phúc lành; sản vật (như 海の幸)"]],"土 + 丷 + 干","Vốn vẽ cái cùm tay của tù nhân; thoát được cùm, tránh được hình phạt là điều may mắn — hạnh phúc. Phân biệt với 辛 (cay): 幸 phía trên là 土."],
    ["暖","NOÃN","ấm áp","ダン","あたた(か), あたた(かい), あたた(まる), あたた(める)",[["暖かい","あたたかい","ấm áp (thời tiết)"],["暖める","あたためる","làm ấm, sưởi ấm"],["暖まる","あたたまる","ấm lên"],["暖房","だんぼう","máy sưởi, hệ thống sưởi"],["温暖な","おんだんな","ôn hòa, ấm áp"],["暖冬","だんとう","mùa đông ấm"]],"日 + 爰","Bộ nhật 日 (mặt trời) cạnh 爰 (gợi âm). Có nắng chiếu vào thì không khí ấm lên — 暖 dùng cho thời tiết, không khí (còn 温 dùng cho nước, đồ vật)."],
  ],
};
