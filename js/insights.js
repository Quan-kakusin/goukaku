// Lời nhận xét theo kết quả. Hàm thuần nên test được.

// Nhận xét theo tỉ lệ đúng
export function encouragement(fraction) {
  if (fraction >= 0.9) return 'Rất tốt! Bạn nắm khá chắc phần này.';
  if (fraction >= 0.7) return 'Đạt rồi. Xem lại các câu sai để nhớ lâu hơn.';
  if (fraction >= 0.5) return 'Gần đạt rồi. Đọc kỹ giải thích các câu sai rồi thử lại nhé.';
  return 'Chưa nhớ cũng không sao: xem lại giải thích từng câu rồi làm lại, lần sau sẽ khá hơn.';
}
