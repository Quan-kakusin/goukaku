// Trắc nghiệm từ vựng: chọn bài và bộ từ như thẻ flash, mỗi từ một câu 4 đáp án như đề thi. Làm ở chế độ luyện tập: chọn xong thấy đúng sai ngay, câu sai vào sổ lỗi.

import { h, show, toast, wordsTabs } from '../ui.js';
import { getAllWords } from '../deck.js';
import { vocabSet } from '../quiz-set.js';
import { startExam } from '../exam-session.js';
import { wordSetup } from './word-setup.js';

export function mount(root) {
  const dir = h(
    'select',
    { id: 'wq-dir' },
    h('option', { value: 'mix' }, 'Trộn hai chiều'),
    h('option', { value: 'meaning' }, 'Nhìn từ tiếng Nhật, chọn nghĩa'),
    h('option', { value: 'word' }, 'Nhìn nghĩa, chọn từ tiếng Nhật'),
  );
  show(
    root,
    wordsTabs('wordquiz'),
    h('h1', null, 'Trắc nghiệm từ vựng'),
    wordSetup({
      intro: 'Mỗi từ một câu 4 đáp án như đề thi, đáp án nhiễu ưu tiên từ cùng bài cho dễ nhầm. Chọn xong thấy đúng sai và giải thích ngay, câu sai được lưu vào Sổ lỗi sai. Muốn dừng giữa chừng thì bấm "Kết thúc và xem kết quả".',
      extra: [h('div', { class: 'field' }, h('label', { for: 'wq-dir' }, 'Dạng câu hỏi'), dir)],
      startLabel: 'Bắt đầu làm',
      mainFilter: true,
      onStart: (words, info) => {
        const questions = vocabSet(words, getAllWords(), dir.value);
        if (!questions.length) return toast('Các bài đã chọn chưa ra được câu hỏi nào.');
        return startExam({ title: `Trắc nghiệm từ vựng · ${info.label}`, questions, mode: 'practice', returnHash: '#/wordquiz' });
      },
    }),
  );
}
