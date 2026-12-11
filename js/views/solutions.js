// Lời giải đề: xem sẵn đáp án và giải thích từng câu của mỗi đề, không cần làm đề.
// Đường dẫn: #/solutions/<đề>/<phần>. Số câu đánh theo từng phần, giống lúc làm bài.
import { h, show, testTabs, jaText } from '../ui.js';
import { clayScene } from './clay-art.js';
import { getFuriganaPref, setFuriganaPref } from '../furigana.js';
import { PAPERS, getPaper, buildPaper } from '../mock.js';
import { speakScript } from '../tts.js';
import { scriptBlock } from './script-block.js';
import { getLevel } from '../prefs.js';

export function mount(root, params = []) {
  const level = getLevel();
  const levelPapers = PAPERS.filter(p => (p.level ?? 'n5') === level);
  if (!levelPapers.length) {
    show(
      root,
      testTabs('solutions'),
      h('h1', null, 'Lời giải đề'),
      h('section', { class: 'card empty-state empty-wide' }, clayScene('exam', 'play'), h('div', null, h('h2', null, 'Chưa có đề thi'), h('p', { class: 'muted' }, `Lời giải sẽ có khi đề ${level.toUpperCase()} được thêm.`))),
    );
    return undefined;
  }
  const paper = levelPapers.find(p => p.id === params[0]) ?? levelPapers.find(p => !p.review) ?? levelPapers[0];
  const { questions, parts } = buildPaper(paper);
  const part = parts.find(p => p.key === params[1]) ?? parts[0];
  const shown = questions.slice(part.from, part.to + 1);
  let furi = getFuriganaPref();
  let speaking = null;
  const replay = lines => {
    speaking?.stop();
    speaking = speakScript(lines);
  };
  const go = (paperId, partKey) => {
    location.hash = `#/solutions/${paperId}${partKey ? `/${partKey}` : ''}`;
  };

  function item(q, no, passageShown) {
    const ja = text => jaText(text, { furi: furi && !q.plain });
    const paragraphs = text => text.split('\n').map(line => h('p', null, ...ja(line)));
    return h(
      'article',
      { class: 'panel solution-item' },
      h('div', { class: 'card-top' }, h('span', { class: 'chip' }, `Câu ${no}`)),
      // Đoạn văn dùng chung cho nhiều câu chỉ in một lần, ở câu đầu tiên
      q.passage && !passageShown && h('div', { class: 'passage', lang: 'ja' }, ...paragraphs(q.passage)),
      q.passageVi && !passageShown && h('details', { class: 'translation' }, h('summary', null, 'Xem bản dịch'), h('p', null, q.passageVi)),
      q.image && h('img', { class: 'q-image', src: q.image, alt: `Hình của câu ${q.prompt}`, loading: 'lazy' }),
      h('p', { class: 'q-prompt', lang: q.promptLang }, ...(q.promptLang === 'ja' ? ja(q.prompt) : [q.prompt])),
      q.hint && h('p', { class: 'muted' }, q.hint),
      h(
        'ul',
        { class: 'review-choices' },
        ...q.choices.map(c =>
          h(
            'li',
            { class: c === q.answer ? 'correct' : '' },
            h('span', { lang: q.choiceLang }, ...(q.choiceLang === 'ja' ? ja(c) : [c])),
            c === q.answer && h('span', { class: 'tag' }, '✓ Đáp án đúng'),
          ),
        ),
      ),
      h('div', { class: 'explain' }, h('h3', null, 'Giải thích'), h('p', { class: 'explain-text' }, q.explain)),
      scriptBlock(q, { replay }),
    );
  }

  const list = h('div', { class: 'review-list' });
  function draw() {
    const nodes = [];
    let section = '';
    let passage = '';
    let audio = '';
    shown.forEach((q, i) => {
      if (q.tag !== section) {
        section = q.tag;
        passage = '';
        // chỉ phần 問題 là tiếng Nhật: gắn lang cho cả dòng thì font Nhật làm tách dấu tiếng Việt
        nodes.push(h('h2', null, h('span', { lang: 'ja' }, q.mondai), q.tag.slice(q.mondai.length)), h('p', { class: 'muted' }, q.instrVi));
      }
      // File nghe dùng chung cho cả mục: đặt một thanh nghe ở đầu
      if (q.audioSrc && q.audioSrc !== audio) {
        audio = q.audioSrc;
        nodes.push(h('audio', { class: 'review-audio', controls: true, preload: 'none', src: q.audioSrc, 'aria-label': `File nghe ${q.mondai}` }));
      }
      nodes.push(item(q, i + 1, q.passage === passage));
      passage = q.passage ?? '';
    });
    list.replaceChildren(...nodes);
  }

  const next = parts[parts.indexOf(part) + 1];
  show(
    root,
    testTabs('solutions'),
    h('h1', null, 'Lời giải đề'),
    h('p', { class: 'muted' }, 'Đáp án và giải thích sẵn từng câu, để xem lại bất cứ lúc nào. Muốn tự làm trước thì sang tab Đề thi.'),
    h(
      'div',
      { class: 'toolbar' },
      h('select', { 'aria-label': 'Chọn đề', onchange: e => go(e.target.value) }, ...levelPapers.map(p => h('option', { value: p.id, selected: p.id === paper.id }, p.title))),
      h('label', { class: 'check furi-toggle', for: 'sol-furi' }, h('input', { type: 'checkbox', id: 'sol-furi', checked: furi, onchange: e => { furi = e.target.checked; setFuriganaPref(furi); draw(); } }), h('span', null, 'Hiện furigana')),
    ),
    h(
      'div',
      { class: 'segmented', role: 'group', 'aria-label': 'Phần của đề' },
      ...parts.map(p => h('button', { class: 'seg', type: 'button', 'aria-pressed': String(p === part), onclick: () => go(paper.id, p.key) }, h('span', { lang: 'ja' }, p.name), ` (${p.to - p.from + 1})`)),
    ),
    list,
    next && h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'button', onclick: () => go(paper.id, next.key) }, 'Phần tiếp theo: ', h('span', { lang: 'ja' }, next.name))),
  );
  draw();
  return () => speaking?.stop();
}
