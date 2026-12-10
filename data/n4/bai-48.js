// Bài 48 (Minna no Nihongo Sơ cấp 2, N4): từ vựng và kanji. Nguồn: file xuất từ KOTOBA (gói khởi đầu N4), có thể sửa trực tiếp ở đây.
// vocab: [chữ, cách đọc, nghĩa, câu ví dụ (kana), nghĩa câu ví dụ, loại từ]
// kanji: [chữ, Hán Việt, nghĩa, âm On, âm Kun, [[từ ví dụ, cách đọc, nghĩa], ...], cấu tạo, mẹo nhớ]

export default {
  meta: { title: '' },
  vocab: [
    ["営業","えいぎょう","kinh doanh, bán hàng (công việc, bộ phận); mở cửa, hoạt động kinh doanh [営業中 / 営業時間]","あにはかいしゃでえいぎょうのしごとをしています。","Anh tôi làm kinh doanh ở công ty.","Danh từ"],
    ["お忙しいですか","おいそがしいですか","anh/chị có bận không ạ? (hỏi lịch sự người trên)","ぶちょう、いまおいそがしいですか。ちょっとごそうだんしたいことがあるんですが。","Trưởng phòng, bây giờ anh có bận không ạ? Tôi có chút việc muốn xin ý kiến.","Cụm / Thành ngữ"],
    ["塾","じゅく","lớp học thêm, trung tâm luyện thi","むすこはしゅうにさんかいじゅくにかよっています。","Con trai tôi đi học thêm 3 buổi một tuần.","Danh từ"],
    ["届ける","とどける","mang đến, giao tận nơi; trình báo, nộp (cho cơ quan)","ひろったさいふをこうばんにとどけました。","Tôi đã nộp cái ví nhặt được cho đồn cảnh sát.","Động từ nhóm II"],
    ["かまいません","かまいません","không sao, được ạ (cho phép, không bận tâm)","ここでしゃしんをとってもかまいませんか。…ええ、かまいません。","Chụp ảnh ở đây có được không ạ? … Vâng, không sao.","Cụm / Thành ngữ"],
    ["入管","にゅうかん","Cục quản lý xuất nhập cảnh","ビザのてつづきでにゅうかんにいきました。","Tôi đã đến Cục xuất nhập cảnh để làm thủ tục visa.","Danh từ"],
    ["生徒","せいと","học sinh (cấp 2, cấp 3); học viên","このがっこうにはせいとがごひゃくにんいます。","Trường này có 500 học sinh.","Danh từ"],
    ["もともと","もともと","vốn dĩ, ban đầu, từ trước đến nay","このたてものは、もともとはがっこうでした。","Tòa nhà này ban đầu vốn là trường học.","Trạng từ"],
    ["再入国ビザ","さいにゅうこくビザ","giấy phép tái nhập cảnh (visa tái nhập)","くにへかえるまえに、さいにゅうこくビザをとらなければなりません。","Trước khi về nước, tôi phải xin giấy phép tái nhập cảnh.","Danh từ"],
    ["代わりをする","かわりをする","làm thay, thay thế (vai trò của ai, cái gì)","むかしはうまがくるまのかわりをしていました。","Ngày xưa ngựa làm thay công việc của xe hơi.","Cụm / Thành ngữ; Danh động từ (する)"],
    ["サーカス","サーカス","xiếc, rạp xiếc","こどもとサーカスをみにいきました。","Tôi đã dẫn con đi xem xiếc.","Danh từ"],
    ["いいことですね","いいことですね","hay quá nhỉ, thật là tốt (khen điều người kia kể)","まいあさはしっているんですか。いいことですね。","Sáng nào anh cũng chạy bộ à? Hay quá nhỉ.","Cụm / Thành ngữ"],
    ["者","もの","người (cách nói khiêm tốn về người nhà, người bên mình)","かかりのものにせつめいさせます。","Tôi sẽ cho nhân viên phụ trách giải thích ạ.","Danh từ"],
    ["それまでに","それまでに","trước lúc đó, cho đến lúc đó (hạn chót)","かいぎはさんじからです。それまでにしりょうをじゅんびしてください。","Cuộc họp bắt đầu lúc 3 giờ. Trước lúc đó hãy chuẩn bị tài liệu.","Cụm / Thành ngữ"],
    ["競走する","きょうそうする","chạy đua, thi chạy","こうえんでこどもたちがきょうそうしています。","Bọn trẻ đang thi chạy trong công viên.","Danh động từ (する)"],
    ["スケジュール","スケジュール","lịch trình, kế hoạch thời gian","らいしゅうのスケジュールをかくにんしてください。","Hãy kiểm tra lịch trình tuần sau.","Danh từ"],
    ["〜間","かん","trong (khoảng thời gian) 〜","みっかかんかいしゃをやすませていただけませんか。","Cho phép tôi nghỉ làm 3 ngày được không ạ?","Hậu tố"],
    ["姿","すがた","dáng, bóng dáng, hình dáng","えきでまっていますが、ともだちのすがたがみえません。","Tôi đang đợi ở ga nhưng không thấy bóng dáng bạn đâu.","Danh từ"],
    ["厳しい","きびしい","nghiêm khắc; khắc nghiệt, gay gắt [thời tiết, hoàn cảnh]","ちちはじかんにきびしいひとです。","Bố tôi là người rất nghiêm khắc về giờ giấc.","Tính từ い"],
    ["とらえる","とらえる","nắm bắt, thu hút (lòng người) [心をとらえる]; bắt, tóm","このうたはわかいひとのこころをとらえました。","Bài hát này đã chiếm được trái tim của giới trẻ.","Động từ nhóm II"],
    ["降ろす","おろす","cho xuống, dỡ xuống (người, hàng khỏi xe) [降ろす]; hạ xuống; rút (tiền) [thường viết 下ろす: お金を下ろす]","すみません、あのかどでおろしてください。","Xin lỗi, cho tôi xuống ở góc đường kia.","Động từ nhóm I"],
    ["〜にとって","にとって","đối với 〜 (xét từ lập trường của 〜)","わたしにとって、かぞくがいちばんたいせつです。","Đối với tôi, gia đình là quan trọng nhất.","Cụm / Thành ngữ"],
    ["心","こころ","trái tim, tâm hồn, tấm lòng","あのえいがはいまもこころにのこっています。","Bộ phim đó đến giờ vẫn đọng lại trong lòng tôi.","Danh từ"],
    ["スピード","スピード","tốc độ","あめのひはスピードをおとしてうんてんしてください。","Ngày mưa hãy giảm tốc độ khi lái xe.","Danh từ"],
    ["久しぶり","ひさしぶり","lâu lắm rồi (mới làm lại, mới gặp)","きのう、ひさしぶりにこうこうのともだちにあいました。","Hôm qua lâu lắm rồi tôi mới gặp lại bạn cấp 3.","Danh từ; Tính từ な"],
    ["楽しむ","たのしむ","tận hưởng, vui thú với","しゅうまつはかぞくとつりをたのしみました。","Cuối tuần tôi vui vẻ đi câu cá cùng gia đình.","Động từ nhóm I"],
    ["芸","げい","trò biểu diễn, tiết mục (của thú, người); tài nghệ, nghệ thuật biểu diễn","うちのいぬはいろいろなげいができます。","Con chó nhà tôi làm được nhiều trò.","Danh từ"],
  ],
  kanji: [
    ["徒","ĐỒ","đi bộ; học trò, môn đồ; vô ích","ト","",[["生徒","せいと","học sinh"],["徒歩で","とほで","bằng cách đi bộ"],["イスラム教徒","イスラムきょうと","tín đồ Hồi giáo"],["キリスト教徒","キリストきょうと","tín đồ Cơ Đốc giáo"]],"彳 + 走","Bước chân 彳 cạnh 走 (chạy) — đi bằng chính đôi chân, không dùng xe ngựa; từ đó có nghĩa đi bộ, người đi theo (môn đồ, học trò)."],
    ["降","GIÁNG","xuống (xe); rơi (mưa, tuyết); đầu hàng","コウ","お(りる), お(ろす), ふ(る), ぶ(り)",[["降りる","おりる","xuống (xe, tàu)"],["降る","ふる","(mưa, tuyết) rơi"],["以降","いこう","từ đó về sau"],["下降","かこう","đi xuống, giảm xuống"],["降ろす","おろす","cho xuống, hạ xuống"],["降水量","こうすいりょう","lượng mưa"],["飛び降りる","とびおりる","nhảy xuống"],["土砂降り","どしゃぶり","mưa như trút nước"]],"阝 + 夂","Bộ phụ 阝 (gò đất, bậc dốc) cạnh hình hai bàn chân hướng xuống (夂 và nét bên dưới) — bước chân đi xuống dốc, nên nghĩa là 'đi xuống', 'rơi xuống'."],
  ],
};
