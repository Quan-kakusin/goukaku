// Trang chủ theo kiểu Clay: tranh đất sét động, tiêu đề lớn trên nền xanh, dải tiến độ, ba thẻ màu và cảnh hồ bi cuối trang.

import { h, show, meter, legend, ring } from '../ui.js';
import { getState } from '../storage.js';
import { deckOfLevel, allIds, kindIds } from '../decks.js';
import { tally, getMemory } from '../progress.js';
import { getLevel } from '../prefs.js';
import { verdict } from '../exam.js';
import { PAPERS } from '../mock.js';
import { HERO_LAYERS, FOOTER_PARTS, SPLASH_AT } from '../hero-layers.js';
import { clayScene, place } from './clay-art.js';
import { heroPlay, pondPlay } from '../scene-play.js';

const icon = (name, size = 36) => h('img', { src: `/icons/${name}.webp`, alt: '', width: size, height: size });
// Công tắc ẩn: bấm hai lần liền vào một trong hai cặp cây nhỏ. Bản khách mở trang đăng nhập, bản đầy đủ khoá lại (khung theo toạ độ tranh hero 2560×480).
// Cặp bên trái bút chì dễ thấy trên máy tính; điện thoại chỉ thấy khúc giữa tranh nên dùng cặp bên phải bốn cột.
const TREES = [
  { left: 880, right: 964, top: 130, bottom: 204 },
  { left: 1570, right: 1646, top: 144, bottom: 220 },
];
function secretTree(area, door) {
  const stage = area.querySelector('.hero-stage');
  let last = -Infinity;
  area.addEventListener('click', e => {
    const box = stage.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 2560;
    const y = ((e.clientY - box.top) / box.height) * 480;
    if (!TREES.some(t => x >= t.left && x <= t.right && y >= t.top && y <= t.bottom)) return;
    if (e.timeStamp - last < 500) location.assign(door);
    last = e.timeStamp;
  });
}

const picture = (src, width, height, extra = {}) => h('img', { src, alt: '', width, height, ...extra });
const link = (cls, href, text) => h('a', { class: cls, href }, text, h('span', { 'aria-hidden': 'true' }, '→'));

export function mount(root) {
  const level = getLevel();
  const LV = level.toUpperCase();
  const deck = deckOfLevel(level);
  const memory = getMemory();
  const all = tally(memory, allIds(deck));
  const progress = kindIds(level).map(k => ({ ...k, c: tally(memory, k.ids) }));

  const state = getState();
  const levelPapers = PAPERS.filter(p => (p.level ?? 'n5') === level);
  const papers = levelPapers.filter(p => !p.review);
  const last = state.exams.find(e => e.paper && levelPapers.some(p => p.id === e.paper));
  const mistakes = Object.keys(state.mistakes).length;

  const groupCount = deck.groups().filter(g => g.id !== 'x').length;
  const percent = c => (c.total ? Math.round((100 * c.mastered) / c.total) : 0);

  const hero = h(
    'section',
    { class: 'clay-hero' },
    h(
      'div',
      { class: 'clay-hero-copy' },
      h('h1', null, `Học ${LV} mỗi ngày một ít`),
      h('div', { class: 'row' }, link('btn hero-dark', '#/words', 'Học từ vựng'), link('btn hero-line', '#/exams', 'Luyện thi')),
    ),
    // Nền đồi và các vật thể cùng một sân khấu nên bóng luôn khớp; vật thể chuyển động riêng
    h(
      'div',
      { class: 'clay-hero-art', 'aria-hidden': 'true' },
      h(
        'div',
        { class: 'hero-stage' },
        picture('/art/hero.webp', 2560, 480, { class: 'stage-fill' }),
        // viên bi đỏ vẽ trên cùng vì nó bay ngang qua các vật khác
        ...[...HERO_LAYERS].sort((x, y) => (x.name === 'ball') - (y.name === 'ball')).map(l => h('img', { class: `layer hero-${l.name}`, src: `/art/hero-${l.name}.webp`, alt: '', 'data-part': l.name, style: place(l) })),
      ),
    ),
  );

  // Tiến độ đặt ngay dưới ảnh đầu trang: vòng tổng, rồi mỗi bộ một cột
  const progressStrip = h(
    'section',
    { class: 'progress-strip' },
    h(
      'div',
      { class: 'strip-head' },
      ring(all.total ? all.mastered / all.total : 0, { label: `${percent(all)}%`, sub: 'đã thuộc', description: `Đã thuộc ${all.mastered} trên ${all.total} mục` }),
      h('h2', null, 'Bạn đã đi được bao xa'),
    ),
    ...progress.map(({ kind, label, c }) =>
      h(
        'a',
        { class: 'strip-deck', href: `#/words/${kind}` },
        h('span', { class: 'strip-title' }, icon(kind, 32), h('strong', null, label), h('span', { class: 'muted' }, `${percent(c)}%`)),
        meter(c, { slim: true }),
        legend(c),
      ),
    ),
  );

  // Ba thẻ ngang: tranh đất sét ở trên, nhãn, tiêu đề hai màu, một câu mô tả và nút
  const band = ({ tone, tag, title, accent, text, href, action, art }) =>
    h(
      'section',
      { class: `band band-${tone}` },
      clayScene(art),
      h('div', { class: 'band-text' }, h('span', { class: 'band-tag' }, tag), h('h2', null, title, ' ', h('span', null, accent)), h('p', null, text), link('btn band-btn', href, action)),
    );

  const examText = last
    ? `Lần gần nhất bạn được ${last.percent}% (${verdict(last.percent).label}).`
    : mistakes > 0
      ? `Sổ lỗi sai đang có ${mistakes} câu cần ôn lại.`
      : papers.length
        ? `${papers.length} đề có đồng hồ, chấm theo thang JLPT và giải thích từng câu.`
        : 'Chưa có đề. Đề thi sẽ hiện ở đây khi được thêm.';

  // Chân trang: bi đỏ lăn theo máng rơi xuống hồ, bi bắn lên và sóng lan ra. Lớp từ sau ra trước: nền, cây gần, bi đỏ, logo, các vòng bi.
  const part = (name, cls) => h('img', { class: `layer ${cls}`, src: `/art/footer-${name}.webp`, alt: '', loading: 'lazy', style: place(FOOTER_PARTS[name]) });
  const footer = h(
    'footer',
    { class: 'clay-footer' },
    h(
      'div',
      { class: 'footer-art', 'aria-hidden': 'true' },
      h(
        'div',
        { class: 'footer-stage' },
        picture('/art/footer.webp', 1800, 600, { class: 'stage-fill', loading: 'lazy' }),
        ...[0, 1, 2].map(n => part(`tree${n}`, `footer-tree footer-tree${n}`)),
        part('runner', 'footer-runner'),
        part('logo', 'footer-logo'),
        ...Object.keys(FOOTER_PARTS).filter(n => n.startsWith('ring')).map(n => part(n, `footer-${n}`)),
        ...[0, 1, 2, 4, 5, 6, 1].map((color, n) => h('img', { class: `layer footer-bi${n}`, src: `/art/bi-${color}.webp`, alt: '', loading: 'lazy', style: place(SPLASH_AT) })),
      ),
    ),
  );

  show(
    root,
    hero,
    h(
      'div',
      { class: 'bands' },
      progress.length > 0 && progressStrip,
      band({ tone: 'blue', tag: 'Từ vựng', title: 'Nhớ từ theo', accent: `${groupCount} bài ${LV}`, text: 'Lật thẻ, làm trắc nghiệm hoặc gõ romaji.', href: '#/words/vocab', action: 'Chọn bài', art: 'vocab' }),
      band({ tone: 'peach', tag: 'Kanji', title: 'Hiểu chữ qua', accent: 'cấu tạo, mẹo nhớ', text: 'Chữ Hán có Hán Việt, âm On, âm Kun.', href: '#/words/kanji', action: 'Học kanji', art: 'kanji' }),
      band({ tone: 'pink', tag: 'Luyện thi', title: 'Làm đề rồi', accent: 'xem lại chỗ sai', text: examText, href: '#/exams', action: 'Vào luyện thi', art: 'exam' }),
    ),
    footer,
  );

  heroPlay(root.querySelector('.clay-hero-art'));
  // npm start không có cửa chặn nên không gắn công tắc
  if (!import.meta.env.DEV) secretTree(root.querySelector('.clay-hero-art'), import.meta.env.MODE === 'guest' ? '/mo' : '/khoa');
  pondPlay(root.querySelector('.footer-stage'));

  // Mỗi tranh chỉ bắt đầu diễn khi cuộn tới, và diễn lại từ đầu ở lần xem sau
  const watcher = new IntersectionObserver(
    entries => {
      for (const { target, isIntersecting, intersectionRatio } of entries) {
        if (intersectionRatio >= 0.35) target.classList.add('play');
        else if (!isIntersecting) target.classList.remove('play');
      }
    },
    { threshold: [0, 0.35] },
  );
  for (const art of root.querySelectorAll('.clay-hero-art, .band-art, .footer-art')) watcher.observe(art);

  return () => watcher.disconnect();
}
