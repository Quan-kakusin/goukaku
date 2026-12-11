// Ôn lại câu sai ngay trong lượt học: câu sai quay lại sau vài câu khác, gõ sai thì được gợi ý. Hàm thuần, không đụng DOM.

export const GAP = 3; // làm 3 câu khác rồi câu sai mới quay lại, để phải tự nhớ ra chứ không chép lại ngay

// Chèn item vào hàng chờ sao cho sau vị trí `at` còn `gap` mục khác đứng trước nó (hết mục thì xuống cuối)
export function requeue(queue, at, item, gap = GAP) {
  const to = Math.min(queue.length, at + 1 + gap);
  return [...queue.slice(0, to), item, ...queue.slice(to)];
}

// Câu sai đã đến lượt: đủ số câu đã làm (`due`), hoặc không còn câu mới (`last`)
export const dueRetry = (pending, steps, last = false) => pending.find(p => last || p.due <= steps) ?? null;

// Gợi ý khi gõ sai lần đầu: chữ đầu tiên và số chữ, vd もうしこむ → "も ＿ ＿ ＿ ＿"
const KEEP = /[\s〜～~・。、…()（）]/;
export function kanaHint(kana) {
  const chars = [...kana];
  const first = chars.findIndex(c => !KEEP.test(c));
  return chars.map((c, i) => (i === first || KEEP.test(c) ? c : '＿')).join(' ');
}
