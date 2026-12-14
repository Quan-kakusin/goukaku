// Lựa chọn giao diện nhỏ, lưu riêng khỏi dữ liệu học (mất cũng không sao): cấp độ, bài đã chọn, tùy chọn buổi học.
// Mọi khóa bắt đầu bằng nihongo-n5: như phần còn lại của app.

const read = (key, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // trình duyệt chặn lưu trữ: bỏ qua, lần sau chọn lại
  }
};

// Các nhóm đã tích trong một bộ từ. validIds: chỉ giữ nhóm còn tồn tại.
export function getSelection(deckId, validIds) {
  const list = read(`nihongo-n5:sel:${deckId}`, []);
  return Array.isArray(list) ? list.filter(id => validIds.includes(id)) : [];
}
export const setSelection = (deckId, ids) => write(`nihongo-n5:sel:${deckId}`, ids);

// Tùy chọn buổi học (chỉ mục chưa thuộc, trộn thứ tự, số câu trắc nghiệm), nhớ lần chọn trước
export const getStudyOpts = () => ({ onlyNew: false, shuffle: true, count: 20, ...read('nihongo-n5:study-opts', {}) });
export const setStudyOpts = o => write('nihongo-n5:study-opts', o);

// Cấp độ đang học: app hiện chỉ có N4 (từ vựng và kanji). Các màn hình hỏi qua đây để sau này thêm cấp mới chỉ cần sửa một chỗ.
export const getLevel = () => 'n4';

// Hội thoại: hiện sẵn câu tiếng Nhật dưới mọi câu tiếng Việt (mặc định ẩn, bấm từng câu để xem)
export const getKaiwaJaPref = () => read('nihongo-n5:kaiwa-ja', false) === true;
export const setKaiwaJaPref = on => write('nihongo-n5:kaiwa-ja', on);

// Trắc nghiệm: trả lời sai thì phải gõ lại từ đó mới sang câu (mặc định tắt)
export const getRetypePref = () => read('nihongo-n5:quiz-retype', false) === true;
export const setRetypePref = on => write('nihongo-n5:quiz-retype', on);
