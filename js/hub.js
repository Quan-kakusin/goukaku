// Trang chọn góc học (index.html): chào theo tên đăng nhập, tóm tắt tiến độ hai bên, nhớ góc học lần trước.
import '@fontsource-variable/plus-jakarta-sans/wght.css';
import { LAST_APP_KEY } from './app-switch.js';

// Địa chỉ cũ của app tiếng Nhật (/#/words, /#/exams...) chuyển sang /nihongo/ giữ nguyên phần sau dấu #
if (/^#\/./.test(location.hash)) location.replace(`/nihongo/${location.hash}`);

const read = key => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
};

// Tên tài khoản: server đặt cookie lumj_name khi đăng nhập (gate/gate.js). Chạy npm start thì không có.
const name = decodeURIComponent(document.cookie.match(/(?:^|;\s*)lumj_name=([^;]*)/)?.[1] ?? '');
if (name) {
  const box = document.getElementById('account');
  box.querySelector('.hub-name').textContent = name;
  box.querySelector('.hub-avatar').textContent = name[0].toUpperCase();
  box.hidden = false;
  document.getElementById('hello').textContent = `Chào ${name}`;
}

// Tiếng Nhật: số mục đã thuộc / đang nhớ (js/storage.js, mức 3 là đã thuộc)
const ja = read('nihongo-n5:v1');
const levels = Object.values(ja?.memory ?? {}).map(m => m?.lv ?? 0);
const done = levels.filter(lv => lv >= 3).length;
const learning = levels.filter(lv => lv > 0 && lv < 3).length;
if (done || learning) document.getElementById('stat-nihongo').textContent = `Đã thuộc ${done} mục · đang nhớ ${learning}`;

// TOEIC: điểm ước tính lần thi thử gần nhất, hoặc số câu đã luyện (js/toeic/store.js)
const en = read('lumj-toeic:v1');
const last = en?.attempts?.find(a => a.kind === 'full');
const answered = en?.attempts?.reduce((sum, a) => sum + (a.answered ?? 0), 0) ?? 0;
if (last?.score) document.getElementById('stat-toeic').textContent = `Thi thử gần nhất: ${last.score.total} điểm`;
else if (answered) document.getElementById('stat-toeic').textContent = `Đã luyện ${answered} câu`;

// Góc học lần trước có nhãn nhỏ
const lastApp = localStorage.getItem(LAST_APP_KEY);
const card = document.querySelector(`.hub-card[data-app="${lastApp}"]`);
if (card) card.querySelector('.hub-art').insertAdjacentHTML('beforeend', '<span class="hub-last">Lần trước</span>');
