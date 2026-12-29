// Điểm TOEIC ước tính: số câu đúng mỗi kỹ năng (0–100) đổi sang thang 5–495. ETS không công bố bảng đổi điểm của
// từng đề, nên đây là bảng gần đúng hay dùng khi luyện đề (nội suy tuyến tính giữa các mốc, làm tròn tới 5).
// Hàm thuần, không đụng DOM.
import { sectionOf, partOf } from './parts.js';

const TABLE = {
  lc: [[0, 5], [5, 10], [10, 35], [15, 60], [20, 85], [25, 110], [30, 135], [35, 160], [40, 185], [45, 210], [50, 235], [55, 260], [60, 285], [65, 310], [70, 340], [75, 370], [80, 400], [85, 435], [90, 470], [93, 490], [95, 495], [100, 495]],
  rc: [[0, 5], [5, 10], [10, 25], [15, 45], [20, 65], [25, 85], [30, 105], [35, 130], [40, 155], [45, 180], [50, 205], [55, 230], [60, 255], [65, 285], [70, 315], [75, 345], [80, 375], [85, 405], [90, 435], [95, 465], [98, 485], [100, 495]],
};

export function scaled(section, raw) {
  const rows = TABLE[section];
  const r = Math.max(0, Math.min(100, Math.round(raw)));
  for (let i = 1; i < rows.length; i += 1) {
    const [x1, y1] = rows[i];
    if (r <= x1) {
      const [x0, y0] = rows[i - 1];
      const y = y0 + ((y1 - y0) * (r - x0)) / (x1 - x0);
      return Math.round(y / 5) * 5;
    }
  }
  return 495;
}

// items: [{ q, ok }] của một lần làm. Chỉ chấm điểm thang 990 khi làm đủ cả kỹ năng (100 câu).
export function scoreOf(items) {
  const raw = { lc: 0, rc: 0 };
  const count = { lc: 0, rc: 0 };
  const parts = {};
  for (const { q, ok, chosen } of items) {
    const s = sectionOf(q);
    count[s] += 1;
    if (ok) raw[s] += 1;
    const p = (parts[partOf(q)] ??= { total: 0, correct: 0, blank: 0 });
    p.total += 1;
    if (ok) p.correct += 1;
    if (!chosen) p.blank += 1;
  }
  const lc = count.lc === 100 ? scaled('lc', raw.lc) : null;
  const rc = count.rc === 100 ? scaled('rc', raw.rc) : null;
  return { raw, count, parts, lc, rc, total: lc !== null && rc !== null ? lc + rc : null };
}

// Điểm dự đoán từ tỉ lệ đúng khi chưa làm đủ cả đề (luyện theo Part): quy tỉ lệ ra 100 câu rồi đổi
export function estimate(correct, total, section) {
  if (!total) return null;
  return scaled(section, (100 * correct) / total);
}

// Mức điểm và lời nhắn ngắn cho trang kết quả
export function band(total) {
  if (total >= 860) return 'Rất tốt: mức thành thạo, đủ cho hầu hết yêu cầu công việc.';
  if (total >= 730) return 'Khá: giao tiếp công việc ổn, luyện thêm Part 7 và bẫy Part 2 để lên 800+.';
  if (total >= 600) return 'Trung bình khá: nắm cơ bản, cần tăng tốc đọc và vốn từ.';
  if (total >= 450) return 'Đang lên: tập trung Part 1, 2, 5 để chắc điểm dễ.';
  return 'Mới bắt đầu: luyện từng Part, xem kỹ lời giải và từ vựng.';
}
