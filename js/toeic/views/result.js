// Kết quả một lần làm: điểm (thang 990 khi làm đủ kỹ năng), đúng / sai / bỏ trống, theo Part, rồi sửa bài từng câu.
import { h, fill, ring, dateText, spoken } from '../dom.js';
import { loadTests } from '../data.js';
import { PARTS, parseQid, partInfo } from '../parts.js';
import { getAttempt } from '../store.js';
import { scoreOf, band } from '../score.js';
import { notebookSession } from '../session.js';
import { begin, failed } from './common.js';
import { solutionCard, segmentPlayer } from './solution.js';

export function mount(root, [id]) {
  const attempt = getAttempt(id);
  if (!attempt) {
    fill(root, h('section', { class: 'card t-empty' }, h('h1', null, 'Không tìm thấy kết quả'), h('p', { class: 'muted' }, 'Lần làm này không còn trong lịch sử trên máy.'), h('a', { class: 'btn', href: '#/history' }, 'Xem lịch sử')));
    return undefined;
  }
  let alive = true;
  const player = segmentPlayer();
  const items = attempt.items.map(it => ({ ...it, ...parseQid(it.id) }));
  const sc = scoreOf(items);
  const wrong = items.filter(it => it.chosen && !it.ok);
  const blank = items.filter(it => !it.chosen);
  let filter = wrong.length ? 'wrong' : blank.length ? 'blank' : 'all';

  const scoreBox = attempt.score?.total
    ? ring(attempt.score.total / (attempt.kind === 'full' ? 990 : 495), { label: attempt.score.total, sub: attempt.kind === 'full' ? '/ 990' : '/ 495', description: `Điểm ước tính ${attempt.score.total}` })
    : ring(attempt.correct / items.length, { label: `${Math.round((100 * attempt.correct) / items.length)}%`, sub: 'đúng', description: `Đúng ${attempt.correct} trên ${items.length} câu` });

  const hero = h(
    'section',
    { class: 't-result-hero' },
    scoreBox,
    h(
      'div',
      { class: 't-result-text' },
      h('p', { class: 'eyebrow' }, `${dateText(attempt.at)} · ${attempt.mode === 'exam' ? 'Như thi thật' : 'Giải từng câu'}`),
      h('h1', null, attempt.title),
      attempt.score?.total && attempt.kind === 'full' ? h('p', null, band(attempt.score.total)) : h('p', { class: 'muted' }, attempt.score?.total ? 'Điểm ước tính của một kỹ năng (thang 5–495).' : 'Điểm thang 990 chỉ tính khi làm đủ 100 câu một kỹ năng.'),
      h('ul', { class: 't-result-stats' }, h('li', null, h('strong', null, attempt.correct), 'đúng'), h('li', null, h('strong', null, wrong.length), 'sai'), h('li', null, h('strong', null, blank.length), 'bỏ trống'), attempt.seconds > 0 && h('li', null, h('strong', null, spoken(attempt.seconds)), 'thời gian')),
    ),
  );

  const sections = attempt.score?.lc != null || attempt.score?.rc != null
    ? h(
        'div',
        { class: 't-result-sections' },
        [['lc', 'Listening'], ['rc', 'Reading']].filter(([k]) => attempt.score[k] != null).map(([k, name]) =>
          h('div', { class: 't-sbar' }, h('div', { class: 't-sbar-head' }, h('span', null, `${name} · ${sc.raw[k]}/100 câu đúng`), h('strong', null, `${attempt.score[k]} / 495`)), h('div', { class: 't-meter', role: 'img', 'aria-label': `${name} ${attempt.score[k]} trên 495` }, h('span', { class: 't-meter-fill', style: { width: `${(attempt.score[k] / 495) * 100}%` } }))),
        ),
      )
    : null;

  const partRows = PARTS.filter(p => sc.parts[p.n]).map(p => {
    const st = sc.parts[p.n];
    const pct = Math.round((100 * st.correct) / st.total);
    return h(
      'li',
      { class: 't-part-row' },
      h('span', { class: 't-part-row-name' }, h('strong', null, `Part ${p.n}`), ` ${p.name}`),
      h('span', { class: 't-meter slim', role: 'img', 'aria-label': `Part ${p.n} đúng ${pct}%` }, h('span', { class: 't-meter-fill', style: { width: `${pct}%` } })),
      h('span', { class: 't-part-row-score' }, `${st.correct}/${st.total}`),
      h('a', { class: 'btn small', href: `#/parts/${p.n}` }, 'Luyện'),
    );
  });

  const listBox = h('div', { class: 't-result-list' });
  const filterBox = h('div', { class: 'segmented', role: 'group', 'aria-label': 'Lọc câu' });

  function drawList(tests) {
    fill(
      filterBox,
      [['wrong', `Sai (${wrong.length})`], ['blank', `Bỏ trống (${blank.length})`], ['all', `Tất cả (${items.length})`]].map(([key, label]) =>
        h('button', { class: 'seg', type: 'button', 'aria-pressed': String(filter === key), onclick: () => { filter = key; drawList(tests); } }, label),
      ),
    );
    const shown = filter === 'wrong' ? wrong : filter === 'blank' ? blank : items;
    if (!shown.length) return fill(listBox, h('p', { class: 'muted t-none' }, filter === 'wrong' ? 'Không sai câu nào. Giỏi lắm!' : 'Không có câu nào.'));
    const yours = new Map(items.map(it => [it.id, it.chosen]));
    const seen = new Set();
    const cards = [];
    const multi = new Set(items.map(it => it.test)).size > 1;
    for (const it of shown) {
      const test = tests.get(it.test);
      const g = test.groupOf(it.q);
      if (!g) continue;
      const key = `${it.test}/${g.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      cards.push(
        h(
          'details',
          { class: 't-result-item' },
          h(
            'summary',
            null,
            h('span', { class: 't-ri-q' }, g.qs.length > 1 ? `${g.qs[0]}–${g.qs.at(-1)}` : g.qs[0]),
            h('span', { class: 't-ri-part' }, `Part ${g.part} · ${partInfo(g.part).name}${multi ? ` · Test ${Number(it.test.slice(1))}` : ''}`),
            h(
              'span',
              { class: 't-ri-marks' },
              g.qs.map(q => {
                const mine = items.find(x => x.test === it.test && x.q === q);
                if (!mine) return null;
                return h('span', { class: `t-ri-mark ${mine.ok ? 'ok' : mine.chosen ? 'ng' : 'blank'}`, 'aria-label': `Câu ${q}: ${mine.ok ? 'đúng' : mine.chosen ? `sai, chọn ${mine.chosen}, đáp án ${test.question(q).answer}` : 'bỏ trống'}` }, mine.ok ? '✓' : mine.chosen ? `${mine.chosen}→${test.question(q).answer}` : `–→${test.question(q).answer}`);
              }),
            ),
          ),
          solutionCard(test, g, { yours, player, showTestName: multi }),
        ),
      );
    }
    fill(listBox, cards);
  }

  const retry = wrong.length + blank.length;
  // Lần làm chỉ thuộc một đề: nút quay về trang riêng của đề đó (làm tiếp Part khác)
  const ids = new Set(attempt.items.map(it => parseQid(it.id)?.test));
  const only = ids.size === 1 ? [...ids][0] : null;
  const actions = h(
    'div',
    { class: 't-result-actions' },
    only ? h('a', { class: 'btn', href: `#/tests/${only}` }, `Về Test ${Number(only.slice(1))}`) : h('a', { class: 'btn', href: '#/' }, 'Về trang chủ'),
    retry > 0 &&
      h(
        'button',
        {
          class: 'btn primary',
          type: 'button',
          onclick: () => loadTests(items.map(it => it.test)).then(tests => begin({ ...notebookSession(tests, [...wrong, ...blank]), title: `Làm lại câu sai · ${attempt.title}`, kind: 'mix' })),
        },
        `Làm lại ${retry} câu sai / bỏ trống`,
      ),
  );

  const run = () => {
    fill(root, hero, sections, actions, h('p', { class: 't-loading', role: 'status' }, 'Đang tải lời giải…'));
    loadTests(items.map(it => it.test)).then(
      tests => {
        if (!alive) return;
        drawList(tests);
        fill(root, hero, sections, actions, partRows.length > 1 && h('section', { class: 't-section' }, h('h2', null, 'Theo Part'), h('ul', { class: 't-part-rows card' }, partRows)), h('section', { class: 't-section' }, h('div', { class: 't-section-head' }, h('h2', null, 'Sửa bài'), filterBox), listBox));
      },
      err => alive && fill(root, hero, sections, actions, failed(err, run)),
    );
  };
  run();
  return () => {
    alive = false;
    player.destroy();
  };
}

