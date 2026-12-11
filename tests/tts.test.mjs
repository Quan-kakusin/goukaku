import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseVoices } from '../js/tts.js';

const v = (name, lang = 'ja-JP') => ({ name, lang });

test('chooseVoices: nữ và nam mỗi người một giọng, ưu tiên giọng Natural', () => {
  const r = chooseVoices([v('Microsoft Zira', 'en-US'), v('Microsoft Haruka'), v('Microsoft Ichiro'), v('Microsoft Nanami Online (Natural)'), v('Microsoft Keita Online (Natural)')]);
  assert.equal(r.female.name, 'Microsoft Nanami Online (Natural)');
  assert.equal(r.male.name, 'Microsoft Keita Online (Natural)');
});

test('chooseVoices: chỉ có một giọng thì không có giọng nam riêng; không có giọng Nhật thì null', () => {
  const one = chooseVoices([v('Google 日本語')]);
  assert.equal(one.female.name, 'Google 日本語');
  assert.equal(one.male, null);
  assert.equal(chooseVoices([v('Zira', 'en-US')]).female, null);
});

test('chooseVoices: Edge đặt tên giọng bằng chữ Nhật', () => {
  const r = chooseVoices([v('Microsoft Ayumi - Japanese (Japan)'), v('Microsoft Ichiro - Japanese (Japan)'), v('Microsoft 七海 Online (Natural) - Japanese (Japan)'), v('Microsoft 圭太 Online (Natural) - Japanese (Japan)')]);
  assert.match(r.female.name, /七海/);
  assert.match(r.male.name, /圭太/);
});
