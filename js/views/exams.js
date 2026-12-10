// Trang Luyện thi → Đề thi: mỗi đề một thẻ (làm cả đề hoặc từng phần, như thi thật hoặc giải từng câu).

import { h, show, testTabs, setPressed } from '../ui.js';
import { getState } from '../storage.js';
import { launchMock } from './launch.js';
import { getLevel } from '../prefs.js';
import { PAPERS, buildPaper, scoreMock, PASS } from '../mock.js';
import { hasJapaneseVoice } from '../tts.js';

export function mount(root) {
  const s = getState();
  const level = getLevel();
  const levelPapers = PAPERS.filter(p => (p.level ?? 'n5') === level);

  // ---------- Thi thử N5 đầy đủ: mỗi đề một thẻ ----------
  const paintVoiceFns = [];
  if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', () => paintVoiceFns.forEach(f => f()), { once: true });

  function paperCard(paper, index) {
    const full = buildPaper(paper);
    const hasListening = paper.parts.some(p => p.listening);
    // Phần nghe có file âm thanh thì không cần giọng đọc của trình duyệt; chỉ phần nghe đọc bằng giọng máy mới cần
    const needsVoice = paper.parts.some(p => p.listening && !p.sections.some(s => s.audioSrc));
    const listenBox = h('input', { type: 'checkbox', id: `f-listen-${index}`, checked: true });
    const voiceNote = h('p', { class: 'muted', role: 'status', 'aria-live': 'polite' });
    const paintVoice = () => {
      voiceNote.textContent = !needsVoice
        ? ''
        : hasJapaneseVoice()
        ? 'Đã tìm thấy giọng đọc tiếng Nhật trên máy.'
        : 'Chưa phát hiện giọng đọc tiếng Nhật (Windows: Settings → Time & language → Language → thêm Japanese). Không có giọng thì bỏ tích để thi các phần còn lại.';
    };
    paintVoice();
    paintVoiceFns.push(paintVoice);
    const attempts = s.exams.filter(e => e.paper === paper.id);
    const lastTry = attempts[0] && !paper.review ? scoreMock(attempts[0].items) : null;
    const lastReview = attempts[0] && paper.review ? attempts[0] : null;
    const lastLine = lastReview
      ? h('p', null, h('strong', null, 'Lần gần nhất: '), `${lastReview.percent}% đúng (${lastReview.items.filter(i => i.ok).length}/${lastReview.items.length} câu) · `, h('a', { href: `#/exam/result/${lastReview.id}` }, 'Xem lại và xem bài yếu'))
      : !lastTry
      ? null
      : lastTry.partial
        ? h('p', null, h('strong', null, 'Lần gần nhất: '), `${lastTry.partScores.map(p => `${p.label} ${p.correct}/${p.total} câu`).join(' · ')} (làm một phần) `, h('a', { href: `#/exam/result/${attempts[0].id}` }, 'Xem lại'))
        : lastTry.total !== null
        ? h('p', null, h('strong', null, 'Lần gần nhất: '), `${lastTry.total}/${lastTry.max} điểm · `, h('span', { class: `verdict ${lastTry.passed ? 'pass' : 'fail'}` }, lastTry.passed ? 'Đạt' : 'Chưa đạt'), ' ', h('a', { href: `#/exam/result/${attempts[0].id}` }, 'Xem lại'))
        : h('p', null, h('strong', null, 'Lần gần nhất: '), `${lastTry.written.score}/${lastTry.written.max} điểm (phần chữ・ngữ pháp・đọc hiểu) · `, h('span', { class: `verdict ${lastTry.written.pass ? 'pass' : 'fail'}` }, lastTry.written.pass ? 'Đạt mức sàn' : 'Dưới mức sàn'), ' ', h('a', { href: `#/exam/result/${attempts[0].id}` }, 'Xem lại'));
    // Cách làm: giải từng câu (chọn xong hiện đúng/sai và lời giải ngay, không tính giờ) hoặc như thi thật (nộp rồi mới xem đáp án, có giờ)
    // Bộ ôn tập mặc định giải từng câu vì mục đích là nhớ kiến thức; đề thi thử mặc định như thi thật.
    let instant = Boolean(paper.review);
    const modeNote = h('p', { class: 'muted', role: 'status', 'aria-live': 'polite' });
    const modeBtns = [
      [true, 'Giải từng câu'],
      [false, 'Như thi thật'],
    ].map(([value, label]) => h('button', { class: 'seg', type: 'button', onclick: () => { instant = value; paintMode(); } }, label));
    function paintMode() {
      modeBtns.forEach((b, i) => setPressed(b, (i === 0) === instant));
      modeNote.textContent = instant
        ? 'Chọn đáp án xong là thấy đúng/sai và lời giải ngay, không tính giờ, không đổi được đáp án. Cuối cùng vẫn có kết quả toàn bộ.'
        : 'Không báo đúng/sai trong lúc làm, có đồng hồ từng phần; nộp phần nào rồi thì không quay lại. Đáp án và lời giải xem sau khi nộp.';
    }
    paintMode();
    // partKeys: null là làm cả đề, ngược lại chỉ làm các phần có key này
    function start(partKeys) {
      const chosen = full.parts.filter(p => !partKeys || partKeys.includes(p.key));
      // Bấm riêng phần nghe thì luôn làm phần nghe, bất kể ô tích ở dưới
      let includeListening = hasListening && chosen.some(p => p.listening) && (partKeys ? true : listenBox.checked);
      const voiceNeeded = includeListening && chosen.some(p => p.listening && !p.audioFiles);
      if (voiceNeeded && !hasJapaneseVoice() && !confirm('Chưa phát hiện giọng đọc tiếng Nhật nên phần nghe sẽ không phát được. Bỏ phần nghe và thi các phần còn lại?')) return;
      if (voiceNeeded && !hasJapaneseVoice()) includeListening = false;
      launchMock({ paperId: paper.id, includeListening, partKeys, instant });
    }
    return h(
      'section',
      { class: 'panel mock-card' },
      h('p', { class: 'eyebrow' }, paper.review ? 'Ôn tập trước khi thi thử' : 'Như thi thật'),
      h('h2', null, paper.title),
      h('p', { class: 'muted' }, `${full.questions.length} câu, ${full.parts.length} phần thi nối tiếp, mỗi phần có giờ riêng. Bạn có thể làm cả đề hoặc chỉ từng phần. Nộp phần nào rồi thì không quay lại được. ${paper.desc ?? ''}`),
      h(
        'ul',
        { class: 'mock-parts' },
        ...full.parts.map(p => h('li', null, h('strong', { lang: 'ja' }, p.name), ` · ${p.vi} · ${p.to - p.from + 1} câu · ${Math.round(p.limitSec / 60)} phút`)),
      ),
      paper.review
        ? h('p', { class: 'muted' }, 'Không tính điểm đậu/rớt của JLPT: bộ này chỉ để nhớ lại kiến thức. Mỗi câu gắn với một bài, kết quả cho biết bài nào dưới 70% để bạn ôn lại. Giờ làm rộng rãi, làm cả bộ hoặc từng phần đều được.')
        : h('p', { class: 'muted' }, hasListening
        ? `Chấm theo thang 180 điểm của JLPT N4: đậu khi tổng từ ${PASS.total}/180, phần chữ・ngữ pháp・đọc hiểu từ ${PASS.written}/120 và phần nghe từ ${PASS.listening}/60. Điểm là ước tính theo tỉ lệ câu đúng, không phải điểm quy đổi chính thức.`
        : `Đề này chưa có phần nghe 聴解. Chấm phần chữ・ngữ pháp・đọc hiểu theo thang 120 điểm, mức sàn của JLPT N4 là ${PASS.written}/120. Điểm là ước tính theo tỉ lệ câu đúng, không phải điểm quy đổi chính thức.`),
      hasListening && h('label', { class: 'check', for: `f-listen-${index}` }, listenBox, h('span', null, needsVoice ? 'Có phần nghe 聴解 (dùng giọng đọc của trình duyệt)' : 'Có phần nghe 聴解 (file âm thanh của đề)')),
      needsVoice && voiceNote,
      lastLine,
      h('p', { class: 'eyebrow' }, 'Cách làm'),
      h('div', { class: 'segmented', role: 'group', 'aria-label': 'Cách làm' }, ...modeBtns),
      modeNote,
      h(
        'div',
        { class: 'row mock-start' },
        h('button', { class: 'btn primary', type: 'button', onclick: () => start(null) }, full.parts.length > 1 ? 'Làm cả đề' : `Bắt đầu ${paper.title}`),
        full.parts.length > 1 && full.parts.map((p, i) => h('button', { class: 'btn', type: 'button', onclick: () => start([p.key]) }, `Chỉ phần ${i + 1}: `, h('span', { lang: 'ja' }, p.name))),
        h('a', { class: 'btn', href: `#/solutions/${paper.id}` }, 'Xem lời giải'),
      ),
    );
  }

  show(
    root,
    testTabs('exams'),
    h('header', { class: 'page-head' }, h('h1', null, 'Luyện thi'), h('p', { class: 'muted' }, 'Làm đề thi thử đầy đủ hoặc từng phần. Làm xong có điểm theo thang JLPT và lời giải từng câu.')),
    ...(levelPapers.length
      ? [...levelPapers.filter(x => x.review), ...levelPapers.filter(x => !x.review)].map(x => paperCard(x, PAPERS.indexOf(x)))
      : [
          h(
            'section',
            { class: 'card empty-state' },
            h('div', { class: 'empty-art' }, h('img', { src: '/icons/exam.webp', alt: '', width: 112, height: 112 })),
            h('h2', null, 'Chưa có đề thi'),
            h('p', { class: 'muted' }, `Đề thi thử ${level.toUpperCase()} đang được chuẩn bị. Khi có đề, bạn sẽ làm cả đề hoặc từng phần, có đồng hồ và lời giải chi tiết từng câu.`),
          ),
        ]),
  );
  return undefined;
}
