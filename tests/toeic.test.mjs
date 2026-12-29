// Góc TOEIC: đổi điểm, sổ câu sai, dựng lượt làm bài, chấm bài. Đề thật không có trong repo nên dùng một đề giả nhỏ.
import test from 'node:test';
import assert from 'node:assert/strict';

// store.js chạy trong trình duyệt: giả localStorage và window
const mem = new Map();
globalThis.localStorage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
globalThis.window = { dispatchEvent: () => true };

const { scaled, scoreOf, estimate, band } = await import('../js/toeic/score.js');
const store = await import('../js/toeic/store.js');
const { fullSession, sectionSession, partSession, mixSession, notebookSession, questionsOf, grade } = await import('../js/toeic/session.js');
const { prepare, segmentOf } = await import('../js/toeic/data.js');
const { PARTS, partOf, sectionOf, parseQid, qid } = await import('../js/toeic/parts.js');

// Đề giả đúng cấu trúc thật: Part 1 (6 câu lẻ), 2 (25), 3 (13 nhóm × 3), 4 (10 × 3), 5 (30), 6 (4 × 4), 7 (54 câu theo nhóm 2–5)
function fakeTest(id = 't01') {
  const groups = [];
  const questions = {};
  const add = (part, qs) => {
    groups.push({ id: `p${part}-${qs[0]}`, part, qs, images: part === 1 || part >= 6 ? [`img/p${part}-${qs[0]}.webp`] : undefined });
    for (const q of qs) questions[q] = { part, group: `p${part}-${qs[0]}`, prompt: `Q${q}`, options: part === 2 ? ['a', 'b', 'c'] : ['a', 'b', 'c', 'd'], answer: 'ABCD'[q % (part === 2 ? 3 : 4)] };
  };
  const seq = (from, to, size) => {
    const out = [];
    for (let q = from; q <= to; q += size) out.push(Array.from({ length: Math.min(size, to - q + 1) }, (_, i) => q + i));
    return out;
  };
  for (const qs of seq(1, 6, 1)) add(1, qs);
  for (const qs of seq(7, 31, 1)) add(2, qs);
  for (const qs of seq(32, 70, 3)) add(3, qs);
  for (const qs of seq(71, 100, 3)) add(4, qs);
  for (const qs of seq(101, 130, 1)) add(5, qs);
  for (const qs of seq(131, 146, 4)) add(6, qs);
  for (const size of [2, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 5, 5]) {
    const from = groups.at(-1).qs.at(-1) + 1;
    add(7, Array.from({ length: size }, (_, i) => from + i));
  }
  const q = {}; const g = {};
  for (let n = 1; n <= 31; n += 1) q[n] = [10 * n, 10 * n + 8];
  for (const grp of groups.filter(x => x.part === 3 || x.part === 4)) g[grp.qs[0]] = [10 * grp.qs[0], 10 * grp.qs[0] + 25];
  return prepare({ id, title: `Test ${Number(id.slice(1))}`, cues: { q, g, parts: { 1: [5, 400], 2: [300, 400], 3: [320, 700], 4: [710, 1000] }, lcEnd: 1020 }, groups, questions });
}

test('đề giả có đúng 200 câu, 7 Part, câu nào cũng thuộc một nhóm', () => {
  const t = fakeTest();
  assert.equal(Object.keys(t.questions).length, 200);
  for (let q = 1; q <= 200; q += 1) {
    assert.ok(t.groupOf(q), `câu ${q}`);
    assert.equal(t.question(q).part, partOf(q), `Part của câu ${q}`);
  }
  assert.deepEqual(PARTS.map(p => [p.from, p.to]), [[1, 6], [7, 31], [32, 70], [71, 100], [101, 130], [131, 146], [147, 200]]);
  assert.equal(sectionOf(100), 'lc');
  assert.equal(sectionOf(101), 'rc');
  assert.deepEqual(parseQid('t03:147'), { test: 't03', q: 147 });
  for (const bad of ['t3:1', 't03:', 'x03:5', 't03:1234', '../t03:5']) assert.equal(parseQid(bad), null, bad);
});

test('đổi điểm: tăng dần, 0 câu = 5, 100 câu = 495, làm tròn tới 5', () => {
  for (const s of ['lc', 'rc']) {
    assert.equal(scaled(s, 0), 5);
    assert.equal(scaled(s, 100), 495);
    let last = 0;
    for (let raw = 0; raw <= 100; raw += 1) {
      const v = scaled(s, raw);
      assert.equal(v % 5, 0);
      assert.ok(v >= last, `${s} ${raw}`);
      last = v;
    }
  }
  assert.equal(scaled('lc', -3), 5);
  assert.equal(scaled('rc', 140), 495);
  // Listening thường dễ lấy điểm hơn Reading với cùng số câu đúng
  assert.ok(scaled('lc', 70) > scaled('rc', 70));
  assert.equal(estimate(0, 0, 'lc'), null);
  assert.equal(estimate(15, 20, 'rc'), scaled('rc', 75));
  assert.match(band(900), /Rất tốt/);
  assert.match(band(200), /Mới bắt đầu/);
});

test('chấm điểm thang 990 chỉ khi làm đủ 100 câu mỗi kỹ năng; thống kê theo Part', () => {
  const all = Array.from({ length: 200 }, (_, i) => ({ q: i + 1, ok: i % 2 === 0, chosen: i % 10 === 9 ? null : 'A' }));
  const full = scoreOf(all);
  assert.deepEqual(full.raw, { lc: 50, rc: 50 });
  assert.equal(full.total, scaled('lc', 50) + scaled('rc', 50));
  assert.equal(full.parts[1].total, 6);
  assert.equal(full.parts[7].total, 54);
  assert.equal(full.parts[5].blank, 3);
  const half = scoreOf(all.slice(100));
  assert.equal(half.lc, null);
  assert.equal(half.rc, scaled('rc', 50));
  assert.equal(half.total, null);
});

test('dựng lượt làm: cả đề thi thật có 2 phần (nghe theo audio, đọc 75 phút), Part, trộn đề, sổ câu sai', () => {
  const t = fakeTest();
  const tests = new Map([[t.id, t]]);
  const full = fullSession(t, 'exam');
  assert.equal(questionsOf(full, tests).length, 200);
  assert.deepEqual(full.sections.map(s => s.name), ['Listening', 'Reading']);
  assert.equal(full.sections[0].audio.to, 1020);
  assert.equal(full.sections[1].limitSec, 75 * 60);
  assert.equal(full.sections[1].from, full.sections[0].to + 1);
  assert.equal(full.sections[1].to, full.screens.length - 1);
  const practice = fullSession(t, 'practice');
  assert.equal(practice.sections.length, 1);
  assert.equal(practice.sections[0].audio, null);

  const rc = sectionSession(t, 'rc', 'exam');
  assert.deepEqual(questionsOf(rc, tests).map(x => x.q), Array.from({ length: 100 }, (_, i) => 101 + i));
  const lc = sectionSession(t, 'lc', 'exam');
  assert.equal(questionsOf(lc, tests).length, 100);
  assert.ok(lc.sections[0].audio);

  const p3 = partSession(t, 3, 'exam');
  assert.equal(questionsOf(p3, tests).length, 39);
  assert.ok(p3.sections[0].audio, 'thi Part nghe thì phát cả đoạn audio của Part');
  const p7 = partSession(t, 7, 'exam');
  assert.equal(p7.sections[0].limitSec, PARTS[6].minutes * 60);

  const t2 = fakeTest('t02');
  const two = new Map([[t.id, t], [t2.id, t2]]);
  let seed = 1;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const mix = mixSession([t, t2], 3, 9, rand);
  const qs = questionsOf(mix, two);
  assert.ok(qs.length >= 9 && qs.length <= 11, 'lấy theo nhóm nên có thể dư vài câu');
  assert.ok(qs.every(x => partOf(x.q) === 3));
  assert.equal(new Set(mix.screens.map(s => `${s.test}/${s.group}`)).size, mix.screens.length, 'không lặp nhóm');

  // câu sai trong cùng nhóm chỉ kéo nhóm đó vào một lần; câu của đề không có thì bỏ qua
  const nb = notebookSession(two, [{ test: 't02', q: 148 }, { test: 't01', q: 33 }, { test: 't01', q: 32 }, { test: 't09', q: 5 }]);
  assert.deepEqual(nb.screens, [{ test: 't01', group: 'p3-32' }, { test: 't02', group: 'p7-147' }]);
});

test('chấm bài: đúng khi chọn trùng đáp án, bỏ trống là sai', () => {
  const t = fakeTest();
  const tests = new Map([[t.id, t]]);
  const s = partSession(t, 5, 'practice');
  s.answers[qid('t01', 101)] = t.question(101).answer;
  s.answers[qid('t01', 102)] = t.question(102).answer === 'A' ? 'B' : 'A';
  const items = grade(s, tests);
  assert.equal(items.length, 30);
  assert.deepEqual(items.slice(0, 3).map(i => [i.ok, i.chosen !== null]), [[true, true], [false, true], [false, false]]);
});

test('đoạn audio của từng màn: Part 1, 2 theo câu, Part 3, 4 theo nhóm', () => {
  const t = fakeTest();
  assert.deepEqual(segmentOf(t, t.groupOf(7)), { from: 70, to: 78 });
  assert.deepEqual(segmentOf(t, t.groupOf(33)), { from: 320, to: 345 });
});

test('sổ câu sai: sai thì vào sổ, đúng 2 lần liên tiếp thì ra; câu đã lưu thì ở lại', () => {
  store.resetState();
  store.recordAnswer('t01:105', false);
  store.recordAnswer('t01:105', true);
  assert.ok(store.getState().notes['t01:105'], 'đúng một lần vẫn còn');
  store.recordAnswer('t01:105', true);
  assert.equal(store.getState().notes['t01:105'], undefined);
  store.recordAnswer('t01:106', true);
  assert.equal(store.getState().notes['t01:106'], undefined, 'đúng ngay thì không vào sổ');
  assert.equal(store.toggleSaved('t01:107'), true);
  store.recordAnswer('t01:107', true);
  store.recordAnswer('t01:107', true);
  assert.ok(store.getState().notes['t01:107'].saved);
  assert.equal(store.toggleSaved('t01:107'), false);
  assert.equal(store.getState().notes['t01:107'], undefined);
});

test('lịch sử: chuẩn hoá lần làm, tối đa MAX_ATTEMPTS, lấy lại lựa chọn gần nhất', () => {
  store.resetState();
  const attempt = (id, at, chosen) => ({ id, at, kind: 'part', mode: 'practice', title: 'P5', seconds: 61.4, items: [{ id: 't01:101', chosen, ok: chosen === 'A' }, { id: 'rác', chosen: 'A', ok: true }] });
  const a = store.addAttempt(attempt('a1', 1, 'B'));
  assert.equal(a.items.length, 1, 'bỏ câu có mã lạ');
  assert.equal(a.seconds, 61);
  store.addAttempt(attempt('a2', 2, 'A'));
  assert.equal(store.lastAnswers().get('t01:101').chosen, 'A');
  assert.equal(store.addAttempt({ id: 'x', at: 1, items: [] }), null);
  for (let i = 0; i < store.MAX_ATTEMPTS + 5; i += 1) store.addAttempt(attempt(`b${i}`, 10 + i, 'C'));
  assert.equal(store.getState().attempts.length, store.MAX_ATTEMPTS);
  assert.equal(store.getAttempt('b0'), null, 'lần cũ nhất bị bỏ');
  assert.ok(JSON.parse(mem.get(store.KEY)).attempts.length > 0, 'đã ghi vào localStorage');
});

test('nhập file sao lưu: từ chối file lạ; bỏ phần hỏng (lựa chọn lạ, bài dở thiếu khung, tốc độ lạ)', () => {
  assert.throws(() => store.replaceState(null));
  assert.throws(() => store.replaceState({ notes: {} }));
  const out = store.normalize({
    attempts: [{ id: 'ok', at: 5, items: [{ id: 't02:5', chosen: 'Z', ok: true }] }],
    notes: { 't01:5': { wrong: 2 }, 'xyz': { wrong: 1 }, 't01:6': { wrong: 0 } },
    prefs: { rate: 3, autoplay: false },
    session: { screens: [{ test: 't01', group: 'p1-1' }], sections: [{ from: 0, to: 4 }], cur: 0, section: 0, answers: {} },
  });
  assert.equal(out.attempts[0].items[0].chosen, null);
  assert.deepEqual(Object.keys(out.notes), ['t01:5']);
  assert.equal(out.prefs.rate, 1);
  assert.equal(out.prefs.autoplay, false);
  assert.equal(out.session, null, 'phần thi trỏ ra ngoài danh sách màn hình');
  const good = { screens: [{ test: 't01', group: 'p1-1' }], sections: [{ from: 0, to: 0 }], cur: 0, section: 0, answers: {} };
  assert.deepEqual(store.normalize({ attempts: [], session: good }).session, good);
});
