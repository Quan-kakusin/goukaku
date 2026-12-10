// Kiểm tra dữ liệu nội dung. Khi bạn thêm từ vựng hoặc kanji, các test này bắt lỗi nhập liệu phổ biến.
import test from 'node:test';
import assert from 'node:assert/strict';
import { N4_LESSONS as LESSONS, N4_VOCAB as VOCAB, KANJI_N4, POS, posOf } from '../data/n4.js';

const KANA_ONLY = /^[぀-ヿー]+$/;

// ---------- Cấu trúc 25 bài N4 (Bài 26–50) ----------
test('có đủ 25 bài N4 đánh số 26–50 liên tục, mỗi bài có đủ từ vựng', () => {
  assert.equal(LESSONS.length, 25);
  LESSONS.forEach((l, i) => {
    assert.equal(l.n, 26 + i);
    assert.ok(l.vocab.length >= 20, `Bài ${l.n} chỉ có ${l.vocab.length} từ`);
  });
});

// ---------- Từ vựng ----------
test('từ vựng N4: id duy nhất, đủ trường, cách đọc toàn kana, ví dụ đi kèm nghĩa, có loại từ', () => {
  const ids = VOCAB.map(w => w.id);
  assert.equal(new Set(ids).size, ids.length, 'id từ trùng');
  const pos = new Set(POS.map(([k]) => k));
  for (const l of LESSONS) {
    for (const w of l.vocab) {
      for (const f of ['word', 'kana', 'vi', 'type']) assert.ok(typeof w[f] === 'string' && w[f].length > 0, `${w.id} thiếu ${f}`);
      assert.ok(KANA_ONLY.test(w.kana), `${w.id}: cách đọc phải toàn kana (${w.kana})`);
      assert.equal(w.lesson, l.n);
      assert.equal(Boolean(w.ex), Boolean(w.exVi), `${w.id}: câu ví dụ và nghĩa phải đi cùng nhau`);
      assert.ok(pos.has(w.pos), `${w.id}: loại từ "${w.type}" chưa xếp được`);
    }
  }
  assert.equal(VOCAB.length, 1017);
});

test('id từ vựng giữ dạng n4:<chữ gốc>, còn word chỉ là kana', () => {
  assert.ok(VOCAB.every(w => w.id === `n4:${w.kanji}`));
  assert.ok(VOCAB.every(w => w.word === w.kana));
});

test('loại từ lấy loại đầu tiên ghi trong file', () => {
  assert.equal(posOf('Danh từ; Trạng từ'), 'noun');
  assert.equal(posOf('Động từ nhóm I'), 'v1');
  assert.equal(posOf('Động từ nhóm III'), 'v2');
  assert.equal(posOf('Danh động từ (する)'), 'suru');
  assert.equal(posOf('Tính từ な; Danh từ'), 'adjna');
  assert.equal(posOf('Cụm / Thành ngữ; Động từ nhóm II'), 'phrase');
  assert.equal(posOf('Hậu tố'), 'other');
});

// ---------- Kanji N4 ----------
test('kanji N4: 384 chữ không trùng, đủ thông tin, từ ví dụ chứa đúng chữ và đọc toàn kana', () => {
  assert.equal(KANJI_N4.length, 384);
  const chars = KANJI_N4.map(k => k.char);
  assert.equal(new Set(chars).size, chars.length, 'kanji trùng');
  for (const k of KANJI_N4) {
    assert.equal([...k.char].length, 1, `${k.char}: phải là một ký tự`);
    for (const f of ['hv', 'vi', 'on', 'kun', 'group']) assert.ok(k[f] || (f === 'kun' || f === 'on'), `${k.char} thiếu ${f}`);
    assert.ok(k.words.length >= 2, `${k.char}: cần ít nhất 2 từ ví dụ`);
    for (const w of k.words) {
      assert.ok(w.word.includes(k.char), `${k.char}: từ "${w.word}" không chứa chữ này`);
      assert.ok(KANA_ONLY.test(w.kana), `${k.char}: cách đọc "${w.kana}" phải toàn kana`);
    }
  }
});
