// Dữ liệu cho bản rút gọn (tài khoản thường): cắt ngay lúc build, nên phần bị bớt không hề có trong file gửi tới trình duyệt của họ.
import { pathToFileURL } from 'node:url';

export const KEEP = 0.5; // phần từ vựng và kanji tài khoản thường được thấy ở mỗi bài

const head = list => list.slice(0, Math.ceil(list.length * KEEP));
// Bản rút gọn cho tài khoản thường: hội thoại, mẫu câu, ví dụ (chép từ sách) chỉ có ở bản đầy đủ, giống đề thi
export const trimLesson = ({ kaiwa, bunkei, reibun, ...lesson }) => ({ ...lesson, vocab: head(lesson.vocab), kanji: head(lesson.kanji) });

// Plugin Vite thay nội dung file dữ liệu khi build: bài học còn một phần, hội thoại và đề thi bỏ hẳn
export function guestData() {
  return {
    name: 'guest-data',
    enforce: 'pre',
    async load(id) {
      const file = id.replaceAll('\\', '/').split('?')[0];
      if (file.includes('/data/jlpt/')) return 'export default null;';
      if (!/\/data\/n4\/[\w-]+\.js$/.test(file)) return null;
      const { default: lesson } = await import(pathToFileURL(file).href);
      return `export default ${JSON.stringify(trimLesson(lesson))};`;
    },
  };
}
