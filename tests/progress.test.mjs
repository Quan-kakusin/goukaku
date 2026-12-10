import test from 'node:test';
import assert from 'node:assert/strict';
import { applyReview, statusOf, tally, pickReview, MAX_LEVEL } from '../js/progress.js';

test('đúng thì thêm một mức tới tối đa, sai thì về 0 nhưng vẫn nhớ là đã gặp', () => {
  let m = {};
  m = applyReview(m, 'a', true, 10);
  assert.deepEqual(m.a, { lv: 1, at: 10 });
  m = applyReview(m, 'a', true, 11);
  m = applyReview(m, 'a', true, 12);
  m = applyReview(m, 'a', true, 13);
  assert.equal(m.a.lv, MAX_LEVEL, 'không vượt quá mức tối đa');
  m = applyReview(m, 'a', false, 14);
  assert.deepEqual(m.a, { lv: 0, at: 14 });
  assert.equal(statusOf(m, 'a'), 'learning', 'vừa sai vẫn là đang nhớ, không phải chưa học');
});

test('applyReview không sửa bộ nhớ cũ', () => {
  const m = Object.freeze({ a: Object.freeze({ lv: 1, at: 1 }) });
  const n = applyReview(m, 'b', true, 2);
  assert.deepEqual(Object.keys(m), ['a']);
  assert.deepEqual(Object.keys(n).sort(), ['a', 'b']);
});

test('trạng thái: chưa học · đang nhớ · đã thuộc', () => {
  const m = { a: { lv: 0, at: 1 }, b: { lv: 2, at: 1 }, c: { lv: 3, at: 1 } };
  assert.deepEqual(['x', 'a', 'b', 'c'].map(id => statusOf(m, id)), ['new', 'learning', 'learning', 'mastered']);
  assert.deepEqual(tally(m, ['x', 'y', 'a', 'b', 'c']), { new: 2, learning: 2, mastered: 1, total: 5 });
  assert.deepEqual(tally(m, []), { new: 0, learning: 0, mastered: 0, total: 0 });
});

test('chọn mục ôn: vừa sai → đang nhớ (cũ nhất trước) → chưa học → đã thuộc', () => {
  const m = {
    miss: { lv: 0, at: 50 },
    old: { lv: 1, at: 10 },
    recent: { lv: 2, at: 90 },
    done: { lv: 3, at: 5 },
  };
  const ids = ['done', 'fresh1', 'recent', 'miss', 'old', 'fresh2'];
  assert.deepEqual(pickReview(m, ids, 10, () => 0.5).slice(0, 3), ['miss', 'old', 'recent']);
  assert.equal(pickReview(m, ids, 10, () => 0.5).at(-1), 'done');
  assert.equal(pickReview(m, ids, 4, () => 0.5).length, 4);
  assert.deepEqual(pickReview({}, ['a', 'b'], 0), []);
});
