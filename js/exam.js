// Luyện thi: chấm điểm, xếp loại và thống kê lịch sử làm đề. Hàm thuần (không đụng DOM/storage) nên test được.

import { PASS_SCORE } from './progress.js';

export const PASS_PERCENT = PASS_SCORE;
const SECONDS_PER_QUESTION = 45;

// Thời gian gợi ý khi làm lại một bộ câu theo giờ: 45 giây mỗi câu, làm tròn lên bội số của 5 phút
export const defaultMinutes = count => Math.max(5, Math.ceil((count * SECONDS_PER_QUESTION) / 60 / 5) * 5);

// Một câu trả lời → mục lưu trong lịch sử. chosen = null nghĩa là bỏ trống.
export const toItem = (q, chosen, flagged = false) => ({
  qid: q.id,
  kind: q.kind,
  section: q.type,
  lesson: q.lesson ?? 0,
  choices: q.choices,
  chosen,
  ok: chosen !== null && chosen === q.answer,
  flagged,
});

const group = (items, key) => {
  const out = {};
  for (const it of items) {
    const k = key(it);
    out[k] ??= { correct: 0, total: 0 };
    out[k].total += 1;
    if (it.ok) out[k].correct += 1;
  }
  return out;
};

export function gradeItems(items) {
  const total = items.length;
  const correct = items.filter(i => i.ok).length;
  const blank = items.filter(i => i.chosen === null).length;
  return {
    total,
    correct,
    blank,
    wrong: total - correct - blank,
    percent: total ? Math.round((100 * correct) / total) : 0,
    bySection: group(items, i => i.section),
    byKind: group(items, i => i.kind),
    byLesson: group(items.filter(i => i.lesson > 0), i => i.lesson),
  };
}

export function verdict(percent) {
  if (percent >= 90) return { key: 'excellent', label: 'Xuất sắc' };
  if (percent >= PASS_PERCENT) return { key: 'pass', label: 'Đạt' };
  if (percent >= 50) return { key: 'near', label: 'Gần đạt' };
  return { key: 'fail', label: 'Chưa đạt' };
}

export const pct = ({ correct, total }) => (total ? Math.round((100 * correct) / total) : 0);

// Một lần làm đề hoàn chỉnh để lưu vào lịch sử
export function makeEntry({ id, title, mode, items, seconds, limit, paper, at = Date.now() }) {
  return { id, at, title, mode, seconds, limit: limit ?? null, percent: gradeItems(items).percent, ...(paper && { paper }), items };
}

// Thống kê từ lịch sử: điểm trung bình, điểm theo phần, và những bài làm yếu nhất
export function historyStats(exams) {
  const items = exams.flatMap(e => e.items);
  const bySection = group(items, i => i.section);
  const byLesson = group(items.filter(i => i.lesson > 0), i => i.lesson);
  const weakLessons = Object.entries(byLesson)
    .map(([lesson, g]) => ({ lesson: Number(lesson), percent: pct(g), total: g.total }))
    .filter(l => l.total >= 4 && l.percent < 100)
    .sort((a, b) => a.percent - b.percent || b.total - a.total)
    .slice(0, 5);
  return {
    count: exams.length,
    questions: items.length,
    average: exams.length ? Math.round(exams.reduce((a, e) => a + e.percent, 0) / exams.length) : 0,
    best: exams.reduce((a, e) => Math.max(a, e.percent), 0),
    bySection: Object.fromEntries(Object.entries(bySection).map(([k, g]) => [k, pct(g)])),
    weakLessons,
  };
}

export function formatDuration(seconds) {
  const s = Math.max(0, Math.round(seconds));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

// Mô tả thời gian bằng chữ cho trình đọc màn hình: "12 phút 5 giây"
export function spokenDuration(seconds) {
  const s = Math.max(0, Math.round(seconds));
  const m = Math.floor(s / 60);
  return m ? `${m} phút ${s % 60} giây` : `${s} giây`;
}
