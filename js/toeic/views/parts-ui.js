// Mảnh giao diện dùng chung cho màn làm bài và trang lời giải: ảnh, câu hỏi, lựa chọn, lời thoại, giải thích.
import { h, icon, ICON } from '../dom.js';
import { asset } from '../data.js';
import { LETTERS } from '../parts.js';

// Ảnh (ảnh Part 1, bảng Part 3/4, đoạn văn Part 6/7). Bấm để xem to (hộp thoại, cuộn được, chụm ngón để phóng).
export function figure(test, path, alt) {
  const img = h('img', { src: asset(test, path), alt, loading: 'lazy', decoding: 'async' });
  const open = () => {
    // Màn hẹp mở sẵn cỡ to để đọc được chữ (kéo ngang để xem hết); nút trên thanh đổi qua lại với "vừa màn hình"
    const big = matchMedia('(max-width: 859px)').matches;
    const size = h('button', { class: 'btn small', type: 'button', 'aria-pressed': String(big), onclick: () => {
      const on = dialog.classList.toggle('actual');
      size.setAttribute('aria-pressed', String(on));
    } }, 'Chữ to');
    const dialog = h(
      'dialog',
      { class: `t-zoom${big ? ' actual' : ''}`, 'aria-label': alt, onclose: () => dialog.remove(), onclick: e => e.target === dialog && dialog.close() },
      h('div', { class: 't-zoom-bar' }, h('span', null, alt), h('div', { class: 't-zoom-tools' }, size, h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Đóng', onclick: () => dialog.close() }, icon(...ICON.close)))),
      h('div', { class: 't-zoom-body' }, h('img', { src: img.src, alt: '' })),
    );
    document.body.append(dialog);
    dialog.showModal();
  };
  return h('figure', { class: 't-figure' }, h('button', { class: 't-figure-btn', type: 'button', onclick: open, 'aria-label': `${alt}: xem to` }, img, h('span', { class: 't-zoom-hint', 'aria-hidden': 'true' }, 'Phóng to')));
}

// Lời thoại có đánh dấu [[n]] trước câu chứa đáp án của câu n: tô câu đó, kèm số câu nhỏ
const SENTENCE_END = /[.?!]["')]?(?=\s|$)/g;
function lineParts(text, focus) {
  const out = [];
  const re = /\[\[(\d{1,3})\]\]/g;
  let last = 0;
  let m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const start = m.index + m[0].length;
    SENTENCE_END.lastIndex = start;
    const end = SENTENCE_END.exec(text);
    const stop = end ? end.index + end[0].length : text.length;
    const nextMarker = text.indexOf('[[', start);
    const cut = nextMarker >= 0 && nextMarker < stop ? nextMarker : stop;
    const n = Number(m[1]);
    out.push(h('mark', { class: n === focus ? 't-cue on' : 't-cue', dataset: { q: n } }, h('sup', null, n), text.slice(start, cut)));
    last = cut;
    re.lastIndex = cut;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function transcript(group, question, focus = null) {
  if (group.part === 1) {
    return h('ol', { class: 't-script t-script-opts' }, question.options.map((o, i) => h('li', { class: LETTERS[i] === question.answer ? 'right' : null }, h('b', null, `(${LETTERS[i]})`), ' ', o)));
  }
  if (group.part === 2) {
    return h(
      'div',
      { class: 't-script' },
      h('p', { class: 't-line' }, h('b', { class: 't-who' }, 'Q'), h('span', null, question.prompt)),
      h('ol', { class: 't-script-opts' }, question.options.map((o, i) => h('li', { class: LETTERS[i] === question.answer ? 'right' : null }, h('b', null, `(${LETTERS[i]})`), ' ', o))),
    );
  }
  if (!group.transcript?.length) return null;
  return h(
    'div',
    { class: 't-script', lang: 'en' },
    group.transcript.map(turn => h('p', { class: 't-line' }, h('b', { class: 't-who' }, turn.who), h('span', null, lineParts(turn.text, focus)))),
  );
}

// Giải thích: chuỗi (đoạn cách nhau bằng dòng trống) hoặc { vi, why, trap, words: [[từ, nghĩa]] }
export function explanation(question) {
  const e = question.explain;
  if (!e) return null;
  if (typeof e === 'string') return h('div', { class: 't-explain-text' }, e.split(/\n{2,}/).map(p => h('p', null, p)));
  return h(
    'div',
    { class: 't-explain-text' },
    e.vi && h('p', { class: 't-vi' }, e.vi),
    e.why && h('p', null, h('strong', null, 'Vì sao đúng: '), e.why),
    e.trap && h('p', null, h('strong', null, 'Vì sao loại: '), e.trap),
    e.words?.length > 0 && h('ul', { class: 't-words' }, e.words.map(([w, m]) => h('li', null, h('b', { lang: 'en' }, w), ' ', m))),
  );
}

// Câu hỏi: số câu, đề (Part 1, 2 chỉ in khi đã lộ đáp án vì đề thật không in), 3–4 lựa chọn.
//   state: { chosen, reveal } · onChoose(letter) nếu còn chọn được
//   still: chỉ để xem (trang lời giải): lựa chọn là dòng chữ, không phải nút · tools: nút thêm ở đầu câu
export function questionBlock(test, q, question, { chosen = null, reveal = false, onChoose = null, flagged = false, onFlag = null, still = false, tools = null } = {}) {
  const part = question.part;
  const listenOnly = part <= 2; // Part 1, 2: câu và lựa chọn chỉ có trong audio
  const showText = !listenOnly || reveal;
  const head = h(
    'div',
    { class: 't-q-head' },
    h('span', { class: 't-q-no' }, q),
    h('p', { class: 't-q-prompt', lang: part >= 3 ? 'en' : null }, part >= 3 && part !== 6 ? question.prompt : listenOnly ? (reveal && part === 2 ? question.prompt : 'Nghe rồi chọn đáp án.') : 'Chọn từ / câu điền vào chỗ trống.'),
    onFlag && h('button', { class: `icon-btn t-flag${flagged ? ' on' : ''}`, type: 'button', 'aria-pressed': String(flagged), 'aria-label': `Đánh dấu xem lại câu ${q}`, title: 'Đánh dấu xem lại', onclick: onFlag }, icon(...ICON.flag)),
    tools,
  );
  const options = question.options.map((text, i) => {
    const L = LETTERS[i];
    const right = reveal && L === question.answer;
    const wrong = reveal && L === chosen && L !== question.answer;
    const look = `t-opt${chosen === L ? ' chosen' : ''}${right ? ' right' : ''}${wrong ? ' wrong' : ''}${showText ? '' : ' bare'}`;
    return h(
      still ? 'div' : 'button',
      still
        ? { class: `${look} still` }
        : {
            class: look,
            type: 'button',
            'aria-pressed': String(chosen === L),
            'aria-disabled': onChoose ? null : 'true',
            dataset: { letter: L },
            onclick: () => onChoose?.(L),
          },
      h('span', { class: 't-opt-letter' }, L),
      showText && h('span', { class: 't-opt-text', lang: 'en' }, text),
      right && h('span', { class: 't-mark ok' }, '✓ Đáp án'),
      wrong && h('span', { class: 't-mark ng' }, '✗ Bạn chọn'),
      still && chosen === L && L === question.answer && h('span', { class: 't-mark ok' }, '✓ Bạn chọn'),
    );
  });
  return h('section', { class: `t-q${listenOnly ? ' t-q-listen' : ''}`, id: still ? null : `q-${q}`, 'aria-label': `Câu ${q}` }, head, h(still ? 'ul' : 'div', still ? { class: 't-opts still', 'aria-label': `Lựa chọn câu ${q}` } : { class: `t-opts${showText ? '' : ' bare'}`, role: 'group', 'aria-label': `Lựa chọn câu ${q}` }, still ? options.map(o => h('li', null, o)) : options));
}
