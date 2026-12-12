// Dữ liệu cho bản khách: cắt ngay lúc build, nên phần bị bớt không hề có trong file gửi tới trình duyệt của khách.
import { pathToFileURL } from 'node:url';

export const KEEP = 0.5; // phần từ vựng và kanji khách được thấy ở mỗi bài

const head = list => list.slice(0, Math.ceil(list.length * KEEP));
export const trimLesson = lesson => ({ ...lesson, vocab: head(lesson.vocab), kanji: head(lesson.kanji) });

// Plugin Vite thay nội dung file dữ liệu khi build: bài học còn một phần, đề thi bỏ hẳn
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
