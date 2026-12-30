# lumj (ja_paines)

Web học ngoại ngữ có **hai góc học**, đăng nhập xong thì chọn ở trang đầu (`/`):

- **Tiếng Nhật N4** (`/nihongo/`): ôn từ vựng và luyện thi JLPT, mô tả bên dưới.
- **Luyện thi TOEIC** (`/toeic/`): 10 đề Listening & Reading như thi thật, luyện từng Part, lời giải từng câu. Xem mục [Góc TOEIC](#góc-toeic).

Hai góc cùng khung giao diện, mỗi góc có công tắc **日本語 / TOEIC** ở thanh trên để sang góc kia. Tiến độ mỗi góc lưu riêng trong trình duyệt.

Góc tiếng Nhật là web app **ôn từ vựng và luyện thi JLPT**, chỉ làm hai việc đó:

1. **Từ vựng N4 theo bài**: 25 bài (Bài 26–50, Minna no Nihongo Sơ cấp 2), mỗi bài gồm từ vựng (1081 từ, chép từ sách theo đúng thứ tự in), kanji (269 chữ, mỗi chữ ở bài đầu tiên có từ chứa nó) và **hội thoại, mẫu câu, ví dụ** của bài đó. Chọn một bài, vài bài hoặc tất cả, hoặc **học riêng từng loại từ** (danh từ, động từ nhóm I, II・III, tính từ い/な…). Học bằng thẻ lật, trắc nghiệm hoặc gõ romaji; app nhớ mức thuộc của từng mục.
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
- **Hội thoại** (mục riêng trên thanh điều hướng): danh sách các bài; mở một bài thì có ba thẻ **Hội thoại · Mẫu câu · Ví dụ** (mỗi thẻ một đường dẫn: `#/kaiwa/26`, `#/kaiwa/26/mau-cau`, `#/kaiwa/26/vi-du`). Câu nào cũng là bản dịch tiếng Việt, bấm **Tiếng Nhật** dưới câu để hiện câu gốc (có furigana, nghe từng câu). Có ô **Hiện hết tiếng Nhật**, bật/tắt furigana, nghe lần lượt cả thẻ (tô câu đang đọc); thẻ Hội thoại có thêm danh sách từ mới của hội thoại.
- **Từ vựng**: tích các bài muốn học (hoặc "Chọn tất cả"), mở bài để xem từng mục (chấm màu = mức nhớ) và lối vào **Hội thoại** của bài, rồi bấm **Thẻ lật**, **Trắc nghiệm** hoặc **Gõ romaji**. Lọc theo **loại mục** (Từ vựng / Kanji) và **loại từ** (số mục tính trong các bài đã chọn), bỏ qua mục đã thuộc, trộn thứ tự, số câu trắc nghiệm. Ô tìm kiếm tìm theo chữ, cách đọc, romaji, nghĩa. Có mục **Thêm từ của bạn** (dán danh sách).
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

## Góc TOEIC

- **Thi thử** (`#/tests`): 10 đề tách riêng, mỗi đề một trang (`#/tests/t01` … `#/tests/t10`), 200 câu theo cấu trúc mới (Listening: Part 1–4, 100 câu / 45 phút; Reading: Part 5–7, 100 câu / 75 phút). Trong trang đề: làm cả đề, cả phần Listening hoặc Reading, hay từng Part; kèm điểm cao nhất, số câu đúng từng Part, lời giải và lịch sử của đề đó. Hai cách làm:
  - **Như thi thật**: audio phát liền một mạch như phòng thi (không tua, câu hỏi tự chuyển theo audio, có thể tạm dừng), Reading đếm ngược 75 phút và tự nộp khi hết giờ, đánh dấu câu cần xem lại, nộp xong mới xem đáp án. Có điểm ước tính thang 990 khi làm đủ một kỹ năng.
  - **Giải từng câu**: mỗi màn hình một nhóm câu, audio phát đúng đoạn của nhóm đó (nghe lại, đổi tốc độ 0.75–1.25×), chọn là thấy đúng sai ngay kèm lời thoại và giải thích.
- **Luyện Part** (`#/parts`): chọn một Part, lấy câu trộn từ 10 đề, từ một đề hoặc từ sổ câu sai; mỗi Part có mẹo làm bài.
- **Xem lại**: **Lời giải** từng đề theo Part (ảnh, lời thoại tô câu chứa đáp án, đáp án, giải thích tiếng Việt, từ vựng; câu mình từng làm có đánh dấu lựa chọn), **Sổ câu sai** (sai thì vào, đúng 2 lần liên tiếp thì ra; bấm ngôi sao để lưu câu), **Lịch sử**.
- Bàn phím: A B C D (hoặc 1–4) chọn, ← → chuyển câu, F đánh dấu, Space phát/dừng, R nghe lại.
- Lưu trong `localStorage` khoá `lumj-toeic:v1` (riêng với tiếng Nhật); bài đang làm dở lưu mỗi 5 giây, tải lại trang vẫn làm tiếp. Sao lưu / nhập / xoá ở Cài đặt của góc TOEIC.
- **Điểm** là ước tính: bảng đổi số câu đúng sang thang 5–495 gần đúng (`js/toeic/score.js`), ETS không công bố bảng riêng cho từng đề.

**Đề có bản quyền nên không nằm trong repo hay bản build.** Đề, audio, ảnh nằm ở một kho **Vercel Blob riêng tư** (private); cửa chặn (`gate/toeic-files.js`) chỉ trả file đề ở `/_toeic/...` cho **tài khoản chủ**, đọc kho bằng `BLOB_READ_WRITE_TOKEN` (biến môi trường Vercel tự đặt khi nối kho vào project). Tài khoản khác vẫn thấy giao diện TOEIC nhưng thư viện trống. Audio trả từng đoạn 2 MB (Range) để không vượt giới hạn cỡ trả về.

- Dữ liệu một đề (`toeic/tNN/` trong kho, `sources/toeic/tNN/` trên máy): `test.json` (`{ id, title, cues, groups, questions }`: nhóm câu kèm ảnh và lời thoại có dấu `[[n]]` trước câu chứa đáp án câu n; câu hỏi kèm lựa chọn, đáp án, giải thích `{ vi, why, trap, words }`; `cues` là mốc giây của từng câu / nhóm trong audio), `audio.mp3`, `img/*.webp`. Danh sách đề ở `index.json`.
- `npm start` đọc thẳng `sources/toeic/` (đã nằm trong `.gitignore`). Chưa có thư mục này thì góc TOEIC báo chưa có đề.
- Tải lên kho (trong một thư mục tạm, đừng `vercel link` ngay trong repo): `vercel link --yes --project goukaku`, rồi với mỗi file `vercel blob put <file> --access private --pathname toeic/<đường dẫn> --force`.

## Nội dung và nguồn gốc

- **Từ vựng, mẫu câu, ví dụ, hội thoại N4**: chép từ ảnh chụp sách Minna no Nihongo Sơ cấp 2 (bản dịch tiếng Việt): mục I. Từ vựng (gồm cả 〈会話〉 và 〈読み物〉, bỏ tên riêng ※) và cả ba mục Mẫu câu, Ví dụ, Hội thoại trong II. Phần dịch. Ảnh chỉ có bản tiếng Việt nên câu tiếng Nhật (kèm furigana) do Claude viết lại theo sách, **chưa dò với bản in** (`checked: false`, trang hội thoại có dòng nhắc); dò xong bài nào thì sửa câu và đổi `checked: true`. Từ nào trùng với dữ liệu KOTOBA cũ thì giữ câu ví dụ và loại từ cũ. Sách có lỗi in vài chỗ, đã chép nguyên văn. Thấy chỗ nào sai thì sửa thẳng trong `data/n4/bai-NN.js`.
- **Kanji N4**: nhập từ file xuất (CSV) của KOTOBA, gói khởi đầu N4: 384 kanji. Chỉ 269 chữ có trong từ vựng sách mới được học theo bài; 115 chữ còn lại nằm ở `data/n4/ngoai-bai.js`, chỉ để đề thi thử gắn furigana và giải thích chữ. Từ ví dụ của mỗi chữ: các từ trong sách có chữ đó đứng đầu, sau đó là từ của KOTOBA. Nội dung do nguồn đó soạn, có thể còn sai sót. Cân nhắc bản quyền trước khi để repo công khai.
- **Đề thi thử N4** (`data/jlpt/`): nội dung tự soạn cho app.
- **Đề TOEIC**: 10 đề luyện thi (sách, audio, đáp án và lời thoại do chủ repo có). Câu hỏi và đoạn văn lấy từ bản sách, lời giải tiếng Việt do Claude viết theo đáp án của sách (Test 1 theo bản giải có sẵn). Không đưa lên repo.

## Đưa lên GitHub / Vercel

App là web tĩnh (JavaScript thuần đóng gói bằng Vite, không backend), dữ liệu học nằm trong `localStorage` của từng trình duyệt và **không** được đưa lên host.

- **Đóng gói:** `npm run build` (= `vite build`) gom JS/CSS thành vài file có mã băm trong tên (trình duyệt tự tải bản mới sau mỗi lần deploy), chép `public/` (logo, memes, audio) nguyên vẹn vào `dist/` và sinh `dist/memes/list.json`. Không kèm tests, docs, scripts. Xem thử bản build bằng `npm run preview`. Vercel tự nhận ra dự án Vite; `vercel.json` khai báo lệnh build, thư mục `dist` và các header.
- **Vercel không cần GitHub:** `npx vercel login` (tài khoản cá nhân) rồi `npx vercel` trong thư mục này; `vercel.json` đã khai báo lệnh build và thư mục `dist`. Lên bản chính thức bằng `npx vercel --prod`. Mỗi tên miền có `localStorage` riêng: tiến độ ở `localhost` không tự sang, hãy xuất JSON ở trang Cài đặt rồi nhập lại.
- **GitHub:** nên để repo **private**. Repo chứa nội dung từ sách Minna no Nihongo, dữ liệu từ vựng nhập từ KOTOBA, là tài liệu có bản quyền. `.gitignore` đã bỏ qua `*.pdf`, `sources/`, `dist/`, `.vercel/`, `*.tar.gz`. Workflow `.github/workflows/test.yml` chạy `npm test` mỗi lần push.
- **Không lập chỉ mục:** trang có `<meta name="robots" content="noindex">` và header `X-Robots-Tag: noindex` (trong `vercel.json`) để công cụ tìm kiếm không đưa lên kết quả. Link Vercel vẫn công khai với ai có link.

## Thêm dữ liệu

- **Từ vựng và kanji N4**: mở `data/n4/bai-NN.js`. `vocab`: `['探します、捜します', 'さがします', 'tìm, tìm kiếm', 'いま、えきのちかくでアパートをさがしています。', 'Bây giờ tôi đang tìm căn hộ gần ga.', 'Động từ nhóm I', '探す']` (chữ, cách đọc, nghĩa, câu ví dụ viết bằng kana, nghĩa câu ví dụ, loại từ, mã cũ; nhiều cách đọc thì ngăn bằng `; `, cách đọc đầu là chính; mã cũ chỉ có khi từ đổi cách ghi so với dữ liệu trước, để giữ tiến độ đã học, hoặc `chữ#bài` khi sách liệt kê lại cùng một từ ở bài sau). `bunkei` (mẫu câu): `[[câu Việt, câu Nhật], ...]`; `reibun` (ví dụ): mỗi ví dụ là các lượt `[[câu Việt, câu Nhật], ...]` (hai người nói xen kẽ: lượt 1, 3 của người hỏi, lượt 2 là câu đáp). `kaiwa`: `{ title, titleJa, checked, voice: { người nói: '男' | '女' }, lines: [[người nói, lời tiếng Việt, câu tiếng Nhật], ...], words: [chữ của các từ thuộc mục 会話] }` (câu tiếng Nhật viết có dấu cách giữa các cụm như sách, furigana ghi ngay sau cụm chữ Hán: `引[ひ]っ越[こ]しの 荷物[にもつ]は`; test bắt mọi chữ Hán phải có cách đọc; `voice` chọn giọng khi nghe cả bài). `kanji`: `[chữ, Hán Việt, nghĩa, âm On, âm Kun, [[từ ví dụ, cách đọc, nghĩa], ...], cấu tạo, mẹo nhớ]`. Loại từ được xếp vào nhóm trong `POS` ở `data/n4.js`. Hoặc dùng mục **Thêm từ của bạn** ngay trong app.
- **Đề thi**: xem mục Thi thử N4 ở trên.

Sau khi sửa dữ liệu, chạy `npm test`: các test bắt lỗi nhập liệu phổ biến.

## Cấu trúc

```
index.html           trang chọn góc học (js/hub.js, css/hub.css): chào tên, tiến độ hai góc, đăng xuất
nihongo/index.html   góc tiếng Nhật: khung trang (điều hướng 5 mục), các màn hình đổi theo #/route
toeic/index.html     góc TOEIC: cùng khung, điều hướng Trang chủ · Thi thử · Luyện Part · Xem lại · Cài đặt
css/tokens.css       design token (nơi duy nhất có giá trị thô: màu, px)
css/style.css        component, chỉ dùng token
css/toeic.css        phần riêng của góc TOEIC (màn làm bài, lời giải...), chỉ dùng token
data/n4/             25 file bài N4 (Bài 26–50: từ vựng + mẫu câu + ví dụ + hội thoại + kanji) và ngoai-bai.js (kanji không có trong sách, chỉ để đề thi tra cứu)
data/n4.js           ghép các file trên: N4_LESSONS, N4_VOCAB, KANJI_N4 (học theo bài), KANJI_LOOKUP_N4 (tra cứu cho đề thi), loại từ (POS)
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
js/app-switch.js     nhớ góc học mở lần trước (trang chọn góc học gắn nhãn "Lần trước")
js/toeic/            góc TOEIC: main.js (router), parts.js (7 Part), score.js (đổi điểm), store.js (localStorage), session.js (dựng lượt làm, chấm), data.js (tải đề từ /_toeic/), dom.js, views/ (home, tests, parts, run, result, review, notebook, history, settings)
js/views/            home, words (chọn bài và học), kaiwa (danh sách bài; hội thoại, mẫu câu, ví dụ của từng bài), study (thẻ lật, gõ), exams, exam (+ exam-run, exam-result), solutions, notebook, history, settings
tests/               node --test
vercel.json          cấu hình Vercel (lệnh build, thư mục kết quả, header)
middleware.js        chạy trên Vercel trước mọi yêu cầu, gọi gate/gate.js
gate/                đăng nhập, đăng ký, đăng xuất (gate.js, pages.js), băm mật khẩu và cookie phiên (auth.js), kho tài khoản Redis (store.js), đọc đề TOEIC từ kho Blob riêng tư (toeic-files.js)
public/              file tĩnh chép nguyên vào bản build (logo, icon và tranh 3D, sinh bằng scripts/clay/build.mjs)
```

## Test

```bash
npm test
```

Gồm test logic (chấm điểm và dựng đề thi thử, góc TOEIC: đổi điểm, sổ câu sai, dựng lượt làm và chấm trên một đề giả, mức nhớ từng mục, bộ từ vựng N4, nhập từ, lưu trữ, sổ lỗi, sinh câu hỏi), kiểm tra dữ liệu (từ vựng 25 bài, kanji, katakana, đề thi: cấu trúc, id duy nhất, đáp án hợp lệ) và kiểm tra bộ thiết kế (tương phản WCAG, CSS chỉ dùng token, không gradient, đủ trạng thái). Giao diện trong trình duyệt chưa có test tự động: kiểm tra bằng mắt khi đổi.

## Đăng nhập và tài khoản

`middleware.js` chạy trên Vercel trước mọi yêu cầu (logic ở `gate/`). Chưa đăng nhập thì chỉ thấy trang **Đăng nhập / Đăng ký** (`/dang-nhap`, `/dang-ky`); mở thẳng một trang (vd `/toeic/`) thì đăng nhập xong được đưa về đúng trang đó. Đăng nhập xong vào trang chọn góc học; đăng xuất ở trang đó hoặc ở Cài đặt (`/dang-xuat`).

- Mọi tài khoản dùng cùng một bản app (không còn bản rút gọn).
- Riêng **đề TOEIC** (`/_toeic/...`) chỉ tài khoản chủ tải được (xem [Góc TOEIC](#góc-toeic)).

Cài trên Vercel (Settings → Environment Variables, đổi xong phải deploy lại):

- `OWNER_USERNAME`, `OWNER_PASSWORD`: tài khoản chủ. Chưa đặt thì không ai vào được. Đổi mật khẩu chủ thì mọi phiên đăng nhập cũ hết hiệu lực.
- Kho tài khoản đăng ký: Storage → thêm **Upstash Redis** (gói Free) vào project, Vercel tự đặt `KV_REST_API_URL`, `KV_REST_API_TOKEN` (hoặc `UPSTASH_REDIS_REST_*`). Chưa có kho thì tài khoản chủ vẫn đăng nhập được, còn trang đăng ký báo chưa mở.
- `SESSION_SECRET` (tuỳ chọn): bí mật ký cookie phiên; không đặt thì ghép từ mật khẩu chủ và khoá Redis.
- `BLOB_READ_WRITE_TOKEN`: khoá kho đề TOEIC riêng tư, Vercel tự đặt khi nối kho Blob vào project.

Mật khẩu tài khoản đăng ký băm PBKDF2 có muối trước khi lưu. Sai mật khẩu 10 lần liền thì tên đó bị khoá 15 phút. Phiên đăng nhập giữ 180 ngày (cookie HttpOnly).

- Chạy thử trên máy: `npm run build` rồi `OWNER_USERNAME=chu OWNER_PASSWORD=thu123 npm run preview` (tài khoản đăng ký lưu trong bộ nhớ, tắt là mất; đề TOEIC đọc từ `sources/toeic/`). `npm start` không cần đăng nhập.
- Lớp đăng nhập chỉ che trang web. Repo công khai thì ai cũng tải được mã nguồn và dữ liệu.
