// Lời giải theo đề: #/review chọn đề; #/review/<đề>/<part>[/<câu>] mọi nhóm câu của Part đó, đáp án và giải thích đầy đủ.
import { h, fill, tabs, toast } from '../dom.js';
import { loadTest } from '../data.js';
import { PARTS, testName, parseQid } from '../parts.js';
import { getState, lastAnswers } from '../store.js';
import { withLibrary, pageHead, failed } from './common.js';
import { reviewTabs } from './history.js';
import { solutionCard, segmentPlayer } from './solution.js';

function picker(root) {
  return withLibrary(
    root,
    index => {
      const wrong = {};
      for (const [id, n] of Object.entries(getState().notes)) if (n.wrong) wrong[parseQid(id).test] = (wrong[parseQid(id).test] ?? 0) + 1;
      fill(
        root,
        reviewTabs('review'),
        pageHead('Lời giải', 'Đáp án, lời thoại phần nghe và giải thích từng câu. Câu bạn đã làm có đánh dấu lựa chọn của bạn.'),
        h(
          'div',
          { class: 't-review-grid' },
          index.tests.map(t =>
            h(
              'a',
              { class: 't-review-card', href: `#/review/${t.id}/1` },
              h('strong', null, t.title),
              h('span', { class: 'muted' }, wrong[t.id] ? `${wrong[t.id]} câu trong sổ sai` : '200 câu · 7 Part'),
              h('span', { class: 't-chev', 'aria-hidden': 'true' }, '›'),
            ),
          ),
        ),
      );
    },
    { head: [reviewTabs('review'), pageHead('Lời giải')] },
  );
}

export function mount(root, [testId, partNo, qNo]) {
  if (!testId) return picker(root);
  const n = Number(partNo) || 1;
  if (!PARTS.some(p => p.n === n)) {
    location.replace(`#/review/${testId}/1`);
    return undefined;
  }
  if (!partNo) {
    location.replace(`#/review/${testId}/1`);
    return undefined;
  }
  let alive = true;
  const player = segmentPlayer();
  const head = [h('a', { class: 'back-link', href: '#/review' }, 'Chọn đề khác'), pageHead(`Lời giải · ${testName(testId)}`)];
  const run = () => {
    fill(root, head, h('p', { class: 't-loading', role: 'status' }, 'Đang tải đề…'));
    loadTest(testId).then(
      test => {
        if (!alive) return;
        const yours = new Map([...lastAnswers()].map(([id, it]) => [id, it.chosen]));
        const groups = test.groups.filter(g => g.part === n);
        const focus = Number(qNo) || null;
        fill(
          root,
          head,
          tabs(
            'Part',
            PARTS.map(p => [`#/review/${testId}/${p.n}`, `Part ${p.n}`, p.n]),
            n,
          ),
          h('div', { class: 't-sol-list' }, groups.map(g => solutionCard(test, g, { yours, player, focus }))),
          h(
            'nav',
            { class: 't-pager', 'aria-label': 'Sang Part khác' },
            n > 1 ? h('a', { class: 'btn', href: `#/review/${testId}/${n - 1}` }, `← Part ${n - 1}`) : h('span'),
            n < 7 ? h('a', { class: 'btn primary', href: `#/review/${testId}/${n + 1}` }, `Part ${n + 1} →`) : h('a', { class: 'btn', href: '#/review' }, 'Đề khác'),
          ),
        );
        if (focus) {
          const el = document.getElementById(`sol-${testId}-${focus}`);
          if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'center' }));
          else toast(`Câu ${focus} không thuộc Part ${n}.`);
        }
      },
      err => alive && fill(root, head, failed(err, run)),
    );
  };
  run();
  return () => {
    alive = false;
    player.destroy();
  };
}
