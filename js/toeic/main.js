// Góc luyện thi TOEIC (toeic/index.html). Cùng khung, cùng kiểu với app tiếng Nhật; router theo dấu #.
//   #/                trang chủ: điểm ước tính, tiếp tục bài dở, độ chính xác từng Part
//   #/tests           thi thử: cả đề, Listening, Reading, từng Part của một đề
//   #/parts/<n>       luyện một Part: chọn đề hoặc trộn nhiều đề, giải từng câu
//   #/run             màn làm bài (lượt làm đang mở nằm trong bộ nhớ của trình duyệt, tải lại trang vẫn làm tiếp)
//   #/result/<id>     kết quả một lần làm
//   #/review/<đề>/<part>/<câu>  lời giải: đáp án, lời thoại, giải thích
//   #/notebook, #/history, #/settings
import '@fontsource-variable/plus-jakarta-sans/wght.css';
import { h, toast, autoGlide } from './dom.js';
import { setupNav } from '../nav.js';
import { rememberApp } from '../app-switch.js';
import * as home from './views/home.js';
import * as tests from './views/tests.js';
import * as parts from './views/parts.js';
import * as run from './views/run.js';
import * as result from './views/result.js';
import * as review from './views/review.js';
import * as notebook from './views/notebook.js';
import * as history from './views/history.js';
import * as settings from './views/settings.js';

const routes = {
  '': { view: home, nav: 'home', wide: true },
  tests: { view: tests, nav: 'tests', wide: true },
  parts: { view: parts, nav: 'parts', wide: true },
  run: { view: run, nav: null, wide: true },
  result: { view: result, nav: 'review', wide: true },
  review: { view: review, nav: 'review', wide: true },
  notebook: { view: notebook, nav: 'review' },
  history: { view: history, nav: 'review' },
  settings: { view: settings, nav: 'settings' },
};

let cleanup = null;
let firstRender = true;

function render() {
  try {
    cleanup?.();
  } catch (err) {
    console.error(err);
  }
  cleanup = null;
  const [first = '', ...params] = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const route = Object.hasOwn(routes, first) ? routes[first] : routes[''];
  for (const a of document.querySelectorAll('.nav nav a')) {
    if (a.dataset.route && a.dataset.route === route.nav) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  document.body.classList.toggle('running', route.view === run);
  const root = document.getElementById('app');
  root.replaceChildren();
  root.className = route.wide ? 'wide' : '';
  try {
    cleanup = route.view.mount(root, params) ?? null;
  } catch (err) {
    console.error(err);
    root.replaceChildren(h('p', { class: 'error', role: 'alert' }, `Có lỗi khi hiển thị trang này: ${err.message}`));
  }
  window.scrollTo(0, 0);
  if (!firstRender) root.focus({ preventScroll: true });
  firstRender = false;
}

window.addEventListener('hashchange', render);
window.addEventListener('save-failed', () => toast('Không lưu được tiến độ: trình duyệt đang chặn lưu trữ (chế độ riêng tư?).'));
autoGlide(document.getElementById('app'));
render();
setupNav();
rememberApp('toeic');
