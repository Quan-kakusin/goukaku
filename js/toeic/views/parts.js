// Luyện theo Part: #/parts là bảy thẻ Part; #/parts/<n> chọn nguồn câu (một đề hoặc trộn nhiều đề), số câu, cách làm.
import { h, fill, toast } from '../dom.js';
import { PARTS, partInfo, parseQid, partOf } from '../parts.js';
import { getState } from '../store.js';
import { partSession, mixSession, notebookSession } from '../session.js';
import { withLibrary, begin, pageHead, resumeCard } from './common.js';
import { partStats } from './home.js';

const COUNT = { 1: 6, 2: 25, 3: 39, 4: 30, 5: 30, 6: 16, 7: 54 };

function overview(root) {
  const stats = partStats();
  const card = p => {
    const st = stats[p.n];
    const pct = st.total ? Math.round((100 * st.correct) / st.total) : null;
    return h(
      'a',
      { class: `t-part-card ${p.section}`, href: `#/parts/${p.n}` },
      h('span', { class: 't-part-top' }, h('img', { src: p.section === 'lc' ? '/icons/listen.webp' : '/icons/read.webp', alt: '', width: 44, height: 44 }), h('span', { class: 't-part-no' }, `Part ${p.n}`), h('span', { class: 'tag' }, p.section === 'lc' ? 'Listening' : 'Reading')),
      h('strong', null, p.name),
      h('span', { class: 't-part-en', lang: 'en' }, p.en),
      h('span', { class: 't-part-meta' }, `${COUNT[p.n]} câu mỗi đề`, pct !== null && ` · đúng ${pct}%`),
      h('span', { class: 't-meter slim', role: 'img', 'aria-label': pct === null ? 'Chưa luyện' : `Đúng ${pct}%` }, pct !== null && h('span', { class: 't-meter-fill', style: { width: `${pct}%` } })),
    );
  };
  return withLibrary(
    root,
    () =>
      fill(
        root,
        pageHead('Luyện theo Part', 'Chọn một Part để luyện riêng. Mỗi câu có lời giải ngay sau khi chọn.'),
        resumeCard(),
        h('h2', { class: 't-group-head' }, 'Listening'),
        h('div', { class: 't-part-cards' }, PARTS.filter(p => p.section === 'lc').map(card)),
        h('h2', { class: 't-group-head' }, 'Reading'),
        h('div', { class: 't-part-cards' }, PARTS.filter(p => p.section === 'rc').map(card)),
      ),
    { head: pageHead('Luyện theo Part') },
  );
}

function detail(root, part) {
  let source = 'mix';
  let size = part.n <= 2 || part.n === 5 ? 10 : part.n === 6 ? 8 : 9;
  let mode = 'practice';
  let testId = null;
  return withLibrary(
    root,
    (index, tests) => {
      testId ??= index.tests[0].id;
      const st = partStats()[part.n];
      const wrongHere = Object.entries(getState().notes).filter(([id, n]) => n.wrong && partOf(parseQid(id).q) === part.n).map(([id]) => parseQid(id));
      const form = h('div', { class: 't-setup' });
      const draw = () => {
        const seg = (label, value, current, set) => h('button', { class: 'seg', type: 'button', 'aria-pressed': String(value === current), onclick: () => { set(value); draw(); } }, label);
        fill(
          form,
          h('div', { class: 't-field' }, h('p', { class: 't-label', id: 'src-l' }, 'Lấy câu từ'), h('div', { class: 'segmented', role: 'group', 'aria-labelledby': 'src-l' }, seg(`Trộn ${tests.size ?? tests.length} đề`, 'mix', source, v => (source = v)), seg('Một đề', 'one', source, v => (source = v)), seg(`Câu sai (${wrongHere.length})`, 'wrong', source, v => (source = v)))),
          source === 'one' &&
            h('div', { class: 't-field' }, h('p', { class: 't-label', id: 'test-l' }, 'Đề'), h('div', { class: 'segmented t-test-pick', role: 'group', 'aria-labelledby': 'test-l' }, index.tests.map(t => seg(t.title.replace('Test ', 'Đề '), t.id, testId, v => (testId = v))))),
          source === 'mix' &&
            h('div', { class: 't-field' }, h('p', { class: 't-label', id: 'size-l' }, 'Số câu'), h('div', { class: 'segmented', role: 'group', 'aria-labelledby': 'size-l' }, (part.n <= 2 || part.n === 5 ? [10, 20, 30] : part.n === 6 ? [8, 16, 24] : [9, 15, 24]).map(n => seg(`${n} câu`, n, size, v => (size = v))))),
          source === 'one' &&
            h('div', { class: 't-field' }, h('p', { class: 't-label', id: 'mode-l' }, 'Cách làm'), h('div', { class: 'segmented', role: 'group', 'aria-labelledby': 'mode-l' }, seg('Giải từng câu', 'practice', mode, v => (mode = v)), seg('Như thi thật', 'exam', mode, v => (mode = v)))),
          h(
            'button',
            {
              class: 'btn primary t-go',
              type: 'button',
              disabled: source === 'wrong' && !wrongHere.length,
              onclick: () => {
                if (source === 'one') return begin(partSession(tests.get(testId), part.n, mode));
                if (source === 'wrong') return begin(notebookSession(tests, wrongHere));
                return begin(mixSession([...tests.values()], part.n, size));
              },
            },
            'Bắt đầu',
          ),
          source === 'wrong' && !wrongHere.length && h('p', { class: 'muted' }, 'Chưa có câu sai nào ở Part này.'),
        );
      };
      draw();
      fill(
        root,
        h('a', { class: 'back-link', href: '#/parts' }, 'Tất cả Part'),
        h(
          'header',
          { class: `t-part-head ${part.section}` },
          h('img', { src: part.section === 'lc' ? '/icons/listen.webp' : '/icons/read.webp', alt: '', width: 56, height: 56 }),
          h('div', null, h('p', { class: 'eyebrow' }, `Part ${part.n} · ${part.section === 'lc' ? 'Listening' : 'Reading'}`), h('h1', null, part.name), h('p', { class: 'muted', lang: 'en' }, part.en)),
          h('p', { class: 't-part-stat' }, st.total ? h('span', null, h('strong', null, `${Math.round((100 * st.correct) / st.total)}%`), ` đúng · ${st.total} câu đã làm`) : 'Chưa luyện Part này'),
        ),
        h('div', { class: 't-part-body' }, h('section', { class: 'card' }, h('h2', null, 'Bắt đầu luyện'), form), h('aside', { class: 'card t-tip' }, h('h2', null, 'Mẹo làm bài'), h('p', null, part.tip), h('p', { class: 'muted' }, `Mỗi đề có ${COUNT[part.n]} câu Part ${part.n}, cả thư viện ${COUNT[part.n] * index.tests.length} câu.`))),
      );
    },
    { withTests: true, head: h('a', { class: 'back-link', href: '#/parts' }, 'Tất cả Part') },
  );
}

export function mount(root, [n]) {
  const part = partInfo(n);
  if (n && !part) {
    toast('Không có Part này.');
    location.replace('#/parts');
    return undefined;
  }
  return part ? detail(root, part) : overview(root);
}

