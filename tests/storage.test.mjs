import test from 'node:test';
import assert from 'node:assert/strict';
import { normalize, defaults, getState, resetState, addExam, clearExams, MAX_EXAMS } from '../js/storage.js';

const item = (ok, extra = {}) => ({ qid: 'v:n4:ねこ', kind: 'meaning', section: 'vocab', lesson: 6, choices: ['Mèo', 'Chó', 'Cá', 'Chim'], chosen: ok ? 'Mèo' : 'Chó', ok, flagged: false, ...extra });
const exam = (id, oks = [true, false], extra = {}) => ({ id, at: 1000, title: 'Đề', mode: 'exam', seconds: 90, limit: 600, percent: 0, items: oks.map(ok => item(ok)), ...extra });

test('dữ liệu mặc định hợp lệ và qua được normalize', () => {
  assert.deepEqual(normalize(defaults()), defaults());
});

test('normalize từ chối file lạ', () => {
  assert.throws(() => normalize(null), /không đúng định dạng/);
  assert.throws(() => normalize({}), /không đúng định dạng/);
  assert.throws(() => normalize([]), /không đúng định dạng/);
  assert.throws(() => normalize({ custom: 'không phải mảng' }), /không đúng định dạng/);
});

test('file sao lưu của bản cũ (có thẻ nhớ, chuỗi ngày...) vẫn nhập được, phần không còn dùng bị bỏ', () => {
  const out = normalize({
    version: 1,
    cards: { 'n4:私': { ef: 2.5, interval: 3, reps: 1, due: 1 } },
    days: { '2026-10-20': { reviews: 5, correct: 4, newCards: 1 } },
    custom: [{ id: 'c:1', word: '猫', kana: 'ねこ', vi: 'Mèo', topic: 'Từ của tôi' }],
    mistakes: { 'v:n4:ねこ': { type: 'vocab', wrong: 2, streak: 0, last: 5 }, 'g:wo-1': { type: 'grammar', wrong: 1, streak: 0, last: 5 }, 'x:3:reading:a': { type: 'vocab', wrong: 1, streak: 0, last: 5 } },
    lessons: { 3: { best: 85 } },
    settings: { newPerDay: 50, dailyGoal: 99, mode: 'recall', currentLesson: 4, hideSuggested: { 4: true } },
  });
  assert.ok(!('cards' in out) && !('days' in out));
  assert.equal(out.settings, undefined, 'không còn mục cài đặt trong dữ liệu lưu');
  assert.ok(!('lessons' in out), 'điểm theo bài không còn');
  assert.equal(out.custom[0].lesson, 0);
  assert.deepEqual(Object.keys(out.mistakes), ['v:n4:ねこ'], 'câu ngữ pháp và bài tập theo bài của bản cũ bị bỏ');
});

test('normalize bỏ mục hỏng và giữ từ riêng hợp lệ', () => {
  const out = normalize(
    JSON.parse(`{
      "custom": [
        { "id": "c1", "word": "猫", "kana": "ねこ", "vi": "Mèo" },
        { "id": "c2", "word": "", "kana": "x", "vi": "y" },
        "rác"
      ],
      "memory": { "n4:ねこ": { "lv": 2, "at": 5 }, "__proto__": { "lv": 1 }, "kj:日": { "lv": "x" }, "kj:月": { "lv": 9, "at": 1 }, "g:cu": { "lv": 1 }, "kj:火": { "lv": -4 } }
    }`),
  );
  assert.equal(out.custom.length, 1);
  assert.deepEqual(Object.keys(out.memory).sort(), ['kj:月', 'kj:火', 'n4:ねこ'].sort());
  assert.equal(out.memory['kj:月'].lv, 3, 'mức nhớ bị kẹp trong 0..3');
  assert.equal(out.memory['kj:火'].lv, 0);
  assert.equal(Object.getPrototypeOf(out.memory), Object.prototype);
});

test('từ riêng giữ số bài hợp lệ, số bài sai rơi về 0', () => {
  const mk = lesson => ({ id: `c:${lesson}`, word: '猫', kana: 'ねこ', vi: 'Mèo', lesson });
  const out = normalize({ custom: [mk(7), mk(25), mk(50), mk(51), mk(-1), mk(2.5), mk('7')] });
  assert.deepEqual(out.custom.map(w => w.lesson), [7, 25, 50, 0, 0, 0, 0]);
});

test('lịch sử đề: bỏ mục hỏng, tính lại điểm, giới hạn số lượng', () => {
  const good = exam('ok', [true, true, false, false]);
  const bad = [
    exam('khong-co-cau', []),
    { ...exam('thieu-id'), id: '' },
    { ...exam('items-hong'), items: [{ qid: 1 }, 'rác'] },
    exam('section-la', [true], { items: [item(true, { section: 'abc' })] }),
    exam('choices-hong', [true], { items: [item(true, { choices: [1, 2] })] }),
    'rác',
  ];
  const many = Array.from({ length: MAX_EXAMS + 10 }, (_, i) => exam(`e${i}`));
  const out = normalize({ custom: [], exams: [good, ...bad, ...many] });
  assert.equal(out.exams.length, MAX_EXAMS, 'giới hạn số lần làm lưu lại');
  assert.equal(out.exams[0].id, 'ok');
  assert.equal(out.exams[0].percent, 50, 'điểm tính lại từ các câu, không tin số trong file');
  assert.ok(!out.exams.some(e => ['khong-co-cau', 'thieu-id', 'items-hong', 'section-la', 'choices-hong'].includes(e.id)));
  const e = normalize({ custom: [], exams: [exam('x', [true], { mode: 'la', limit: -3, seconds: -4, title: 'T'.repeat(500), items: [item(true, { lesson: 99, flagged: 'yes' })] })] }).exams[0];
  assert.equal(e.mode, 'practice');
  assert.equal(e.limit, null);
  assert.equal(e.seconds, 0);
  assert.equal(e.title.length, 120);
  assert.equal(e.items[0].lesson, 0);
  assert.equal(e.items[0].flagged, false);
});

test('addExam: mới nhất đứng đầu, trùng id thì thay, từ chối kết quả hỏng, xóa được lịch sử', () => {
  resetState();
  addExam(exam('a'));
  addExam(exam('b'));
  addExam(exam('a', [true, true]));
  assert.deepEqual(getState().exams.map(e => e.id), ['a', 'b']);
  assert.equal(getState().exams[0].percent, 100);
  assert.throws(() => addExam({ id: 'x' }), /không hợp lệ/);
  for (let i = 0; i < MAX_EXAMS + 5; i += 1) addExam(exam(`n${i}`));
  assert.equal(getState().exams.length, MAX_EXAMS);
  clearExams();
  assert.deepEqual(getState().exams, []);
  resetState();
});

test('mục tiến độ và câu hỏi của dữ liệu đã bỏ (từ vựng N5, katakana, kanji hay thi) bị loại khi đọc', () => {
  const out = normalize({
    custom: [],
    memory: { 'n5:ねこ': { lv: 2, at: 5 }, 'kt:火': { lv: 1, at: 5 }, 'ka:カメラ': { lv: 1, at: 5 }, 'n4:出す': { lv: 1, at: 5 }, 'kj:日': { lv: 3, at: 5 } },
    mistakes: {
      'v:n5:ねこ': { type: 'vocab', wrong: 1, streak: 0, last: 5 },
      'tk:火曜日': { type: 'kanji', wrong: 1, streak: 0, last: 5 },
      'kam:カメラ': { type: 'vocab', wrong: 1, streak: 0, last: 5 },
      'v:n4:出す': { type: 'vocab', wrong: 1, streak: 0, last: 5 },
    },
  });
  assert.deepEqual(Object.keys(out.memory).sort(), ['kj:日', 'n4:出す']);
  assert.deepEqual(Object.keys(out.mistakes), ['v:n4:出す']);
});
