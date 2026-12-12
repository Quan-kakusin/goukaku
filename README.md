# lumj (ja_paines)

Web app **ôn từ vựng và luyện thi JLPT**, chỉ làm hai việc đó:

1. **Từ vựng N4 theo bài**: 25 bài (Bài 26–50, Minna no Nihongo Sơ cấp 2), mỗi bài gồm từ vựng (1017 từ) và kanji (384 chữ) của bài đó; kanji chưa gặp trong từ vựng nằm ở nhóm *Ngoài bài*. Chọn một bài, vài bài hoặc tất cả, hoặc **học riêng từng loại từ** (danh từ, động từ nhóm I, II・III, tính từ い/な…). Học bằng thẻ lật, trắc nghiệm hoặc gõ romaji; app nhớ mức thuộc của từng mục.
2. **Luyện thi**: đề thi thử N4 đầy đủ hoặc từng phần (có phần nghe), lời giải từng câu, sổ lỗi sai, lịch sử điểm.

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

- **Trang chủ**: nút **Ôn nhanh** lấy 10 mục nên ôn trước (vừa nhớ sai → đang nhớ dở → chưa học), cùng tiến độ từng bộ và kết quả đề gần nhất.
- **Từ vựng**: tích các bài muốn học (hoặc "Chọn tất cả"), mở bài để xem từng mục (chấm màu = mức nhớ), rồi bấm **Thẻ lật**, **Trắc nghiệm** hoặc **Gõ romaji**. Lọc theo **loại mục** (Từ vựng / Kanji) và **loại từ** (số mục tính trong các bài đã chọn), bỏ qua mục đã thuộc, trộn thứ tự, số câu trắc nghiệm. Ô tìm kiếm tìm theo chữ, cách đọc, romaji, nghĩa. Có mục **Thêm từ của bạn** (dán danh sách).
- **Mức nhớ** của mỗi mục: chưa học → đang nhớ (mỗi lần nhớ đúng thêm một mức) → đã thuộc (3 lần đúng liên tiếp); trả lời sai thì về 0. Cập nhật ở cả thẻ lật, trắc nghiệm và gõ romaji (xem `js/progress.js`).
- **Ôn lại câu sai**: ở gõ romaji và trắc nghiệm luyện tập, câu sai quay lại sau vài câu khác (mức nhớ và điểm chỉ tính lần đầu). Gõ romaji có gợi ý rồi cho gõ theo đáp án; trắc nghiệm có tùy chọn **Sai thì gõ lại**.
- **Luyện thi** có 4 tab: **Đề thi**, **Lời giải**, **Sổ lỗi sai** (câu sai tự vào, đúng 2 lần liên tiếp thì gỡ ra), **Lịch sử**.
- **Cài đặt**: bật/tắt furigana, xuất/nhập dữ liệu (JSON), xuất từ vựng sang Anki, đặt lại tiến độ.

## Tính năng

- **Thi thử N4** (mục Luyện thi): 3 đề tự soạn, mỗi đề 85 câu theo cấu trúc đề thật (từ 12/2020): 文字・語彙 28 câu / 25 phút, 文法・読解 29 câu / 55 phút, 聴解 28 câu / 35 phút. Làm cả đề hoặc từng phần; **Như thi thật** (có giờ, nộp rồi mới xem đáp án) hoặc **Giải từng câu**. Chấm theo thang 180: đậu khi tổng ≥ 90, phần chữ・ngữ pháp・đọc hiểu ≥ 38, phần nghe ≥ 19 (điểm ước tính từ tỉ lệ câu đúng, không phải điểm quy đổi chính thức).
  - **Phần nghe đọc bằng giọng máy của trình duyệt**, không có file âm thanh và không có tranh (問題3 tả tình huống bằng lời), mỗi câu nghe một lần. Edge trên Windows có giọng nam và nữ khá tự nhiên.
  - Đề **không phải đề thật của JLPT**. Mỗi đề đã qua một lượt máy giải độc lập không xem đáp án (khớp 85/85), nhưng chưa có người Nhật soát.
  - Thêm đề: tạo `data/jlpt/n4-NN.js`, kiểm tra bằng `node tests/paper-check.mjs data/jlpt/n4-NN.js`, rồi thêm vào `PAPERS` trong `js/mock.js`.
- **Lời giải đề** (mục Luyện thi, tab thứ hai, hoặc nút "Xem lời giải" trên thẻ đề): xem sẵn đáp án và giải thích từng câu của mọi đề mà không cần làm đề, chia theo phần; câu nghe có file âm thanh hoặc nút nghe lại và lời thoại kèm bản dịch.
- **Furigana** (hiragana nhỏ phía trên chữ Hán): mục Kanji hiện cách đọc chính; trong đề thi, chữ Hán trong câu hỏi tự có furigana (bật/tắt trong Cài đặt hoặc ngay trên màn làm bài).
- **Sổ lỗi sai**, **sao lưu** JSON và xuất sang Anki.
- Giao diện sáng, nhẹ: nền kem, một màu nhấn chàm, không gradient; bàn phím là chính; theo WCAG 2.2 AA. Xem [docs/DESIGN.md](docs/DESIGN.md).

Nghe phát âm cần máy có giọng tiếng Nhật (Windows: Settings → Time & language → Language → thêm Japanese).

## Nội dung và nguồn gốc

- **Từ vựng và kanji N4**: nhập từ file xuất (CSV) của KOTOBA, gói khởi đầu N4: 1017 từ, 384 kanji. Nội dung do nguồn đó soạn, có thể còn sai sót; thấy chỗ nào sai thì sửa thẳng trong `data/n4/bai-NN.js`. Cân nhắc bản quyền trước khi để repo công khai.
- **Đề thi thử N4** (`data/jlpt/`): nội dung tự soạn cho app.

## Đưa lên GitHub / Vercel

App là web tĩnh (JavaScript thuần đóng gói bằng Vite, không backend), dữ liệu học nằm trong `localStorage` của từng trình duyệt và **không** được đưa lên host.

- **Đóng gói:** `npm run build` (= `vite build`) gom JS/CSS thành vài file có mã băm trong tên (trình duyệt tự tải bản mới sau mỗi lần deploy), chép `public/` (logo, memes, audio) nguyên vẹn vào `dist/` và sinh `dist/memes/list.json`. Không kèm tests, docs, scripts. Xem thử bản build bằng `npm run preview`. Vercel tự nhận ra dự án Vite; `vercel.json` khai báo lệnh build, thư mục `dist` và các header.
- **Vercel không cần GitHub:** `npx vercel login` (tài khoản cá nhân) rồi `npx vercel` trong thư mục này; `vercel.json` đã khai báo lệnh build và thư mục `dist`. Lên bản chính thức bằng `npx vercel --prod`. Mỗi tên miền có `localStorage` riêng: tiến độ ở `localhost` không tự sang, hãy xuất JSON ở trang Cài đặt rồi nhập lại.
- **GitHub:** nên để repo **private**. Repo chứa nội dung từ sách Minna no Nihongo, dữ liệu từ vựng nhập từ KOTOBA, là tài liệu có bản quyền. `.gitignore` đã bỏ qua `*.pdf`, `sources/`, `dist/`, `.vercel/`, `*.tar.gz`. Workflow `.github/workflows/test.yml` chạy `npm test` mỗi lần push.
- **Không lập chỉ mục:** trang có `<meta name="robots" content="noindex">` và header `X-Robots-Tag: noindex` (trong `vercel.json`) để công cụ tìm kiếm không đưa lên kết quả. Link Vercel vẫn công khai với ai có link.

## Thêm dữ liệu

- **Từ vựng và kanji N4**: mở `data/n4/bai-NN.js`. `vocab`: `['猫', 'ねこ', 'Con mèo', 'ねこがすきです。', 'Tôi thích mèo.', 'Danh từ']` (chữ, cách đọc, nghĩa, câu ví dụ viết bằng kana, nghĩa câu ví dụ, loại từ; nhiều cách đọc thì ngăn bằng `; `). `kanji`: `[chữ, Hán Việt, nghĩa, âm On, âm Kun, [[từ ví dụ, cách đọc, nghĩa], ...], cấu tạo, mẹo nhớ]`. Loại từ được xếp vào nhóm trong `POS` ở `data/n4.js`. Hoặc dùng mục **Thêm từ của bạn** ngay trong app.
- **Đề thi**: xem mục Thi thử N4 ở trên.

Sau khi sửa dữ liệu, chạy `npm test`: các test bắt lỗi nhập liệu phổ biến.

## Cấu trúc

```
index.html           khung trang (điều hướng 4 mục), các màn hình đổi theo #/route
css/tokens.css       design token (nơi duy nhất có giá trị thô: màu, px)
css/style.css        component, chỉ dùng token
data/n4/             25 file bài N4 (Bài 26–50: từ vựng + kanji) và ngoai-bai.js (kanji chưa gặp trong từ vựng)
data/n4.js           ghép các file trên: N4_LESSONS, N4_VOCAB, KANJI_N4, loại từ (POS)
data/kanji-notes.js  cấu tạo + mẹo nhớ của 80 chữ, nhóm chữ dễ nhầm
data/jlpt/           đề thi thử N4
js/main.js           router (có tham số)
js/decks.js          bộ từ vựng N4 theo bài (từ + kanji mỗi bài, loại từ) về một dạng "thẻ" chung, ôn nhanh
js/progress.js       mức nhớ từng mục (hàm thuần), chọn mục nên ôn
js/prefs.js          lựa chọn giao diện nhỏ (cấp độ N5/N4, bài đã tích, tùy chọn buổi học)
js/art.js            minh hoạ SVG phẳng (trang chủ, trạng thái trống)
js/study-session.js  chuyển buổi học (thẻ lật, gõ) sang màn hình học
js/exam-session.js   chuyển đề từ nơi tạo sang màn làm bài
js/exam.js           chấm điểm, xếp loại, thống kê lịch sử (hàm thuần)
js/mock.js           dựng và chấm đề thi thử theo thang 180 điểm (hàm thuần)
js/questions.js      sinh câu trắc nghiệm (từ vựng, kanji) và giải thích đáp án
js/quiz-set.js       bộ câu trắc nghiệm theo nhóm đã chọn
js/words.js          chọn từ theo mức và chấm điểm thẻ lật, gõ romaji (hàm thuần)
js/review.js         câu sai quay lại và gợi ý khi gõ sai (hàm thuần)
js/deck.js           bộ từ vựng đang dùng (N4 + từ của bạn)
js/storage.js        lưu/đọc/kiểm tra dữ liệu trong localStorage
js/mistakes.js       sổ lỗi sai
js/import.js         phân tích danh sách từ dán vào (hàm thuần)
js/furigana.js, ime.js, romaji.js, kana-data.js, verb-forms.js, tts.js, insights.js, ui.js
js/views/            home, words (chọn bài và học), study (thẻ lật, gõ), exams, exam (+ exam-run, exam-result), solutions, notebook, history, settings
tests/               node --test
vercel.json          cấu hình Vercel (lệnh build, thư mục kết quả, header)
public/              file tĩnh chép nguyên vào bản build (logo, icon và tranh 3D, sinh bằng scripts/clay/build.mjs)
```

## Test

```bash
npm test
```

Gồm test logic (chấm điểm và dựng đề thi thử, mức nhớ từng mục, bộ từ vựng N4, nhập từ, lưu trữ, sổ lỗi, sinh câu hỏi), kiểm tra dữ liệu (từ vựng 25 bài, kanji, katakana, đề thi: cấu trúc, id duy nhất, đáp án hợp lệ) và kiểm tra bộ thiết kế (tương phản WCAG, CSS chỉ dùng token, không gradient, đủ trạng thái). Giao diện trong trình duyệt chưa có test tự động: kiểm tra bằng mắt khi đổi.

## Khoá trang để chỉ mình dùng

`middleware.js` chạy trên Vercel trước mọi yêu cầu (logic ở `gate/`). Máy chưa mở khoá nhận bản khách: giao diện y hệt nhưng mỗi bài chỉ còn một nửa từ và kanji, không có đề thi. Bản này build riêng vào `dist/_guest/` (tỉ lệ giữ lại là `KEEP` trong `gate/guest-data.js`), phần bị bớt không hề nằm trong file gửi cho khách.

- Đặt biến môi trường `GATE_PASSWORD` trong Vercel (Settings → Environment Variables), dùng cụm dài vì không có giới hạn số lần thử. Đổi biến xong phải deploy lại. Chưa đặt thì ai cũng là khách.
- Mở khoá một máy: ở bản khách bấm hai lần vào cặp cây nhỏ bên trái cây bút chì ở tranh đầu trang (điện thoại: cặp bên phải bốn cột cam; hoặc vào `/mo`), nhập mật khẩu; máy nhớ một năm. Khoá lại: bấm hai lần vào đúng cặp cây đó (hoặc vào `/khoa`).
- Đổi mật khẩu thì mọi máy phải mở khoá lại.
- Chạy thử trên máy: `npm run build` rồi `GATE_PASSWORD=thu123 npm run preview`. `npm start` luôn là bản đầy đủ.
- Lớp khoá chỉ che trang web. Repo công khai thì ai cũng tải được mã nguồn và dữ liệu.
