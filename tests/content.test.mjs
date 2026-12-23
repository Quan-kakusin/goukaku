// Kiểm tra dữ liệu nội dung. Khi bạn thêm từ vựng hoặc kanji, các test này bắt lỗi nhập liệu phổ biến.
import test from 'node:test';
import assert from 'node:assert/strict';
import { N4_LESSONS as LESSONS, N4_VOCAB as VOCAB, KANJI_N4, KANJI_LOOKUP_N4, POS, posOf } from '../data/n4.js';
import { parseRuby, stripRuby } from '../js/furigana.js';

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
  assert.equal(VOCAB.length, 1081);
});

test('id từ vựng dạng n4:<chữ> (hoặc n4:<mã cũ> để giữ tiến độ), còn word chỉ là kana', () => {
  assert.ok(VOCAB.every(w => w.id.startsWith('n4:') && w.id.length > 3));
  assert.ok(VOCAB.every(w => w.word === w.kana));
});

// ---------- Hội thoại (chép từ sách) ----------
// Câu tiếng Việt và câu tiếng Nhật đi cặp (hội thoại, mẫu câu, ví dụ): tiếng Nhật có furigana ghi sẵn cho mọi chữ Hán
function checkPair(n, vi, ja) {
  for (const s of [vi, ja]) assert.ok(typeof s === 'string' && s.trim() === s && s.length > 0, `Bài ${n}: câu rỗng ${JSON.stringify([vi, ja])}`);
  assert.match(ja, /[぀-ヿ㐀-鿿]/, `Bài ${n}: câu tiếng Nhật không có chữ Nhật: ${ja}`);
  assert.doesNotMatch(stripRuby(ja), /[a-zà-ỹ]{3}/, `Bài ${n}: câu tiếng Nhật lẫn chữ Latin: ${ja}`);
  assert.doesNotMatch(vi, /^[…．.]/, `Bài ${n}: câu tiếng Việt còn dấu … ở đầu: ${vi}`);
  for (const p of parseRuby(ja)) {
    if (p.ruby) assert.match(p.ruby, /^[぀-ヿー]+$/, `Bài ${n}: cách đọc lạ "${p.ruby}" trong ${ja}`);
    else assert.doesNotMatch(p.text, /[㐀-鿿々]/, `Bài ${n}: chữ Hán thiếu furigana "${p.text}" trong ${ja}`);
  }
}

test('hội thoại: bài nào cũng có, lượt nói đủ người nói, lời Việt, câu Nhật và giọng đọc; từ của mục 会話 có trong bài', () => {
  for (const l of LESSONS) {
    assert.ok(l.kaiwa, `Bài ${l.n} thiếu hội thoại`);
    assert.ok(l.kaiwa.title && l.title === l.kaiwa.title, `Bài ${l.n}: thiếu tên hội thoại`);
    assert.ok(l.kaiwa.lines.length >= 4, `Bài ${l.n}: hội thoại quá ngắn`);
    for (const line of l.kaiwa.lines) {
      assert.equal(line.length, 3, `Bài ${l.n}: lượt nói phải là [người nói, lời tiếng Việt, câu tiếng Nhật]`);
      assert.ok(line[0] && !line[0].endsWith(':'), `Bài ${l.n}: tên người nói rỗng hoặc còn dấu hai chấm`);
      checkPair(l.n, line[1], line[2]);
      assert.ok(['男', '女'].includes(l.kaiwa.voice[line[0]]), `Bài ${l.n}: chưa có giọng đọc cho ${line[0]}`);
    }
    checkPair(l.n, l.kaiwa.title, l.kaiwa.titleJa);
    assert.equal(typeof l.kaiwa.checked, 'boolean');
    const written = new Set(l.vocab.map(w => w.kanji));
    for (const w of l.kaiwa.words) assert.ok(written.has(w), `Bài ${l.n}: từ hội thoại "${w}" không có trong từ vựng của bài`);
  }
});

test('mẫu câu và ví dụ: bài nào cũng có, mỗi câu là [câu Việt, câu Nhật], ví dụ có 1–4 lượt', () => {
  for (const l of LESSONS) {
    assert.ok(l.bunkei.length >= 2 && l.bunkei.length <= 6, `Bài ${l.n}: ${l.bunkei.length} mẫu câu`);
    assert.ok(l.reibun.length >= 4 && l.reibun.length <= 12, `Bài ${l.n}: ${l.reibun.length} ví dụ`);
    for (const pair of l.bunkei) {
      assert.equal(pair.length, 2, `Bài ${l.n}: mẫu câu phải là [câu Việt, câu Nhật]`);
      checkPair(l.n, ...pair);
    }
    for (const turns of l.reibun) {
      assert.ok(turns.length >= 1 && turns.length <= 4, `Bài ${l.n}: ví dụ có ${turns.length} lượt`);
      for (const pair of turns) {
        assert.equal(pair.length, 2, `Bài ${l.n}: lượt ví dụ phải là [câu Việt, câu Nhật]`);
        checkPair(l.n, ...pair);
      }
    }
  }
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
test('kanji N4: 269 chữ học theo bài, 384 chữ để tra cứu, không trùng, đủ thông tin, từ ví dụ chứa đúng chữ và đọc toàn kana', () => {
  assert.equal(KANJI_N4.length, 269);
  assert.equal(KANJI_LOOKUP_N4.length, 384);
  const chars = KANJI_LOOKUP_N4.map(k => k.char);
  assert.equal(new Set(chars).size, chars.length, 'kanji trùng');
  for (const k of KANJI_LOOKUP_N4) {
    assert.equal([...k.char].length, 1, `${k.char}: phải là một ký tự`);
    for (const f of ['hv', 'vi', 'on', 'kun', 'group']) assert.ok(k[f] || (f === 'kun' || f === 'on'), `${k.char} thiếu ${f}`);
    assert.ok(k.words.length >= 2, `${k.char}: cần ít nhất 2 từ ví dụ`);
    for (const w of k.words) {
      assert.ok(w.word.includes(k.char), `${k.char}: từ "${w.word}" không chứa chữ này`);
      assert.ok(KANA_ONLY.test(w.kana), `${k.char}: cách đọc "${w.kana}" phải toàn kana`);
    }
  }
});

test('kanji học theo bài là chữ có trong từ vựng sách, nằm ở bài đầu tiên gặp; chữ không có trong sách chỉ để tra cứu', () => {
  const first = new Map();
  for (const l of LESSONS) for (const w of l.vocab) for (const c of w.kanji) if (!first.has(c)) first.set(c, l.n);
  for (const k of KANJI_N4) assert.equal(k.lesson, first.get(k.char), `${k.char}: đang ở ${k.group}, phải ở Bài ${first.get(k.char)}`);
  for (const k of KANJI_LOOKUP_N4.filter(x => !x.lesson)) assert.ok(!first.has(k.char), `${k.char}: có trong từ vựng Bài ${first.get(k.char)}, phải chuyển vào bài đó`);
});

test('từ ví dụ của kanji: các từ trong sách có chữ đó đứng đầu, theo thứ tự bài', () => {
  // Chữ trong sách bỏ ngoặc vuông, dấu －/〜 và chú thích (…); câu nói nguyên câu (kết thúc bằng 。) không tính
  const norm = s => s.replace(/[[\]]/g, '').replace(/[〜～－]/g, '').replace(/\(.*?\)/g, '').trim();
  const book = [...new Set(VOCAB.flatMap(w => w.kanji.split('、').filter(f => !f.endsWith('。')).map(f => `${norm(f)}|${w.kana}`)))];
  for (const k of KANJI_N4) {
    const want = book.filter(b => b.split('|')[0].includes(k.char));
    assert.deepEqual(k.words.slice(0, want.length).map(w => `${w.word}|${w.kana}`), want, `${k.char}: từ trong sách phải đứng đầu`);
  }
});
