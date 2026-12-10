import { test } from 'node:test';
import assert from 'node:assert/strict';
import { studyInfo } from '../js/explain.js';

const words = [{ id: 'n4:向こう', word: 'むこう', kanji: '向こう', kana: 'むこう', vi: 'phía bên kia', ex: 'かわのむこう。', exVi: 'Bên kia sông.' }];
const kanji = [{ char: '悪', hv: 'ÁC', vi: 'xấu', note: 'mẹo' }];
const kanjiWords = [{ word: '悪口', kana: 'わるくち', vi: 'nói xấu', kanji: '悪' }];

test('câu từ vựng: cách viết chữ Hán, cách đọc, nghĩa và ví dụ của từ', () => {
  const info = studyInfo({ ref: { wordId: 'n4:向こう' } }, { words });
  assert.equal(info.written, '向こう');
  assert.equal(info.kana, 'むこう');
  assert.equal(info.ex, 'かわのむこう。');
});

test('câu kanji kèm Hán Việt và mẹo nhớ của chữ', () => {
  assert.deepEqual([studyInfo({ ref: { word: '悪口' } }, { kanjiWords, kanji }).hv, studyInfo({ ref: { char: '悪' } }, { kanji }).note], ['悪 ÁC', 'mẹo']);
});

test('câu đề thi thử hoặc mục không tìm thấy: null', () => {
  assert.equal(studyInfo({ ref: { mock: 'x' } }), null);
  assert.equal(studyInfo({ ref: { wordId: 'khong-co' } }, { words }), null);
});
