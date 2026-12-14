// Cài đặt: tài khoản (đăng xuất), hiển thị (furigana), tiến độ ôn từ, sao lưu và xóa dữ liệu.
import { h, toast, download, show } from '../ui.js';
import { getState, save, replaceState, resetState } from '../storage.js';
import { getDeck } from '../deck.js';
import { getFuriganaPref, setFuriganaPref } from '../furigana.js';

const oneLine = t => String(t ?? '').replace(/[\t\r\n]+/g, ' ');
const stamp = () => new Date().toLocaleDateString('sv-SE'); // YYYY-MM-DD theo giờ máy
// Tên tài khoản đang đăng nhập: server đặt cookie lumj_name khi đăng nhập (gate/gate.js). Chạy npm start thì không có.
const accountName = () => decodeURIComponent(document.cookie.match(/(?:^|;\s*)lumj_name=([^;]*)/)?.[1] ?? '');

export function mount(root) {
  function draw() {
    const s = getState();
    const fileInput = h('input', {
      type: 'file',
      accept: 'application/json,.json',
      hidden: true,
      onchange: async e => {
        const file = e.target.files[0];
        e.target.value = '';
        if (!file) return;
        importBtn.removeAttribute('data-state');
        importBtn.setAttribute('aria-busy', 'true'); // trạng thái loading
        try {
          const raw = JSON.parse(await file.text());
          importBtn.removeAttribute('aria-busy');
          if (!confirm('Thay toàn bộ dữ liệu hiện tại bằng dữ liệu trong file này?')) return;
          replaceState(raw);
          toast('Đã nhập dữ liệu.');
          draw();
        } catch (err) {
          importBtn.dataset.state = 'error'; // trạng thái lỗi
          toast(err instanceof SyntaxError ? 'File không phải JSON hợp lệ.' : err.message);
        } finally {
          importBtn.removeAttribute('aria-busy');
        }
      },
    });
    const importBtn = h('button', { class: 'btn', type: 'button', onclick: () => fileInput.click() }, 'Nhập từ file JSON');
    const learned = Object.keys(s.memory).length;

    show(
      root,
      h('header', { class: 'page-head' }, h('h1', null, 'Cài đặt')),
      accountName()
        ? h(
            'section',
            { class: 'card account' },
            h('h2', null, 'Tài khoản'),
            h('div', { class: 'row' }, h('p', null, 'Đang đăng nhập: ', h('strong', null, accountName())), h('a', { class: 'btn', href: '/dang-xuat' }, 'Đăng xuất')),
          )
        : null,
      h(
        'section',
        { class: 'card' },
        h('h2', null, 'Hiển thị'),
        h(
          'label',
          { class: 'check', for: 'set-furi' },
          h('input', { type: 'checkbox', id: 'set-furi', checked: getFuriganaPref(), onchange: e => setFuriganaPref(e.target.checked) }),
          h('span', null, 'Hiện furigana (cách đọc nhỏ phía trên chữ Hán) trong đề thi'),
        ),
      ),
      h(
        'section',
        { class: 'card' },
        h('h2', null, 'Dữ liệu của bạn'),
        h('p', null, `${s.exams.length} lần làm đề · ${learned} mục đã ôn · ${s.custom.length} từ riêng · ${Object.keys(s.mistakes).length} câu trong sổ lỗi sai.`),
        h('p', { class: 'muted' }, 'Mọi thứ lưu ngay trong trình duyệt này, ở đúng địa chỉ bạn đang mở. Xóa dữ liệu duyệt web hoặc mở app ở địa chỉ khác thì sẽ thấy trống: hãy sao lưu định kỳ.'),
        h(
          'div',
          { class: 'row' },
          h('button', { class: 'btn primary', type: 'button', onclick: () => download(`lumj-${stamp()}.json`, JSON.stringify(s, null, 2), 'application/json') }, 'Xuất dữ liệu (JSON)'),
          importBtn,
          fileInput,
        ),
      ),
      h(
        'section',
        { class: 'card' },
        h('h2', null, 'Sang Anki'),
        h('p', { class: 'muted' }, 'Xuất toàn bộ từ vựng ra file văn bản phân tách bằng tab. Trong Anki chọn File → Import, các cột lần lượt là: chữ, cách đọc, nghĩa, câu ví dụ, nghĩa câu ví dụ, bài.'),
        h(
          'button',
          {
            class: 'btn',
            type: 'button',
            onclick: () => {
              const lines = getDeck().map(w => [w.word, w.kana, w.vi, w.ex, w.exVi, w.lesson ? `Bài ${w.lesson}` : ''].map(oneLine).join('\t'));
              download('lumj-anki.txt', lines.join('\n'), 'text/plain');
            },
          },
          'Xuất cho Anki (.txt)',
        ),
      ),
      h(
        'section',
        { class: 'card danger-zone' },
        h('h2', null, 'Đặt lại'),
        h('p', { class: 'muted' }, 'Đặt lại tiến độ ôn từ chỉ xóa mức nhớ của các mục (từ vựng, kanji), giữ lịch sử đề và sổ lỗi sai. Xóa tất cả thì mất hết, không thể hoàn tác: hãy xuất file sao lưu trước.'),
        h(
          'div',
          { class: 'row' },
          h(
            'button',
            {
              class: 'btn danger',
              type: 'button',
              disabled: learned === 0,
              onclick: () => {
                if (!confirm('Đặt lại tiến độ ôn từ về chưa học?')) return;
                s.memory = {};
                save();
                toast('Đã đặt lại tiến độ ôn từ.');
                draw();
              },
            },
            'Đặt lại tiến độ ôn từ',
          ),
          h(
            'button',
            {
              class: 'btn danger',
              type: 'button',
              onclick: () => {
                if (!confirm('Xóa TOÀN BỘ dữ liệu học? Việc này không thể hoàn tác.')) return;
                resetState();
                toast('Đã xóa dữ liệu.');
                draw();
              },
            },
            'Xóa tất cả',
          ),
        ),
      ),
    );
  }
  draw();
}
