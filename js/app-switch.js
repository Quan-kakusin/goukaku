// Nhớ góc học đang dùng (tiếng Nhật / TOEIC) để trang chọn góc học (index.html) đánh dấu "Lần trước".
export const LAST_APP_KEY = 'lumj:last-app';

export function rememberApp(app) {
  try {
    localStorage.setItem(LAST_APP_KEY, app);
  } catch {
    // trình duyệt chặn lưu trữ: bỏ qua, chỉ là nhãn gợi ý
  }
}
