// Đề số 10: chép từ file PDF của người học (đề luyện, 43 câu, không có phần nghe). Đáp án phải khớp bảng đáp án của file.
import test from 'node:test';
import assert from 'node:assert/strict';
import { getPaper, buildPaper, scoreMock } from '../js/mock.js';

const KEY = {
  moji: [2, 1, 2, 4, 3, 1, 4, 1, 3, 4, 1, 2, 1, 2, 4, 3, 2, 1, 3, 4, 2],
  'bunpou-dokkai': [3, 1, 2, 3, 2, 4, 1, 3, 4, 2, 4, 1, 3, 2, 1, 3, 4, 4, 2, 1, 3, 3],
};
const paper = getPaper('de-10');

test('đề 10: hai phần thi (không có nghe), 21 + 22 câu, giờ 20 + 40 phút', () => {
  assert.ok(paper);
  const { questions, parts } = buildPaper(paper);
  assert.deepEqual(parts.map(p => p.key), ['moji', 'bunpou-dokkai']);
  assert.deepEqual(parts.map(p => p.to - p.from + 1), [21, 22]);
  assert.deepEqual(parts.map(p => p.limitSec / 60), [20, 40]);
  assert.equal(questions.length, 43);
  assert.ok(questions.every(q => q.kind !== 'choukai'));
});

test('đề 10: đáp án từng câu khớp bảng đáp án của PDF', () => {
  const { questions, parts } = buildPaper(paper);
  for (const part of parts) {
    const got = questions.slice(part.from, part.to + 1).map(q => q.choices.indexOf(q.answer) + 1);
    assert.deepEqual(got, KEY[part.key], part.key);
  }
});

test('đề 10: câu ★ đúng khuôn, đoạn văn và đọc hiểu có bản dịch, lựa chọn không trùng', () => {
  const { questions } = buildPaper(paper);
  const g2 = questions.filter(q => q.id.includes(':g2-'));
  assert.equal(g2.length, 4);
  for (const q of g2) assert.ok((q.prompt.match(/★/g) ?? []).length === 1 && (q.prompt.match(/＿＿/g) ?? []).length === 3 && q.choices.length === 4, q.id);
  for (const q of questions.filter(x => x.kind === 'dokkai' || x.id.includes(':g3-'))) assert.ok(q.passage && q.passageVi, q.id);
  for (const q of questions) assert.equal(new Set(q.choices).size, q.choices.length, q.id);
});

test('đề 10: chấm đủ cả đề ra điểm phần chữ・ngữ pháp・đọc hiểu', () => {
  const { questions } = buildPaper(paper);
  const r = scoreMock(questions.map(q => ({ section: q.type, ok: true })));
  assert.equal(r.written.score, 120);
});
