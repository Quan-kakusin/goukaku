// Thi thử: chọn cách làm (như thi thật / giải từng câu) một lần ở trên, mỗi đề một thẻ: cả đề, Listening, Reading,
// từng Part; đáy thẻ có kết quả gần nhất, "Làm cả đề" và "Xem lời giải".
import { h, fill, tabs, dateText } from '../dom.js';
import { loadTest } from '../data.js';
import { PARTS, SECTIONS, testNo } from '../parts.js';
import { getState } from '../store.js';
import { fullSession, sectionSession, partSession } from '../session.js';
import { withLibrary, begin, resumeCard, pageHead } from './common.js';

const MODE_KEY = 'lumj-toeic:mode';
const TONES = ['sky', 'peach', 'mint', 'lilac', 'pink'];

function startWith(testId, build) {
  loadTest(testId).then(test => begin(build(test)), err => alert(err.message));
}

export function mount(root, [focus]) {
  let mode = localStorage.getItem(MODE_KEY) === 'practice' ? 'practice' : 'exam';
  const head = [
    tabs('Thi thử', [['#/tests', 'Cả đề', undefined], ['#/tests/listening', 'Listening', 'listening'], ['#/tests/reading', 'Reading', 'reading']], focus),
    pageHead(focus === 'listening' ? 'Thi thử Listening' : focus === 'reading' ? 'Thi thử Reading' : 'Thi thử', 'Đề TOEIC Listening & Reading theo cấu trúc mới. Làm xong có điểm ước tính và lời giải từng câu.'),
  ];
  return withLibrary(
    root,
    index => {
      const { attempts } = getState();
      const modeBox = h('div', { class: 'segmented', role: 'group', 'aria-label': 'Cách làm' });
      const note = h('p', { class: 't-mode-note muted' });
      const drawMode = () => {
        fill(
          modeBox,
          [['exam', 'Như thi thật'], ['practice', 'Giải từng câu']].map(([key, label]) =>
            h('button', { class: 'seg', type: 'button', 'aria-pressed': String(mode === key), onclick: () => { mode = key; localStorage.setItem(MODE_KEY, key); drawMode(); } }, label),
          ),
        );
        note.textContent = mode === 'exam' ? 'Audio phát liền mạch, Reading đếm ngược 75 phút, nộp bài mới xem đáp án.' : 'Không tính giờ; chọn xong thấy đúng sai, lời thoại và giải thích ngay.';
      };
      drawMode();
      const card = (t, i) => {
        const mine = attempts.filter(a => a.items[0]?.id.startsWith(`${t.id}:`));
        const best = mine.filter(a => a.kind === 'full' && a.score?.total).sort((a, b) => b.score.total - a.score.total)[0];
        const last = mine[0];
        const row = (label, meta, onclick, iconName) => h('button', { class: 't-test-row', type: 'button', onclick }, h('img', { src: `/icons/${iconName}.webp`, alt: '', width: 28, height: 28 }), h('span', null, label), h('small', null, meta), h('span', { class: 't-chev', 'aria-hidden': 'true' }, '›'));
        return h(
          'article',
          { class: `t-test-card tone-${TONES[i % TONES.length]}` },
          h('header', null, h('h2', null, t.title), h('p', null, best ? `Cao nhất ${best.score.total} điểm` : last ? `Lần gần nhất ${dateText(last.at)}` : 'Chưa làm lần nào')),
          h(
            'div',
            { class: 't-test-rows' },
            (!focus || focus === 'listening') && row('Listening', `100 câu · ${SECTIONS.lc.minutes} phút`, () => startWith(t.id, test => sectionSession(test, 'lc', mode)), 'listen'),
            (!focus || focus === 'reading') && row('Reading', `100 câu · ${SECTIONS.rc.minutes} phút`, () => startWith(t.id, test => sectionSession(test, 'rc', mode)), 'read'),
            h(
              'div',
              { class: 't-test-parts', role: 'group', 'aria-label': `Từng Part của ${t.title}` },
              h('span', null, 'Từng Part'),
              PARTS.filter(p => !focus || (focus === 'listening' ? p.section === 'lc' : p.section === 'rc')).map(p =>
                h('button', { class: 't-chip', type: 'button', title: `Part ${p.n} · ${p.name}`, 'aria-label': `Part ${p.n}: ${p.name}`, onclick: () => startWith(t.id, test => partSession(test, p.n, mode)) }, p.n),
              ),
            ),
          ),
          h(
            'footer',
            null,
            h('button', { class: 'btn primary', type: 'button', onclick: () => startWith(t.id, test => fullSession(test, mode)) }, 'Làm cả đề'),
            h('a', { class: 'btn', href: `#/review/${t.id}` }, 'Xem lời giải'),
          ),
        );
      };
      fill(
        root,
        head,
        resumeCard(),
        h('div', { class: 't-mode' }, modeBox, note),
        h('div', { class: 't-test-grid' }, index.tests.map((t, i) => card({ ...t, n: testNo(t.id) }, i))),
        h('p', { class: 't-foot-help muted' }, 'Điểm thang 990 là ước tính theo số câu đúng của từng kỹ năng (bảng quy đổi gần đúng, ETS không công bố bảng riêng cho từng đề).'),
      );
    },
    { head },
  );
}
