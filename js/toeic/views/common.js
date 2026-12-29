// Phần chung của các trang TOEIC: tải danh sách đề rồi vẽ, báo trạng thái chờ / trống / lỗi.
import { h, fill, toast } from '../dom.js';
import { loadIndex, loadTests } from '../data.js';
import { getState, save } from '../store.js';

// Chưa có đề (tài khoản không có quyền tải đề hoặc thư viện trống): nói trung tính, không nhắc tới loại tài khoản
export function emptyLibrary() {
  return h(
    'section',
    { class: 'card t-empty' },
    h('img', { src: '/art/toeic-full.webp', alt: '', width: 840, height: 546 }),
    h('h2', null, 'Chưa có đề nào'),
    h('p', { class: 'muted' }, 'Thư viện đề TOEIC đang trống. Khi có đề, chúng sẽ hiện ở đây.'),
  );
}

export function failed(err, retry) {
  return h('section', { class: 'card t-empty', role: 'alert' }, h('h2', null, 'Không tải được đề'), h('p', { class: 'muted' }, err.message), h('button', { class: 'btn', type: 'button', onclick: retry }, 'Thử lại'));
}

// draw(index) chạy khi đã có danh sách đề; withTests: tải luôn cả các đề (cần cho thống kê theo Part)
export function withLibrary(root, draw, { withTests = false, head = null } = {}) {
  let alive = true;
  const run = () => {
    fill(root, head, h('p', { class: 't-loading', role: 'status' }, 'Đang tải…'));
    loadIndex()
      .then(async index => {
        if (!alive) return;
        if (!index) return fill(root, head, emptyLibrary());
        const tests = withTests ? await loadTests(index.tests.map(t => t.id)) : null;
        if (alive) draw(index, tests);
      })
      .catch(err => alive && fill(root, head, failed(err, run)));
  };
  run();
  return () => {
    alive = false;
  };
}

// Bắt đầu một lượt làm: có bài đang dở thì hỏi trước khi bỏ
export function begin(session) {
  const state = getState();
  if (state.session && !confirm(`Đang có bài làm dở: "${state.session.title}". Bỏ bài đó để làm bài mới?`)) return;
  state.session = session;
  save();
  location.hash = '#/run';
}

export function resumeCard() {
  const s = getState().session;
  if (!s) return null;
  const answered = Object.keys(s.answers).length;
  return h(
    'section',
    { class: 't-resume' },
    h('div', null, h('p', { class: 'eyebrow' }, 'Đang làm dở'), h('strong', null, s.title), h('span', { class: 'muted' }, ` · đã trả lời ${answered} câu`)),
    h(
      'div',
      { class: 't-resume-actions' },
      h('a', { class: 'btn primary', href: '#/run' }, 'Làm tiếp'),
      h(
        'button',
        {
          class: 'btn',
          type: 'button',
          onclick: e => {
            if (!confirm('Bỏ bài đang làm? Các câu đã trả lời sẽ không được lưu.')) return;
            getState().session = null;
            save();
            e.currentTarget.closest('.t-resume').remove();
            toast('Đã bỏ bài làm dở.');
          },
        },
        'Bỏ bài',
      ),
    ),
  );
}

export const pageHead = (title, sub) => h('header', { class: 'page-head' }, h('h1', null, title), sub && h('p', { class: 'muted' }, sub));
