// Tiến độ ôn từ vựng: mỗi mục (một từ, một chữ Hán, một từ katakana) có mức nhớ 0..3 trong `state.memory`.
//   chưa có mục      → "Chưa học"
//   lv 0             → đã gặp nhưng chưa nhớ (vừa trả lời sai)
//   lv 1–2           → "Đang nhớ": mỗi lần nhớ đúng thêm 1 mức
//   lv 3 (MAX_LEVEL) → "Đã thuộc"
// Hàm thuần ở phần đầu (test được); recordReview là chỗ duy nhất ghi vào storage.

import { getState, save, MAX_LEVEL } from './storage.js';

export { MAX_LEVEL };
export const PASS_SCORE = 70; // điểm đề từ mức này trở lên là "đạt"

// Trả về bộ nhớ mới sau một lần trả lời, không sửa bộ cũ. Đúng: +1 mức. Sai: về 0 (nhưng nhớ là đã gặp).
export function applyReview(memory, id, correct, now = Date.now()) {
  const lv = memory[id]?.lv ?? 0;
  return { ...memory, [id]: { lv: correct ? Math.min(MAX_LEVEL, lv + 1) : 0, at: now } };
}

export const statusOf = (memory, id) => (!memory[id] ? 'new' : memory[id].lv >= MAX_LEVEL ? 'mastered' : 'learning');

// Đếm số mục theo trạng thái trong danh sách id
export function tally(memory, ids) {
  const out = { new: 0, learning: 0, mastered: 0, total: 0 };
  for (const id of ids) {
    out[statusOf(memory, id)] += 1;
    out.total += 1;
  }
  return out;
}

// Chọn `count` id nên ôn trước: mục vừa sai (lv 0) → đang nhớ, cũ nhất trước → chưa học → đã thuộc, cũ nhất trước.
// rng chỉ dùng để xáo nhóm "chưa học" cho khỏi luôn ra theo thứ tự sách.
export function pickReview(memory, ids, count, rng = Math.random) {
  const byAge = (a, b) => memory[a].at - memory[b].at;
  const missed = ids.filter(id => memory[id]?.lv === 0).sort(byAge);
  const learning = ids.filter(id => memory[id] && memory[id].lv > 0 && memory[id].lv < MAX_LEVEL).sort(byAge);
  const fresh = ids.filter(id => !memory[id]).map(id => [rng(), id]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const done = ids.filter(id => memory[id]?.lv >= MAX_LEVEL).sort(byAge);
  return [...missed, ...learning, ...fresh, ...done].slice(0, count);
}

export function recordReview(id, correct) {
  if (!id) return;
  const s = getState();
  s.memory = applyReview(s.memory, id, correct);
  save();
}

export const getMemory = () => getState().memory;
