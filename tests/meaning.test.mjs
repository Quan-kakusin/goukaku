import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitMeaning, findInSentence, withoutJapanese } from '../js/meaning.js';

test('tách nghĩa theo chấm phẩy, cụm tiếng Nhật trong ngoặc vuông thành cách dùng', () => {
  const senses = splitMeaning('đổ, đem (rác) ra [ごみを出す]; nộp, gửi [宿題を出す, 手紙を出す]');
  assert.deepEqual(senses, [
    { text: 'đổ, đem (rác) ra', usages: ['ごみを出す'], note: '' },
    { text: 'nộp, gửi', usages: ['宿題を出す', '手紙を出す'], note: '' },
  ]);
});

test('ngoặc có tiếng Việt thành ghi chú; chấm phẩy trong ngoặc không bị cắt', () => {
  assert.deepEqual(splitMeaning('phía đối phương [người; tổ chức ở phía bên kia]'), [{ text: 'phía đối phương', usages: [], note: 'người; tổ chức ở phía bên kia' }]);
  assert.deepEqual(splitMeaning('bất cứ đâu'), [{ text: 'bất cứ đâu', usages: [], note: '' }]);
});

test('tìm từ trong câu ví dụ, kể cả dạng đã chia', () => {
  assert.deepEqual(findInSentence('かわのむこうにあります。', ['むこう']), ['かわの', 'むこう', 'にあります。']);
  assert.deepEqual(findInSentence('ほんをかばんからとりだして', ['とりだす', '取り出す']), ['ほんをかばんから', 'とりだ', 'して']);
  assert.deepEqual(findInSentence('まったくちがう文', ['ねこ']), ['まったくちがう文', '', '']);
});

test('ngoặc vuông lồng nhau vẫn là một cách dùng', () => {
  assert.deepEqual(splitMeaning('đối xử tử tế (ai) [[người] に親切にする]'), [{ text: 'đối xử tử tế (ai)', usages: ['[người] に親切にする'], note: '' }]);
});

test('đề gõ romaji giấu phần tiếng Nhật để không lộ đáp án', () => {
  const shown = withoutJapanese(splitMeaning('lời nói xấu (cũng đọc わるぐち); làm [văn nói, = する]; nộp [宿題を出す]'));
  assert.deepEqual(shown.map(x => [x.text, x.note, x.usages.length]), [['lời nói xấu', '', 0], ['làm', '', 0], ['nộp', '', 0]]);
});
