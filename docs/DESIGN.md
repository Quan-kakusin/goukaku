# Hướng dẫn thiết kế: lumj (ja_paines)

## 1. Ý định

App chỉ làm hai việc: **ôn từ vựng** (từ vựng theo bài, kanji, katakana) và **luyện thi N5**. Giao diện phục vụ việc đó: yên tĩnh, ít màu, dễ quét mắt, để người học tập trung vào chữ Nhật và nhìn thấy ngay mình đang nhớ được bao nhiêu.

Nguyên tắc:

- **Theo Clay (clay.com)**: nền trắng, thẻ kem `#f4f3f0`, nút bo 12px (nút chính đen), nhấn vàng chanh; font Plus Jakarta Sans (có tiếng Việt). Tên hiển thị `lumj`, logo là chữ L ghép từ hai khối đất sét và một viên bi (`public/logo.png`). Máy tính: thanh trên bo đáy, năm mục, menu thả xuống; điện thoại: thanh dưới. Trang chủ: tiêu đề đen trên trời kem, bên dưới là đồng cỏ phối cảnh bề mặt nhám với các vật thể nối thành một cỗ máy dây chuyền: chỉ món nào viên bi đỏ chạm tới mới động (bộ dựng `scripts/clay/landscape.mjs`, bố cục cảnh ở `scenery.mjs`). Toàn bộ hình 3D (`public/art/`, `public/icons/`, logo) và `js/hero-layers.js` được sinh bằng `node scripts/clay/build.mjs`; muốn đổi hình thì sửa `scripts/clay/scenes.mjs` rồi chạy lại, không sửa tay file ảnh. Hình tự dựng, không dùng ảnh hay logo của Clay; hoạt hình tự tắt khi hệ thống giảm chuyển động. Tranh ba khu diễn một chuyện đúng với nội dung khu đó, chỉ chạy khi cuộn tới (từ vựng: lật thẻ rồi bi lăn xuống máng; kanji: viết 木 đúng thứ tự nét rồi mọc lá; luyện thi: chấm bài, sai một câu rồi sửa); đường đi nằm trong `scripts/clay/motion.mjs`, sinh ra `css/band-motion.css`.
- **Đụng vào tranh trang chủ** (`js/scene-play.js`): bấm một vật trên đồi thì nó phản ứng theo kiểu riêng, nắm kéo thì thả ra nảy về (không kéo ra ngoài khung), bấm hồ bi ở cuối trang thì bi văng lên và sóng bi nhô lan ra. Chỉ tính trúng ở chỗ có nét vẽ; chỉ dùng `translate`/`rotate`/`scale` riêng lẻ để chồng lên chuyển động sẵn có. Điện thoại vuốt dọc vẫn cuộn trang. Giảm chuyển động thì bấm không diễn gì. Cây và ba viên bi nhỏ vẽ dính vào nền nên không đụng được.
- **Nhìn thấy tiến độ**: mỗi bộ, mỗi nhóm có thanh hai đoạn (đã thuộc xanh lá, đang nhớ xanh dương nhạt, phần còn lại là chưa học) kèm chú thích bằng chữ; mỗi mục trong danh sách có chấm mức nhớ.
- **Một việc mỗi màn hình**: chọn bộ → chọn nhóm → học. Thanh học (dock) dính ở đáy luôn cho biết đã chọn bao nhiêu mục và cho bắt đầu ngay.
- **Bàn phím là chính** (hiện phím tắt trên máy có chuột/bàn phím), cảm ứng dùng tốt (vùng bấm tối thiểu 44px), một giao diện sáng duy nhất.
- Đạt **WCAG 2.2 AA**, reflow tới 320px.

## 2. Token

Giá trị thô chỉ nằm trong `css/tokens.css`. `css/style.css` chỉ dùng `var(--token)` (test `tests/design.test.mjs` kiểm tra: không màu thô, không px/rem thô cho cỡ chữ, khoảng cách, bo góc; mọi biến đã định nghĩa; không gradient).

| Nhóm | Token |
|---|---|
| Chữ | `font-family-primary` (SF Pro trên Mac, Inter trên máy khác, gói sẵn qua `@fontsource-variable/inter`), `font-family-ja` (Hiragino, Yu Gothic, Noto Sans JP, Meiryo); `font-size-xs..2xl` = 13/15/17/20/26/34px, `font-size-ja-lg/xl` = 44/64px (chữ Nhật trên thẻ) |
| Khoảng cách | `space-1..8` = 4/8/12/16/24/32/48/72px |
| Bo góc | `radius-sm/md/lg/pill` = 8/12/18/999px |
| Bóng | `shadow-1` (tách lớp), `shadow-2` (thanh học, thông báo): đều mờ, độ đậm ≤ 8% |
| Chuyển động | `motion-duration-instant/fast/slow` = 100/160/700ms, về 0 khi `prefers-reduced-motion` |
| Kích thước | `size-target` 44px, `size-nav` 236px, `size-bar` 64px, `size-content` 800px, `size-wide` 1080px (trang làm bài), `size-ring` 120px |

**Màu**: `surface-base` (nền trang), `surface-raised` (thẻ), `surface-inset` (ô lồng trong thẻ), `surface-hover`; `text-primary/secondary/tertiary`; `border` (chia vùng) và `border-strong` (viền điều khiển, ≥ 3:1); `accent`/`accent-soft`/`on-accent` (chàm: liên kết, mục đang chọn, nút chính), `action`/`on-action`; `success/danger/warning` và bản `-soft` làm nền; `level-track/learn/done` cho thanh tiến độ ôn từ; `focus-ring`.

Mọi cặp chữ/nền được test `tương phản đạt AA` kiểm tra. Khi đổi màu: sửa trong `css/tokens.css` rồi chạy `npm test`.

## 3. Bố cục và thành phần

- **Khung trang**: cột điều hướng trái 236px (máy tính) gồm 5 mục: Trang chủ, Từ vựng, Hội thoại, Luyện thi, Cài đặt; dưới 860px thành thanh tab cố định ở đáy. Nội dung nằm giữa, rộng tối đa 800px (1080px khi làm bài).
- **Thẻ** (`.card`, `.panel`): nền trắng, viền mảnh, bo 18px, bóng nhẹ. Liên kết dạng thẻ (`a.card`) có hover/active.
- **Nút** (`.btn`): mặc định nền trắng nổi nhẹ không viền; `.primary` nền xanh đặc, một nút chính mỗi cụm; `.danger` viền đỏ; `.small`. Đủ trạng thái hover, focus-visible, active, disabled, loading (`aria-busy`), error (`data-state="error"`).
- **Tab gạch chân** (`.tabs`) cho mục Luyện thi; **nhóm nút chọn** (`.segmented` > `.seg`, `aria-pressed`) cho lựa chọn một trong vài.
- **Tiến độ**: `.meter` (hai đoạn), `.legend` (chú thích bằng chữ + chấm màu), `.dot` (mức nhớ từng mục), `.ring` (vòng điểm trên trang kết quả). Màu không phải cách duy nhất báo trạng thái: luôn có chữ (`aria-label` trên thanh).
- **Danh sách nhóm** (`details.group`): hàng gồm ô tích, tên + số mục, thanh tiến độ mảnh, mũi tên mở; mở ra thấy từng mục (chữ, cách đọc, nghĩa, nghe).
- **Thanh học** (`.dock`): dính ở đáy trang bộ từ: số mục sẽ học, tùy chọn (bỏ mục đã thuộc, trộn, số câu), ba nút Thẻ lật / Trắc nghiệm / Gõ romaji. Điện thoại: tùy chọn thu gọn.
- **Thẻ lật** (`.flashcard`): chữ Nhật lớn, lật bằng Space/Enter, đánh giá bằng 1/2 hoặc ←/→. **Gõ romaji**: ô nhập tự đổi sang kana/katakana.
- **Câu trắc nghiệm** (`.choice`): đúng nền xanh lá nhạt + dấu ✓, sai nền đỏ nhạt + dấu ✗ (không chỉ dựa vào màu). Ảnh meme sau mỗi câu có thể tắt trong Cài đặt (khi đó chỉ còn dấu ✓/✗).
- **Kết quả**: vòng điểm, bốn ô thống kê, điểm theo phần, rồi phần **Sửa đề** đi hết từng câu (đúng, sai, bỏ trống).
- Chữ Nhật dùng `lang="ja"` (font Nhật riêng); chữ Việt không gắn `lang="ja"` để dấu không bị lỗi.

## 4. Truy cập

- Vùng bấm ≥ 44px; mọi điều khiển có `:focus-visible` rõ; liên kết "Bỏ qua tới nội dung".
- Đổi trang đưa tiêu điểm về nội dung (`main`); thông báo động dùng `role="status"`/`aria-live`.
- Tôn trọng `prefers-reduced-motion` (mọi thời lượng về 0, không còn hiệu ứng "đầy dần").
- Kiểm tra tay trước khi đổi giao diện: chỉ dùng bàn phím đi hết một buổi học; thu cửa sổ về 320px; phóng chữ 200%.

## 5. Giọng điệu

Tiếng Việt ngắn gọn, nói thẳng việc cần làm ("Chọn nhóm để bắt đầu học"). Không mắng, không so sánh người học với người khác; khi sai chỉ nói "chưa nhớ" và cho xem lời giải. Không dùng chữ viết hoa toàn câu ngoài nhãn nhỏ (`.eyebrow`).

## 6. Việc cần tránh

- Gradient, bóng đổ cứng, viền dày, nhiều hơn một màu nhấn.
- Giá trị thô (màu, px cho chữ/khoảng cách/bo góc) trong `css/style.css`.
- Chỉ dùng màu để báo đúng/sai.
- Ẩn `:focus-visible`.
- Viết `điều_kiện && h(...)` trong `replaceChildren()` (in chữ "false"): dùng `fill()`/`show()` trong `js/ui.js` (test `ui-lint` bắt lỗi này).

### Câu nghe có đáp án là tranh (đề 6 đến 9)
Đề chép từ web có nhiều câu nghe mà 4 đáp án là tranh. App không chép tranh (bản quyền), thay bằng chữ: câu có `viChoices: true` hiện 4 mô tả tiếng Việt (`Tranh 1: ...`) thay cho 1 2 3 4, ngôn ngữ lựa chọn là tiếng Việt nên không gắn furigana; câu có tranh ở đầu bài (mũi tên chỉ người nói) có `hint` mô tả tình huống, hiện dưới đề. Hai trường này nằm ở dữ liệu câu (js/mock.js chuyển thành `choiceLang` và `hint`).
- **Thẻ lật**: chữ Nhật ở khung riêng, luôn một dòng (cỡ co theo số ký tự); nghĩa nền xanh nhạt (`--color-meaning`), tách ý theo dấu chấm phẩy, cụm tiếng Nhật trong ngoặc vuông thành nhãn (`js/meaning.js`); câu ví dụ tô từ đang học; thẻ kanji có Hán Việt, On, Kun, từ ví dụ và mẹo nhớ. Hai nút trả lời luôn nằm trong màn hình.
- **Màn trắc nghiệm**: một hàng tiến độ; câu hỏi to giữa khung, đáp án ngắn xếp hai cột; ba nút một hàng, nút nên bấm tiếp theo tô đậm; danh sách số cao bằng khung và tự cuộn theo câu đang làm.
- **Hộp giải thích**: viền và dải đầu xanh/đỏ theo đúng/sai; từ và cách đọc bên trái, nghĩa nền xanh nhạt (`--color-meaning`) bên phải, dưới là câu ví dụ tô từ đang học (kanji: Hán Việt và mẹo nhớ). Dùng chung `js/views/word-parts.js` với thẻ lật.
- **Gõ romaji**: đề bài là nghĩa trên nền xanh nhạt (`--color-meaning`), giấu phần tiếng Nhật trong nghĩa để không lộ đáp án; gõ sai thì ô rung và nhắc lại chữ vừa gõ; xem đáp án hoặc gõ đúng thì hiện cùng hộp giải thích như trắc nghiệm.
- **Ôn lại câu sai** (`js/review.js`): câu sai quay lại sau 3 câu khác cho tới khi đúng; điểm và mức nhớ chỉ tính lần đầu. Gõ romaji: sai lần một gợi ý chữ đầu và số chữ, sai lần hai hiện đáp án để gõ theo rồi ẩn đi gõ lại. Trắc nghiệm luyện tập: ô "Sai thì gõ lại" (mặc định tắt) bắt gõ từ đang hỏi mới sang câu. Độ dài nguyên âm phải đúng (おじ ≠ おじい).
- **Danh sách từ**: mỗi từ một thẻ trắng, chữ Nhật to đậm, chữ Hán màu xanh, nghĩa tách ý.
- **Hội thoại** (`js/views/kaiwa.js`, mục riêng trên thanh điều hướng, icon `kaiwa` sinh từ `scripts/clay/scenes.mjs`): `#/kaiwa` là lưới thẻ trắng, mỗi thẻ một bài (số bài, tên tiếng Việt, tên tiếng Nhật, số lượt thoại · mẫu câu · ví dụ); `#/kaiwa/<bài>` cùng nền với màn học, dưới tên bài là hàng thẻ **Hội thoại · Mẫu câu · Ví dụ** dùng chung `tabRow` với mục Luyện thi (gạch chân trượt; mỗi thẻ một đường dẫn `/mau-cau`, `/vi-du`; sang bài trước/sau giữ nguyên thẻ; tên tiếng Nhật của hội thoại chỉ hiện ở thẻ Hội thoại). Trên điện thoại nút nghe nổi ở góc phải khung tiếng Nhật để câu dùng hết bề ngang. Mẫu câu: danh sách đánh số (số tròn nền kem), câu tiếng Việt cỡ lớn không bong bóng. Ví dụ: mỗi ví dụ một đoạn hỏi đáp nhỏ (câu hỏi bên trái nền kem, câu đáp bên phải nền xanh nhạt), các ví dụ ngăn bằng đường kẻ mảnh. Hội thoại: mỗi lượt nói một bong bóng tiếng Việt (người nói đầu bên trái nền kem, người thứ hai bên phải nền xanh nhạt `--color-meaning`, người thứ ba trở đi nền xanh bạc hà). Dưới bong bóng là nút nhỏ "▸ Tiếng Nhật" mở khung trắng viền cùng màu bong bóng, rộng hết hàng, chứa câu gốc cỡ `--font-size-xl` nét Medium (`--font-family-ja-read`), chỉ xuống dòng ở dấu cách giữa các cụm, furigana ghi sẵn trong dữ liệu và canh giữa (không giãn chữ Hán), kèm nút nghe; trên đầu có "Hiện hết tiếng Nhật" (nhớ lựa chọn), Furigana, "Nghe cả bài" (câu đang đọc có viền đậm). Tên tiếng Nhật của bài chỉ hiện khi đang mở câu tiếng Nhật. Dưới là các từ của mục 会話 kèm chấm mức nhớ, cuối trang sang bài trước/sau. Mở một bài ở mục Từ vựng cũng có ô "Hội thoại · tên bài".
- **Nền màn học**: chỉ có đồi của trang chủ ở đáy, không nhân vật, không bong bóng (người dùng đã bỏ). Khung bài màu trắng, đổ bóng sâu để nổi lên.
- Thanh trên (máy tính) làm theo clay.com: rê chuột thì chữ cuộn lên và nhạt đi; viền dưới khoét cái mấu trượt theo mục; các menu dùng chung một bảng co giãn (`js/nav.js`). Không tô nền mục đang đứng.
- Chuyển động ở Từ vựng và Luyện thi chỉ đáp lại thao tác (cộng một lượt vào trang): bài gập mở mượt, ô chọn và gạch chân tab trượt, nội dung vào theo hướng tab, chọn bài thì số nảy (`js/motion.js`). Tắt hết khi máy bật giảm chuyển động.
- Bốn màn học (Từ vựng, Thẻ lật, Trắc nghiệm, Gõ romaji) dùng đúng bộ màu trang chủ: nền kem `--color-sky`, khối trắng, nút chính đen, đồi cỏ của trang chủ ở đáy (`public/art/hills.webp`). Không đặt màu riêng cho từng màn (đã thử xanh xám và bốn họ màu, người dùng muốn quay về giống trang chủ).
- **Trang Đề thi** (`.exam-grid`): tùy chọn chung (cách làm, có phần nghe) đặt một lần ở trên; mỗi đề một thẻ đầu màu nhạt, ba phần là ba dòng bấm được để làm riêng, đáy thẻ có kết quả gần nhất, "Làm cả đề" và "Xem lời giải". Không lặp lại đoạn giải thích trên từng thẻ (cách chấm điểm thu vào cuối trang).

### Trang chọn góc học, đăng nhập và góc TOEIC
- **Trang đăng nhập** (`gate/pages.js`, HTML tự chứa vì chạy trước khi có app): nền kem, đồi cỏ `art/hills.webp` ở đáy, một thẻ trắng giữa trang: logo, lời chào, hai chip hai góc học (日本語 / EN), hộp chọn Đăng nhập · Đăng ký, ô nhập 50px, nút "Hiện" mật khẩu, nút chính đen. Lỗi hiện trong khung đỏ nhạt có dấu "!" (không chỉ màu). Font Plus Jakarta tải từ `/fonts/` (công khai, không cần đăng nhập).
- **Trang chọn góc học** (`index.html`, `css/hub.css`): thanh trên có logo, chữ cái đầu của tên và "Đăng xuất"; giữa là "Hôm nay học gì?" và hai thẻ lớn cùng kiểu thẻ trang chủ (tranh 3D trên, nhãn, tên góc, mô tả, một dòng tiến độ, nút đen). Góc mở lần trước có nhãn "Lần trước". Dưới 700px hai thẻ xếp dọc.
- **Công tắc góc học** (`.app-switch`): viên thuốc hai nút 日本語 / TOEIC ở thanh trên (máy tính) và thanh đầu (điện thoại); góc đang mở nền trắng nổi (`aria-current="page"`).
- **Góc TOEIC** dùng nguyên khung, nút, thẻ, tab, hộp chọn của app tiếng Nhật; phần riêng ở `css/toeic.css` (chỉ token). Tranh 3D riêng: tai nghe, sách, đồng hồ bấm giờ (`listen`, `read`, `timer`, `art/toeic-full` trong `scripts/clay/scenes.mjs`; `node scripts/clay/build.mjs toeic` chỉ vẽ lại phần này).
  - **Trang chủ**: dải đầu nền kem với tranh, thẻ điểm (vòng điểm /990, hai thanh Listening/Reading /495, số câu đã làm), tiếp tục bài dở (dải vàng), 7 ô Part (4 nghe một hàng, 3 đọc hàng dưới) kèm thanh độ chính xác, lịch sử gần đây.
  - **Thi thử**: danh sách Test 1–10, mỗi đề một thẻ đầu màu nhạt (xoay vòng 5 màu tile), cả thẻ là liên kết; thân thẻ hai thanh "đã làm" Listening/Reading. Menu "Thi thử" trên máy tính liệt kê Test 1–10 (lấy từ danh sách đề, hai cột).
  - **Trang một đề** (`#/tests/<đề>`): thanh ô tròn 1–10 để chuyển đề, khối tiêu đề cùng màu tile với thẻ (điểm cao nhất bên phải), hộp chọn cách làm, thẻ "Cả đề", rồi hai thẻ Listening và Reading cạnh nhau (xếp dọc dưới 860px): nút làm cả phần, mỗi Part một hàng (vòng số, tên, số câu đúng, liên kết "Lời giải"), thanh đã làm; dưới cùng là lịch sử của đề.
  - **Màn làm bài** (`body.running` ẩn thanh điều hướng để tập trung): thanh kính dính trên (tên bài, số câu đã làm, đồng hồ, Nộp bài, Thoát); khung trắng chính bên trái, danh sách câu bên phải (máy tính) hoặc bảng kéo lên bằng nút "Câu" (dưới 1080px). Part 3, 4, 6, 7 có hình / đoạn văn: hai cột, cột hình dính khi cuộn; không có hình thì một cột. Lựa chọn là hàng cao 52px có ô chữ cái tròn; đã chọn viền đen, đúng nền xanh lá + "✓ Đáp án", sai nền đỏ + "✗ Bạn chọn". Part 1, 2 chỉ hiện A B C D (như đề thật) tới khi lộ đáp án. Ảnh bấm để phóng to; điện thoại mở sẵn cỡ "Chữ to" (920px, kéo ngang).
  - **Lời giải**: mỗi nhóm câu một thẻ; cột trái ảnh / đoạn văn / lời thoại (câu chứa đáp án tô vàng kèm số câu), cột phải câu hỏi với lựa chọn dạng dòng chữ gọn và hộp giải thích (dịch nghiêng, "Vì sao đúng", "Vì sao loại", chip từ vựng nền xanh nhạt). Part 2, 5: câu trái, giải thích phải.
  - **Sổ câu sai**: mỗi Part một thẻ, câu xếp theo đề thành hàng ô số (sai từ 2 lần viền đỏ), bấm ô mở đúng câu ở trang Lời giải.
