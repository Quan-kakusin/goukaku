import test from 'node:test';
import assert from 'node:assert/strict';
import { REACTIONS, groupOf, inPond, liftAt, pitBalls, springBack } from '../js/scene-play.js';
import { HERO_LAYERS } from '../js/hero-layers.js';

const names = HERO_LAYERS.map(l => l.name);

test('vật nào trên đồi bấm vào cũng có phản ứng', () => {
  assert.deepEqual(names.filter(n => !REACTIONS[n]), []);
});

test('kéo một lớp thì cả vật đi theo, và chỉ gồm lớp có thật', () => {
  assert.deepEqual(groupOf('bits'), ['funnel', 'bits']);
  assert.deepEqual(groupOf('fan'), ['windmill', 'fan']);
  assert.deepEqual(groupOf('flag'), ['mailbox', 'flag']);
  assert.deepEqual(groupOf('pencil'), ['pencil'], 'rút bút chì ra khỏi giá được');
  assert.deepEqual(groupOf('stand'), ['stand', 'pencil']);
  for (const name of names) assert.ok(groupOf(name).every(part => names.includes(part)), name);
});

test('thả tay thì nảy về đúng chỗ cũ', () => {
  const path = springBack(40, -20);
  assert.equal(path[0], '40px -20px');
  assert.match(path.at(-1), /^0px -?0px$/);
});

test('chỉ bấm trong hồ bi mới văng bi', () => {
  assert.ok(inPond(900, 500));
  assert.ok(inPond(400, 560));
  assert.ok(!inPond(900, 300), 'trên đồi');
  assert.ok(!inPond(1300, 355), 'bãi cỏ có ba viên bi');
  assert.ok(!inPond(20, 430), 'cỏ bên trái hồ');
});

test('bi nhấp nhô chỉ nằm trong hồ, xếp từ xa tới gần', () => {
  const balls = pitBalls(() => 0.5);
  assert.ok(balls.length > 300);
  assert.ok(balls.every(b => inPond(b.x, b.y) && b.color >= 0 && b.color < 8));
  assert.ok(balls.every((b, i) => !i || b.y >= balls[i - 1].y));
});

test('sóng lan ra rồi tắt', () => {
  assert.equal(liftAt(500, 0), 0, 'chưa tới');
  assert.ok(liftAt(250, 0.45) > 5, 'đang đi qua');
  assert.equal(liftAt(250, 0.999) < 0.1, true, 'đã tắt');
});
