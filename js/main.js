import '@fontsource-variable/plus-jakarta-sans/wght.css';
import { h, toast } from './ui.js';
import { navArea } from './exam-session.js';
import { setupNav } from './nav.js';
import { N4_LESSONS } from '../data/n4.js';
import * as home from './views/home.js';
import * as words from './views/words.js';
import * as study from './views/study.js';
import * as kaiwa from './views/kaiwa.js';
import * as exams from './views/exams.js';
import * as exam from './views/exam.js';
import * as history from './views/history.js';
import * as notebook from './views/notebook.js';
import * as solutions from './views/solutions.js';
import * as settings from './views/settings.js';

// Tên trên tab trình duyệt, giữ nguyên khi chuyển trang
const TAB_TITLE = 'lumj';

// Ba việc chính: ôn từ vựng (#/words), đọc hội thoại (#/kaiwa) và luyện thi (#/exams). nav = mục sáng lên trên thanh điều hướng; wide = khung rộng cho trang làm bài (hàm nhận tham số đường dẫn).
// Đường dẫn có tham số: #/words/kanji → view "words" nhận ["kanji"]; #/kaiwa/<bài>; #/exam/result/<id>; #/solutions/<đề>/<phần>.
const routes = {
  '': { view: home, nav: 'home', wide: true },
  words: { view: words, nav: 'words', wide: true },
  study: { view: study, nav: 'words' },
  kaiwa: { view: kaiwa, nav: 'kaiwa' },
  exams: { view: exams, nav: 'test', wide: true },
  exam: { view: exam, nav: 'test', wide: params => params[0] === 'run' },
  history: { view: history, nav: 'test' },
  notebook: { view: notebook, nav: 'test' },
  solutions: { view: solutions, nav: 'test' },
  settings: { view: settings, nav: 'settings' },
};
let cleanup = null;
let firstRender = true;

function render() {
  cleanup?.();
  cleanup = null;

  const [first = '', ...params] = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const route = Object.hasOwn(routes, first) ? routes[first] : routes['']; // đường dẫn lạ (kể cả các đường dẫn của bản cũ) về trang chủ
  for (const a of document.querySelectorAll('.nav nav a')) {
    if (a.dataset.route === (first === 'exam' && navArea() ? navArea() : route.nav)) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  document.title = TAB_TITLE;

  const root = document.getElementById('app');
  root.replaceChildren();
  root.classList.toggle('wide', typeof route.wide === 'function' ? route.wide(params) : Boolean(route.wide));
  try {
    cleanup = route.view.mount(root, params) ?? null;
  } catch (err) {
    console.error(err);
    root.replaceChildren(h('p', { class: 'error', role: 'alert' }, `Có lỗi khi hiển thị trang này: ${err.message}`));
  }
  window.scrollTo(0, 0);
  // Đưa tiêu điểm về nội dung sau khi chuyển trang để người dùng bàn phím/trình đọc màn hình không bị lạc
  if (!firstRender) root.focus({ preventScroll: true });
  firstRender = false;
}

window.addEventListener('hashchange', render);
window.addEventListener('save-failed', () =>
  toast('Không lưu được tiến độ: trình duyệt đang chặn lưu trữ (chế độ riêng tư?).'),
);
render();

// Bản khách không có dữ liệu hội thoại: bỏ hẳn mục này khỏi thanh điều hướng
if (!N4_LESSONS.some(l => l.kaiwa)) document.querySelector('.nav [data-route="kaiwa"]')?.remove();
setupNav();
