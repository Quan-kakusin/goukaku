import test from 'node:test';
import assert from 'node:assert/strict';
import { encouragement } from '../js/insights.js';

test('lời nhận xét theo điểm có 4 mức', () => {
  assert.match(encouragement(1), /Rất tốt/);
  assert.match(encouragement(0.7), /Đạt/);
  assert.match(encouragement(0.55), /Gần đạt/);
  assert.match(encouragement(0.2), /Chưa nhớ cũng không sao/);
});
