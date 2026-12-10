# Hướng dẫn thiết kế: Goukaku (ja_paines)

## 1. Ý định

App chỉ làm hai việc: **ôn từ vựng** (từ vựng theo bài, kanji, katakana) và **luyện thi N5**. Giao diện phục vụ việc đó: yên tĩnh, ít màu, dễ quét mắt, để người học tập trung vào chữ Nhật và nhìn thấy ngay mình đang nhớ được bao nhiêu.

Nguyên tắc:

- **Theo Clay (clay.com)**: nền trắng, thẻ kem `#f4f3f0`, nút bo 12px (nút chính đen), nhấn vàng chanh; font Plus Jakarta Sans (có tiếng Việt). Máy tính: thanh trên bo đáy với logo daruma đất sét (`public/logo.svg`, bùa may mắn đi thi) và chữ `goukaku`, bốn mục, menu thả xuống có icon đất sét; điện thoại: thanh dưới dùng cùng bộ icon. Trang chủ: tranh đất sét động (`public/hero.svg`), tiêu đề lớn trên nền xanh `#05603f`, ba khu màu (xanh trời, đào, hồng) với tiêu đề hai màu và tranh riêng (`public/obj-*.svg`), khu tiến độ, chân trang đồi và hồ bóng (`public/footer.svg`). Icon ở `public/icons/`. Mọi hình tự vẽ, không dùng ảnh của Clay; hoạt hình tự tắt khi hệ thống giảm chuyển động.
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

- **Khung trang**: cột điều hướng trái 236px (máy tính) gồm 4 mục: Trang chủ, Từ vựng, Luyện thi, Cài đặt; dưới 860px thành thanh tab cố định ở đáy. Nội dung nằm giữa, rộng tối đa 800px (1080px khi làm bài).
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
