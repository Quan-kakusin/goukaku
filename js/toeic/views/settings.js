// Cài đặt góc TOEIC: tài khoản, nghe (tốc độ, tự phát, lời thoại), sao lưu và xoá dữ liệu TOEIC.
import { h, fill, toast, download } from '../dom.js';
import { getState, save, replaceState, resetState, RATE_OPTIONS } from '../store.js';
import { pageHead } from './common.js';

const accountName = () => decodeURIComponent(document.cookie.match(/(?:^|;\s*)lumj_name=([^;]*)/)?.[1] ?? '');

export function mount(root) {
  function draw() {
    const s = getState();
    const p = s.prefs;
    const check = (id, label, hint, key) =>
      h(
        'label',
        { class: 'check t-check', for: id },
        h('input', {
          id,
          type: 'checkbox',
          checked: p[key],
          onchange: e => {
            p[key] = e.target.checked;
            save();
          },
        }),
        h('span', null, label, h('small', null, hint)),
      );
    const fileInput = h('input', {
      type: 'file',
      accept: 'application/json,.json',
      hidden: true,
      onchange: async e => {
        const file = e.target.files[0];
        e.target.value = '';
        if (!file) return;
        try {
          const raw = JSON.parse(await file.text());
          if (!confirm('Thay toàn bộ dữ liệu TOEIC hiện tại bằng dữ liệu trong file này?')) return;
          replaceState(raw);
          toast('Đã nhập dữ liệu.');
          draw();
        } catch (err) {
          toast(err instanceof SyntaxError ? 'File không phải JSON hợp lệ.' : err.message);
        }
      },
    });
    const name = accountName();
    fill(
      root,
      pageHead('Cài đặt'),
      h(
        'section',
        { class: 'card account' },
        h('h2', null, 'Tài khoản'),
        h('div', { class: 'row t-account' }, name ? h('p', null, 'Đang đăng nhập: ', h('strong', null, name)) : h('p', { class: 'muted' }, 'Đang chạy trên máy (không đăng nhập).'), h('div', { class: 't-account-actions' }, h('a', { class: 'btn', href: '/' }, 'Chọn góc học'), name && h('a', { class: 'btn', href: '/dang-xuat' }, 'Đăng xuất'))),
      ),
      h(
        'section',
        { class: 'card' },
        h('h2', null, 'Phần nghe'),
        h('p', { class: 't-label', id: 'rate-l' }, 'Tốc độ khi luyện tập'),
        h('div', { class: 'segmented', role: 'group', 'aria-labelledby': 'rate-l' }, RATE_OPTIONS.map(r => h('button', { class: 'seg', type: 'button', 'aria-pressed': String(p.rate === r), onclick: () => { p.rate = r; save(); draw(); } }, `${r}×`))),
        h('p', { class: 'muted t-hint' }, 'Thi thật luôn phát tốc độ chuẩn 1×.'),
        check('set-auto', 'Tự phát audio khi sang câu mới', 'Chỉ khi luyện tập.', 'autoplay'),
        check('set-script', 'Hiện lời thoại sau khi trả lời', 'Câu chứa đáp án được tô màu.', 'transcript'),
      ),
      h(
        'section',
        { class: 'card' },
        h('h2', null, 'Dữ liệu'),
        h('p', { class: 'muted' }, `${s.attempts.length} lần làm bài, ${Object.keys(s.notes).length} câu trong sổ. Lưu trên trình duyệt này; tiến độ tiếng Nhật lưu riêng.`),
        h(
          'div',
          { class: 'row t-data-actions' },
          h('button', { class: 'btn', type: 'button', onclick: () => download(`lumj-toeic-${new Date().toLocaleDateString('sv-SE')}.json`, JSON.stringify({ ...s, session: null }, null, 2)) }, 'Tải bản sao lưu'),
          h('button', { class: 'btn', type: 'button', onclick: () => fileInput.click() }, 'Nhập từ file JSON'),
          fileInput,
        ),
      ),
      h(
        'section',
        { class: 'card danger-zone' },
        h('h2', null, 'Xoá dữ liệu TOEIC'),
        h('p', { class: 'muted' }, 'Xoá lịch sử, sổ câu sai và bài đang làm dở của góc TOEIC. Không đụng tới dữ liệu tiếng Nhật.'),
        h(
          'button',
          {
            class: 'btn danger',
            type: 'button',
            onclick: () => {
              if (!confirm('Xoá toàn bộ dữ liệu TOEIC trên máy này?')) return;
              resetState();
              toast('Đã xoá dữ liệu TOEIC.');
              draw();
            },
          },
          'Xoá dữ liệu TOEIC',
        ),
      ),
    );
  }
  draw();
}
