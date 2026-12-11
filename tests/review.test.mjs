import test from 'node:test';
import assert from 'node:assert/strict';
import { GAP, requeue, dueRetry, kanaHint } from '../js/review.js';

test('requeue: câu sai quay lại sau đúng số câu khác', () => {
  assert.deepEqual(requeue(['a', 'b', 'c', 'd', 'e'], 0, 'a2'), ['a', 'b', 'c', 'd', 'a2', 'e']);
  assert.equal(GAP, 3);
});

test('requeue: gần hết hàng thì xuống cuối', () => {
  assert.deepEqual(requeue(['a', 'b'], 1, 'b2'), ['a', 'b', 'b2']);
});

test('dueRetry: đủ số câu mới đến lượt, hết câu mới thì làm luôn', () => {
  const pending = [{ i: 0, due: 4 }];
  assert.equal(dueRetry(pending, 2), null);
  assert.equal(dueRetry(pending, 4).i, 0);
  assert.equal(dueRetry(pending, 2, true).i, 0);
  assert.equal(dueRetry([], 9, true), null);
});

test('kanaHint: chữ đầu và số chữ, giữ dấu câu', () => {
  assert.equal(kanaHint('もうしこむ'), 'も ＿ ＿ ＿ ＿');
  assert.equal(kanaHint('〜かい'), '〜 か ＿');
});
