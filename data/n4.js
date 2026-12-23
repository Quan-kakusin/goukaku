// Dữ liệu N4: 25 bài (Bài 26–50, Minna no Nihongo Sơ cấp 2) trong data/n4/bai-NN.js, mỗi file gồm từ vựng và kanji của bài.
// Kanji học theo bài là các chữ có trong từ vựng sách. data/n4/ngoai-bai.js giữ các chữ không có trong sách, chỉ để đề thi thử tra cứu
// (gắn furigana, giải thích chữ), không đưa vào phần học. Sửa hay thêm từ: sửa thẳng các file đó.
import bai26 from './n4/bai-26.js';
import bai27 from './n4/bai-27.js';
import bai28 from './n4/bai-28.js';
import bai29 from './n4/bai-29.js';
import bai30 from './n4/bai-30.js';
import bai31 from './n4/bai-31.js';
import bai32 from './n4/bai-32.js';
import bai33 from './n4/bai-33.js';
import bai34 from './n4/bai-34.js';
import bai35 from './n4/bai-35.js';
import bai36 from './n4/bai-36.js';
import bai37 from './n4/bai-37.js';
import bai38 from './n4/bai-38.js';
import bai39 from './n4/bai-39.js';
import bai40 from './n4/bai-40.js';
import bai41 from './n4/bai-41.js';
import bai42 from './n4/bai-42.js';
import bai43 from './n4/bai-43.js';
import bai44 from './n4/bai-44.js';
import bai45 from './n4/bai-45.js';
import bai46 from './n4/bai-46.js';
import bai47 from './n4/bai-47.js';
import bai48 from './n4/bai-48.js';
import bai49 from './n4/bai-49.js';
import bai50 from './n4/bai-50.js';
import ngoaiBai from './n4/ngoai-bai.js';

export const N4_FIRST_LESSON = 26;

// Loại từ để học riêng từng loại. Lấy loại đầu tiên ghi trong file ("Danh từ; Trạng từ" → danh từ).
export const POS = [
  ['noun', 'Danh từ'],
  ['v1', 'Động từ nhóm I'],
  ['v2', 'Động từ nhóm II・III'],
  ['suru', 'Danh động từ (する)'],
  ['adji', 'Tính từ い'],
  ['adjna', 'Tính từ な'],
  ['adv', 'Trạng từ・liên từ'],
  ['phrase', 'Cụm từ・thành ngữ'],
  ['other', 'Khác (hậu tố, trợ số từ…)'],
];
export const POS_LABEL = Object.fromEntries(POS);
export function posOf(type) {
  const t = String(type).split(';')[0].trim();
  if (t === 'Danh từ' || t === 'Đại từ' || t === 'Số từ') return 'noun';
  if (t === 'Động từ nhóm I') return 'v1';
  if (t === 'Động từ nhóm II' || t === 'Động từ nhóm III') return 'v2';
  if (t.startsWith('Danh động từ')) return 'suru';
  if (t === 'Tính từ い') return 'adji';
  if (t === 'Tính từ な') return 'adjna';
  if (t === 'Trạng từ' || t === 'Liên từ' || t === 'Thán từ') return 'adv';
  if (t.startsWith('Cụm')) return 'phrase';
  return 'other';
}
export const N4_LAST_LESSON = 50;

const FILES = [bai26, bai27, bai28, bai29, bai30, bai31, bai32, bai33, bai34, bai35, bai36, bai37, bai38, bai39, bai40, bai41, bai42, bai43, bai44, bai45, bai46, bai47, bai48, bai49, bai50];

// id từ vựng: n4:<chữ>; `word` là cách đọc (giống N5: chỉ hiện kana), chữ Hán nằm ở `kanji`.
// Cột thứ 7 (mã cũ) nếu có thì id là n4:<mã cũ>: từ đã đổi cách ghi (出す → 出します) vẫn giữ tiến độ đã học.
// kaiwa: hội thoại của bài ({ title, titleJa, checked, voice, lines: [[người nói, lời Việt, câu Nhật]], words: [chữ của từ trong mục 会話] });
// bunkei: mẫu câu [[câu Việt, câu Nhật]]; reibun: ví dụ, mỗi ví dụ là các lượt [[câu Việt, câu Nhật], ...]. Bản khách không có ba phần này.
export const N4_LESSONS = FILES.map((file, i) => {
  const n = N4_FIRST_LESSON + i;
  return {
    n,
    ...file.meta,
    ...(file.kaiwa && { title: file.kaiwa.title, kaiwa: file.kaiwa }),
    bunkei: file.bunkei ?? [],
    reibun: file.reibun ?? [],
    vocab: file.vocab.map(([word, reading, vi, ex = '', exVi = '', type = '', key = word]) => {
      // Một số từ có nhiều cách đọc ("ひらく; あく"): cách đọc đầu là chính, các cách còn lại nhận thêm khi gõ
      const [kana, ...alts] = reading.split(/\s*;\s*/);
      return { id: `n4:${key}`, lesson: n, word: kana, kanji: word, kana, ...(alts.length && { alts }), vi, ex, exVi, type, pos: posOf(type) };
    }),
  };
});
export const N4_VOCAB = N4_LESSONS.flatMap(l => l.vocab);

// Kanji N4: mỗi chữ thuộc bài đầu tiên có từ vựng chứa chữ đó (group = "Bài n"). Từ ví dụ: từ trong sách đứng trước, từ KOTOBA sau.
const kanjiRows = (rows, lesson) =>
  rows.map(([char, hv, vi, on, kun, words, parts, note]) => ({
    char, hv, vi, on, kun, lesson, group: lesson ? `Bài ${lesson}` : 'Ngoài bài', parts, note,
    words: words.map(([word, kana, wvi]) => ({ word, kana, vi: wvi })),
  }));
export const KANJI_N4 = FILES.flatMap((f, i) => kanjiRows(f.kanji, N4_FIRST_LESSON + i));
// Mọi kanji để đề thi thử tra furigana và giải thích chữ: chữ học theo bài và chữ không có trong sách (chữ sau không phải thẻ học)
export const KANJI_LOOKUP_N4 = [...KANJI_N4, ...kanjiRows(ngoaiBai.kanji, 0)];
export const KANJI_NOTES_N4 = Object.fromEntries(KANJI_N4.map(k => [k.char, [k.parts, k.note]]));
