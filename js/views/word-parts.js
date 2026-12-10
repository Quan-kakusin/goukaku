// Mảnh hiển thị dùng chung cho thẻ lật, trắc nghiệm và gõ romaji: danh sách ý nghĩa, câu ví dụ có tô từ đang học, hộp đáp án.

import { h, speakButton } from '../ui.js';
import { splitMeaning, findInSentence, withoutJapanese } from '../meaning.js';

// hideJa: đề bài của màn gõ, giấu phần tiếng Nhật trong nghĩa
export function senseList(vi, { hideJa = false } = {}) {
  const senses = hideJa ? withoutJapanese(splitMeaning(vi)) : splitMeaning(vi);
  return h(
    'ol',
    { class: senses.length > 1 ? 'fc-senses' : 'fc-senses one' },
    ...senses.map(x => h('li', null, h('span', { class: 'fc-sense' }, x.text), x.note && h('small', null, x.note), x.usages.length > 0 && h('span', { class: 'fc-usage', lang: 'ja' }, ...x.usages.map(u => h('span', null, u))))),
  );
}

export function exampleLine(sentence, forms) {
  const [before, hit, after] = findInSentence(sentence, forms);
  return h('p', { class: 'fc-ex', lang: 'ja' }, before, hit && h('mark', null, hit), after);
}

// Hộp đáp án: dải đầu (head), rồi từ + nghĩa, rồi câu ví dụ hoặc mẹo nhớ. info từ studyInfo(); không có thì in đoạn plain.
export function answerBox({ ok, head, info, plain }) {
  const box = (...kids) => h('div', { class: `answer-box ${ok ? 'ok' : 'ng'}` }, h('p', { class: 'answer-head' }, ...head), ...kids);
  if (!info) return box(h('p', { class: 'answer-plain' }, plain));
  const read = info.kana && h('span', { class: 'answer-read' }, info.kana !== info.written && h('span', { class: 'answer-kana', lang: 'ja' }, info.kana), info.romaji && h('span', { class: 'answer-romaji' }, info.romaji), speakButton(info.kana));
  const more = info.ex
    ? h('div', { class: 'answer-more' }, exampleLine(info.ex, info.forms), h('p', { class: 'answer-vi' }, speakButton(info.ex), h('span', null, info.exVi)))
    : (info.hv || info.note) && h('div', { class: 'answer-more' }, h('p', { class: 'answer-hv' }, info.hv), info.note && h('p', { class: 'answer-note' }, info.note));
  return box(h('div', { class: 'answer-body' }, h('div', { class: 'answer-word' }, read, h('strong', { lang: 'ja' }, info.written)), h('div', { class: 'answer-mean' }, senseList(info.vi))), more);
}
