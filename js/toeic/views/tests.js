// Thi thử, chia theo từng đề:
//   #/tests        danh sách Test 1…10, mỗi đề một thẻ (kết quả cao nhất, đã làm bao nhiêu câu Listening / Reading)
//   #/tests/<đề>   trang riêng của một đề: làm cả đề, làm Listening (Part 1–4) hoặc Reading (Part 5–7), từng Part,
//                  lời giải và lịch sử của riêng đề đó. Thanh số 1…10 ở trên để chuyển đề.
import { h, fill, dateText } from '../dom.js';
import { loadTest } from '../data.js';
import { PARTS, SECTIONS, partOf, parseQid } from '../parts.js';
import { getState, lastAnswers } from '../store.js';
import { fullSession, sectionSession, partSession } from '../session.js';
import { withLibrary, begin, resumeCard, pageHead } from './common.js';
import { attemptRow } from './history.js';

const MODE_KEY = 'lumj-toeic:mode';
const TONES = ['sky', 'peach', 'mint', 'lilac', 'pink'];
const TEST_ID = /^t\d{2}$/;
const SIZE = Object.fromEntries(PARTS.map(p => [p.n, p.to - p.from + 1]));

const getMode = () => (localStorage.getItem(MODE_KEY) === 'practice' ? 'practice' : 'exam');

function startWith(testId, build) {
  loadTest(testId).then(test => begin(build(test)), err => alert(err.message));
}

// Lần trả lời gần nhất của từng câu, gom theo đề rồi theo Part: { t01: { 1: { done, correct }, ... } }
function statsByTest() {
  const out = {};
  for (const [id, it] of lastAnswers()) {
    const x = parseQid(id);
    if (!x) continue;
    out[x.test] ??= Object.fromEntries(PARTS.map(p => [p.n, { done: 0, correct: 0 }]));
    const p = out[x.test][partOf(x.q)];
    if (!p) continue;
    p.done += 1;
    if (it.ok) p.correct += 1;
  }
  return out;
}

const sumParts = (parts, section) =>
  PARTS.filter(p => p.section === section).reduce((acc, p) => ({ done: acc.done + (parts?.[p.n].done ?? 0), correct: acc.correct + (parts?.[p.n].correct ?? 0) }), { done: 0, correct: 0 });

// Các lần làm chỉ gồm câu của một đề (cả đề, một phần, một Part); lượt trộn nhiều đề không tính
const attemptsOf = testId => getState().attempts.filter(a => a.items.length > 0 && a.items.every(it => it.id.startsWith(`${testId}:`)));

function bestOf(list) {
  const top = (pick, rows) => rows.reduce((m, a) => (pick(a) > (m ?? -1) ? pick(a) : m), null);
  return { total: top(a => a.score?.total ?? -1, list.filter(a => a.kind === 'full')), lc: top(a => a.score?.lc ?? -1, list), rc: top(a => a.score?.rc ?? -1, list) };
}

function statusText(list) {
  const { total } = bestOf(list);
  if (total !== null) return `Cao nhất ${total} điểm · ${list.length} lần làm`;
  if (list.length) return `Lần gần nhất ${dateText(list[0].at)} · ${list.length} lần làm`;
  return 'Chưa làm lần nào';
}

function modePicker() {
  let mode = getMode();
  const box = h('div', { class: 'segmented', role: 'group', 'aria-label': 'Cách làm' });
  const note = h('p', { class: 't-mode-note muted' });
  const draw = () => {
    fill(
      box,
      [['exam', 'Như thi thật'], ['practice', 'Giải từng câu']].map(([key, label]) =>
        h('button', { class: 'seg', type: 'button', 'aria-pressed': String(mode === key), onclick: () => { mode = key; localStorage.setItem(MODE_KEY, key); draw(); } }, label),
      ),
    );
    note.textContent = mode === 'exam' ? 'Audio phát liền mạch, Reading đếm ngược 75 phút, nộp bài mới xem đáp án.' : 'Không tính giờ; chọn xong thấy đúng sai, lời thoại và giải thích ngay.';
  };
  draw();
  return h('div', { class: 't-mode' }, box, note);
}

const meter = (label, done, total) =>
  h(
    'span',
    { class: 't-tl-meter' },
    h('span', { class: 't-tl-meter-head' }, h('span', null, label), h('small', null, `${done}/${total}`)),
    h('span', { class: 't-meter slim', role: 'img', 'aria-label': `${label}: đã làm ${done} trên ${total} câu` }, done > 0 && h('span', { class: 't-meter-fill', style: { width: `${(100 * done) / total}%` } })),
  );

// ---- Danh sách đề ----
function list(root) {
  const head = pageHead('Thi thử', 'Chọn một đề. Mỗi đề có Listening (Part 1–4) và Reading (Part 5–7): làm cả đề, từng phần hoặc từng Part.');
  return withLibrary(
    root,
    index => {
      const stats = statsByTest();
      const card = (t, i) => {
        const lc = sumParts(stats[t.id], 'lc');
        const rc = sumParts(stats[t.id], 'rc');
        return h(
          'a',
          { class: `t-test-card t-test-link tone-${TONES[i % TONES.length]}`, href: `#/tests/${t.id}` },
          h('header', null, h('span', null, h('h2', null, t.title), h('p', null, statusText(attemptsOf(t.id)))), h('span', { class: 't-chev', 'aria-hidden': 'true' }, '›')),
          h('span', { class: 't-tl-body' }, meter('Listening', lc.done, 100), meter('Reading', rc.done, 100)),
        );
      };
      fill(
        root,
        head,
        resumeCard(),
        h('div', { class: 't-test-grid' }, index.tests.map(card)),
        h('p', { class: 't-foot-help muted' }, 'Điểm thang 990 là ước tính theo số câu đúng của từng kỹ năng (bảng quy đổi gần đúng, ETS không công bố bảng riêng cho từng đề).'),
      );
    },
    { head },
  );
}

// ---- Trang một đề ----
function detail(root, testId) {
  const back = h('a', { class: 'back-link', href: '#/tests' }, 'Tất cả đề');
  return withLibrary(
    root,
    index => {
      const at = index.tests.findIndex(t => t.id === testId);
      if (at < 0) {
        fill(root, back, h('section', { class: 'card t-empty' }, h('h2', null, 'Không có đề này'), h('p', { class: 'muted' }, 'Đề bạn mở không có trong thư viện.'), h('a', { class: 'btn primary', href: '#/tests' }, 'Chọn đề khác')));
        return;
      }
      const t = index.tests[at];
      const mine = attemptsOf(testId);
      const best = bestOf(mine);
      const parts = statsByTest()[testId];
      const switcher = h(
        'nav',
        { class: 't-test-switch', 'aria-label': 'Chọn đề' },
        h('span', null, 'Đề'),
        index.tests.map(x => h('a', { class: 't-chip', href: `#/tests/${x.id}`, 'aria-current': x.id === testId ? 'page' : null, 'aria-label': x.title }, String(Number(x.id.slice(1))))),
      );

      const partRow = p => {
        const st = parts?.[p.n] ?? { done: 0, correct: 0 };
        const size = SIZE[p.n];
        return h(
          'li',
          { class: 't-sec-part' },
          h(
            'button',
            { class: 't-test-row', type: 'button', onclick: () => startWith(testId, test => partSession(test, p.n, getMode())) },
            h('span', { class: 't-sec-pno', 'aria-hidden': 'true' }, p.n),
            h('span', { class: 't-sec-pname' }, h('strong', null, p.name), h('small', null, `Part ${p.n} · ${size} câu${p.minutes ? ` · ${p.minutes} phút` : ''}`)),
            h('span', { class: `t-sec-score${st.done ? '' : ' none'}`, title: st.done ? `Đúng ${st.correct} câu (đã làm ${st.done}/${size})` : 'Chưa làm' }, st.done ? `${st.correct}/${size}` : '–'),
            h('span', { class: 't-chev', 'aria-hidden': 'true' }, '›'),
          ),
          h('a', { class: 't-sec-review', href: `#/review/${testId}/${p.n}`, 'aria-label': `Lời giải Part ${p.n}` }, 'Lời giải'),
        );
      };

      const panel = section => {
        const info = SECTIONS[section];
        const sum = sumParts(parts, section);
        const top = best[section];
        const rows = PARTS.filter(p => p.section === section);
        return h(
          'section',
          { class: `card t-sec ${section}` },
          h(
            'header',
            { class: 't-sec-head' },
            h('img', { src: section === 'lc' ? '/icons/listen.webp' : '/icons/read.webp', alt: '', width: 44, height: 44 }),
            h('div', null, h('h2', null, info.name), h('p', { class: 'muted' }, `${info.to - info.from + 1} câu · ${info.minutes} phút · Part ${rows[0].n}–${rows.at(-1).n}`)),
            top !== null && h('span', { class: 't-sec-best', title: `Điểm ${info.name} cao nhất` }, h('strong', null, top), h('small', null, '/495')),
          ),
          h('button', { class: 'btn primary t-sec-start', type: 'button', onclick: () => startWith(testId, test => sectionSession(test, section, getMode())) }, `Làm cả phần ${info.name}`),
          h('ul', { class: 't-sec-parts', 'aria-label': `Từng Part của ${info.name}` }, rows.map(partRow)),
          meter(`Đã làm trong ${info.name}`, sum.done, info.to - info.from + 1),
        );
      };

      fill(
        root,
        back,
        switcher,
        h(
          'header',
          { class: `t-test-head tone-${TONES[at % TONES.length]}` },
          h('div', null, h('p', { class: 'eyebrow' }, 'TOEIC Listening & Reading'), h('h1', null, t.title), h('p', null, statusText(mine))),
          best.total !== null && h('span', { class: 't-test-best' }, h('strong', null, best.total), h('small', null, 'điểm cao nhất')),
        ),
        resumeCard(),
        modePicker(),
        h(
          'section',
          { class: 'card t-test-full' },
          h('div', null, h('h2', null, 'Cả đề'), h('p', { class: 'muted' }, `200 câu · Listening ${SECTIONS.lc.minutes} phút rồi Reading ${SECTIONS.rc.minutes} phút, chấm theo thang 990`)),
          h('div', { class: 't-test-full-actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => startWith(testId, test => fullSession(test, getMode())) }, 'Làm cả đề'), h('a', { class: 'btn', href: `#/review/${testId}` }, 'Xem lời giải')),
        ),
        h('div', { class: 't-sec-grid' }, panel('lc'), panel('rc')),
        h('h2', { class: 't-group-head' }, `Lịch sử ${t.title}`),
        mine.length ? h('div', { class: 't-history card' }, mine.slice(0, 10).map(attemptRow)) : h('p', { class: 'muted t-none' }, 'Chưa có lần làm nào với đề này.'),
        h('p', { class: 't-foot-help muted' }, 'Số bên phải mỗi Part: số câu đúng, tính theo lần làm gần nhất của từng câu.'),
      );
      window.scrollTo({ top: 0 });
    },
    { head: back },
  );
}

export function mount(root, [focus]) {
  // #/tests/listening, #/tests/reading của bản cũ: về danh sách đề
  if (focus && TEST_ID.test(focus)) return detail(root, focus);
  return list(root);
}
