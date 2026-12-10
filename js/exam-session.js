// Chuyển đề từ nơi tạo (bộ từ, Sổ lỗi sai...) sang màn hình làm bài.
// Chỉ nằm trong bộ nhớ: tải lại trang giữa chừng thì phiên làm bài kết thúc (màn hình làm bài sẽ báo và về trang Luyện thi).

let pending = null;
let last = null;
let area = null;

// cfg: { title, questions, mode: 'practice' | 'exam', limitSec?, record?: boolean, returnHash?, parts?, paper? }
//   parts: các phần thi nối tiếp [{ name, vi, intro, from, to, limitSec, listening }] (đề thi thử N5), paper: id đề.
//   record: lưu vào lịch sử (mặc định có). returnHash: nơi quay về khi bấm "Làm xong" hoặc thoát.
export function startExam(cfg) {
  pending = { record: true, returnHash: '#/exams', limitSec: null, ...cfg };
  area = pending.returnHash.startsWith('#/words') ? 'words' : null; // trắc nghiệm từ bộ từ vựng: thanh điều hướng vẫn sáng mục Từ vựng
  location.hash = '#/exam/run';
}

export const navArea = () => area;

export function takePending() {
  const p = pending;
  pending = null;
  return p;
}

// Kết quả của lần làm không lưu vào lịch sử, để vẫn xem được giải chi tiết ngay sau khi nộp
export const setLast = entry => {
  last = entry;
};
export const getLast = () => last;
