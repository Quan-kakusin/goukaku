// Trang chủ theo kiểu Clay: tranh đất sét động, tiêu đề lớn trên nền xanh, mỗi việc một khu màu riêng, tiến độ và chân trang.

import { h, show, meter, legend, ring } from '../ui.js';
import { getState } from '../storage.js';
import { deckOfLevel, allIds, kindIds } from '../decks.js';
import { tally, getMemory } from '../progress.js';
import { getLevel } from '../prefs.js';
import { verdict } from '../exam.js';
import { PAPERS } from '../mock.js';

const icon = (name, size = 36) => h('img', { src: `/icons/${name}.svg`, alt: '', width: size, height: size });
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

  const count = kind => progress.find(p => p.kind === kind)?.c.total ?? 0;
  const groupCount = deck.groups().filter(g => g.id !== 'x').length;
  const percent = c => (c.total ? Math.round((100 * c.mastered) / c.total) : 0);

  const hero = h(
    'section',
    { class: 'clay-hero' },
    picture('/hero.svg', 1440, 600, { class: 'clay-hero-art' }),
    h(
      'div',
      { class: 'clay-hero-band' },
      h('h1', null, `Học ${LV} mỗi ngày một ít`),
      h(
        'div',
        { class: 'clay-hero-side' },
        h('p', null, `${count('vocab')} từ vựng và ${count('kanji')} chữ Hán chia theo ${groupCount} bài, kèm thẻ lật, trắc nghiệm và gõ romaji.`),
        h('div', { class: 'row' }, link('btn hero-white', '#/words', 'Học từ vựng'), link('btn hero-lime', '#/exams', 'Luyện thi')),
      ),
    ),
  );

  // Mỗi khu: nhãn, tiêu đề hai màu, một đoạn mô tả, nút, và tranh đất sét bên phải
  const band = ({ tone, tag, title, accent, text, note, href, action, art }) =>
    h(
      'section',
      { class: `band band-${tone}` },
      h(
        'div',
        { class: 'band-text' },
        h('span', { class: 'band-tag' }, tag),
        h('h2', null, title, ' ', h('span', null, accent)),
        h('p', null, text),
        h('p', { class: 'band-note' }, note),
        link('btn band-btn', href, action),
      ),
      h('div', { class: 'band-art' }, picture(art, 600, 480, { loading: 'lazy' })),
    );

  const examNote = last
    ? `Lần gần nhất bạn được ${last.percent}% (${verdict(last.percent).label}).`
    : mistakes > 0
      ? `Sổ lỗi sai đang có ${mistakes} câu cần ôn lại.`
      : papers.length
        ? `Đang có ${papers.length} đề.`
        : 'Đề thi sẽ có ở đây khi được thêm.';

  const progressBand = h(
    'section',
    { class: 'band band-cream' },
    h('div', { class: 'band-head' }, h('h2', null, 'Bạn đã đi ', h('span', null, 'được bao xa'))),
    h(
      'div',
      { class: 'progress-card' },
      ring(all.total ? all.mastered / all.total : 0, { label: `${percent(all)}%`, sub: 'đã thuộc', description: `Đã thuộc ${all.mastered} trên ${all.total} mục` }),
      h(
        'div',
        { class: 'progress-rows' },
        ...progress.map(({ kind, label, c }) =>
          h(
            'a',
            { class: 'deck-row', href: `#/words/${kind}` },
            h('span', { class: 'deck-row-title' }, h('span', { class: 'thumb', 'aria-hidden': 'true' }, icon(kind)), h('span', null, h('strong', null, label), h('br'), h('small', null, `${c.total} mục`))),
            h('span', null, meter(c, { slim: true }), legend(c)),
            h('span', { class: 'muted' }, `${percent(c)}%`),
          ),
        ),
      ),
    ),
  );

  const column = (title, links) => h('div', null, h('h2', null, title), ...links.map(([text, href]) => h('a', { href }, text)));
  const footer = h(
    'footer',
    { class: 'clay-footer' },
    picture('/footer.svg', 1440, 360, { class: 'clay-footer-art', loading: 'lazy' }),
    h(
      'div',
      { class: 'clay-footer-card' },
      column('Học', [['Từ vựng', '#/words/vocab'], ['Kanji', '#/words/kanji'], ['Chọn bài', '#/words']]),
      column('Luyện thi', [['Đề thi', '#/exams'], ['Lời giải', '#/solutions']]),
      column('Xem lại', [['Sổ lỗi sai', '#/notebook'], ['Lịch sử', '#/history']]),
      column('Dữ liệu', [['Cài đặt', '#/settings']]),
    ),
  );

  show(
    root,
    hero,
    h(
      'div',
      { class: 'bands' },
      band({ tone: 'blue', tag: 'Từ vựng', title: 'Nhớ từ theo', accent: `${groupCount} bài ${LV}`, text: 'Chọn một bài, vài bài hoặc tất cả, rồi lật thẻ, làm trắc nghiệm hay gõ romaji.', note: `${count('vocab')} từ có cách đọc, nghĩa và câu ví dụ.`, href: '#/words/vocab', action: 'Chọn bài', art: '/obj-vocab.svg' }),
      band({ tone: 'peach', tag: 'Kanji', title: 'Hiểu chữ Hán qua', accent: 'cấu tạo và mẹo nhớ', text: 'Mỗi chữ có Hán Việt, âm On, âm Kun, cách ghép bộ và một mẹo để nhớ lâu.', note: `${count('kanji')} chữ Hán theo từng bài.`, href: '#/words/kanji', action: 'Học kanji', art: '/obj-kanji.svg' }),
      band({ tone: 'pink', tag: 'Luyện thi', title: 'Làm đề rồi', accent: 'xem lại chỗ sai', text: 'Thi thử có đồng hồ, chấm điểm theo thang JLPT và giải thích từng câu.', note: examNote, href: '#/exams', action: 'Vào luyện thi', art: '/obj-exam.svg' }),
      progress.length > 0 && progressBand,
    ),
    footer,
  );

  return undefined;
}
