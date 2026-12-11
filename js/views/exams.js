// Trang Luyện thi → Đề thi: tùy chọn chung ở trên, mỗi đề một thẻ. Bấm "Làm cả đề", hoặc bấm một phần trong thẻ để làm riêng phần đó.

import { h, show, testTabs, setPressed } from '../ui.js';
import { glider } from '../motion.js';
import { clayScene } from './clay-art.js';
import { getState } from '../storage.js';
import { launchMock } from './launch.js';
import { getLevel } from '../prefs.js';
import { PAPERS, buildPaper, scoreMock, PASS } from '../mock.js';
import { hasJapaneseVoice } from '../tts.js';

const TONES = ['sky', 'peach', 'mint', 'lilac', 'pink'];

export function mount(root) {
  const s = getState();
  const level = getLevel();
  const papers = PAPERS.filter(p => (p.level ?? 'n5') === level);
  const head = [testTabs('exams'), h('header', { class: 'page-head' }, h('h1', null, 'Luyện thi'), h('p', { class: 'muted' }, `Đề thi thử ${level.toUpperCase()} theo cấu trúc đề thật, làm xong có điểm và lời giải từng câu.`))];

  if (!papers.length) {
    show(
      root,
      ...head,
      h(
        'section',
        { class: 'card empty-state empty-wide' },
        clayScene('exam', 'play'),
        h('div', null, h('h2', null, 'Chưa có đề thi'), h('p', { class: 'muted' }, `Đề thi thử ${level.toUpperCase()} đang được chuẩn bị.`)),
      ),
    );
    return undefined;
  }

  // ---------- Tùy chọn chung cho mọi đề ----------
  let instant = false;
  const modeNote = h('p', { class: 'muted exam-note', role: 'status', 'aria-live': 'polite' });
  const modeBtns = [
    [false, 'Như thi thật'],
    [true, 'Giải từng câu'],
  ].map(([value, label]) => h('button', { class: 'seg', type: 'button', onclick: () => { instant = value; paintMode(); } }, label));
  const modeBox = h('div', { class: 'segmented', role: 'group', 'aria-label': 'Cách làm' }, ...modeBtns);
  const moveMode = glider(modeBox, '[aria-pressed="true"]');
  function paintMode() {
    modeBtns.forEach((b, i) => setPressed(b, (i === 1) === instant));
    moveMode();
    modeNote.textContent = instant ? 'Chọn đáp án là thấy đúng/sai và lời giải ngay, không tính giờ.' : 'Có đồng hồ từng phần, nộp bài rồi mới xem đáp án.';
  }

  const listenBox = h('input', { type: 'checkbox', id: 'f-listen', checked: true });
  const voiceNote = h('p', { class: 'result ng', role: 'status', 'aria-live': 'polite' });
  const paintVoice = () => {
    voiceNote.hidden = hasJapaneseVoice();
    voiceNote.textContent = voiceNote.hidden ? '' : 'Chưa thấy giọng đọc tiếng Nhật nên phần nghe sẽ không phát được (Windows: Settings → Time & language → Language → thêm Japanese).';
  };
  if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', paintVoice, { once: true });

  // ---------- Mỗi đề một thẻ ----------
  // partKeys: null là làm cả đề, ngược lại chỉ làm các phần có key này
  function start(paper, parts, partKeys) {
    const chosen = parts.filter(p => !partKeys || partKeys.includes(p.key));
    // Bấm riêng phần nghe thì luôn làm phần nghe, bất kể ô tích
    let includeListening = chosen.some(p => p.listening) && (partKeys ? true : listenBox.checked);
    if (includeListening && !hasJapaneseVoice()) {
      if (!confirm('Chưa phát hiện giọng đọc tiếng Nhật nên phần nghe sẽ không phát được. Bỏ phần nghe và thi các phần còn lại?')) return;
      includeListening = false;
    }
    launchMock({ paperId: paper.id, includeListening, partKeys, instant });
  }

  function lastLine(paper) {
    const last = s.exams.find(e => e.paper === paper.id);
    if (!last) return h('p', { class: 'muted exam-last' }, 'Chưa làm lần nào');
    const r = scoreMock(last.items);
    const text = r.partial
      ? `${last.items.filter(i => i.ok).length}/${last.items.length} câu (một phần)`
      : r.total !== null
        ? `${r.total}/${r.max} điểm`
        : `${r.written.score}/${r.written.max} điểm (chưa thi nghe)`;
    const verdict = !r.partial && r.total !== null && h('span', { class: `verdict ${r.passed ? 'pass' : 'fail'}` }, r.passed ? 'Đạt' : 'Chưa đạt');
    return h('p', { class: 'exam-last' }, h('span', null, `Lần gần nhất: ${text}`), verdict, h('a', { href: `#/exam/result/${last.id}` }, 'Xem lại'));
  }

  function paperCard(paper, index) {
    const { parts } = buildPaper(paper);
    const name = paper.title.split(' · ').pop();
    return h(
      'article',
      { class: `exam-pick tone-${TONES[index % TONES.length]}` },
      h('div', { class: 'exam-pick-head' }, h('h2', null, name), h('p', null, paper.desc)),
      h(
        'ul',
        { class: 'exam-parts' },
        ...parts.map(p => {
          const count = p.to - p.from + 1;
          const minutes = Math.round(p.limitSec / 60);
          return h(
            'li',
            null,
            h(
              'button',
              { class: 'exam-part', type: 'button', 'aria-label': `${name}, chỉ làm phần ${p.vi}: ${count} câu, ${minutes} phút`, onclick: () => start(paper, parts, [p.key]) },
              h('span', { class: 'exam-part-name', lang: 'ja' }, p.name),
              h('span', { class: 'muted' }, `${count} câu · ${minutes} phút`),
              h('span', { class: 'exam-part-go', 'aria-hidden': 'true' }, '›'),
            ),
          );
        }),
      ),
      h(
        'div',
        { class: 'exam-pick-foot' },
        lastLine(paper),
        h('button', { class: 'btn primary', type: 'button', onclick: () => start(paper, parts, null) }, 'Làm cả đề'),
        h('a', { class: 'btn', href: `#/solutions/${paper.id}` }, 'Xem lời giải'),
      ),
    );
  }

  show(
    root,
    ...head,
    h('section', { class: 'exam-options' }, modeBox, h('label', { class: 'check', for: 'f-listen' }, listenBox, h('span', null, 'Làm cả đề thì gồm phần nghe')), modeNote),
    voiceNote,
    h('div', { class: 'exam-grid' }, ...papers.map(paperCard)),
    h(
      'details',
      { class: 'exam-about' },
      h('summary', null, 'Cách chấm điểm và phần nghe'),
      h('p', null, `Thang 180 điểm của JLPT N4: đậu khi tổng từ ${PASS.total}, phần chữ・ngữ pháp・đọc hiểu từ ${PASS.written}/120 và phần nghe từ ${PASS.listening}/60. Điểm ước tính theo tỉ lệ câu đúng, không phải điểm quy đổi chính thức.`),
      h('p', null, 'Phần nghe do giọng đọc của trình duyệt đọc, mỗi câu nghe một lần. Đề do app soạn, không phải đề thật.'),
    ),
  );
  paintMode();
  paintVoice();
  return undefined;
}
