// Dựng đề từ các cấu hình thường dùng rồi chuyển sang màn hình làm bài.

import { toast } from '../ui.js';
import { getAllWords } from '../deck.js';
import { defaultMinutes } from '../exam.js';
import { resolveQuestion } from '../questions.js';
import { startExam } from '../exam-session.js';
import { getPaper, buildPaper } from '../mock.js';

// Dựng lại các câu hỏi từ id (sổ lỗi sai, lịch sử đề). Câu không còn trong dữ liệu bị bỏ qua.
export function questionsFromIds(ids) {
  const deck = getAllWords();
  return ids.map(id => resolveQuestion(id, { deck })).filter(Boolean);
}

// Đề dựng lại từ danh sách id (làm lại đề cũ, luyện lại câu sai, ôn sổ lỗi).
export function launchFromIds({ ids, title, mode = 'practice', minutes, record = true }) {
  const questions = questionsFromIds(ids);
  if (!questions.length) {
    toast('Không dựng lại được câu hỏi nào (nội dung có thể đã bị xóa hoặc thay đổi).');
    return false;
  }
  startExam({
    title,
    questions,
    mode,
    record,
    limitSec: mode === 'exam' ? (minutes ?? defaultMinutes(questions.length)) * 60 : null,
  });
  return true;
}

// Thi thử theo cấu trúc đề thật: các phần thi nối tiếp, mỗi phần có giờ riêng, nộp phần này mới sang phần sau.
// partKeys: chỉ làm những phần này (không truyền thì làm cả đề).
// instant: giải từng câu (chế độ luyện tập): chọn xong hiện đúng/sai và lời giải ngay, không chia phần có giờ, không đổi được đáp án.
export function launchMock({ paperId, includeListening = true, partKeys = null, instant = false }) {
  const paper = getPaper(paperId);
  if (!paper) {
    toast('Không tìm thấy đề này.');
    return false;
  }
  const { questions, parts } = buildPaper(paper, { includeListening, partKeys });
  if (!parts.length) {
    toast('Đề này không có phần thi nào như vậy.');
    return false;
  }
  const subset = parts.length < buildPaper(paper, { includeListening }).parts.length;
  const title = subset ? `${paper.title} · ${parts.map(p => p.name).join(' + ')}` : paper.title;
  if (instant) {
    startExam({ title, questions, mode: 'practice', paper: paper.id, record: true, returnHash: '#/exams' });
    return true;
  }
  startExam({ title, questions, mode: 'exam', parts, paper: paper.id, record: true });
  return true;
}
