import test from 'node:test';
import assert from 'node:assert/strict';
import { PAPERS, buildPaper, findMockQuestion } from '../js/mock.js';
import { checkPaper } from './paper-check.mjs';

test('đề N4: đúng khuôn đề thật (25/55/35 phút, 28 + 29 + 28 câu)', () => {
  assert.ok(PAPERS.length >= 3);
  for (const paper of PAPERS) {
    assert.deepEqual(checkPaper(paper), [], paper.id);
    const { questions, parts } = buildPaper(paper);
    assert.equal(questions.length, 85);
    assert.deepEqual(parts.map(p => p.to - p.from + 1), [28, 29, 28]);
  }
});

test('đề N4: id đề và id câu không trùng, dựng lại được từ id', () => {
  const ids = PAPERS.flatMap(p => buildPaper(p).questions.map(q => q.id));
  assert.equal(new Set(PAPERS.map(p => p.id)).size, PAPERS.length);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.equal(findMockQuestion(id).id, id);
});

test('đề N4: các đề không lặp câu của nhau', () => {
  const seen = new Map();
  for (const paper of PAPERS) {
    for (const q of buildPaper(paper).questions) {
      const body = [q.passage ?? '', q.audio ? q.audio.map(a => a[1]).join('') : q.prompt, q.audio ? '' : q.choices.slice().sort().join('')].join('|');
      assert.ok(!seen.has(body), `${q.id} trùng ${seen.get(body)}`);
      seen.set(body, q.id);
    }
  }
});
