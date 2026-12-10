// Chọn từ để học (thẻ lật, gõ romaji) và chấm điểm. Hàm thuần, không đụng DOM/storage. Mức nhớ từng mục nằm ở progress.js.

import { shuffle } from './questions.js';
import { matchesWord } from './romaji.js';

// Chọn từ để luyện: lọc theo bài, bỏ từ trùng cách đọc (gõ romaji sẽ không phân biệt được), xáo trộn rồi lấy `count` từ
// shuffle=false: giữ thứ tự trong sách (theo bài, theo thứ tự từ trong bài). Từ riêng của người dùng (lesson 0) luôn được giữ.
export function pickWords({ deck, lessons, count, rng, shuffle: mix = true }) {
  const inScope = new Set(lessons);
  const seen = new Set();
  const pool = deck.filter(w => {
    if (!inScope.has(w.lesson) || seen.has(w.kana)) return false;
    seen.add(w.kana);
    return true;
  });
  const ordered = mix ? shuffle(pool, rng) : pool;
  return count === 'all' ? ordered : ordered.slice(0, Number(count));
}

export const poolSize = (deck, lessons) => pickWords({ deck, lessons, count: 'all', rng: () => 0 }).length;

// ---- Thẻ flash: mỗi thẻ "nhớ" hoặc "chưa nhớ" ----
export function scoreFlash(results) {
  const total = results.length;
  const known = results.filter(r => r.known).length;
  return { total, known, unknown: total - known, percent: total ? Math.round((100 * known) / total) : 0 };
}

// ---- Gõ romaji ----
// outcome: 'first' (đúng ngay lần đầu) · 'retry' (đúng sau khi gõ lại) · 'skipped' (bỏ qua) · 'revealed' (xem đáp án)
export const POINTS = { first: 1, retry: 0.5, skipped: 0, revealed: 0 };

export const isCorrect = (input, word) => matchesWord(input, word);

export function scoreTyping(results) {
  const total = results.length;
  const count = o => results.filter(r => r.outcome === o).length;
  const points = results.reduce((a, r) => a + POINTS[r.outcome], 0);
  return {
    total,
    first: count('first'),
    retry: count('retry'),
    skipped: count('skipped'),
    revealed: count('revealed'),
    points,
    percent: total ? Math.round((100 * points) / total) : 0,
  };
}
