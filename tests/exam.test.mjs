import test from 'node:test';
import assert from 'node:assert/strict';
import {
  defaultMinutes, toItem, gradeItems, verdict, makeEntry, historyStats, formatDuration, spokenDuration,
} from '../js/exam.js';
test('thời gian gợi ý: 45 giây mỗi câu, làm tròn lên bội số của 5 phút', () => {
  assert.deepEqual([5, 10, 20, 30, 50].map(defaultMinutes), [5, 10, 15, 25, 40]);
  assert.equal(defaultMinutes(1), 5);
});

test('toItem: bỏ trống và trả lời sai/đúng', () => {
  const q = { id: 'v:x', type: 'vocab', kind: 'meaning', lesson: 3, choices: ['a', 'b', 'c', 'd'], answer: 'b' };
  assert.deepEqual(toItem(q, 'b', true), { qid: 'v:x', kind: 'meaning', section: 'vocab', lesson: 3, choices: ['a', 'b', 'c', 'd'], chosen: 'b', ok: true, flagged: true });
  assert.equal(toItem(q, 'a').ok, false);
  assert.equal(toItem(q, null).ok, false);
  assert.equal(toItem({ ...q, lesson: undefined }, 'b').lesson, 0);
});

const item = (section, kind, lesson, chosen, ok) => ({ qid: `q${Math.random()}`, section, kind, lesson, choices: ['a', 'b', 'c', 'd'], chosen, ok, flagged: false });

test('chấm điểm: đúng/sai/bỏ trống, điểm theo phần, dạng và bài', () => {
  const items = [
    item('vocab', 'meaning', 1, 'a', true),
    item('vocab', 'meaning', 1, 'b', false),
    item('vocab', 'reading', 2, null, false),
    item('kanji', 'kanji', 2, 'c', true),
    item('kanji', 'kanji', 0, 'c', true),
  ];
  const g = gradeItems(items);
  assert.deepEqual([g.total, g.correct, g.wrong, g.blank, g.percent], [5, 3, 1, 1, 60]);
  assert.deepEqual(g.bySection, { vocab: { correct: 1, total: 3 }, kanji: { correct: 2, total: 2 } });
  assert.deepEqual(g.byKind.meaning, { correct: 1, total: 2 });
  assert.deepEqual(Object.keys(g.byLesson), ['1', '2'], 'bài 0 (từ riêng) không tính theo bài');
  assert.deepEqual(gradeItems([]).percent, 0);
});

test('xếp loại theo điểm', () => {
  assert.deepEqual([100, 90, 89, 70, 69, 50, 49, 0].map(p => verdict(p).key), ['excellent', 'excellent', 'pass', 'pass', 'near', 'near', 'fail', 'fail']);
});

test('thống kê lịch sử: trung bình, tốt nhất, theo phần và bài yếu nhất', () => {
  const mk = (id, items) => makeEntry({ id, title: id, mode: 'exam', items, seconds: 60, limit: null });
  const e1 = mk('a', [item('vocab', 'meaning', 5, 'a', true), item('vocab', 'meaning', 5, 'a', false), item('vocab', 'meaning', 5, 'a', false), item('vocab', 'meaning', 5, 'a', false), item('kanji', 'kanji', 9, 'a', true)]);
  const e2 = mk('b', [item('kanji', 'kanji', 9, 'a', true), item('kanji', 'kanji', 9, 'a', true), item('kanji', 'kanji', 9, 'a', true)]);
  const s = historyStats([e1, e2]);
  assert.equal(s.count, 2);
  assert.equal(s.questions, 8);
  assert.equal(s.best, 100);
  assert.equal(s.average, Math.round((e1.percent + e2.percent) / 2));
  assert.deepEqual(s.bySection, { vocab: 25, kanji: 100 });
  assert.deepEqual(s.weakLessons, [{ lesson: 5, percent: 25, total: 4 }], 'bài 9 đúng hết và bài chưa đủ 4 câu không bị coi là yếu');
  assert.deepEqual(historyStats([]), { count: 0, questions: 0, average: 0, best: 0, bySection: {}, weakLessons: [] });
});

test('định dạng thời gian', () => {
  assert.equal(formatDuration(0), '00:00');
  assert.equal(formatDuration(65), '01:05');
  assert.equal(formatDuration(3600), '60:00');
  assert.equal(formatDuration(-5), '00:00');
  assert.equal(spokenDuration(125), '2 phút 5 giây');
  assert.equal(spokenDuration(45), '45 giây');
});

