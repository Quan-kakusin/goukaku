// Cấu trúc đề TOEIC Listening & Reading: 7 phần, 200 câu. Hàm thuần, không đụng DOM.

export const PARTS = [
  { n: 1, section: 'lc', name: 'Mô tả tranh', en: 'Photographs', from: 1, to: 6, options: 4, tip: 'Nhìn ảnh trước khi nghe: ai, đang làm gì, vật ở đâu. Câu đúng thường tả đúng hành động đang diễn ra; cẩn thận câu dùng từ có trong ảnh nhưng sai động tác.' },
  { n: 2, section: 'lc', name: 'Hỏi – đáp', en: 'Question-Response', from: 7, to: 31, options: 3, tip: 'Bắt chặt từ để hỏi (Who, When, Where, Why...). Câu đáp hay đi vòng: hỏi lại, nói "chưa biết", đổi ý. Loại câu lặp lại âm giống câu hỏi.' },
  { n: 3, section: 'lc', name: 'Hội thoại ngắn', en: 'Conversations', from: 32, to: 70, options: 4, tip: 'Đọc trước 3 câu hỏi khi đang nghe hướng dẫn. Thông tin trả lời thường xuất hiện theo đúng thứ tự câu hỏi.' },
  { n: 4, section: 'lc', name: 'Bài nói ngắn', en: 'Talks', from: 71, to: 100, options: 4, tip: 'Câu đầu bài nói thường cho biết người nói là ai, nói ở đâu. Với câu có bảng biểu, nhìn bảng trước để biết cần nghe thông tin nào.' },
  { n: 5, section: 'rc', name: 'Điền vào câu', en: 'Incomplete Sentences', from: 101, to: 130, options: 4, minutes: 10, tip: 'Nhìn 4 đáp án trước: cùng gốc khác đuôi là câu từ loại, đọc chỗ trống là đủ; khác nghĩa thì phải đọc cả câu. Đừng quá 20 giây một câu.' },
  { n: 6, section: 'rc', name: 'Điền vào đoạn văn', en: 'Text Completion', from: 131, to: 146, options: 4, minutes: 8, tip: 'Đọc cả đoạn, không chỉ câu có chỗ trống. Câu chọn cả câu: xem câu trước và sau để nối ý.' },
  { n: 7, section: 'rc', name: 'Đọc hiểu', en: 'Reading Comprehension', from: 147, to: 200, options: 4, minutes: 55, tip: 'Đọc câu hỏi trước rồi tìm đúng chỗ trong bài. Bài nhiều văn bản: câu cuối thường cần nối thông tin giữa hai văn bản.' },
];

export const SECTIONS = {
  lc: { name: 'Listening', vi: 'Nghe', from: 1, to: 100, minutes: 45 },
  rc: { name: 'Reading', vi: 'Đọc', from: 101, to: 200, minutes: 75 },
};

export const partOf = q => PARTS.find(p => q >= p.from && q <= p.to)?.n ?? 0;
export const sectionOf = q => (q <= 100 ? 'lc' : 'rc');
export const partInfo = n => PARTS.find(p => p.n === Number(n)) ?? null;
export const LETTERS = ['A', 'B', 'C', 'D'];

// Mã câu dùng chung cho lịch sử và sổ câu sai: "t01:147"
export const qid = (test, q) => `${test}:${q}`;
export function parseQid(id) {
  const m = /^(t\d{2}):(\d{1,3})$/.exec(String(id));
  return m ? { test: m[1], q: Number(m[2]) } : null;
}
export const testNo = id => Number(String(id).slice(1));
export const testName = id => `Test ${testNo(id)}`;
