import test from 'node:test';
import assert from 'node:assert/strict';
import { PAPERS, getPaper, buildPaper, findMockQuestion, scoreMock, paperSize, PASS, SCALE } from '../js/mock.js';

// Chưa có đề thi nào trong app (PAPERS rỗng); các test dùng một đề giả nhỏ để kiểm tra phần dựng đề và chấm điểm.
const qs = (n, extra = {}) => Array.from({ length: n }, (_, i) => ({ prompt: `câu ${i + 1}`, choices: ['A', 'B', 'C', 'D'], answer: 2, explain: 'vì B', ...extra }));
const section = (id, kind, n, extra = {}) => ({ id, kind, mondai: `問題${id}`, title: 'tiêu đề', instr: 'chọn', instrVi: 'chọn', questions: qs(n), ...extra });
const paper = {
  id: 'thu-1',
  title: 'Đề thử',
  parts: [
    { key: 'moji', name: '文字・語彙', vi: 'Chữ và từ vựng', intro: '', minutes: 25, sections: [section('m1', 'moji', 4), section('m3', 'moji', 2)] },
    { key: 'bunpou-dokkai', name: '文法・読解', vi: 'Ngữ pháp và đọc hiểu', intro: '', minutes: 50, sections: [section('g1', 'bunpou', 3), section('d1', 'dokkai', 3)] },
    { key: 'choukai', name: '聴解', vi: 'Nghe', intro: '', minutes: 30, listening: true, sections: [section('c1', 'choukai', 4)] },
  ],
};

test('chưa có đề nào trong app; tra đề lạ hoặc câu lạ trả về null', () => {
  assert.deepEqual(PAPERS, []);
  assert.equal(getPaper('khong-co'), null);
  assert.equal(findMockQuestion('j:khong-co:m1-1'), null);
});

test('thang điểm JLPT N4: 120 + 60, đậu khi tổng ≥ 90 và mỗi phần ≥ mức sàn', () => {
  assert.deepEqual(SCALE, { written: 120, listening: 60 });
  assert.deepEqual(PASS, { total: 90, written: 38, listening: 19 });
});

test('buildPaper: câu theo thứ tự thi, id ổn định, đáp án đúng, chia phần có khoảng câu', () => {
  const { questions, parts } = buildPaper(paper);
  assert.equal(questions.length, 16);
  assert.equal(paperSize(paper), 16);
  assert.equal(questions[0].id, 'j:thu-1:m1-1');
  assert.equal(new Set(questions.map(q => q.id)).size, 16);
  assert.ok(questions.every(q => q.answer === 'B' && q.choices.includes('B')));
  assert.deepEqual(parts.map(p => [p.key, p.from]), [['moji', 0], ['bunpou-dokkai', 6], ['choukai', 12]]);
  assert.equal(parts[0].limitSec, 25 * 60);
});

test('buildPaper: bỏ phần nghe hoặc chỉ lấy một số phần', () => {
  assert.equal(buildPaper(paper, { includeListening: false }).questions.length, 12);
  const one = buildPaper(paper, { partKeys: ['bunpou-dokkai'] });
  assert.equal(one.questions.length, 6);
  assert.equal(one.parts[0].from, 0);
  assert.ok(one.questions.every(q => q.partKey === 'bunpou-dokkai'));
});

test('câu đọc/viết kanji (問題1, 2) không hiện furigana, các câu khác thì có', () => {
  for (const q of buildPaper(paper).questions) assert.equal(q.plain, q.kind === 'moji' && /:m[12]-/.test(q.id), q.id);
});

test('scoreMock: đúng hết thì 180 điểm và đậu; sai hết thì rớt', () => {
  const all = buildPaper(paper).questions.map(q => ({ section: q.type, ok: true }));
  const good = scoreMock(all);
  assert.equal(good.total, 180);
  assert.equal(good.passed, true);
  const bad = scoreMock(all.map(it => ({ ...it, ok: false })));
  assert.equal(bad.total, 0);
  assert.equal(bad.passed, false);
});

test('scoreMock: điểm từng phần quy theo thang, thiếu một phần chỉ báo từng phần, đậu cần đủ mức sàn từng phần', () => {
  const items = buildPaper(paper).questions.map(q => ({ section: q.type, ok: q.kind === 'choukai' ? false : true }));
  const r = scoreMock(items);
  assert.equal(r.written.score, SCALE.written);
  assert.equal(r.listening.score, 0);
  assert.equal(r.passed, false, 'nghe dưới mức sàn nên rớt dù tổng cao');
  assert.equal(r.total, 120);
  const onlyListening = scoreMock(buildPaper(paper, { partKeys: ['choukai'] }).questions.map(q => ({ section: q.type, ok: true })));
  assert.equal(onlyListening.partial, true);
  assert.equal(onlyListening.total, null);
  assert.equal(onlyListening.passed, null);
});
