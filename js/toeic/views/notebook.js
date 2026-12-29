// Sổ câu sai: câu từng sai (ra khỏi sổ khi đúng 2 lần liên tiếp) và câu tự lưu. Luyện lại cả sổ hoặc từng Part.
// Mỗi Part một thẻ; trong thẻ, câu xếp theo đề thành hàng ô số, bấm ô là mở lời giải đúng câu đó.
import { h, fill, toast } from '../dom.js';
import { loadTests } from '../data.js';
import { PARTS, parseQid, partOf, testName } from '../parts.js';
import { getState, save } from '../store.js';
import { notebookSession } from '../session.js';
import { begin, pageHead } from './common.js';
import { reviewTabs } from './history.js';

function chips(list) {
  const byTest = new Map();
  for (const n of [...list].sort((a, b) => a.test.localeCompare(b.test) || a.q - b.q)) {
    if (!byTest.has(n.test)) byTest.set(n.test, []);
    byTest.get(n.test).push(n);
  }
  return h(
    'div',
    { class: 't-nb-tests' },
    [...byTest].map(([test, items]) =>
      h(
        'div',
        { class: 't-nb-test' },
        h('span', { class: 't-nb-name' }, testName(test)),
        h(
          'ul',
          { class: 't-nb-chips' },
          items.map(n =>
            h(
              'li',
              null,
              h(
                'a',
                { class: `t-nb-chip${n.wrong > 1 ? ' hot' : ''}`, href: `#/review/${n.test}/${partOf(n.q)}/${n.q}`, title: n.wrong ? `Sai ${n.wrong} lần` : 'Đã lưu', 'aria-label': `Câu ${n.q}, ${testName(test)}${n.wrong ? `, sai ${n.wrong} lần` : ''}` },
                n.q,
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

export function mount(root) {
  function draw() {
    const notes = Object.entries(getState().notes).map(([id, n]) => ({ id, ...parseQid(id), ...n }));
    const wrong = notes.filter(n => n.wrong);
    const saved = notes.filter(n => n.saved);
    const practice = (list, title) => loadTests(list.map(n => n.test)).then(tests => begin({ ...notebookSession(tests, list), title }), err => toast(err.message));
    const clear = (list, label, field) => {
      if (!confirm(`Bỏ ${list.length} câu ${label} khỏi sổ?`)) return;
      const all = getState().notes;
      for (const n of list) {
        const note = all[n.id];
        if (!note) continue;
        if (field === 'wrong') note.wrong = 0;
        else note.saved = false;
        if (!note.wrong && !note.saved) delete all[n.id];
      }
      save();
      draw();
    };
    const byPart = PARTS.map(p => ({ p, list: wrong.filter(n => partOf(n.q) === p.n) })).filter(x => x.list.length);
    fill(
      root,
      reviewTabs('notebook'),
      pageHead('Sổ câu sai', 'Câu làm sai tự vào sổ; đúng hai lần liên tiếp thì tự ra. Bấm ngôi sao ở trang lời giải để lưu câu muốn xem lại.'),
      wrong.length
        ? h('div', { class: 't-nb-top' }, h('p', null, h('strong', null, wrong.length), ' câu sai đang chờ luyện lại'), h('button', { class: 'btn primary', type: 'button', onclick: () => practice(wrong, 'Sổ câu sai · luyện lại') }, 'Luyện lại tất cả'))
        : h('section', { class: 'card t-empty' }, h('h2', null, 'Sổ đang trống'), h('p', { class: 'muted' }, 'Câu làm sai sẽ tự vào đây để luyện lại.'), h('a', { class: 'btn', href: '#/parts' }, 'Luyện theo Part')),
      h(
        'div',
        { class: 't-nb-grid' },
        byPart.map(({ p, list }) =>
          h(
            'section',
            { class: 't-nb-part' },
            h('div', { class: 't-section-head' }, h('h2', null, `Part ${p.n} · ${p.name}`, h('span', { class: 'muted' }, ` (${list.length})`)), h('button', { class: 'btn small primary', type: 'button', onclick: () => practice(list, `Sổ câu sai · Part ${p.n}`) }, 'Luyện lại')),
            chips(list),
            h('button', { class: 'btn small t-nb-clear', type: 'button', onclick: () => clear(list, `sai của Part ${p.n}`, 'wrong') }, 'Bỏ hết khỏi sổ'),
          ),
        ),
        saved.length > 0 &&
          h(
            'section',
            { class: 't-nb-part' },
            h('div', { class: 't-section-head' }, h('h2', null, 'Câu đã lưu', h('span', { class: 'muted' }, ` (${saved.length})`)), h('button', { class: 'btn small primary', type: 'button', onclick: () => practice(saved, 'Câu đã lưu') }, 'Luyện lại')),
            chips(saved),
            h('button', { class: 'btn small t-nb-clear', type: 'button', onclick: () => clear(saved, 'đã lưu', 'saved') }, 'Bỏ lưu tất cả'),
          ),
      ),
      wrong.length > 0 && h('p', { class: 'muted t-foot-help' }, 'Ô viền đỏ là câu sai từ hai lần trở lên. Bấm một ô để xem lời giải câu đó.'),
    );
  }
  draw();
}
