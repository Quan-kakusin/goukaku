// Lịch sử: mọi lần làm bài, mới nhất trước. Bấm một dòng để xem kết quả và lời giải.
import { h, fill, tabs, dateText, spoken } from '../dom.js';
import { getState } from '../store.js';
import { pageHead } from './common.js';

const KIND = { full: 'Cả đề', lc: 'Listening', rc: 'Reading', part: 'Một Part', mix: 'Trộn đề', notebook: 'Sổ câu sai' };

export function attemptRow(a) {
  const pct = Math.round((100 * a.correct) / a.items.length);
  return h(
    'a',
    { class: 'history-row t-hrow', href: `#/result/${a.id}` },
    h('span', { class: 't-hrow-main' }, h('strong', null, a.title), h('small', null, `${dateText(a.at)} · ${KIND[a.kind]} · ${a.mode === 'exam' ? 'thi thật' : 'luyện tập'}${a.seconds ? ` · ${spoken(a.seconds)}` : ''}`)),
    h('span', { class: 't-hrow-score' }, a.score?.total ? h('strong', null, `${a.score.total}`, h('small', null, a.kind === 'full' ? ' / 990' : ' / 495')) : h('strong', null, `${a.correct}/${a.items.length}`), h('small', null, `đúng ${pct}%`)),
  );
}

export const reviewTabs = active => tabs('Xem lại', [['#/review', 'Lời giải', 'review'], ['#/notebook', 'Sổ câu sai', 'notebook'], ['#/history', 'Lịch sử', 'history']], active);

export function mount(root) {
  const list = getState().attempts;
  fill(
    root,
    reviewTabs('history'),
    pageHead('Lịch sử', 'Các lần làm bài trên máy này, mới nhất trước.'),
    list.length
      ? h('div', { class: 't-history card' }, list.map(attemptRow))
      : h('section', { class: 'card t-empty' }, h('h2', null, 'Chưa có lần làm nào'), h('p', { class: 'muted' }, 'Làm một đề hoặc luyện một Part, kết quả sẽ hiện ở đây.'), h('a', { class: 'btn primary', href: '#/tests' }, 'Chọn đề')),
  );
}
