// Bộ từ vựng N4: Bài 26–50, mỗi bài gồm từ vựng và kanji của bài đó (kanji nằm ở bài đầu tiên có từ chứa chữ đó;
// kanji chưa gặp trong từ vựng nằm ở nhóm "Ngoài bài").
//
// Thẻ: { id, deck ('vocab' | 'kanji'), group (nhãn nhóm), word (chữ hiện ở mặt Nhật), kana (cách đọc), vi, ...phần riêng }
//   vocab: lesson, kanji (chữ Hán gốc), ex, exVi, type, pos (loại từ, xem POS trong data/n4.js)   · kanji: char, hv, on, kun, words, parts, note
// Hàm thuần (đọc dữ liệu có sẵn, không đụng DOM); chỉ getDeck() mới đọc từ riêng của người dùng.

import { N4_LESSONS, KANJI_N4, POS, POS_LABEL } from '../data/n4.js';
import { getDeck, getAllWords } from './deck.js';
import { pickReview, getMemory } from './progress.js';
import { mainReading } from './furigana.js';
import { KANJI_WORDS, pickN } from './questions.js';
import { kanjiSet, vocabSet, clampCount } from './quiz-set.js';

export { POS, POS_LABEL };

const kanjiCard = k => ({
  id: `kj:${k.char}`, deck: 'kanji', group: k.group, word: k.char, kana: mainReading(k) || k.words[0]?.kana || k.char, vi: k.vi,
  char: k.char, hv: k.hv, on: k.on, kun: k.kun, words: k.words, parts: k.parts ?? '', note: k.note ?? '',
});
const vocabCard = w => ({ ...w, deck: 'vocab', group: w.lesson ? `Bài ${w.lesson}` : 'Từ của bạn' });
const withIds = (id, label, cards) => ({ id, label, cards, ids: cards.map(c => c.id) });

// Loại mục trong bộ từ, dùng cho bộ lọc "Học" và dòng tiến độ ở trang chủ
const KINDS = { vocab: 'Từ vựng', kanji: 'Kanji' };
export const KIND_LABELS = KINDS;

// ---------- N4: Bài 26–50 ----------
function n4Groups() {
  const words = getDeck();
  const groups = N4_LESSONS.map(l => {
    const vocab = words.filter(w => w.lesson === l.n).map(vocabCard); // giữ cả từ đồng âm (khác chữ, cùng cách đọc)
    const kanji = KANJI_N4.filter(k => k.lesson === l.n).map(kanjiCard);
    return { ...withIds(String(l.n), String(l.n), [...vocab, ...kanji]), title: l.title, name: `Bài ${l.n}`, kaiwa: Boolean(l.kaiwa) };
  });
  const own = words.filter(w => !w.lesson);
  if (own.length) groups.push({ ...withIds('0', '+', own.map(vocabCard)), title: 'Từ bạn tự thêm', name: 'Từ của bạn' });
  const rest = KANJI_N4.filter(k => !k.lesson).map(kanjiCard);
  if (rest.length) groups.push({ ...withIds('x', 'Ngoài', rest), title: 'Kanji chưa gặp trong từ vựng N4', name: 'Ngoài bài' });
  return groups;
}

// Thẻ của các nhóm đã chọn, bỏ trùng (cùng từ cùng cách đọc)
function n4Cards(groupIds) {
  const seen = new Set();
  const out = [];
  for (const g of n4Groups().filter(x => groupIds.includes(x.id))) {
    for (const c of g.cards) {
      const key = c.deck === 'vocab' ? `v|${c.kanji ?? c.word}|${c.kana}` : c.id;
      if (!seen.has(key)) { seen.add(key); out.push(c); }
    }
  }
  return out;
}

const splitByKind = cards => {
  const m = new Map();
  for (const c of cards) m.set(c.deck, [...(m.get(c.deck) ?? []), c]);
  return m;
};

const quizParts = {
  vocab: (cards, { count, dir = 'mix', rng }) => vocabSet(pickN(cards, clampCount(count, cards.length), rng), getAllWords(), dir, rng),
  kanji: (cards, { count, rng }) => kanjiSet(count, rng, KANJI_N4.filter(k => cards.some(c => c.char === k.char))),
};

const N4_DECK = {
  id: 'vocab4',
  level: 'n4',
  title: 'Từ vựng theo bài',
  desc: 'Mỗi bài (26–50) gồm từ vựng và kanji của bài đó. Chọn một bài, vài bài hoặc tất cả, hoặc học riêng từ vựng hay kanji.',
  unit: 'mục',
  groupWord: 'Bài',
  custom: true, // cho thêm từ của riêng bạn
  groups: n4Groups,
  cards: n4Cards,
  // Trắc nghiệm trộn từ vựng và kanji theo tỉ lệ số mục mỗi loại
  quiz(cards, { count, rng = Math.random }) {
    const parts = splitByKind(cards);
    const want = count === 'all' ? cards.length : clampCount(count, cards.length);
    const qs = [];
    for (const [kind, list] of parts) qs.push(...quizParts[kind](list, { count: Math.ceil((want * list.length) / cards.length), rng }));
    return pickN(qs, Math.min(want, qs.length), rng);
  },
  // Gõ: từ vựng nhìn nghĩa gõ từ; kanji nhìn chữ Hán gõ cách đọc (kj: true)
  typingItems(cards) {
    const parts = splitByKind(cards);
    const chars = (parts.get('kanji') ?? []).map(c => c.char);
    return [
      ...(parts.get('vocab') ?? []),
      ...KANJI_WORDS.filter(w => chars.includes(w.kanji)).map(w => ({ id: `kj:${w.kanji}`, word: w.word, kana: w.kana, vi: w.vi, kj: true })),
    ];
  },
};

export const DECKS = [N4_DECK];
export const decksFor = level => DECKS.filter(d => d.level === level);
export const deckOfLevel = level => decksFor(level)[0];

// Tên các bài đang chọn, gộp số liền nhau: 26, 27, 28, 30 → "Bài 26–28, 30". Nhóm không đánh số (Ngoài bài) ghi tên.
export function selectionName(sel) {
  if (!sel.length) return 'Cả bộ';
  const runs = [];
  for (const n of sel.map(g => Number(g.label)).filter(Number.isInteger).sort((a, b) => a - b)) {
    const last = runs.at(-1);
    if (last && n === last[1] + 1) last[1] = n;
    else runs.push([n, n]);
  }
  const lessons = runs.map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(', ');
  return [lessons && `Bài ${lessons}`, ...sel.filter(g => !Number.isInteger(Number(g.label))).map(g => g.name ?? g.label)].filter(Boolean).join(' · ');
}

// Mọi id mục của một bộ (dùng để đếm tiến độ)
export const allIds = deck => [...new Set(deck.groups().flatMap(g => g.ids))];

// Tiến độ theo loại (từ vựng, kanji) của bộ từ một cấp, để trang chủ hiện từng dòng
export function kindIds(level) {
  const byKind = new Map();
  for (const g of deckOfLevel(level).groups()) for (const c of g.cards) byKind.set(c.deck, [...(byKind.get(c.deck) ?? []), c.id]);
  return Object.keys(KINDS).filter(k => byKind.has(k)).map(k => ({ kind: k, label: KINDS[k], ids: [...new Set(byKind.get(k))] }));
}

// Câu trắc nghiệm → id mục từ đang được ôn, để ghi tiến độ. Câu của đề thi thử (ref.mock) không thuộc bộ từ nào: trả về null.
export function memoryIdOfQuestion(q) {
  if (!q || String(q.id).startsWith('j:')) return null;
  const r = q.ref ?? {};
  if (r.wordId) return r.wordId;
  if (r.char) return `kj:${r.char}`;
  if (r.word) {
    const kw = KANJI_WORDS.find(w => w.word === r.word);
    return kw ? `kj:${kw.kanji}` : null;
  }
  return null;
}

// Ôn nhanh: chọn `count` mục nên ôn trước (vừa sai → đang nhớ → chưa học), trả về thẻ để lật.
export function reviewCards(count = 10, rng = Math.random, level = 'n4') {
  const byId = new Map();
  for (const g of deckOfLevel(level).groups()) for (const c of g.cards) byId.set(c.id, c);
  return pickReview(getMemory(), [...byId.keys()], count, rng).map(id => byId.get(id));
}
