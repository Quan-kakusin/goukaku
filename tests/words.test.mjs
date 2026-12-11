import test from 'node:test';
import assert from 'node:assert/strict';
import { pickWords, poolSize, scoreFlash, scoreTyping, isCorrect, POINTS } from '../js/words.js';
import { N4_VOCAB as VOCAB } from '../data/n4.js';

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('pickWords: đúng phạm vi bài, đủ số từ, không trùng cách đọc, lặp lại được với cùng hạt giống', () => {
  const a = pickWords({ deck: VOCAB, lessons: [28], count: 10, rng: seeded(1) });
  assert.equal(a.length, 10);
  assert.ok(a.every(w => w.lesson === 28));
  assert.equal(new Set(a.map(w => w.kana)).size, 10);
  assert.deepEqual(a.map(w => w.id), pickWords({ deck: VOCAB, lessons: [28], count: 10, rng: seeded(1) }).map(w => w.id));
  assert.notDeepEqual(a.map(w => w.id), pickWords({ deck: VOCAB, lessons: [28], count: 10, rng: seeded(2) }).map(w => w.id));
});

test('pickWords: "all" lấy hết, ít từ hơn số yêu cầu thì lấy hết những gì có', () => {
  const all = pickWords({ deck: VOCAB, lessons: [45], count: 'all', rng: seeded(1) });
  assert.equal(all.length, poolSize(VOCAB, [45]));
  assert.equal(pickWords({ deck: VOCAB, lessons: [45], count: 500, rng: seeded(1) }).length, all.length);
  assert.deepEqual(pickWords({ deck: VOCAB, lessons: [0], count: 10, rng: seeded(1) }), []);
});

test('scoreFlash: đếm thẻ nhớ và phần trăm', () => {
  assert.deepEqual(scoreFlash([{ known: true }, { known: false }, { known: true }, { known: true }]), { total: 4, known: 3, unknown: 1, percent: 75 });
  assert.equal(scoreFlash([]).percent, 0);
});

test('scoreTyping: đúng ngay 1 điểm, đúng sau khi gõ lại nửa điểm, bỏ qua và xem đáp án 0 điểm', () => {
  const r = scoreTyping([{ outcome: 'first' }, { outcome: 'retry' }, { outcome: 'skipped' }, { outcome: 'revealed' }]);
  assert.equal(r.points, POINTS.first + POINTS.retry);
  assert.equal(r.percent, 38);
  assert.deepEqual([r.first, r.retry, r.skipped, r.revealed, r.total], [1, 1, 1, 1, 4]);
  assert.equal(scoreTyping([]).percent, 0);
  assert.equal(scoreTyping([{ outcome: 'first' }, { outcome: 'first' }]).percent, 100);
});

test('isCorrect: nhận romaji (kể cả ou/o), kana; sai thì không nhận', () => {
  const w = { word: 'がっこう', kana: 'がっこう' };
  assert.ok(isCorrect('gakkou', w));
  assert.equal(isCorrect('gakko', w), false, 'thiếu âm dài là sai');
  assert.ok(isCorrect('gakkoo', w), 'oo và ou là cùng một âm dài');
  assert.equal(isCorrect('おじい', { word: 'おじ', kana: 'おじ' }), false, 'ông không phải chú');
  assert.equal(isCorrect('ojii', { word: 'おじ', kana: 'おじ' }), false);
  assert.ok(isCorrect('こおひい', { word: 'コーヒー', kana: 'コーヒー' }));
  assert.ok(isCorrect(' GAKKOU ', w));
  assert.ok(isCorrect('がっこう', w));
  assert.equal(isCorrect('gakkoo', { word: 'x', kana: 'ねこ' }), false);
  assert.equal(isCorrect('', w), false);
  assert.ok(isCorrect('konnichiwa', { word: 'こんにちは', kana: 'こんにちは', romaji: 'konnichiwa' }));
});

test('pickWords: chọn nhiều bài lấy từ của tất cả các bài đó', () => {
  const words = pickWords({ deck: VOCAB, lessons: [27, 32], count: 'all', rng: seeded(1) });
  assert.ok(words.some(w => w.lesson === 27) && words.some(w => w.lesson === 32));
  assert.ok(words.every(w => [27, 32].includes(w.lesson)));
});

test('pickWords: tắt trộn thì giữ thứ tự trong sách (theo bài tăng dần), bật trộn thì đổi thứ tự', () => {
  const ordered = pickWords({ deck: VOCAB, lessons: [28, 26, 27], count: 'all', rng: seeded(1), shuffle: false });
  const lessons = ordered.map(w => w.lesson);
  assert.deepEqual(lessons, [...lessons].sort((a, b) => a - b), 'theo thứ tự bài');
  assert.deepEqual(ordered.map(w => w.id), pickWords({ deck: VOCAB, lessons: [28, 26, 27], count: 'all', rng: seeded(99), shuffle: false }).map(w => w.id), 'không phụ thuộc hạt giống');
  const mixed = pickWords({ deck: VOCAB, lessons: [28, 26, 27], count: 'all', rng: seeded(1) });
  assert.equal(mixed.length, ordered.length);
  assert.notDeepEqual(mixed.map(w => w.id), ordered.map(w => w.id));
  assert.deepEqual(pickWords({ deck: VOCAB, lessons: [26], count: 5, rng: seeded(1), shuffle: false }).map(w => w.id), ordered.filter(w => w.lesson === 26).slice(0, 5).map(w => w.id), 'lấy từ đầu bài');
});

test('vocabSet: trắc nghiệm từ vựng, mỗi từ tối đa một câu 4 đáp án, đúng chiều đã chọn, dựng lại được từ id', async () => {
  const { vocabSet } = await import('../js/quiz-set.js');
  const { resolveQuestion } = await import('../js/questions.js');
  const words = pickWords({ deck: VOCAB, lessons: [26, 27, 28], count: 'all', rng: seeded(2) });
  for (const dir of ['mix', 'meaning', 'word']) {
    const qs = vocabSet(words, VOCAB, dir, seeded(3));
    assert.ok(qs.length >= words.length - 3, `${dir}: ${qs.length}/${words.length}`);
    assert.equal(new Set(qs.map(q => q.ref.wordId)).size, qs.length);
    for (const q of qs) {
      assert.equal(q.choices.length, 4);
      assert.equal(new Set(q.choices).size, 4);
      assert.ok(q.choices.includes(q.answer));
      assert.ok(resolveQuestion(q.id, { deck: VOCAB }));
    }
    // vài từ trùng cách viết với từ khác (こちら, どちら) không hỏi nghĩa được nên đổi sang chiều kia
    if (dir !== 'mix') assert.ok(qs.filter(q => q.kind === dir).length >= qs.length * 0.85);
  }
  const mix = vocabSet(words, VOCAB, 'mix', seeded(4));
  assert.ok(mix.some(q => q.kind === 'meaning') && mix.some(q => q.kind === 'word'));
});
