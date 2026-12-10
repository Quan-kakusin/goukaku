# Goukaku (ja_paines)

Web app **ôn từ vựng và luyện thi JLPT**, chỉ làm hai việc đó:

1. **Từ vựng N4 theo bài**: 25 bài (Bài 26–50, Minna no Nihongo Sơ cấp 2), mỗi bài gồm từ vựng (1017 từ) và kanji (384 chữ) của bài đó; kanji chưa gặp trong từ vựng nằm ở nhóm *Ngoài bài*. Chọn một bài, vài bài hoặc tất cả, hoặc **học riêng từng loại từ** (danh từ, động từ nhóm I, II・III, tính từ い/な…). Học bằng thẻ lật, trắc nghiệm hoặc gõ romaji; app nhớ mức thuộc của từng mục.
2. **Luyện thi**: đề thi thử N5 đầy đủ hoặc từng phần, lời giải chi tiết từng câu, sổ lỗi sai, lịch sử điểm.

Chạy hoàn toàn trên máy, không cần backend, không cần tài khoản: dữ liệu học lưu trong `localStorage` của trình duyệt.

Bản cũ (có đủ 25 bài Minna N5, ngữ pháp, bài tập theo bài, bảng kana, số đếm, katakana, kanji hay thi, giao diện hoạt hình) được giữ ở git tag `truoc-tai-cau-truc` (`git checkout truoc-tai-cau-truc`).

## Chạy

```bash
cd ~/code/personal/nihongo-n5
npm install        # chỉ cài Vite, công cụ chạy dev và đóng gói
npm start          # dev server tại http://localhost:8000 (tự tải lại khi sửa code)
```

App là JavaScript thuần (không React/Vue); Vite chỉ lo dev server, gom và nén file khi build. Cổng 8000 bị chiếm thì `npm start` báo lỗi thay vì đổi cổng. Luôn mở đúng một địa chỉ: tiến độ lưu theo từng địa chỉ và cổng.

## Cách dùng

- **N5 / N4**: công tắc ở cột trái (thanh trên cùng trên điện thoại) đổi cấp độ cho cả app. Mặc định mở N4 (từ vựng và kanji). N5 chưa có từ vựng, chỉ còn các đề thi thử N5; đề thi N4 chưa có.
- **Trang chủ**: nút **Ôn nhanh** lấy 10 mục nên ôn trước (vừa nhớ sai → đang nhớ dở → chưa học), cùng tiến độ từng bộ và kết quả đề gần nhất.
- **Từ vựng**: tích các bài muốn học (hoặc "Chọn tất cả"), mở bài để xem từng mục (chấm màu = mức nhớ), rồi bấm **Thẻ lật**, **Trắc nghiệm** hoặc **Gõ romaji**. Lọc theo **loại mục** (Từ vựng / Kanji) và **loại từ** (số mục tính trong các bài đã chọn), bỏ qua mục đã thuộc, trộn thứ tự, số câu trắc nghiệm. Ô tìm kiếm tìm theo chữ, cách đọc, romaji, nghĩa. Có mục **Thêm từ của bạn** (dán danh sách).
- **Mức nhớ** của mỗi mục: chưa học → đang nhớ (mỗi lần nhớ đúng thêm một mức) → đã thuộc (3 lần đúng liên tiếp); trả lời sai thì về 0. Cập nhật ở cả thẻ lật, trắc nghiệm và gõ romaji (xem `js/progress.js`).
- **Luyện thi** có 4 tab: **Đề thi**, **Lời giải**, **Sổ lỗi sai** (câu sai tự vào, đúng 2 lần liên tiếp thì gỡ ra), **Lịch sử**.
- **Cài đặt**: bật/tắt furigana, xuất/nhập dữ liệu (JSON), xuất từ vựng sang Anki, đặt lại tiến độ.

## Tính năng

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
- **Lời giải đề** (mục Luyện thi, tab thứ hai, hoặc nút "Xem lời giải" trên thẻ đề): xem sẵn đáp án và giải thích từng câu của mọi đề mà không cần làm đề, chia theo phần; câu nghe có file âm thanh hoặc nút nghe lại và lời thoại kèm bản dịch.
- **Furigana** (hiragana nhỏ phía trên chữ Hán): mục Kanji hiện cách đọc chính; trong đề thi, chữ Hán trong câu hỏi tự có furigana (bật/tắt trong Cài đặt hoặc ngay trên màn làm bài).
- **Sổ lỗi sai**, **sao lưu** JSON và xuất sang Anki.
- Giao diện sáng, nhẹ: nền kem, một màu nhấn chàm, không gradient; bàn phím là chính; theo WCAG 2.2 AA. Xem [docs/DESIGN.md](docs/DESIGN.md).

Nghe phát âm cần máy có giọng tiếng Nhật (Windows: Settings → Time & language → Language → thêm Japanese).

## Nội dung và nguồn gốc

- **Từ vựng và kanji N4**: nhập từ file xuất (CSV) của KOTOBA, gói khởi đầu N4: 1017 từ, 384 kanji. Nội dung do nguồn đó soạn, có thể còn sai sót; thấy chỗ nào sai thì sửa thẳng trong `data/n4/bai-NN.js`. Cân nhắc bản quyền trước khi để repo công khai.
- **Kanji N5** (`data/kanji-n5.js`, 80 chữ) chỉ còn dùng làm dữ liệu tra cứu cho đề thi thử N5 (giải thích, furigana); không còn bộ học N5.
- **Đề thi thử**: xem nguồn từng đề ở mục Thi thử N5 ở trên.

## Đưa lên GitHub / Vercel

App là web tĩnh (JavaScript thuần đóng gói bằng Vite, không backend), dữ liệu học nằm trong `localStorage` của từng trình duyệt và **không** được đưa lên host.

- **Đóng gói:** `npm run build` (= `vite build`) gom JS/CSS thành vài file có mã băm trong tên (trình duyệt tự tải bản mới sau mỗi lần deploy), chép `public/` (logo, memes, audio) nguyên vẹn vào `dist/` và sinh `dist/memes/list.json`. Không kèm tests, docs, scripts. Xem thử bản build bằng `npm run preview`. Vercel tự nhận ra dự án Vite; `vercel.json` khai báo lệnh build, thư mục `dist` và các header.
- **Vercel không cần GitHub:** `npx vercel login` (tài khoản cá nhân) rồi `npx vercel` trong thư mục này; `vercel.json` đã khai báo lệnh build và thư mục `dist`. Lên bản chính thức bằng `npx vercel --prod`. Mỗi tên miền có `localStorage` riêng: tiến độ ở `localhost` không tự sang, hãy xuất JSON ở trang Cài đặt rồi nhập lại.
- **GitHub:** nên để repo **private**. Repo chứa nội dung từ sách Minna no Nihongo, đề thi chép từ PDF (kể cả file nghe `public/audio/` và hình đề) và ảnh meme tải về, là tài liệu có bản quyền. `.gitignore` đã bỏ qua `*.pdf`, `sources/`, `dist/`, `.vercel/`, `*.tar.gz`. Workflow `.github/workflows/test.yml` chạy `npm test` mỗi lần push.
- **Không lập chỉ mục:** trang có `<meta name="robots" content="noindex">` và header `X-Robots-Tag: noindex` (trong `vercel.json`) để công cụ tìm kiếm không đưa lên kết quả. Link Vercel vẫn công khai với ai có link.

## Thêm dữ liệu

- **Từ vựng và kanji N4**: mở `data/n4/bai-NN.js`. `vocab`: `['猫', 'ねこ', 'Con mèo', 'ねこがすきです。', 'Tôi thích mèo.', 'Danh từ']` (chữ, cách đọc, nghĩa, câu ví dụ viết bằng kana, nghĩa câu ví dụ, loại từ; nhiều cách đọc thì ngăn bằng `; `). `kanji`: `[chữ, Hán Việt, nghĩa, âm On, âm Kun, [[từ ví dụ, cách đọc, nghĩa], ...], cấu tạo, mẹo nhớ]`. Loại từ được xếp vào nhóm trong `POS` ở `data/n4.js`. Hoặc dùng mục **Thêm từ của bạn** ngay trong app.
- **Đề thi**: tạo `data/jlpt/de-NN.js` theo mẫu `de-03.js` (nghe bằng giọng máy) hoặc `de-02.js` (nghe bằng file mp3) rồi thêm vào `PAPERS` trong `js/mock.js`.

Sau khi sửa dữ liệu, chạy `npm test`: các test bắt lỗi nhập liệu phổ biến.

## Cấu trúc

```
index.html           khung trang (điều hướng 4 mục), các màn hình đổi theo #/route
css/tokens.css       design token (nơi duy nhất có giá trị thô: màu, px)
css/style.css        component, chỉ dùng token
data/n4/             25 file bài N4 (Bài 26–50: từ vựng + kanji) và ngoai-bai.js (kanji chưa gặp trong từ vựng)
data/n4.js           ghép các file trên: N4_LESSONS, N4_VOCAB, KANJI_N4, loại từ (POS)
data/kanji-all.js    kanji N5 + N4 để tra theo chữ
data/kanji-n5.js     80 chữ kanji N5
data/furigana-n5.js cách đọc từ có chữ Hán của N5 cũ, chỉ để tự gắn furigana cho đề thi thử N5
data/kanji-notes.js  cấu tạo + mẹo nhớ của 80 chữ, nhóm chữ dễ nhầm
data/jlpt/           đề thi thử N5 và bộ đề ôn tập
js/main.js           router (có tham số)
js/decks.js          bộ từ vựng N4 theo bài (từ + kanji mỗi bài, loại từ) về một dạng "thẻ" chung, ôn nhanh
js/progress.js       mức nhớ từng mục (hàm thuần), chọn mục nên ôn
js/prefs.js          lựa chọn giao diện nhỏ (cấp độ N5/N4, bài đã tích, tùy chọn buổi học)
js/art.js            minh hoạ SVG phẳng (trang chủ, trạng thái trống)
js/study-session.js  chuyển buổi học (thẻ lật, gõ) sang màn hình học
js/exam-session.js   chuyển đề từ nơi tạo sang màn làm bài
js/exam.js           chấm điểm, xếp loại, thống kê lịch sử (hàm thuần)
js/mock.js           dựng và chấm đề thi thử N5 theo thang 180 điểm (hàm thuần)
js/questions.js      sinh câu trắc nghiệm (từ vựng, kanji) và giải thích đáp án
js/quiz-set.js       bộ câu trắc nghiệm theo nhóm đã chọn
js/words.js          chọn từ theo mức và chấm điểm thẻ lật, gõ romaji (hàm thuần)
js/deck.js           bộ từ vựng đang dùng (N4 + từ của bạn)
js/storage.js        lưu/đọc/kiểm tra dữ liệu trong localStorage
js/mistakes.js       sổ lỗi sai
js/import.js         phân tích danh sách từ dán vào (hàm thuần)
js/furigana.js, ime.js, romaji.js, kana-data.js, verb-forms.js, tts.js, insights.js, ui.js
js/views/            home, words (chọn bài và học), study (thẻ lật, gõ), exams, exam (+ exam-run, exam-result), solutions, notebook, history, settings
tests/               node --test
vercel.json          cấu hình Vercel (lệnh build, thư mục kết quả, header)
public/              file tĩnh chép nguyên vào bản build (logo.svg: hoa anh đào, logo.png: bản ảnh cho biểu tượng trang)
```

## Test

```bash
npm test
```

Gồm test logic (chấm điểm và dựng đề thi thử, mức nhớ từng mục, bộ từ vựng N4, nhập từ, lưu trữ, sổ lỗi, sinh câu hỏi), kiểm tra dữ liệu (từ vựng 25 bài, kanji, katakana, đề thi: cấu trúc, id duy nhất, đáp án hợp lệ) và kiểm tra bộ thiết kế (tương phản WCAG, CSS chỉ dùng token, không gradient, đủ trạng thái). Giao diện trong trình duyệt chưa có test tự động: kiểm tra bằng mắt khi đổi.
