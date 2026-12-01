import test from 'node:test';
import assert from 'node:assert/strict';
import { VERB_GROUP, verbForms, verbNote } from '../js/verb-forms.js';
import { KANJI_WORDS, kanjiQuestion, kanjiPickQuestion, thiReadingQuestion, thiPickQuestion } from '../js/questions.js';
import { KANJI_THI } from '../data/kanji-thi.js';

const all = [...KANJI_WORDS, ...KANJI_THI];
const forms = word => {
  const w = all.find(x => x.word === word);
  const v = verbForms(w.word, w.kana);
  return [v.masu.word, v.masu.kana, v.te.word, v.te.kana];
};

test('mọi từ thể từ điển trong hai mục kanji đều có nhóm, và không có khóa thừa', () => {
  // Từ kết thúc bằng kana hàng う mà không phải số đếm (一つ...) hay trạng từ (近く) là động từ
  const verbs = new Set(all.filter(w => /[うくぐすつぬぶむる]$/.test(w.word) && !/^[一二三四五六七八九]つ$/.test(w.word) && w.word !== '近く').map(w => w.word));
  assert.deepEqual(Object.keys(VERB_GROUP).sort(), [...verbs].sort());
});

test('chia đúng theo từng nhóm và các ngoại lệ', () => {
  assert.deepEqual(forms('言う'), ['言います', 'いいます', '言って', 'いって']);
  assert.deepEqual(forms('書く'), ['書きます', 'かきます', '書いて', 'かいて']);
  assert.deepEqual(forms('行く'), ['行きます', 'いきます', '行って', 'いって']);
  assert.deepEqual(forms('話す'), ['話します', 'はなします', '話して', 'はなして']);
  assert.deepEqual(forms('立つ'), ['立ちます', 'たちます', '立って', 'たって']);
  assert.deepEqual(forms('読む'), ['読みます', 'よみます', '読んで', 'よんで']);
  assert.deepEqual(forms('走る'), ['走ります', 'はしります', '走って', 'はしって']);
  assert.deepEqual(forms('下りる'), ['下ります', 'おります', '下りて', 'おりて']);
  assert.deepEqual(forms('生まれる'), ['生まれます', 'うまれます', '生まれて', 'うまれて']);
  assert.deepEqual(forms('分かる'), ['分かります', 'わかります', '分かって', 'わかって']);
  assert.deepEqual(forms('食べる'), ['食べます', 'たべます', '食べて', 'たべて']);
  assert.deepEqual(forms('見る'), ['見ます', 'みます', '見て', 'みて']);
  assert.deepEqual(forms('来る'), ['来ます', 'きます', '来て', 'きて']);
});

test('ghi chú ngoại lệ chỉ hiện ở đúng từ', () => {
  for (const [word, kana] of [['走る', 'はしる'], ['入る', 'はいる']]) assert.match(verbNote(word, kana), /Nhìn giống nhóm 2/);
  for (const [word, kana] of [['分かる', 'わかる'], ['見る', 'みる'], ['下りる', 'おりる'], ['生まれる', 'うまれる']]) assert.doesNotMatch(verbNote(word, kana), /Nhìn giống/);
  assert.match(verbNote('行く', 'いく'), /ngoại lệ/);
  assert.equal(verbNote('高い', 'たかい'), '');
  assert.equal(verbNote('一つ', 'ひとつ'), '');
});

test('cả bốn dạng câu hỏi kanji đều giải thích thể ます và thể て cho động từ', () => {
  const k = KANJI_WORDS.find(w => w.word === '読む');
  const t = KANJI_THI.find(w => w.word === '言う');
  const rng = () => 0.5;
  for (const q of [kanjiQuestion(k, rng), kanjiPickQuestion(k, rng)]) assert.match(q.explain, /読みます \(よみます\)[\s\S]*読んで \(よんで\)/);
  for (const q of [thiReadingQuestion(t, rng), thiPickQuestion(t, rng)]) assert.match(q.explain, /言います \(いいます\)[\s\S]*言って \(いって\)/);
});
