# ja_paines

**ja_paines** là web app học tiếng Nhật theo **25 bài của Minna no Nihongo (Sơ cấp 1)**: mỗi bài có Từ vựng, Ngữ pháp và Bài tập. Chạy hoàn toàn trên máy, không cần backend hay tài khoản.

**Bài học và bài tập chỉ dùng kana** (hiragana, katakana, có khoảng trắng giữa các cụm như sách Minna). Chữ Hán học riêng ở mục **Kanji**: 80 chữ cần thiết nhất cho N5 và 76 từ **Kanji hay thi**.

## Chạy

Lần đầu (hoặc sau khi kéo code mới) cài công cụ build một lần:

```bash
cd ~/code/personal/nihongo-n5
npm install        # chỉ cài Vite, công cụ chạy dev và đóng gói
npm start          # dev server tại http://localhost:8000 (tự tải lại khi sửa code)
```

App vẫn là JavaScript thuần (không React/Vue); Vite chỉ lo dev server, gom và nén file khi build. Cổng 8000 bị chiếm thì `npm start` báo lỗi thay vì đổi cổng: hãy tắt server cũ (Ctrl+C) rồi chạy lại. Nếu trình duyệt vẫn hiện giao diện cũ, nhấn Ctrl+Shift+R một lần.

Mở <http://localhost:8000> bằng trình duyệt (trên Windows cũng được, WSL2 tự chuyển tiếp `localhost`).
Tên app là ja_paines (tab trình duyệt chỉ hiện favicon, không có chữ), favicon là mặt Peter (file `public/logo.png`; thay file này để đổi), thanh bên không còn logo; tên khóa lưu dữ liệu trong trình duyệt vẫn giữ nguyên (`nihongo-n5:...`) để tiến độ cũ không mất.
Luôn mở đúng địa chỉ này: tiến độ lưu trong `localStorage` theo từng địa chỉ và cổng.

## Cách học

1. Mở app là vào **Bài học**: chọn bài bằng dải số 1–25 (không có trang chủ).
2. Mỗi bài có 4 tab: **Tổng quan** (mục tiêu, hướng dẫn cách học, bảng công thức, lưu ý), **Từ vựng**, **Ngữ pháp** (công thức, giải thích, ví dụ, lưu ý) và **Luyện đề**.
3. App không có trạng thái "đang học" hay "đã học xong", không theo dõi từng từ, không đếm chuỗi ngày, không nhắc nhở: nhịp học do bạn quyết định. Chỉ lưu điểm luyện tập cao nhất của từng bài.
4. Chữ Hán học riêng ở mục **Kanji**: đúng 80 chữ, một trang đơn giản: trên cùng là **Trắc nghiệm** (4 đáp án, chọn xong thấy đúng sai và giải thích ngay; hai dạng trộn lẫn: nhìn kanji chọn cách đọc hiragana, hoặc nhìn cách đọc chọn kanji; số câu chọn bất kỳ từ 1 đến 80 bằng nút gợi ý 10/20/40, nút Tất cả hoặc gõ số; mỗi chữ ra tối đa một câu), bên dưới là danh sách 80 chữ, mỗi chữ có cấu tạo, mẹo nhớ và các chữ dễ nhầm. Không có lịch ôn hằng ngày. Muốn gõ cách đọc thì dùng **Gõ romaji → Đọc kanji**.
5. Vào **Luyện đề** để làm đề, được chấm điểm và xem giải thích chi tiết từng câu. Câu sai tự vào **Sổ lỗi sai**.

## Tính năng

- **25 bài**, mỗi bài chia thành hai mục: **Bài học** (tổng quan, từ vựng, ngữ pháp: chỉ để đọc) và **Bài tập** (để làm). Chuyển qua lại bằng hai tab ở đầu danh sách bài và đầu trang từng bài, cuối mỗi trang bài học có nút sang Bài tập, mỗi mục ngữ pháp có nút "Làm bài tập mục này". Đường dẫn: `#/lessons` · `#/lessons/exercise` · `#/lesson/<n>/overview|vocab|grammar` · `#/lesson/<n>/exercise[/<mã mẫu câu>]`.
- **Thi thử N5 đầy đủ** (mục Luyện thi → Thi thử N5): mỗi đề theo cấu trúc đề thật, các phần thi nối tiếp có giờ riêng, nộp phần nào rồi thì không quay lại. Mỗi thẻ đề (và bộ đề ôn tập) có mục **Cách làm**: **Giải từng câu** (chọn đáp án xong là thấy đúng/sai và lời giải ngay, không tính giờ, không chia phần có giờ, không đổi được đáp án; cuối cùng vẫn có kết quả toàn bộ) hoặc **Như thi thật** (không báo đúng/sai khi làm, có giờ từng phần, nộp rồi mới xem đáp án và lời giải). Đề thi thử mặc định Như thi thật, bộ ôn tập mặc định Giải từng câu. Mỗi đề có nút **Làm cả đề** và các nút **Chỉ phần 1** / **Chỉ phần 2** (/ **Chỉ phần 3** nếu có phần nghe) để làm riêng từng phần (có giờ riêng của phần đó). Làm một phần thì kết quả chỉ báo số câu đúng của phần ấy (chưa quy ra thang 120 điểm, chưa so mức sàn); làm đủ cả hai phần mới có điểm. "Làm lại đề này" ở màn kết quả làm lại đúng những phần đã làm. Đáp án đang chọn tô xanh đậm, chữ đáp án cỡ lớn. Hiện có 10 đề thi thử và 1 bộ đề ôn tập (đặt ở đầu trang). **Lời thoại phần nghe:** câu nghe nào cũng có bản chữ tiếng Nhật kèm bản dịch tiếng Việt từng dòng, hiện dưới lời giải ngay khi chọn đáp án (cách Giải từng câu) và trong trang xem lại kết quả; bản dịch ở `data/jlpt/script-vi/`.
  - **Bộ đề ôn tập 25 bài** (app soạn, để nhớ lại kiến thức trước khi làm đề thi thử): 150 câu gồm 語彙 (45 câu: chọn từ hợp ngữ cảnh, câu cùng nghĩa), 文法・読解 (75 câu: điền từ 40, sắp xếp câu ★ 10, điền đoạn văn 10, đọc hiểu 15) và 聴解 (30 câu nghe bằng giọng máy, như đề số 3 đến 5). **Không có chữ Hán nào** (mọi chữ là kana), và **mỗi câu gắn với một bài** (từ vựng và ngữ pháp của bài đó, chỉ dùng kiến thức bài 1 đến bài đó), phủ cả 25 bài (mỗi bài ít nhất 3 câu). Giờ làm rộng rãi (60 / 120 / 60 phút), không quy ra điểm đậu/rớt của JLPT: màn kết quả báo phần trăm đúng và "Theo bài" (bài dưới 70% nên ôn lại); câu sai vào Sổ lỗi sai, bài yếu vào mục "Bài nên ôn lại" của trang Thi thử. Đánh dấu `review: true` trong `data/jlpt/on-tap.js`; nội dung soạn theo từng phần ở `data/jlpt/on-tap/` (vocab, g1, b2, listen).
  - **Đề số 1** (app soạn): 67 câu, gồm 文字・語彙 (35 câu, 25 phút) và 文法・読解 (32 câu, 50 phút). Chữ Hán chỉ thuộc 80 chữ của mục Kanji. Chưa có phần nghe vì chưa có file âm thanh.
  - **Đề số 2** (chép từ file PDF của bạn, kèm bảng đáp án): 89 câu, gồm 文字・語彙 (33 câu, 25 phút), 文法・読解 (32 câu, 50 phút: điền từ, sắp xếp câu ★, điền đoạn văn, đọc hiểu đoạn ngắn / vừa / tìm thông tin) và **聴解 (24 câu, 30 phút)** dùng 4 file âm thanh của đề (`public/audio/de-02/N5Q1.mp3`…`N5Q4.mp3`, mỗi file một もんだい, tổng khoảng 28 phút). Màn nghe có thanh phát âm thanh gắn cố định phía trên, vẫn chạy khi bạn chuyển câu; câu có hình thì hình đề hiện ngay trong câu, đáp án chọn theo số. Các câu 例 (ví dụ) không tính điểm và không có trong app; đáp án theo bảng 正答表. Lời thoại và lời giải từng câu nghe nằm ở `data/jlpt/de-02-nghe.js`: lời thoại chép tự động từ file mp3 bằng Whisper rồi viết lại bằng kana, tên người nói suy ra từ ngữ cảnh, nên có thể còn sai sót nhỏ.
  - **Đề số 3, 4, 5** (app soạn, nội dung gốc, mỗi đề chủ đề riêng): 90 câu gồm 文字・語彙 (35 câu, 25 phút), 文法・読解 (32 câu, 50 phút) và **聴解 (23 câu, 30 phút)**. Đề 3: trường học・công ty, mua sắm, đi lại. Đề 4: gia đình, ăn uống・sức khỏe, thời tiết・du lịch. Đề 5: cuối tuần・sở thích, sự kiện, nhà ở・thông báo. Chữ Hán chỉ thuộc 80 chữ của mục Kanji. **Phần nghe do giọng đọc của trình duyệt đọc kịch bản** (không có file mp3, không có hình): 問題1 (6 câu) và 問題2 (6 câu) nghe hai lần và chọn đáp án bằng chữ; 問題3 (5 câu, nhà dẫn kể tình huống rồi đọc ba câu trả lời) và 問題4 (6 câu, nghe một câu rồi chọn câu đáp) chỉ nghe một lần, nút chỉ ghi số. Lời thoại viết toàn bằng kana. Cần máy có giọng tiếng Nhật (Windows: Microsoft Haruka; Android/iPhone có sẵn), chất lượng kém giọng người thật nên chỉ dùng để luyện, không thay file nghe của đề chính thức. Đề được soạn rồi cho một lượt giải độc lập để soát đáp án, nhưng vẫn có thể còn câu chưa hoàn hảo.
  - **Đề số 6, 7, 8, 9** (chép từ bộ đề trực tuyến dethitracnghiem.vn, mục Thi thử JLPT N5, qua file Excel người học đã cào; 90 + 89 + 67 + 89 câu): **trang gốc không công khai đáp án, đáp án và giải thích do app tự giải, KHÔNG phải đáp án chính thức.** Cách làm: mỗi đề được chuyển thành dữ liệu rồi một lượt giải độc lập đối chiếu với đáp án trong file Excel, sau đó một lượt giải mù khác chỉ nhìn đề như thí sinh (đề 6: 90/90 khớp, đề 7: 90/90, đề 8: 67/67, đề 9: 89/90, câu lệch đã bị bỏ). Đề gốc đã bị lỗi khi cào nên có chỗ phải sửa hoặc bỏ: ô đáp án trùng nhau được thay bằng đáp án nhiễu hợp lý, chữ lỗi được dựng lại, câu không còn đáp án đúng hoặc không ghép được thành câu bị bỏ (đề 7 bỏ 1 câu nghe và phần 問題6 vì thiếu bảng; đề 9 bỏ 1 câu ★); vị trí ★ của đề 6 phải suy ra từ đáp án trong file. Bài đọc dạng ảnh (thông báo, bảng, thư) được chép lại thành chữ, **tranh của phần nghe được mô tả bằng chữ tiếng Việt** (có chỗ mô tả chỉ gần đúng vì ảnh gốc nhỏ và mờ, ghi chú "khó nhìn rõ"), lời thoại nghe chép từ âm thanh bằng Whisper rồi chỉnh lại và viết bằng kana cho giọng máy đọc (không có file mp3). Đề 8 là đề rút gọn (43 câu viết thay cho 67, vì trang gốc chỉ có chừng đó). "Đề 3" trong file Excel **không được nạp**: ảnh phần nghe không có và phần đọc hiểu mất gần hết chữ Hán nên phải dựng lại quá nhiều. Chữ Hán giữ như đề gốc, không giới hạn trong 80 chữ. Nội dung đề thuộc trang gốc; đây là bản chép cho mục đích tự học.
  - **Đề số 10** (chép từ file PDF `De_luyen_JLPT_N5.pdf` của bạn: đề luyện do AI soạn theo cấu trúc N5, **không phải đề thật**): 43 câu gồm 文字・語彙 (21 câu, 20 phút) và 文法・読解 (22 câu, 40 phút), **không có phần nghe** nên chấm theo thang 120 như đề số 1. Đáp án theo bảng đáp án trong file và đã được giải lại độc lập, 43/43 khớp (test `tests/de10.test.mjs`). Sửa một chỗ so với file gốc: câu 10 (問題2) gạch chân chữ テーブル ngay trong câu hỏi nên lộ đáp án, nên chép thành てーぶる. Lời giải viết lại chi tiết hơn file gốc. Chữ Hán giữ như đề gốc.
  - **Đề số 1 chưa có phần nghe 聴解**: chấm phần chữ・ngữ pháp・đọc hiểu theo thang 120 (mức sàn JLPT N5 là 38) và chưa kết luận đậu/rớt cả kỳ thi. Thêm phần nghe cho một đề: thêm một phần `choukai` vào file đề, mỗi もんだい khai báo `audioSrc` (file âm thanh) và mỗi câu có thể có `image` (hình đề) và `bare: true` (nút chỉ ghi số); xem `data/jlpt/de-02.js`. Nếu không có file âm thanh, câu nghe có thể dùng lời thoại đọc bằng giọng máy (`audio` + `js/tts.js`).
  - Đề có phần nghe (đề số 2, 3, 4, 5) chấm theo thang JLPT 180 điểm (120 + 60): đậu khi tổng ≥ 80, phần chữ・ngữ pháp・đọc hiểu ≥ 38, phần nghe ≥ 19. Điểm là ước tính từ tỉ lệ câu đúng, không phải điểm quy đổi chính thức. Có thể làm riêng phần 聴解 (nút "Chỉ phần 3"); khi đó kết quả chỉ báo số câu đúng.
  - Thêm đề: tạo `data/jlpt/de-06.js` theo mẫu `de-03.js` (có nghe bằng giọng máy) hoặc `de-02.js` (nghe bằng file mp3) rồi thêm vào `PAPERS` trong `js/mock.js`. Dạng sắp xếp câu chép từ sách đặt `keepOrder: true` để giữ thứ tự phương án như đề in.
  - Đề số 2 chép từ ảnh scan nên có thể sai sót nhỏ: đáp án nhiễu của 問題2 (chữ Hán na ná) có chỗ ảnh mờ nên phải dựng lại, và câu có hình minh họa (câu 28, 問題4) được mô tả bằng chữ. Nếu để repo ở nơi công khai, hãy cân nhắc bản quyền của đề gốc.
- **Luyện từ vựng** (mục Từ vựng): **Thẻ flash** (lật thẻ, tự đánh giá nhớ / chưa nhớ, mặt trước chọn tiếng Nhật hoặc tiếng Việt, học lại thẻ chưa nhớ; phím Space để lật, 1/2 để đánh giá), **Trắc nghiệm** (mỗi từ một câu 4 đáp án như đề thi: nhìn từ chọn nghĩa, nhìn nghĩa chọn từ hoặc trộn hai chiều; đáp án nhiễu ưu tiên từ cùng bài; làm ở chế độ luyện tập, câu sai vào Sổ lỗi sai) và **Gõ romaji** (đề là nghĩa tiếng Việt, bạn tự nhớ từ tiếng Nhật rồi gõ romaji; ô nhập tự đổi sang hiragana khi gõ như bàn phím tiếng Nhật: gõ "hoteru" ra ほてる, "-" ra ー, "nn" hoặc n + phụ âm ra ん, chữ n ở cuối từ hiện luôn là ん (gõ "ichiban" ra いちばん; gõ thêm nguyên âm thì tự ghép lại, vd "kana" vẫn ra かな), gõ đôi phụ âm ra っ; từ katakana gõ bằng hiragana vẫn đúng, kể cả ティ/ディ gõ "ti"/"di"/"thi"; chữ Nhật chỉ hiện sau khi trả lời xong; gõ đúng thì hiện đáp án khoảng 2 giây rồi tự sang từ kế (`Enter` hoặc nút "Từ kế ›" để sang ngay, dùng được trên điện thoại; Enter trên bàn phím ảo cũng được); gõ sai thì gõ lại; "Xem đáp án" hiện đáp án vài giây rồi ẩn đi (nút "Gõ lại" hoặc Enter để ẩn ngay) và bạn phải gõ lại từ đó mới sang từ kế (không đổi điểm: xem đáp án là 0 điểm); có nút "Bỏ qua từ"; phím tắt: `Enter` kiểm tra, `Esc` bỏ qua từ, `Ctrl+Enter` xem đáp án (có ngay từ đầu); chấm điểm: đúng ngay 1 điểm, đúng sau khi gõ lại nửa điểm, bỏ qua hoặc xem đáp án 0 điểm; luyện lại các từ chưa đúng). Ở **Thẻ flash**, **Trắc nghiệm** và **Gõ romaji → Từ vựng** có mục **Bộ từ** với 3 mức (nhớ lựa chọn lần trước): **Hay gặp trong đề N5** (mặc định, **490 từ**: từ có trong ít nhất một trong hai danh sách N5 trên mạng, riki.edu.vn và jlptsensei.com, cộng các từ xuất hiện trong đề thật số 2; các danh sách này do trang tự tổng hợp, không phải danh sách chính thức của JLPT; danh sách ở `data/n5-common.js`), **Từ vựng chính** (877 từ: bỏ câu dài, trợ từ và nối ngắn, từ cảm thán, hậu tố đếm; `data/vocab-skip.js`) và **Tất cả** (991 từ). Từ riêng người dùng thêm luôn được giữ ở mọi mức. Chọn bài bằng dải số 1–25 (bấm nhiều số để luyện nhiều bài một lượt, có nút Tất cả / Bỏ chọn); luyện toàn bộ từ của các bài đã chọn. Có ô "Trộn thứ tự" (mặc định tắt: luyện đúng thứ tự trong sách; tích để trộn). Không lưu theo dõi từng từ, chỉ là một lượt luyện. Gõ romaji còn có chế độ **Câu ví dụ**, **Số đếm・ngày tháng** và **Đọc kanji** (nhìn từ kanji trong 80 chữ N5, gõ cách đọc). Mục **Kanji/Kata** (cùng mục với Kanji, tab Katakana) là bộ **59 từ katakana hay gặp trong đề N5** (danh sách do người học tra trên mạng, các nguồn ước khoảng 60 từ; không phải danh sách chính thức của JLPT), chia 6 nhóm (học tập・văn phòng, máy móc・âm nhạc, quần áo, nhà cửa・nơi chốn, ăn uống・bếp, đo lường・khác), mỗi từ có cách đọc romaji, nghĩa tiếng Việt, từ gốc tiếng Anh và lưu ý dễ nhầm (アパート/デパート, コップ/カップ, シャツ/ワイシャツ). Cùng kiểu trang với Kanji: **Trắc nghiệm** ở trên (katakana → nghĩa và nghĩa → katakana trộn lẫn, đáp án nhiễu là từ giống nhau, chọn số câu bất kỳ từ 1 đến 59), **danh sách** bên dưới (nghe phát âm, che nghĩa để tự kiểm tra); gõ romaji ở **Gõ romaji → Katakana thi**. Dữ liệu ở `data/katakana-n5.js`. Tab **Tra từ** để tìm từ.
  - **Gõ romaji** có ba bộ (nút chọn trên đầu trang): **Từ vựng** (theo bài), **Câu ví dụ** (gõ cả câu của bài, bỏ qua dấu cách và dấu câu; は/へ/を gõ theo chữ viết hay theo cách đọc đều được; 338 câu một mệnh đề toàn kana) và **Số đếm・ngày tháng** (`data/counting.js`: số 0–50.000, giá tiền 円, ngày 1–31, tháng, năm, giờ và phút, đếm người 人, vật mỏng 枚, máy móc 台, đếm chung ひとつ…, và 本・冊・個・匹・杯, 歳・階・回, 時間・週間・か月; mỗi nhóm chọn riêng; số có hai cách đọc như 4 = よん/し, 7 = なな/しち gõ cách nào cũng đúng). Ô nhập hiện katakana ở đúng ký tự katakana của từ (エアコン, コピーします, けしゴム).
  - Tab **Số đếm** (cạnh Tra từ, `#/counting`) là **bảng tra cứu**: bảng trợ số từ (cột 人, 枚, 台, 本, 冊, 個, 匹, 杯, 歳, 階, 回, 時間, 週間, か月, つ; hàng 1–10 và "Mấy?"), rồi số đếm, ngày 1–31, tháng, năm, giờ・phút, giá tiền. Bấm vào ô để nghe phát âm; cách đọc bất quy tắc tô đậm màu cam có gạch chân.
- **Bài tập theo bài** (tab Bài tập của từng bài): mỗi bài khoảng 100–340 câu hỏi (hơn 4.000 câu cho 25 bài, chưa kể từ vựng) sinh tự động từ chính từ vựng, câu ví dụ, bảng, lỗi hay gặp và công thức của bài (`js/exercises.js`), gồm các dạng sau (trang Bài tập gộp lại thành bốn dạng lớn):
  - **Từ vựng**: chọn nghĩa của từ, chọn từ theo nghĩa, điền từ vào câu ví dụ.
  - **Câu và trợ từ**: điền trợ từ (は, が, を, に, で, へ, と, も, の, から, まで, や) vào câu ví dụ, sắp xếp các cụm thành câu đúng (chọn thứ tự đúng), hiểu nghĩa câu Nhật, chọn câu Nhật theo nghĩa Việt.
  - **Công thức mẫu câu**: nghĩa → mẫu câu, mẫu câu → nghĩa, hoàn thành bảng (động từ → nghĩa, thể ます → thể ない...), vai trò từng thành phần trong câu mẫu.
  - **Lỗi hay gặp**: chọn câu đúng giữa các câu sai thường gặp, tìm câu sai trong ba câu đúng.
  - **Câu hỏi trong sách**: các câu điền chỗ trống viết tay cho từng mẫu câu.
  - Trang Bài tập chỉ hiện vài lựa chọn cho gọn: **Luyện tổng hợp** (ô chọn 10/20/30 câu + nút Bắt đầu, lấy đều giữa các dạng) và bốn dạng lớn **Từ vựng**, **Chọn câu đúng** (câu đúng/sai, hiểu nghĩa câu, chọn câu Nhật, điền trợ từ, câu hỏi trong sách), **Sắp xếp câu**, **Công thức** (`exerciseSummary` trong `js/lesson-exercises.js`; mỗi dạng lớn trộn nhiều loại câu bên trong). Có thêm lối tắt Gõ romaji (từ vựng, câu ví dụ). Nút "Làm bài tập mục này" ở từng mục ngữ pháp mở bài tập riêng của mục đó. Khi làm, đáp án không làm trang cuộn, meme và giải thích nằm cùng một hàng gọn bên dưới đáp án. Không tính giờ, chọn xong thấy đúng sai và giải thích ngay; câu sai vào Sổ lỗi sai.
  - Câu hỏi có id cố định `x:<bài>:<dạng>:<mã>` và đáp án nhiễu cố định theo id nên sổ lỗi sai và lịch sử dựng lại đúng câu. Dạng sắp xếp câu có đáp án sai đều đặt vị ngữ lệch khỏi cuối câu (thứ tự các thành phần khác khá tự do trong tiếng Nhật nên chỉ lỗi này mới chắc chắn là sai). Điền trợ từ không đưa trợ từ dễ lẫn (は/が/を/も/の, に/へ/で, と/や, から/まで) vào đáp án nhiễu của nhau.
  - Cuối mỗi lần làm có **chấm điểm** theo phần trăm với xếp loại, phần **Sửa đề** đi hết mọi câu từ đầu đến cuối (câu đúng, câu sai đều ghi rõ) và giải chi tiết từng câu (lý do từng đáp án nhiễu sai, mẫu ngữ pháp liên quan), nút làm lại và luyện lại câu sai. Câu sai vào **Sổ lỗi sai**. Mục Thi thử N5 lưu lịch sử, điểm trung bình và các bài làm yếu.
- **Ngữ pháp giảng giải chi tiết** (141 mục của sách): mỗi mục theo thứ tự học: công thức → ý chính và giải thích từng thành phần → dùng khi nào → cách tạo câu từng bước (kèm bảng chia/bảng so sánh khi cần) → bóc tách một câu ví dụ thành từng phần có vai trò → ví dụ → lỗi hay gặp (câu sai ✗ và câu đúng ✓ kèm lý do) → dễ nhầm với mẫu nào → mẹo nhớ → lưu ý trong sách → bài tập. Mỗi bài có thêm "Hướng dẫn của bài" ở tab Tổng quan nói bài xoay quanh khung câu nào và nên học theo thứ tự nào. Phần giảng giải mở rộng do AI soạn dựa trên nội dung sách, nên có thể có chỗ cần đối chiếu lại với giáo trình.
- **Ngữ pháp theo mẫu tài liệu** của bạn: công thức, giải thích, ví dụ, lưu ý, đánh số (12.1, 12.2…), kèm bài tập từng mục.
- **Nhập từ vựng của sách**: dán danh sách cho từng bài, hoặc thêm từng từ. Có thể ẩn các từ gợi ý của app để chỉ dùng từ của bạn.
- **Furigana** (chữ hiragana nhỏ phía trên chữ Hán): mục Kanji hiện cách đọc chính trên từng chữ và furigana ở từ ví dụ; trong đề thi thử, chữ Hán trong câu hỏi, đáp án và đoạn văn tự có furigana theo từ vựng của app (công tắc "Hiện furigana" khi làm bài và khi xem lại, nhớ lựa chọn). Câu đọc kanji và viết kanji (問題1, 問題2) và phần luyện đọc ở mục Kanji **không** hiện furigana vì đó chính là đáp án. Chữ Hán app chưa biết cách đọc thì để nguyên, không đoán.
- **Lời giải đề** (mục Luyện thi, tab thứ hai, hoặc nút "Xem lời giải" trên thẻ đề): xem sẵn đáp án và giải thích từng câu của mọi đề mà không cần làm đề, chia theo phần; câu nghe có file âm thanh hoặc nút nghe lại và lời thoại kèm bản dịch.
- **Kanji hay thi** (mục Kanji/Kata, tab thứ hai): **100 từ** viết bằng chữ Hán đã bị hỏi cách đọc hoặc cách viết trong 8 đề lấy từ ngoài (7/2024, 7/2025, 12/2025, đề web số 2, 6, 7/9, 8 và đề chụp ảnh trang 12–25); 42 từ ⭐ nên học trước (hỏi ở 2 đề trở lên hoặc ở 3 đề 2024-2025). Trắc nghiệm 4 đáp án hai chiều trộn lẫn (kanji → hiragana, hiragana → kanji), chọn số câu bất kỳ từ 1 đến 100; danh sách lọc theo nhóm hoặc ⭐, trộn ngẫu nhiên thứ tự (có nút Trộn lại), che cách đọc để tự kiểm tra. Dữ liệu ở `data/kanji-thi.js`. Câu hỏi về động từ (ở mục này và mục Kanji) giải thích thêm thể ます, thể て và cách chia theo nhóm; thêm động từ mới thì ghi nhóm vào `js/verb-forms.js`.
- **Kanji N5** (mục Kanji/Kata, 80 chữ cần thiết, có Hán Việt, âm On/Kun, từ ví dụ; trắc nghiệm có chấm điểm, giải chi tiết), **Kana**, **Tra từ** (lọc theo bài, tìm bằng kana, romaji, nghĩa hoặc cả chữ Hán gốc).
- **Sổ lỗi sai**, **sao lưu** JSON và xuất sang Anki.
- Giao diện sáng kiểu hoạt hình Family Guy (nền trời xanh, viền đen, ảnh meme sau mỗi câu đúng/sai; xem mục Meme), bàn phím là chính, theo WCAG 2.2 AA. Xem [docs/DESIGN.md](docs/DESIGN.md).

Nghe phát âm cần máy có giọng tiếng Nhật (Windows: Settings → Time & language → Language → thêm Japanese).

## Nội dung hiện có và nguồn gốc

- **Từ vựng và ngữ pháp của 25 bài** được nhập từ 100 ảnh chụp giáo trình Minna no Nihongo Sơ cấp 1 (bản tiếng Việt) của bạn: 1036 mục từ vựng (đúng như danh sách "I. Từ vựng" của sách, giữ dạng ます của động từ) và 141 mục ngữ pháp theo đúng đánh số của sách ("IV. Giải thích ngữ pháp"), kèm phần giải thích và ví dụ của sách. Chữ viết tay trong ảnh bị bỏ qua.
- **Phần do app soạn thêm:** 437 câu hỏi ngữ pháp viết tay (mục "Câu hỏi trong sách"), hơn 4.000 câu bài tập sinh tự động từ nội dung sách, ví dụ khi sách thiếu (đủ 2 ví dụ mỗi mục) và tên chủ đề của từng bài. Ví dụ và câu hỏi được viết bằng kana có dấu cách, vì bài học không dùng chữ Hán.
- **Chỗ lệch có chủ ý so với sách:** bỏ tên riêng giả định (công ty, trường, bệnh viện), cột cách đọc không có dấu ～, từ trùng giữa các bài được giữ lại với mã riêng (vd `飲みます#16`) nên có thể thấy một từ hiện ở hai bài với nghĩa khác nhau.
- Việc nhập do AI đọc ảnh nên có thể còn sai sót ở chỗ ảnh nghiêng hoặc bị cắt mép. Thấy chỗ nào sai so với sách thì sửa thẳng trong file `data/minna/bai-NN.js` hoặc báo để sửa.
- Bản cũ (nội dung app tự soạn trước khi nhập sách): `~/code/personal/nihongo-n5-truoc-khi-nhap-sach.tar.gz`.

## Meme sau mỗi câu đúng/sai

Meme là ảnh của bạn trong `public/memes/dung/` (hiện khi trả lời đúng) và `public/memes/sai/` (khi trả lời sai), mỗi nhóm đang có 5 ảnh (`dung-1.png`…, `sai-1.png`…). Meme hiện sau mỗi câu trả lời (luyện tập, gõ romaji, luyện kana) và ở đầu màn kết quả (thi thử, luyện tập, thẻ flash, gõ romaji; chưa đạt thì dùng ảnh sai).

Muốn thêm ảnh: bỏ thêm file (png, jpg, gif, webp, svg, tên gì cũng được) vào hai thư mục `public/memes/dung/` và `public/memes/sai/` rồi tải lại trang. `npm start` đọc lại cả thư mục mỗi lần; khi deploy thì `npm run build` sinh `memes/list.json`. Server khác không có danh sách này nên chỉ dùng 5 + 5 ảnh `dung-N.png` / `sai-N.png`, vì vậy đừng xóa hoặc đổi tên các file này.

## Đưa lên GitHub / Vercel

App là web tĩnh (JavaScript thuần đóng gói bằng Vite, không backend), dữ liệu học nằm trong `localStorage` của từng trình duyệt và **không** được đưa lên host.

- **Đóng gói:** `npm run build` (= `vite build`) gom JS/CSS thành vài file có mã băm trong tên (trình duyệt tự tải bản mới sau mỗi lần deploy), chép `public/` (logo, memes, audio) nguyên vẹn vào `dist/` và sinh `dist/memes/list.json`. Không kèm tests, docs, scripts. Xem thử bản build bằng `npm run preview`. Vercel tự nhận ra dự án Vite; `vercel.json` khai báo lệnh build, thư mục `dist` và các header.
- **Vercel không cần GitHub:** `npx vercel login` (tài khoản cá nhân) rồi `npx vercel` trong thư mục này; `vercel.json` đã khai báo lệnh build và thư mục `dist`. Lên bản chính thức bằng `npx vercel --prod`. Mỗi tên miền có `localStorage` riêng: tiến độ ở `localhost` không tự sang, hãy xuất JSON ở trang Cài đặt rồi nhập lại.
- **GitHub:** nên để repo **private**. Repo chứa nội dung từ sách Minna no Nihongo, đề thi chép từ PDF (kể cả file nghe `public/audio/` và hình đề) và ảnh meme tải về, là tài liệu có bản quyền. `.gitignore` đã bỏ qua `*.pdf`, `sources/`, `dist/`, `.vercel/`, `*.tar.gz`. Workflow `.github/workflows/test.yml` chạy `npm test` mỗi lần push.
- **Không lập chỉ mục:** trang có `<meta name="robots" content="noindex">` và header `X-Robots-Tag: noindex` (trong `vercel.json`) để công cụ tìm kiếm không đưa lên kết quả. Link Vercel vẫn công khai với ai có link.

## Thêm dữ liệu

Mỗi bài một file: `data/minna/bai-01.js` … `bai-25.js`, gồm `meta` (tên bài), `vocab` (từ vựng) và `grammar` (ngữ pháp). Sau khi sửa, chạy `npm test`: các test bắt lỗi nhập liệu thường gặp.

**Quy tắc kana:** mọi câu ví dụ, câu hỏi, đáp án, giải thích trong file bài phải viết bằng kana, **không chứa chữ Hán** (test `bài học và bài tập không chứa chữ Hán` sẽ báo lỗi). Cột đầu của một dòng từ vựng là ngoại lệ: có thể ghi chữ Hán của sách (`['猫', 'ねこ', ...]`) để làm id và để tra cứu, nhưng app chỉ hiển thị cách đọc.

**Cách nhanh nhất cho từ vựng:** mở bài trong app → tab Từ vựng → "Thêm từ vào Bài N" → dán danh sách, mỗi dòng:

```
chữ | cách đọc | nghĩa | câu ví dụ | nghĩa câu ví dụ
```

Chỉ ba cột đầu là bắt buộc. Muốn chỉ dùng từ của sách thì tích "Ẩn các từ gợi ý của app".

**Từ vựng trong file** (`vocab`): thêm một dòng `['猫', 'ねこ', 'Con mèo', 'ねこが すきです。', 'Tôi thích mèo.']`. Phần tử thứ 6 là romaji ghi tay, chỉ cần khi は đọc là "wa". `id` tự sinh từ chữ Nhật (`n5:猫`), nên đổi thứ tự hay chuyển bài không làm mất tiến độ. Cách đọc phải toàn kana.

**Ngữ pháp** (`grammar`): thêm một đối tượng, số mục (12.3…) tự đánh theo thứ tự:

```js
{
  id: 'ten-mau-cau',
  title: 'N1 は N2 より adj',
  formula: 'N1 は N2 より adj です',
  meaning: 'N1 hơn N2',
  explain: ['Đoạn giải thích...'],
  examples: [ex('とうきょうは ハノイより おおきいです。', 'Tokyo lớn hơn Hà Nội.') /* tối thiểu 2 */],
  notes: ['Lưu ý...'],                       // có thể để []
  quiz: [quiz('id-duy-nhat-1', 'とうきょうは ハノイ＿ おおきいです。', 'Tokyo lớn hơn Hà Nội.', ['より', 'から', 'まで', 'だけ'], 'より', 'Giải thích đáp án') /* tối thiểu 2 */],
},
```

Câu điền chỗ trống có đúng một `＿`, đúng 4 lựa chọn khác nhau, đáp án nằm trong đó. Câu hỏi nên có gợi ý nghĩa để chỉ có một đáp án đúng. Id câu hỏi (`g:...`, `k:...`, `v:...`) được lưu trong sổ lỗi sai, nên **không đổi id** sau khi đã có người học.

**Kanji** (`data/kanji-n5.js`, hiện 80 chữ; test kiểm tra đúng 80, sửa số trong `tests/content.test.mjs` nếu bạn đổi danh sách): `[chữ, Hán Việt IN HOA, nghĩa, âm On, âm Kun, [[từ, cách đọc, nghĩa], ...]]`, tối thiểu 2 từ ví dụ, mỗi từ phải chứa chữ Hán đó. Ngoài file này, chữ Hán còn ở `data/kanji-thi.js` và các đề thi.

## Cấu trúc

```
index.html          trang duy nhất, các màn hình đổi theo #/route
css/tokens.css      design token (nơi duy nhất có giá trị thô: màu, px)
css/style.css       component, chỉ dùng token
data/minna/         25 file bài (từ vựng + ngữ pháp + bài tập)
data/lessons.js     ghép 25 bài thành LESSONS, VOCAB, GRAMMAR
data/kanji-n5.js    kanji N5
data/katakana-n5.js 59 từ katakana hay gặp trong đề N5 (nghĩa, từ gốc, nhóm)
data/kanji-thi.js   100 từ Kanji hay thi
js/verb-forms.js    thể ます, thể て của động từ trong hai mục kanji (hiện ở lời giải thích)
data/kanji-notes.js cấu tạo + mẹo nhớ của 80 chữ, nhóm chữ dễ nhầm
vite.config.js      cấu hình Vite (thư mục public/, plugin danh sách meme)
js/main.js          router (có tham số)
js/progress.js      ngưỡng điểm "đạt"
js/import.js        phân tích danh sách từ dán vào (hàm thuần)
js/storage.js       lưu/đọc/kiểm tra dữ liệu trong localStorage
js/mistakes.js      sổ lỗi sai
js/quiz-set.js      bộ câu trắc nghiệm Kanji (80 chữ), Kanji hay thi (100 từ) và Katakana (59 từ), chọn số câu bất kỳ
js/questions.js     sinh câu hỏi trắc nghiệm (ngữ pháp cho Luyện đề, đọc kanji cho mục Kanji) và giải thích đáp án
js/exercises.js     sinh bài tập từng bài (hàm thuần, id cố định, đáp án nhiễu gieo theo id)
js/lesson-exercises.js danh mục bài tập của bài cho trang Bài tập, chọn/trộn câu
js/sentences.js     câu ví dụ để luyện gõ (các cách viết は/へ/を chấp nhận được)
data/counting.js    số đếm, ngày, tháng, năm, giờ, trợ số từ để luyện gõ
js/exam.js          dựng đề theo bài, chấm điểm, xếp loại, thống kê lịch sử (hàm thuần)
js/mock.js          dựng và chấm đề thi thử N5 đầy đủ theo thang 180 điểm (hàm thuần)
data/jlpt/          đề thi thử N5 (de-06 đến de-09 chép từ dethitracnghiem.vn, đáp án app tự giải; de-10 chép từ file PDF của bạn, không có nghe) và bộ đề ôn tập 25 bài (on-tap.js + on-tap/: 150 câu, không kanji, mỗi câu gắn một bài) (de-01.js: app soạn, 67 câu; de-02.js: chép từ PDF của bạn, 65 câu + 24 câu nghe; de-03.js đến de-05.js: app soạn, 90 câu gồm 23 câu nghe bằng giọng máy)
js/exam-session.js  chuyển đề từ nơi tạo sang màn làm bài
js/insights.js      lời nhận xét, lời khen
js/furigana.js      furigana: cách đọc chính của 80 kanji, tự gắn furigana cho câu trong đề (hàm thuần)
js/ime.js           đổi romaji sang hiragana khi gõ (hàm thuần)
js/words.js         chọn từ và chấm điểm cho thẻ flash, gõ romaji (hàm thuần)
js/deck.js          bộ từ đang dùng (gợi ý + từ của bạn)
js/views/           lessons, lesson, flash, word-quiz, typing (+ word-setup), vocab, count-picker, katakana, exams, exam (+ exam-run, exam-result), solutions, launch, kanji, kanji-thi, kana, notebook, data, parts
tests/              node --test
scripts/memes.mjs   đọc danh sách ảnh meme (dùng cho dev server và lúc build)
vercel.json         cấu hình Vercel (lệnh build, thư mục kết quả, header)
public/             file tĩnh chép nguyên vào bản build:
  logo.png          favicon
  memes/            ảnh meme: dung/ (trả lời đúng), sai/ (trả lời sai)
  audio/de-02/      file nghe N5Q1-4.mp3 và hình đề nghe (c1-q*.jpg, c3-q*.jpg) của đề số 2
.github/workflows/  chạy test trên GitHub
```

## Test

```bash
npm test
```

Gồm test logic ( dựng đề và chấm điểm, nhập từ, lưu trữ, sổ lỗi, sinh câu hỏi), kiểm tra dữ liệu 25 bài (cấu trúc, id duy nhất, đáp án hợp lệ, số mục Bài 11–16 khớp tài liệu), và kiểm tra bộ thiết kế (tương phản WCAG, CSS không dùng giá trị thô, đủ trạng thái). Giao diện trong trình duyệt chưa có test tự động trong `npm test` (đã kiểm tra thủ công bằng trình duyệt headless).

## Kế hoạch

- Đối chiếu từ vựng, ngữ pháp 25 bài với giáo trình khi bạn cung cấp dữ liệu.
- Phần nghe thật (file âm thanh) cho các đề, dạng nghe nhìn tranh (問題3) cần có hình, và hiển thị hình minh họa trong đề.
- Đếm ngược ngày thi.
- Bản trước khi chuyển bài học sang kana (còn chữ Hán trong ví dụ, 101 kanji): `~/code/personal/nihongo-n5-truoc-khi-bo-kanji.tar.gz`.
- Nếu muốn dùng lại thẻ ghi nhớ ngắt quãng (SRS) và chuỗi ngày: bản cũ nằm trong `~/code/personal/nihongo-n5-truoc-khi-lam-nhe.tar.gz`.
