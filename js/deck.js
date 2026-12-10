import { N4_VOCAB } from '../data/n4.js';
import { getState } from './storage.js';

// Từ vựng của bài chỉ hiển thị kana, nên từ người dùng tự thêm (có thể nhập bằng kanji) cũng được đổi sang cách đọc
const asKana = w => (w.word === w.kana ? { ...w, kanji: w.word } : { ...w, kanji: w.word, word: w.kana });

// Bộ từ đang dùng: từ vựng N4 (Bài 26–50) cộng với từ người dùng tự thêm
export const getDeck = () => [...N4_VOCAB, ...getState().custom.map(asKana)];

// Giữ tên cũ cho chỗ dựng lại câu hỏi từ id (sổ lỗi sai, lịch sử đề): luôn gồm mọi từ
export const getAllWords = getDeck;

export const lessonTitle = n => (n ? `Bài ${n}` : 'Từ của bạn');
