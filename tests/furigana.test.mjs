import test from 'node:test';
import assert from 'node:assert/strict';
import { annotate, mainReading, parseRuby, stripRuby } from '../js/furigana.js';
import { KANJI_N4 as KANJI } from '../data/n4.js';

const show = text => annotate(text).map(p => (p.ruby ? `${p.text}[${p.ruby}]` : p.text)).join('');

test('mỗi chữ kanji N4 đều có cách đọc chính (toàn hiragana)', () => {
  for (const k of KANJI) {
    const r = mainReading(k);
    if (k.char === '々') continue; // dấu lặp chữ, không có cách đọc riêng
    assert.match(r, /^[぀-ゟ]+$/, `${k.char}: ${r}`);
  }
});

test('annotate: từ trong từ vựng N4, gốc động từ + okurigana', () => {
  assert.equal(show('経験'), '経験[けいけん]');
  assert.equal(show('小説を 読みます'), '小説[しょうせつ]を 読みます');
  assert.equal(show('片付けて'), '片付[かたづ]けて');
});

test('annotate: chữ có nhiều cách đọc chọn theo ngữ cảnh', () => {
  assert.equal(show('来ます'), '来[き]ます');
  assert.equal(show('来ない'), '来[こ]ない');
  assert.equal(show('来る'), '来[く]る');
  assert.equal(show('出ます'), '出[で]ます');
  assert.equal(show('出して'), '出[だ]して');
  assert.equal(show('入ります'), '入[はい]ります');
  assert.equal(show('入れます'), '入[い]れます');
});

test('annotate: thứ trong tuần, ngày tháng, số và đơn vị đếm', () => {
  assert.equal(show('月よう日'), '月[げつ]よう日[び]');
  assert.equal(show('日よう日'), '日[にち]よう日[び]');
  assert.equal(show('6月11日(月)'), '6月[がつ]11日[にち](月[げつ])');
  assert.equal(show('1日と 20日'), '1日[ついたち]と 20日[はつか]');
  assert.equal(show('十時 十二時 九時'), '十時[じゅうじ] 十二時[じゅうにじ] 九時[くじ]');
  assert.equal(show('三百円 四百円'), '三百円[さんびゃくえん] 四百円[よんひゃくえん]');
  assert.equal(show('十五分 一分 三分'), '十五分[じゅうごふん] 一分[いっぷん] 三分[さんぷん]');
  assert.equal(show('1000円'), '1000円[えん]');
});

test('annotate: từ ghép không đọc ghép từng chữ', () => {
  assert.equal(show('一日中'), '一日中[いちにちじゅう]');
  assert.equal(show('一日 あめ'), '一日[いちにち] あめ');
  assert.equal(show('四月一日'), '四月[しがつ]一日[ついたち]');
  assert.equal(show('一か月'), '一か月[いっかげつ]');
  assert.equal(show('一かい 三がい 一ばん'), '一[いっ]かい 三[さん]がい 一[いち]ばん');
  assert.equal(show('大学生 高校生 運転手'), '大学生[だいがくせい] 高校生[こうこうせい] 運転手[うんてんしゅ]');
  assert.equal(show('午前中に 国際センター'), '午前中[ごぜんちゅう]に 国際[こくさい]センター');
  assert.equal(show('今度 北口 体験'), '今度[こんど] 北口[きたぐち] 体験[たいけん]');
  assert.equal(show('熱い 真ん中 何時間'), '熱[あつ]い 真ん中[まんなか] 何時間[なんじかん]');
  assert.equal(show('馬さん'), '馬さん');
});

test('annotate: cách đọc đổi theo kana đứng sau', () => {
  assert.equal(show('何と 何の 何を'), '何[なん]と 何[なん]の 何[なに]を');
});

test('annotate: thứ viết bằng 曜 và thứ viết tắt trong danh sách', () => {
  assert.equal(show('土曜日'), '土[ど]曜[よう]日[び]');
  assert.equal(show('月・火'), '月[げつ]・火[か]');
  assert.equal(show('月、水、金は'), '月[げつ]、水[すい]、金[きん]は');
});

test('annotate: chữ chưa biết cách đọc thì để nguyên, không đoán; câu toàn kana không đổi', () => {
  assert.equal(show('鬱'), '鬱');
  assert.equal(show('あさ ごはんを たべます。'), 'あさ ごはんを たべます。');
  assert.equal(annotate('').length, 0);
});


test('annotate: từ N5 cơ bản không bị đoán theo từ điển N4', () => {
  assert.equal(show('行きます'), '行[い]きます');
  assert.equal(show('行って'), '行[い]って');
  assert.equal(show('行います'), '行[おこな]います');
  assert.equal(show('文を'), '文[ぶん]を');
  assert.equal(show('作り方'), '作[つく]り方[かた]');
  assert.equal(show('の方が'), 'の方[ほう]が');
  assert.equal(show('出さない'), '出[だ]さない');
  assert.equal(show('外に'), '外[そと]に');
  assert.ok(show('机の上を').endsWith('上[うえ]を'));
  assert.equal(show('楽しかった'), '楽[たの]しかった');
  assert.equal(show('次の'), '次[つぎ]の');
  assert.equal(show('親切'), '親切[しんせつ]');
  assert.ok(show('二か月').endsWith('か月[げつ]'));
  assert.equal(show('1回'), '1回[かい]');
});

test('furigana ghi sẵn: chữ[cách đọc] ngay sau cụm chữ Hán, okurigana để ngoài', () => {
  assert.deepEqual(parseRuby('引[ひ]っ越[こ]しの 荷物[にもつ]は'), [
    { text: '引', ruby: 'ひ' },
    { text: 'っ' },
    { text: '越', ruby: 'こ' },
    { text: 'しの ' },
    { text: '荷物', ruby: 'にもつ' },
    { text: 'は' },
  ]);
  assert.deepEqual(parseRuby('14世紀[せいき]に'), [{ text: '14' }, { text: '世紀', ruby: 'せいき' }, { text: 'に' }]);
  assert.equal(stripRuby('ごみは どこに 出[だ]したら いいですか'), 'ごみは どこに 出したら いいですか');
  // chưa ghi furigana thì đoán theo từ điển như annotate
  assert.deepEqual(parseRuby('はい。'), [{ text: 'はい。' }]);
});
