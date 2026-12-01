// Sinh câu hỏi trắc nghiệm từ dữ liệu. Không đụng tới storage/DOM nên test được với rng cố định.
//
// Câu hỏi: { id, type, kind, prompt, hint, choices, answer, explain, tag, lesson?, promptLang?, choiceLang?, plain?, ref }  (plain: không hiện furigana)
//   type = phần của đề: 'vocab' | 'grammar' | 'kanji' | 'moji' | 'bunpou' | 'dokkai' | 'choukai' (bốn loại cuối là đề thi thử N5).   kind = dạng câu hỏi (xem KINDS).
//   ref  = nơi tra lại kiến thức liên quan khi giải thích: { patternId } | { wordId } | { word }.
// id ổn định để sổ lỗi sai và lịch sử đề dựng lại được câu hỏi:
//   'v:<id từ>' chọn nghĩa · 'w:<id từ>' chọn từ theo nghĩa · 'g:<id câu>' ngữ pháp · 'k:<từ>' đọc kanji · 'p:<từ>' chọn chữ Hán · 'h:<chữ>' Hán Việt → chữ · 'tk:<từ>' / 'tp:<từ>' đọc / chọn chữ của mục Kanji hay thi · 'kam:<từ>' / 'kaw:<từ>' katakana · 'j:<đề>:<mục>-<số>' đề thi thử N5 · 'x:<bài>:<dạng>:<mã>' bài tập của bài (js/exercises.js).

import { GRAMMAR } from '../data/lessons.js';
import { KANJI } from '../data/kanji-n5.js';
import { KANJI_NOTES, CONFUSABLE } from '../data/kanji-notes.js';
import { KATAKANA } from '../data/katakana-n5.js';
import { KANJI_THI } from '../data/kanji-thi.js';
import { toRomaji } from './romaji.js';
import { verbNote } from './verb-forms.js';
import { findMockQuestion } from './mock.js';
import { EX_KINDS, exerciseQuestion } from './exercises.js';

export const SECTIONS = {
  vocab: 'Từ vựng',
  grammar: 'Ngữ pháp',
  kanji: 'Kanji',
  moji: 'N5 · Chữ・Từ vựng',
  bunpou: 'N5 · Ngữ pháp',
  dokkai: 'N5 · Đọc hiểu',
  choukai: 'N5 · Nghe hiểu',
};

export const KINDS = {
  meaning: { section: 'vocab', label: 'Từ vựng: chọn nghĩa', short: 'Chọn nghĩa' },
  reading: { section: 'vocab', label: 'Từ vựng: chọn cách đọc', short: 'Chọn cách đọc' },
  word: { section: 'vocab', label: 'Từ vựng: chọn từ theo nghĩa', short: 'Chọn từ' },
  grammar: { section: 'grammar', label: 'Ngữ pháp: điền chỗ trống', short: 'Điền chỗ trống' },
  kanji: { section: 'kanji', label: 'Kanji: đọc từ', short: 'Đọc kanji' },
  kanjipick: { section: 'kanji', label: 'Kanji: chọn chữ Hán', short: 'Chọn chữ Hán' },
  kanjihv: { section: 'kanji', label: 'Kanji: Hán Việt → chữ', short: 'Hán Việt → chữ' },
  katameaning: { section: 'vocab', label: 'Katakana: chọn nghĩa', short: 'Katakana → nghĩa' },
  kataword: { section: 'vocab', label: 'Katakana: chọn từ theo nghĩa', short: 'Nghĩa → katakana' },
  // Bài tập của từng bài (js/exercises.js)
  ...Object.fromEntries(Object.entries(EX_KINDS).map(([k, v]) => [k, { section: v.section, label: v.label, short: v.short }])),
  // Đề thi thử N5 đầy đủ (js/mock.js)
  moji: { section: 'moji', label: 'Thi thử N5: 文字・語彙', short: '文字・語彙' },
  bunpou: { section: 'bunpou', label: 'Thi thử N5: 文法', short: '文法' },
  dokkai: { section: 'dokkai', label: 'Thi thử N5: 読解', short: '読解' },
  choukai: { section: 'choukai', label: 'Thi thử N5: 聴解', short: '聴解' },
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

// ---- Ngữ pháp ----
const grammarIndex = new Map(GRAMMAR.flatMap(p => p.quiz.map(qz => [qz.id, { qz, pattern: p }])));

export function grammarQuestion(quizId, rng) {
  const hit = grammarIndex.get(quizId);
  if (!hit) return null;
  const { qz, pattern } = hit;
  return {
    id: `g:${qz.id}`,
    type: 'grammar',
    kind: 'grammar',
    prompt: qz.q,
    hint: qz.hint,
    choices: shuffle(qz.choices, rng),
    answer: qz.answer,
    explain: qz.explain,
    tag: pattern.title,
    lesson: pattern.lesson,
    promptLang: 'ja',
    choiceLang: 'ja',
    ref: { patternId: pattern.id },
  };
}

export const findPattern = id => GRAMMAR.find(p => p.id === id);

// ---- Kanji: chọn cách đọc đúng của một từ ----
export const KANJI_WORDS = firstUnique(
  KANJI.flatMap(k => k.words.map(w => ({ ...w, kanji: k.char, group: k.group }))),
  w => w.word,
  Infinity,
);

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
    explain: `${kw.word} đọc là ${kw.kana}, nghĩa là "${kw.vi}".${verbNote(kw.word, kw.kana)}`,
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
    explain: `${kw.kana} (${kw.vi}) viết là ${kw.word}.${verbNote(kw.word, kw.kana)}`,
    tag: 'Kanji',
    plain: true,
    choiceLang: 'ja',
    ref: { word: kw.word },
  };
}

// ---- Kanji: Hán Việt + nghĩa → chọn đúng một chữ Hán; đáp án nhiễu ưu tiên chữ dễ nhầm (data/kanji-notes.js) ----
export const KANJI_BY_CHAR = new Map(KANJI.map(k => [k.char, k]));

// Các chữ dễ nhầm với một chữ (giống hình hoặc giống nghĩa), không lặp
export const confusablesOf = char => [...new Set(CONFUSABLE.filter(g => g.includes(char)).flatMap(g => g.filter(c => c !== char)))];

export function kanjiHvQuestion(k, rng) {
  const mates = confusablesOf(k.char);
  const sameGroup = KANJI.filter(x => x.group === k.group && x.char !== k.char && !mates.includes(x.char)).map(x => x.char);
  const rest = KANJI.filter(x => x.char !== k.char && !mates.includes(x.char) && x.group !== k.group).map(x => x.char);
  // Chữ dễ nhầm trước; thiếu thì lấy chữ cùng nhóm chủ đề, cuối cùng là chữ bất kỳ
  const wrong = [...shuffle(mates, rng), ...shuffle(sameGroup, rng), ...shuffle(rest, rng)].slice(0, 3);
  const note = KANJI_NOTES[k.char];
  const mateText = mates.length ? ` Dễ nhầm với ${mates.map(c => `${c} (${KANJI_BY_CHAR.get(c).hv}, ${KANJI_BY_CHAR.get(c).vi})`).join(', ')}.` : '';
  return {
    id: `h:${k.char}`,
    type: 'kanji',
    kind: 'kanjihv',
    prompt: `${k.vi} · ${k.hv}`,
    hint: 'Chọn chữ Hán đúng',
    choices: shuffle([k.char, ...wrong], rng),
    answer: k.char,
    explain: `${k.char} là ${k.hv}, nghĩa là "${k.vi}".${note?.[1] ? ` Cách nhớ: ${note[1]}` : ''}${mateText}`,
    tag: 'Kanji',
    plain: true,
    choiceLang: 'ja',
    ref: { char: k.char },
  };
}

// ---- Kanji hay thi (data/kanji-thi.js): hai chiều như Kanji, đáp án nhiễu ưu tiên từ cùng đuôi kana ----
// Từ kết thúc bằng kana (見る, 高い) mà đáp án nhiễu khác chữ cuối thì nhìn đuôi là đoán ra, nên xếp từ cùng chữ cuối lên trước.
export const THI_BY_WORD = new Map(KANJI_THI.map(w => [w.word, w]));
const tailOf = word => word.match(/[ぁ-ん]$/)?.[0] ?? '';

function thiDistractors(w, rng, score) {
  const others = shuffle(KANJI_THI.filter(x => x.word !== w.word && x.kana !== w.kana && x.vi !== w.vi), rng);
  return [...others].sort((a, b) => score(b) - score(a)).slice(0, 3);
}

const thiBase = w => ({ type: 'kanji', tag: 'Kanji hay thi', plain: true, choiceLang: 'ja', ref: { thi: w.word } });

export function thiReadingQuestion(w, rng) {
  const score = x => (tailOf(x.word) === tailOf(w.word) ? 3 : 0) + (x.group === w.group ? 1 : 0) - Math.abs(len(x.kana) - len(w.kana)) * 0.5;
  return {
    ...thiBase(w),
    id: `tk:${w.word}`,
    kind: 'kanji',
    prompt: w.word,
    promptLang: 'ja',
    hint: 'Chọn cách đọc đúng',
    choices: shuffle([w.kana, ...thiDistractors(w, rng, score).map(x => x.kana)], rng),
    answer: w.kana,
    explain: `${w.word} đọc là ${w.kana}, nghĩa là "${w.vi}".${verbNote(w.word, w.kana)}`,
  };
}

export function thiPickQuestion(w, rng) {
  const shares = x => [...x.word].some(c => /[一-鿿]/.test(c) && w.word.includes(c));
  const score = x => (shares(x) ? 2 : 0) + (tailOf(x.word) === tailOf(w.word) ? 2 : 0) + (x.group === w.group ? 1 : 0);
  return {
    ...thiBase(w),
    id: `tp:${w.word}`,
    kind: 'kanjipick',
    prompt: w.kana,
    promptLang: 'ja',
    hint: 'Chọn từ viết bằng kanji đúng',
    choices: shuffle([w.word, ...thiDistractors(w, rng, score).map(x => x.word)], rng),
    answer: w.word,
    explain: `${w.kana} (${w.vi}) viết là ${w.word}.${verbNote(w.word, w.kana)}`,
  };
}

// ---- Katakana hay gặp trong đề N5 (data/katakana-n5.js, 59 từ) ----
export const KATA_BY_KANA = new Map(KATAKANA.map(k => [k.kana, k]));

// Độ giống nhau của hai từ katakana: chữ chung, cùng nhóm chủ đề, độ dài gần nhau (để đáp án nhiễu dễ nhầm như アパート / デパート)
const kataLike = (a, b) => {
  const shared = [...new Set(a.kana)].filter(c => b.kana.includes(c)).length;
  return shared + (a.group === b.group ? 1 : 0) - Math.abs([...a.kana].length - [...b.kana].length) * 0.3;
};

function kataNote(k) {
  return `${k.kana} (đọc: ${toRomaji(k.kana)}) nghĩa là "${k.vi}" (từ gốc: ${k.en}).${k.note ? ` ${k.note}` : ''}`;
}

// Nhìn katakana, chọn nghĩa đúng
export function kataMeaningQuestion(k, rng) {
  const others = shuffle(KATAKANA.filter(x => x.kana !== k.kana && x.vi !== k.vi), rng);
  const wrong = firstUnique([...others].sort((a, b) => kataLike(k, b) - kataLike(k, a)), x => x.vi, 3).map(x => x.vi);
  return {
    id: `kam:${k.kana}`,
    type: 'vocab',
    kind: 'katameaning',
    prompt: k.kana,
    hint: 'Chọn nghĩa đúng',
    choices: shuffle([k.vi, ...wrong], rng),
    answer: k.vi,
    explain: kataNote(k),
    tag: 'Katakana',
    promptLang: 'ja',
    plain: true,
    ref: { kana: k.kana },
  };
}

// Nhìn nghĩa tiếng Việt, chọn đúng chữ katakana (đáp án nhiễu là từ giống hình hoặc cùng nhóm)
export function kataWordQuestion(k, rng) {
  const others = shuffle(KATAKANA.filter(x => x.kana !== k.kana), rng);
  const wrong = [...others].sort((a, b) => kataLike(k, b) - kataLike(k, a)).slice(0, 3).map(x => x.kana);
  return {
    id: `kaw:${k.kana}`,
    type: 'vocab',
    kind: 'kataword',
    prompt: k.vi,
    hint: 'Chọn từ katakana đúng',
    choices: shuffle([k.kana, ...wrong], rng),
    answer: k.kana,
    explain: kataNote(k),
    tag: 'Katakana',
    plain: true,
    choiceLang: 'ja',
    ref: { kana: k.kana },
  };
}

// ---- Từ vựng ----
// Đáp án nhiễu ưu tiên cùng bài để dễ nhầm hơn; loại các từ trùng nghĩa với đáp án.
function distractorWords(w, deck, rng, filter) {
  const others = deck.filter(x => x.id !== w.id && x.vi !== w.vi && filter(x));
  const same = shuffle(others.filter(x => x.lesson === w.lesson), rng);
  const rest = shuffle(others.filter(x => x.lesson !== w.lesson), rng);
  return [...same, ...rest];
}

// Chọn nghĩa đúng của từ. Bài học chỉ có kana nên từ đồng âm (はし: đũa / cầu) không hỏi được: trả về null.
export function vocabQuestion(w, deck, rng) {
  if (deck.some(x => x.id !== w.id && x.kana === w.kana)) return null;
  const wrong = firstUnique(distractorWords(w, deck, rng, () => true), x => x.vi, 3).map(x => x.vi);
  return {
    id: `v:${w.id}`,
    type: 'vocab',
    kind: 'meaning',
    prompt: w.word,
    hint: w.word === w.kana ? 'Chọn nghĩa đúng' : `Chọn nghĩa đúng (đọc: ${w.kana})`,
    choices: shuffle([w.vi, ...wrong], rng),
    answer: w.vi,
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
    prompt: w.vi,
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
  if (kind === 'g') return grammarQuestion(key, rng);
  if (kind === 'j') return findMockQuestion(id);
  if (kind === 'x') return exerciseQuestion(id, choices => shuffle(choices, rng));
  if (kind === 'kam' || kind === 'kaw') {
    const k = KATA_BY_KANA.get(key);
    if (!k) return null;
    return kind === 'kam' ? kataMeaningQuestion(k, rng) : kataWordQuestion(k, rng);
  }
  if (kind === 'h') {
    const k = KANJI_BY_CHAR.get(key);
    return k ? kanjiHvQuestion(k, rng) : null;
  }
  if (kind === 'tk' || kind === 'tp') {
    const w = THI_BY_WORD.get(key);
    if (!w) return null;
    return kind === 'tk' ? thiReadingQuestion(w, rng) : thiPickQuestion(w, rng);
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

// Giải thích vì sao một lựa chọn (đáp án nhiễu) thuộc về từ khác, để người học thấy mình nhầm với gì.
// words: mọi từ (kể cả từ gợi ý đang ẩn). Trả về null nếu không có gì để nói.
export function choiceNote(q, text, words) {
  const show = w => `${w.word}${w.word === w.kana ? '' : ` (${w.kana})`}`;
  if (q.kind === 'meaning') {
    const w = words.find(x => x.vi === text);
    return w ? `"${text}" là nghĩa của ${show(w)}.` : null;
  }
  if (q.kind === 'word') {
    const w = words.find(x => x.word === text);
    return w ? `${show(w)} nghĩa là "${w.vi}".` : null;
  }
  if (q.kind === 'kataword') {
    const k = KATA_BY_KANA.get(text);
    return k ? `${k.kana} (đọc: ${toRomaji(k.kana)}) nghĩa là "${k.vi}".` : null;
  }
  if (q.kind === 'katameaning') {
    const k = KATAKANA.find(x => x.vi === text);
    return k ? `"${text}" là nghĩa của ${k.kana} (đọc: ${toRomaji(k.kana)}).` : null;
  }
  if (q.kind === 'kanjihv') {
    const k = KANJI_BY_CHAR.get(text);
    return k ? `${k.char} là ${k.hv}, nghĩa là "${k.vi}".` : null;
  }
  const kanjiPool = q.ref?.thi ? KANJI_THI : KANJI_WORDS;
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
