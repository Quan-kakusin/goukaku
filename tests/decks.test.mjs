import test from 'node:test';
import assert from 'node:assert/strict';
import { DECKS, deckOfLevel, decksFor, kindIds, allIds, memoryIdOfQuestion, reviewCards, POS, selectionName } from '../js/decks.js';
import { resolveQuestion } from '../js/questions.js';
import { getAllWords } from '../js/deck.js';

const rng = () => 0.3;
const n4 = deckOfLevel('n4');

test('app chỉ có một bộ từ vựng: N4', () => {
  assert.deepEqual(DECKS.map(d => d.id), ['vocab4']);
  assert.equal(decksFor('n4').length, 1);
  assert.deepEqual(decksFor('n5'), []);
});

test('N4: đúng 25 nhóm Bài 26–50; mỗi bài có từ vựng, id thẻ không trùng, đủ 1081 từ và 269 kanji', () => {
  const groups = n4.groups();
  assert.deepEqual(groups.slice(0, 25).map(g => g.id), Array.from({ length: 25 }, (_, i) => String(i + 26)));
  assert.equal(groups.length, 25);
  for (const g of groups) {
    assert.ok(g.cards.length > 0, `${g.id}: nhóm rỗng`);
    for (const c of g.cards) for (const f of ['id', 'word', 'kana', 'vi']) assert.ok(c[f], `thẻ ${c.id} thiếu ${f}`);
  }
  for (const g of groups.slice(0, 25)) assert.ok(g.cards.some(c => c.deck === 'vocab'), `${g.id}: không có từ vựng`);
  const cards = groups.flatMap(g => g.cards);
  assert.equal(cards.filter(c => c.deck === 'vocab').length, 1081);
  assert.equal(cards.filter(c => c.deck === 'kanji').length, 269);
  assert.equal(new Set(cards.map(c => c.id)).size, cards.length);
  assert.equal(allIds(n4).length, cards.length);
});

test('trang chủ đếm tiến độ theo loại: từ vựng và kanji', () => {
  const kinds = kindIds('n4');
  assert.deepEqual(kinds.map(k => k.kind), ['vocab', 'kanji']);
  assert.equal(kinds[0].ids.length, 1081);
  assert.equal(kinds[1].ids.length, 269);
});

test('chọn bài cho ra đúng thẻ của bài đó; chọn nhiều bài gộp lại; chọn tất cả không có thẻ trùng', () => {
  const [g1, g2] = n4.groups();
  assert.deepEqual(n4.cards([g1.id]).map(c => c.id), g1.ids);
  assert.ok(n4.cards([g1.id, g2.id]).length >= g1.ids.length);
  const all = n4.cards(n4.groups().map(g => g.id));
  assert.equal(new Set(all.map(c => c.id)).size, all.length);
});

test('loại từ: mọi từ có loại hợp lệ, học riêng từng loại được (có đủ danh từ, động từ, tính từ)', () => {
  const vocab = n4.cards(n4.groups().map(g => g.id)).filter(c => c.deck === 'vocab');
  const keys = new Set(POS.map(([k]) => k));
  const count = {};
  for (const c of vocab) {
    assert.ok(keys.has(c.pos), `${c.id}: ${c.type}`);
    count[c.pos] = (count[c.pos] ?? 0) + 1;
  }
  for (const k of ['noun', 'v1', 'v2', 'suru', 'adji', 'adjna', 'adv']) assert.ok(count[k] >= 10, `${k}: ${count[k]}`);
  assert.equal(vocab.length, Object.values(count).reduce((a, b) => a + b, 0));
  const verbs = vocab.filter(c => c.pos === 'v1');
  assert.ok(verbs.every(c => /^Động từ nhóm I/.test(c.type)));
});

test('từ nhiều cách đọc: cách đầu là chính, các cách còn lại nhận thêm khi gõ', () => {
  const w = n4.cards(n4.groups().map(g => g.id)).find(c => c.kanji === '毎年');
  assert.equal(w.kana, 'まいとし');
  assert.deepEqual(w.alts, ['まいねん']);
});

test('trắc nghiệm trộn từ vựng và kanji; id câu quy về đúng mục tiến độ; "Tất cả" ra đủ số mục', () => {
  const cards = n4.cards(['26', '27']);
  const all = n4.quiz(cards, { count: 'all', rng });
  assert.ok(all.length > 20, 'ra nhiều hơn mặc định 20 câu khi chọn Tất cả');
  assert.ok(all.length <= cards.length);
  for (const q of all) assert.ok(memoryIdOfQuestion(q), `${q.id} không có mục tiến độ`);
  const qs = n4.quiz(cards, { count: 30, rng });
  assert.equal(qs.length, 30);
  assert.ok(qs.some(q => memoryIdOfQuestion(q).startsWith('n4:')) && qs.some(q => memoryIdOfQuestion(q).startsWith('kj:')));
});

test('câu hỏi dựng lại từ id vẫn quy về đúng mục; câu của đề thi thử không ghi tiến độ', () => {
  const deck = getAllWords();
  const q = resolveQuestion('v:n4:出す', { deck, rng });
  assert.equal(memoryIdOfQuestion(q), 'n4:出す');
  assert.equal(memoryIdOfQuestion({ id: 'j:de-01:1-1', ref: { word: '学校' } }), null);
  assert.equal(memoryIdOfQuestion(null), null);
});

test('gõ romaji: mục có id để ghi tiến độ; kanji nhìn chữ Hán gõ cách đọc', () => {
  const items = n4.typingItems(n4.cards(['26', '27']));
  assert.ok(items.length > 0);
  for (const it of items) for (const f of ['id', 'word', 'kana', 'vi']) assert.ok(it[f], `mục gõ thiếu ${f}`);
  assert.ok(items.some(it => it.kj === true), 'có mục kanji');
  assert.ok(items.some(it => it.kj === undefined && it.id.startsWith('n4:')), 'có mục từ vựng');
});

test('ôn nhanh: lấy mục của đúng cấp đang học', () => {
  const list = reviewCards(10, rng, 'n4');
  assert.equal(list.length, 10);
  assert.ok(list.every(c => c.id.startsWith('n4:') || c.id.startsWith('kj:')));
});

test('tên các bài đang chọn: gộp số liền nhau, nhóm Từ của bạn ghi tên, chưa chọn là cả bộ', () => {
  const g = id => deckOfLevel('n4').groups().find(x => x.id === id);
  assert.equal(selectionName([]), 'Cả bộ');
  assert.equal(selectionName([g('26')]), 'Bài 26');
  assert.equal(selectionName([g('30'), g('26'), g('27'), g('28')]), 'Bài 26–28, 30');
  const own = { id: '0', label: '+', name: 'Từ của bạn' };
  assert.equal(selectionName([own, g('41')]), 'Bài 41 · Từ của bạn');
  assert.equal(selectionName([own]), 'Từ của bạn');
  assert.equal(selectionName(deckOfLevel('n4').groups()), 'Bài 26–50');
});
