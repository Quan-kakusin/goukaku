// Sinh câu hỏi trắc nghiệm từ dữ liệu. Không đụng tới storage/DOM nên test được với rng cố định.
//
// Câu hỏi: { id, type, kind, prompt, hint, choices, answer, explain, tag, lesson?, promptLang?, choiceLang?, plain?, ref }  (plain: không hiện furigana)
//   type = phần của đề: 'vocab' | 'kanji' | 'moji' | 'bunpou' | 'dokkai' | 'choukai' (bốn loại cuối là đề thi thử N5).   kind = dạng câu hỏi (xem KINDS).
//   ref  = nơi tra lại kiến thức liên quan khi giải thích: { wordId } | { word } | { thi } | { kana } | { char }.
// id ổn định để sổ lỗi sai và lịch sử đề dựng lại được câu hỏi:
//   'v:<id từ>' chọn nghĩa · 'w:<id từ>' chọn từ theo nghĩa · 'k:<từ>' đọc kanji · 'p:<từ>' chọn chữ Hán · 'h:<chữ>' Hán Việt → chữ · 'tk:<từ>' / 'tp:<từ>' đọc / chọn chữ của mục Kanji hay thi · 'kam:<từ>' / 'kaw:<từ>' katakana · 'j:<đề>:<mục>-<số>' đề thi thử N5.

import { KANJI_N4 as KANJI, KANJI_LOOKUP_N4, KANJI_NOTES_N4 as KANJI_NOTES } from '../data/n4.js';
import { findMockQuestion } from './mock.js';
import { askedMeaning } from './meaning.js';

export const SECTIONS = {
  vocab: 'Từ vựng',
  kanji: 'Kanji',
  moji: 'N4 · Chữ・Từ vựng',
  bunpou: 'N4 · Ngữ pháp',
  dokkai: 'N4 · Đọc hiểu',
  choukai: 'N4 · Nghe hiểu',
};

export const KINDS = {
  meaning: { section: 'vocab', label: 'Từ vựng: chọn nghĩa', short: 'Chọn nghĩa' },
  reading: { section: 'vocab', label: 'Từ vựng: chọn cách đọc', short: 'Chọn cách đọc' },
  word: { section: 'vocab', label: 'Từ vựng: chọn từ theo nghĩa', short: 'Chọn từ' },
  kanji: { section: 'kanji', label: 'Kanji: đọc từ', short: 'Đọc kanji' },
  kanjipick: { section: 'kanji', label: 'Kanji: chọn chữ Hán', short: 'Chọn chữ Hán' },
  kanjihv: { section: 'kanji', label: 'Kanji: Hán Việt → chữ', short: 'Hán Việt → chữ' },
  // Đề thi thử N5 đầy đủ (js/mock.js)
  moji: { section: 'moji', label: 'Thi thử N4: 文字・語彙', short: '文字・語彙' },
  bunpou: { section: 'bunpou', label: 'Thi thử N4: 文法', short: '文法' },
  dokkai: { section: 'dokkai', label: 'Thi thử N4: 読解', short: '読解' },
  choukai: { section: 'choukai', label: 'Thi thử N4: 聴解', short: '聴解' },
};

export const TYPE_LABEL = SECTIONS;

export function shuffle(arr, rng = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const pickN = (arr, n, rng) => shuffle(arr, rng).slice(0, n);

const firstUnique = (items, key, n) => {
  const seen = new Set();
  const out = [];
  for (const it of items) {
    if (seen.has(key(it))) continue;
    seen.add(key(it));
    out.push(it);
    if (out.length === n) break;
  }
  return out;
};

const len = s => [...s].length;

// ---- Kanji: chọn cách đọc đúng của một từ ----
const wordsOf = list => firstUnique(
  list.flatMap(k => k.words.map(w => ({ ...w, kanji: k.char, group: k.group }))),
  w => w.word,
  Infinity,
);
export const KANJI_WORDS = wordsOf(KANJI);
// Từ ví dụ của mọi kanji, kể cả chữ không có trong sách: chỉ để giải thích câu trong đề thi thử
export const LOOKUP_WORDS = wordsOf(KANJI_LOOKUP_N4);

export function kanjiQuestion(kw, rng) {
  const n = len(kw.kana);
  const pool = shuffle(KANJI_WORDS.filter(x => x.kana !== kw.kana), rng);
  // Ưu tiên cách đọc có độ dài gần đáp án để các lựa chọn dễ nhầm
  const near = pool.filter(x => Math.abs(len(x.kana) - n) <= 1);
  const wrong = firstUnique([...near, ...pool], x => x.kana, 3).map(x => x.kana);
  return {
    id: `k:${kw.word}`,
    type: 'kanji',
    kind: 'kanji',
    prompt: kw.word,
    hint: 'Chọn cách đọc đúng',
    choices: shuffle([kw.kana, ...wrong], rng),
    answer: kw.kana,
    explain: `${kw.word} đọc là ${kw.kana}, nghĩa là "${kw.vi}".`,
    tag: 'Kanji',
    plain: true, // furigana trên chữ Hán chính là đáp án nên không hiện
    promptLang: 'ja',
    choiceLang: 'ja',
    ref: { word: kw.word },
  };
}

// ---- Kanji: cách đọc → chọn đúng từ viết bằng kanji (luyện nhận mặt chữ). Câu hỏi chỉ có tiếng Nhật, nghĩa tiếng Việt nằm ở giải thích ----
// Đáp án nhiễu ưu tiên từ có chung chữ Hán hoặc cùng nhóm (日曜日 / 月曜日 / 火曜日), loại từ trùng cách đọc hoặc nghĩa.
export function kanjiPickQuestion(kw, rng) {
  const others = shuffle(KANJI_WORDS.filter(x => x.word !== kw.word && x.kana !== kw.kana && x.vi !== kw.vi), rng);
  const shares = x => [...x.word].some(c => /[一-鿿]/.test(c) && kw.word.includes(c));
  const score = x => (shares(x) ? 2 : 0) + (x.group === kw.group ? 1 : 0);
  const wrong = firstUnique([...others].sort((a, b) => score(b) - score(a)), x => x.word, 3);
  return {
    id: `p:${kw.word}`,
    type: 'kanji',
    kind: 'kanjipick',
    prompt: kw.kana,
    promptLang: 'ja',
    hint: 'Chọn từ viết bằng kanji đúng',
    choices: shuffle([kw.word, ...wrong.map(x => x.word)], rng),
    answer: kw.word,
    explain: `${kw.kana} (${kw.vi}) viết là ${kw.word}.`,
    tag: 'Kanji',
    plain: true,
    choiceLang: 'ja',
    ref: { word: kw.word },
  };
}

// ---- Kanji: Hán Việt + nghĩa → chọn đúng một chữ Hán; đáp án nhiễu ưu tiên chữ cùng nhóm bài ----
export const KANJI_BY_CHAR = new Map(KANJI.map(k => [k.char, k]));


export function kanjiHvQuestion(k, rng) {
  const sameGroup = KANJI.filter(x => x.group === k.group && x.char !== k.char).map(x => x.char);
  const rest = KANJI.filter(x => x.char !== k.char && x.group !== k.group).map(x => x.char);
  // Ưu tiên chữ cùng bài, thiếu thì lấy chữ bất kỳ
  const wrong = [...shuffle(sameGroup, rng), ...shuffle(rest, rng)].slice(0, 3);
  const note = KANJI_NOTES[k.char];
  return {
    id: `h:${k.char}`,
    type: 'kanji',
    kind: 'kanjihv',
    prompt: `${k.vi} · ${k.hv}`,
    hint: 'Chọn chữ Hán đúng',
    choices: shuffle([k.char, ...wrong], rng),
    answer: k.char,
    explain: `${k.char} là ${k.hv}, nghĩa là "${k.vi}".${note?.[1] ? ` Cách nhớ: ${note[1]}` : ''}`,
    tag: 'Kanji',
    plain: true,
    choiceLang: 'ja',
    ref: { char: k.char },
  };
}

// ---- Từ vựng ----
// Đáp án nhiễu ưu tiên cùng bài để dễ nhầm hơn; loại các từ trùng nghĩa với đáp án.
function distractorWords(w, deck, rng, filter) {
  const asked = askedMeaning(w.vi);
  const others = deck.filter(x => x.id !== w.id && askedMeaning(x.vi) !== asked && filter(x));
  const same = shuffle(others.filter(x => x.lesson === w.lesson), rng);
  const rest = shuffle(others.filter(x => x.lesson !== w.lesson), rng);
  return [...same, ...rest];
}

// Chọn nghĩa đúng của từ. Bài học chỉ có kana nên từ đồng âm (はし: đũa / cầu) không hỏi được: trả về null.
// Cùng một từ (cùng chữ, cùng cách đọc) sách liệt kê lại ở bài khác thì không phải đồng âm, vẫn hỏi được.
export const homophone = (w, deck) => deck.some(x => x.id !== w.id && x.kana === w.kana && (x.kanji ?? x.word) !== (w.kanji ?? w.word));
export function vocabQuestion(w, deck, rng) {
  if (homophone(w, deck)) return null;
  // nghĩa trong lựa chọn bỏ phần cách dùng tiếng Nhật (nó chứa đúng từ đang hỏi); đáp án nhiễu không lấy chính từ đó ở bài khác
  const meaning = askedMeaning(w.vi);
  const wrong = firstUnique(distractorWords(w, deck, rng, x => x.kana !== w.kana), x => askedMeaning(x.vi), 3).map(x => askedMeaning(x.vi));
  return {
    id: `v:${w.id}`,
    type: 'vocab',
    kind: 'meaning',
    prompt: w.word,
    hint: w.word === w.kana ? 'Chọn nghĩa đúng' : `Chọn nghĩa đúng (đọc: ${w.kana})`,
    choices: shuffle([meaning, ...wrong], rng),
    answer: meaning,
    explain: `${w.word} (${w.kana}) nghĩa là "${w.vi}".${w.ex ? ` Ví dụ: ${w.ex} (${w.exVi})` : ''}`,
    tag: 'Từ vựng',
    lesson: w.lesson || undefined,
    promptLang: 'ja',
    ref: { wordId: w.id },
  };
}

// Chọn từ tiếng Nhật đúng theo nghĩa tiếng Việt
export function wordQuestion(w, deck, rng) {
  const wrong = firstUnique(distractorWords(w, deck, rng, x => x.word !== w.word), x => x.word, 3).map(x => x.word);
  if (wrong.length < 3) return null;
  return {
    id: `w:${w.id}`,
    type: 'vocab',
    kind: 'word',
    prompt: askedMeaning(w.vi),
    hint: 'Chọn từ tiếng Nhật đúng',
    choices: shuffle([w.word, ...wrong], rng),
    answer: w.word,
    explain: `"${w.vi}" là ${w.word}${w.word === w.kana ? '' : ` (${w.kana})`}.`,
    tag: 'Chọn từ',
    lesson: w.lesson || undefined,
    choiceLang: 'ja',
    ref: { wordId: w.id },
  };
}

// Dựng lại câu hỏi từ id lưu trong sổ lỗi / lịch sử đề. Trả về null nếu dữ liệu nguồn không còn (vd từ riêng đã xóa).
export function resolveQuestion(id, { deck = [], rng } = {}) {
  const sep = id.indexOf(':');
  const kind = id.slice(0, sep);
  const key = id.slice(sep + 1);
  if (kind === 'j') return findMockQuestion(id);
  if (kind === 'h') {
    const k = KANJI_BY_CHAR.get(key);
    return k ? kanjiHvQuestion(k, rng) : null;
  }
  if (kind === 'k' || kind === 'p') {
    const kw = KANJI_WORDS.find(x => x.word === key);
    if (!kw) return null;
    return kind === 'k' ? kanjiQuestion(kw, rng) : kanjiPickQuestion(kw, rng);
  }
  const w = deck.find(x => x.id === key);
  if (!w) return null;
  if (kind === 'v') return vocabQuestion(w, deck, rng);
  if (kind === 'w') return wordQuestion(w, deck, rng);
  return null;
}

// Lựa chọn này có phải đáp án đúng không. Lịch sử đề cũ lưu nghĩa còn kèm cách dùng tiếng Nhật nên so theo nghĩa đã lược.
export const isAnswerChoice = (q, c) => c === q.answer || (q.kind === 'meaning' && askedMeaning(c) === q.answer);

// Giải thích vì sao một lựa chọn (đáp án nhiễu) thuộc về từ khác, để người học thấy mình nhầm với gì.
// words: mọi từ (kể cả từ gợi ý đang ẩn). Trả về null nếu không có gì để nói.
export function choiceNote(q, text, words) {
  const show = w => `${w.word}${w.word === w.kana ? '' : ` (${w.kana})`}`;
  if (q.kind === 'meaning') {
    const w = words.find(x => askedMeaning(x.vi) === askedMeaning(text));
    return w ? `"${text}" là nghĩa của ${show(w)}.` : null;
  }
  if (q.kind === 'word') {
    const w = words.find(x => x.word === text);
    return w ? `${show(w)} nghĩa là "${w.vi}".` : null;
  }
  if (q.kind === 'kanjihv') {
    const k = KANJI_BY_CHAR.get(text);
    return k ? `${k.char} là ${k.hv}, nghĩa là "${k.vi}".` : null;
  }
  const kanjiPool = LOOKUP_WORDS;
  if (q.kind === 'kanjipick') {
    const kw = kanjiPool.find(x => x.word === text);
    return kw ? `${kw.word} đọc là ${kw.kana}, nghĩa là "${kw.vi}".` : null;
  }
  if (q.kind === 'kanji') {
    const kw = kanjiPool.find(x => x.kana === text);
    return kw ? `${text} là cách đọc của ${kw.word}, nghĩa là "${kw.vi}".` : null;
  }
  return null;
}
