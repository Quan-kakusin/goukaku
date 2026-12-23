// Furigana (chữ hiragana nhỏ phía trên chữ Hán) cho mục Kanji và đề thi thử.
// Hàm thuần (trừ phần nhớ lựa chọn bật/tắt): không đụng DOM, test được.

import { N4_VOCAB, KANJI_LOOKUP_N4 } from '../data/n4.js';
import { toHiragana } from './kana-data.js';

const HAN = /[㐀-鿿々]/;
const HAN_RUN = /^[㐀-鿿々]+/;
const isKana = c => /[぀-ヿー]/.test(c);

// Cách đọc chính của một chữ, hiện phía trên chữ ở mục Kanji: âm Kun đầu tiên, không có thì lấy âm On đổi sang hiragana
export function mainReading(k) {
  const kun = k.kun.split(/[,、]/).map(t => t.replace(/[(（].*?[)）]/g, '').trim()).find(t => /^[぀-ゟ]+$/.test(t));
  return kun ?? toHiragana(k.on.split(/[,、]/)[0].trim());
}

// ---- Tự gắn furigana cho câu trong đề, dựa trên từ vựng đã có trong app ----
// Chỉ gắn khi biết chắc cách đọc cả từ; chữ Hán nào không có trong từ điển thì để nguyên, không đoán.
const dict = new Map(); // từ (có chữ Hán) → cách đọc
const stems = new Map(); // gốc động từ/tính từ (chữ Hán, kèm okurigana ngay sau) → cách đọc

function addPair(word, kana) {
  if (!HAN.test(word) || !kana || word === kana) return;
  if (!dict.has(word)) dict.set(word, kana);
  // 食べる/たべる → gốc 食 = た (chỉ dùng khi chữ Hán đứng trước okurigana)
  const m = word.match(/^([㐀-鿿々]+)([぀-ゟ]+)$/);
  if (m && kana.endsWith(m[2]) && kana.length > m[2].length) {
    const reading = kana.slice(0, -m[2].length);
    const old = stems.get(m[1]);
    stems.set(m[1], old === undefined || old === reading ? reading : null); // null = nhiều cách đọc khác nhau, không dùng
  }
}
for (const w of N4_VOCAB) addPair(w.kanji, w.kana);
// Sách ghi động từ ở thể ます; đề thi hay dùng thể từ điển (運ぶ, 通る) và danh từ của động từ する (質問, 運動)
const U_ROW = { い: 'う', き: 'く', ぎ: 'ぐ', し: 'す', ち: 'つ', に: 'ぬ', び: 'ぶ', み: 'む', り: 'る' };
function plainForms(word, kana, pos) {
  if (!word.endsWith('ます') || !kana.endsWith('ます')) return [];
  const [w, k] = [word.slice(0, -2), kana.slice(0, -2)];
  if ((pos === 'suru' || pos === 'v2') && w.endsWith('し')) return [[w.slice(0, -1), k.slice(0, -1)], [`${w.slice(0, -1)}する`, `${k.slice(0, -1)}する`]];
  if (pos === 'v2' && w.endsWith('来')) return [[`${w}る`, `${k.slice(0, -1)}くる`]];
  if (pos === 'v2') return [[`${w}る`, `${k}る`]];
  if (pos === 'v1' && U_ROW[w.at(-1)] && U_ROW[k.at(-1)]) return [[w.slice(0, -1) + U_ROW[w.at(-1)], k.slice(0, -1) + U_ROW[k.at(-1)]]];
  return [];
}
for (const w of N4_VOCAB) if (!w.kanji.includes('、')) for (const [word, kana] of plainForms(w.kanji, w.kana, w.pos)) addPair(word, kana);
for (const k of KANJI_LOOKUP_N4) for (const w of k.words) addPair(w.word, w.kana);
// Từ hay gặp trong đề nhưng không có trong danh sách trên
const EXTRA = {
  私: 'わたし', 何: 'なに', 今日: 'きょう', 明日: 'あした', 昨日: 'きのう', 毎日: 'まいにち', 毎朝: 'まいあさ', 毎晩: 'まいばん', 今朝: 'けさ', 今年: 'ことし', 来年: 'らいねん', 去年: 'きょねん',
  先週: 'せんしゅう', 来週: 'らいしゅう', 今週: 'こんしゅう', 一人: 'ひとり', 二人: 'ふたり', 大人: 'おとな', 子供: 'こども', 上手: 'じょうず', 下手: 'へた', 手紙: 'てがみ', 部屋: 'へや',
  お金: 'おかね', 友達: 'ともだち', 友だち: 'ともだち', 田中: 'たなか', 山田: 'やまだ', 山口: 'やまぐち', 山下: 'やました', 中川: 'なかがわ', 木村: 'きむら', 森: 'もり', 屋: 'や', 毎週: 'まいしゅう', 毎月: 'まいつき', 今月: 'こんげつ', 来月: 'らいげつ',
  // Từ ghép mà ghép từng chữ lại sẽ ra cách đọc sai
  一日: 'いちにち', 一日中: 'いちにちじゅう', 午前中: 'ごぜんちゅう', 一か月: 'いっかげつ', 一かい: 'いっかい', 三がい: 'さんがい', 一ばん: 'いちばん',
  大学生: 'だいがくせい', 高校生: 'こうこうせい', 運転手: 'うんてんしゅ', 手玉: 'てだま', 折り紙: 'おりがみ', 今度: 'こんど', 国際: 'こくさい', 体験: 'たいけん',
  真ん中: 'まんなか', 炊き上: 'たきあ', 熱い: 'あつい', 北口: 'きたぐち', 何時間: 'なんじかん', 何人: 'なんにん', 東大寺: 'とうだいじ', 本田: 'ほんだ', 花田: 'はなだ', 水村: 'みずむら',
  果物: 'くだもの', 一緒: 'いっしょ', 一杯: 'いっぱい', 大好き: 'だいすき', 好き: 'すき', 嫌い: 'きらい', 時間: 'じかん', 誕生日: 'たんじょうび', 日本: 'にほん', 日本語: 'にほんご',
};
// Từ cơ bản (N5) và từ ghép gặp trong đề N4 mà danh sách từ N4 không có
Object.assign(EXTRA, {
  親切: 'しんせつ', 大切: 'たいせつ', 案内: 'あんない', 文章: 'ぶんしょう', 外国: 'がいこく', 外国人: 'がいこくじん', 外国語: 'がいこくご', 夕方: 'ゆうがた', 大きらい: 'だいきらい',
  朝ご飯: 'あさごはん', 晩ご飯: 'ばんごはん', 一回: 'いっかい', 二回: 'にかい', 三回: 'さんかい', 何回: 'なんかい', 何枚: 'なんまい', 何度: 'なんど',
  北海道: 'ほっかいどう', 大阪: 'おおさか', 佐藤: 'さとう', 山本: 'やまもと', 先輩: 'せんぱい', 日帰り: 'ひがえり', 坂: 'さか',
  飲み物: 'のみもの', 買い物: 'かいもの', 切符: 'きっぷ', 親子: 'おやこ', 市場: 'いちば',
});
for (const [w, r] of Object.entries(EXTRA)) dict.set(w, r);

// Các chữ Hán chỉ ngày trong tuần/ngày/tháng đứng một mình đọc rất khác nhau tùy ngữ cảnh, nên không tra từ điển; xử lý theo mẫu bên dưới
for (const w of ['日', '月', '火', '土', '金']) dict.delete(w);
// Tên người và từ hay gặp khác

const keys = [...dict.keys()].sort((a, b) => b.length - a.length);

// ---- Số + đơn vị đếm: 十時 → じゅうじ, 四百円 → よんひゃくえん, 6月 → 月 = がつ ----
const KDIGIT = { 〇: 0, 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const ONES = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
const NUMBER = /^[〇一二三四五六七八九十百]+/;
function parseKanjiNumber(str) {
  let total = 0;
  let cur = 0;
  for (const c of str) {
    if (c in KDIGIT) cur = cur * 10 + KDIGIT[c];
    else if (c === '十') {
      total += (cur || 1) * 10;
      cur = 0;
    } else if (c === '百') {
      total += (cur || 1) * 100;
      cur = 0;
    }
  }
  return total + cur;
}
// n từ 1 đến 999; four/seven/nine: cách đọc riêng của chữ số 4, 7, 9 khi ghép với đơn vị đếm
function readInt(n, { four = 'よん', seven = 'なな', nine = 'きゅう' } = {}) {
  const h = Math.floor(n / 100);
  const t = Math.floor(n / 10) % 10;
  const o = n % 10;
  let out = '';
  if (h) out += (h === 1 ? '' : h === 3 ? 'さん' : h === 6 ? 'ろっ' : h === 8 ? 'はっ' : ONES[h]) + (h === 3 ? 'びゃく' : h === 6 || h === 8 ? 'ぴゃく' : 'ひゃく');
  if (t) out += (t === 1 ? '' : ONES[t]) + 'じゅう';
  if (o) out += o === 4 ? four : o === 7 ? seven : o === 9 ? nine : ONES[o];
  return out;
}
const DAY = { 1: 'ついたち', 2: 'ふつか', 3: 'みっか', 4: 'よっか', 5: 'いつか', 6: 'むいか', 7: 'なのか', 8: 'ようか', 9: 'ここのか', 10: 'とおか', 14: 'じゅうよっか', 20: 'はつか', 24: 'にじゅうよっか' };
// Trả về cách đọc đầy đủ của "số + đơn vị", hoặc null nếu chưa hỗ trợ
function readCounted(n, c) {
  const last = n % 10;
  const small = (base, sound) => (last === 1 ? base.slice(0, -2) + `いっ${sound}` : last === 8 ? base.slice(0, -3) + `はっ${sound}` : last === 0 ? base.replace(/じゅう$/, 'じゅっ') + sound : null);
  switch (c) {
    case '時': return readInt(n, { four: 'よ', seven: 'しち', nine: 'く' }) + 'じ';
    case '時間': return readInt(n, { four: 'よ', seven: 'しち', nine: 'く' }) + 'じかん';
    case '月': return readInt(n, { four: 'し', seven: 'しち', nine: 'く' }) + 'がつ';
    case '年': return readInt(n, { four: 'よ' }) + 'ねん';
    case '円': return readInt(n, { four: 'よ' }) + 'えん';
    case '日': return DAY[n] ?? readInt(n) + 'にち';
    case '枚': return readInt(n, { four: 'よん' }) + 'まい';
    case '人': return n === 1 ? 'ひとり' : n === 2 ? 'ふたり' : readInt(n, { four: 'よ' }) + 'にん';
    case '歳': return n === 20 ? 'はたち' : (small(readInt(n), 'さい') ?? readInt(n) + 'さい');
    case '分': {
      const base = readInt(n);
      if (last === 1) return base.slice(0, -2) + 'いっぷん';
      if (last === 6) return base.slice(0, -3) + 'ろっぷん';
      if (last === 8) return base.slice(0, -3) + 'はっぷん';
      if (last === 0) return base.replace(/じゅう$/, 'じゅっ') + 'ぷん';
      return base + (last === 3 || last === 4 ? 'ぷん' : 'ふん');
    }
    default: return null;
  }
}
const COUNTERS = ['時間', '時', '分', '円', '年', '月', '日', '枚', '人', '歳'];
const WEEKDAY = { 日: 'にち', 月: 'げつ', 火: 'か', 水: 'すい', 木: 'もく', 金: 'きん', 土: 'ど' };

// Tách phần chữ Hán cần gắn furigana khỏi okurigana/tiền tố kana chung với cách đọc: お願い/おねがい → "願" = ねがい… ở mức đơn giản chỉ cắt đuôi kana chung
function core(word, reading) {
  let end = word.length;
  let rEnd = reading.length;
  while (end > 1 && isKana(word[end - 1]) && word[end - 1] === reading[rEnd - 1]) {
    end -= 1;
    rEnd -= 1;
  }
  return { base: word.slice(0, end), reading: reading.slice(0, rEnd), tail: word.slice(end) };
}

// Chữ đã có cách đọc khi đứng một mình nhưng đổi theo chữ kana đứng sau (話を → はなし, 話します → はな). Không khớp mẫu nào thì dùng cách đọc đứng một mình.
const BY_NEXT_KANA = {
  話: [[/^[さしすせそ]/, 'はな']],
  足: [[/^[らり]/, 'た']],
  下: [[/^[りろ]/, 'お'], [/^さ/, 'くだ'], [/^(げ|が[らりるっ])/, 'さ']],
  何: [[/^[とのでだ]/, 'なん']],
};

// Họ tên không biết chắc cách đọc: để nguyên
const NO_RUBY = ['馬さん'];

const WEEK_CHAR = /^[日月火水木金土]$/;
// Thứ viết tắt trong danh sách: 月・水, 月、水、金
function inWeekdayList(text, i) {
  const alone = j => WEEK_CHAR.test(text[j] ?? '') && !HAN.test(text[j - 1] ?? '') && !HAN.test(text[j + 1] ?? '');
  const sep = j => /^[・、]$/.test(text[j] ?? '');
  return alone(i) && ((sep(i - 1) && alone(i - 2)) || (sep(i + 1) && alone(i + 2)));
}

// Chữ Hán có nhiều cách đọc ở gốc động từ: chọn theo chữ kana đứng sau (来ます → き, 来ない → こ, 来る → く)
function contextStem(run, rest) {
  if (run === '来') return /^(ま|て|た)/.test(rest) ? 'き' : /^な/.test(rest) ? 'こ' : /^る/.test(rest) ? 'く' : null;
  if (run === '出') return /^し/.test(rest) ? 'だ' : 'で';
  if (run === '入') return /^れ/.test(rest) ? 'い' : /^(り|る|っ)/.test(rest) ? 'はい' : null;
  if (run === '消') return /^え/.test(rest) ? 'き' : null;
  if (run === '生') return /^まれ/.test(rest) ? 'う' : /^き/.test(rest) ? 'い' : null;
  return null;
}

// Chữ mà từ điển N4 đoán sai khi đứng ngoài từ ghép: chọn cách đọc theo chữ đứng sau (hoặc trước)
const SINGLE = {
  行: rest => (/^[かきくけこっ]/.test(rest) ? 'い' : /^[いうわえお]/.test(rest) ? 'おこな' : null),
  出: rest => (/^[さしすせそ]/.test(rest) ? 'だ' : /^[るてたなまよれば]/.test(rest) ? 'で' : null),
  外: rest => (/^[さしすせそれ]/.test(rest) ? 'はず' : 'そと'),
  上: rest => (/^(げ|が[らりるっれろ])/.test(rest) ? 'あ' : 'うえ'),
  楽: rest => (/^[しみむまも]/.test(rest) ? 'たの' : 'らく'),
  次: rest => (/^[ぐい]/.test(rest) ? 'つ' : 'つぎ'),
  回: rest => (/^[らりるれろっさしすせ]/.test(rest) ? 'まわ' : 'かい'),
  連: rest => (/^れ/.test(rest) ? 'つ' : null),
  文: () => 'ぶん',
  飯: () => 'はん',
  方: (rest, before) => (/(やり|[使言買払習歌洗会吸]い|[㐀-鿿][りきしみちびぎえけ])$/.test(before) ? 'かた' : 'ほう'),
  月: (rest, before) => (/[\d０-９一二三四五六七八九十何]か$/.test(before) ? 'げつ' : null),
};

// Trả về các đoạn: { text } hoặc { text, ruby }
export function annotate(text) {
  const out = [];
  let plain = '';
  const flush = () => {
    if (plain) out.push({ text: plain });
    plain = '';
  };
  let i = 0;
  while (i < text.length) {
    if (/\d/.test(text[i])) {
      const d = text.slice(i).match(/^\d+/)[0];
      const c = text[i + d.length];
      const n = Number(d);
      if ((c === '月' || c === '日' || c === '円' || c === '時' || c === '分' || c === '年') && n >= 1 && n <= 9999) {
        flush();
        if (c === '日' && DAY[n]) {
          out.push({ text: `${d}日`, ruby: DAY[n] }); // 1日, 2日... đọc cả cụm (ついたち, ふつか...)
        } else {
          const last = n % 10;
          const reading = { 月: 'がつ', 日: 'にち', 円: 'えん', 時: 'じ', 年: 'ねん', 分: [1, 3, 4, 6, 8, 0].includes(last) ? 'ぷん' : 'ふん' }[c];
          out.push({ text: d });
          out.push({ text: c, ruby: reading });
        }
        i += d.length + 1;
        continue;
      }
      plain += d;
      i += d.length;
      continue;
    }
    if (!HAN.test(text[i])) {
      plain += text[i];
      i += 1;
      continue;
    }
    if (NO_RUBY.some(w => text.startsWith(w, i))) {
      plain += text[i];
      i += 1;
      continue;
    }
    // thứ trong tuần: 月よう日, 日曜日, （月）, 月・水
    const wd = text.slice(i).match(/^([日月火水木金土])(よう|曜)日/);
    const paren = i > 0 && /[（(]/.test(text[i - 1]) && /[日月火水木金土]/.test(text[i]) && /[)）]/.test(text[i + 1] ?? '');
    if (wd || paren || inWeekdayList(text, i)) {
      flush();
      out.push({ text: text[i], ruby: WEEKDAY[text[i]] });
      i += 1;
      if (wd) {
        if (wd[2] === '曜') {
          out.push({ text: '曜', ruby: 'よう' });
        } else {
          plain += wd[2];
          flush();
        }
        i += wd[2].length;
        out.push({ text: '日', ruby: 'び' });
        i += 1;
      }
      continue;
    }
    // số bằng chữ Hán + đơn vị đếm (đúng 十時, 四百円...), trừ khi từ điển có từ dài hơn
    const num = text.slice(i).match(NUMBER);
    if (num) {
      const after = text.slice(i + num[0].length);
      const ctr = COUNTERS.find(x => after.startsWith(x));
      const span = num[0].length + (ctr ? ctr.length : 0);
      const reading = ctr ? readCounted(parseKanjiNumber(num[0]), ctr) : null;
      const longer = keys.find(k => text.startsWith(k, i) && k.length >= span);
      // 四月一日 là ngày mùng 1 (ついたち), còn 一日 đứng riêng là "một ngày" (いちにち)
      if (reading && (!longer || (ctr === '日' && text[i - 1] === '月'))) {
        flush();
        out.push({ text: text.slice(i, i + span), ruby: reading });
        i += span;
        continue;
      }
    }
    const key = keys.find(k => text.startsWith(k, i));
    const single = key && key.length > 1 ? null : SINGLE[text[i]]?.(text.slice(i + 1), text.slice(0, i));
    if (single) {
      flush();
      out.push({ text: text[i], ruby: single });
      i += 1;
      continue;
    }
    if (key) {
      // chữ đơn đứng trước okurigana: ưu tiên gốc động từ (話します → はな, không phải はなし)
      const nextCh = text[i + key.length];
      if (key.length === 1 && nextCh && /[぀-ゟ]/.test(nextCh)) {
        const rules = BY_NEXT_KANA[key];
        const stem = rules ? rules.find(([re]) => re.test(text.slice(i + 1)))?.[1] : stems.get(key);
        if (stem) {
          flush();
          out.push({ text: key, ruby: stem });
          i += 1;
          continue;
        }
      }
      const c = core(key, dict.get(key));
      flush();
      out.push({ text: c.base, ruby: c.reading });
      if (c.tail) out.push({ text: c.tail });
      i += key.length;
      continue;
    }
    // gốc động từ/tính từ: chữ Hán + okurigana ngay sau
    const run = text.slice(i).match(HAN_RUN)[0];
    const next = text[i + run.length];
    const stem = contextStem(run, text.slice(i + run.length)) ?? stems.get(run);
    if (stem && next && /[぀-ゟ]/.test(next)) {
      flush();
      out.push({ text: run, ruby: stem });
      i += run.length;
      continue;
    }
    plain += run; // chữ Hán chưa biết cách đọc: để nguyên
    i += run.length;
  }
  flush();
  return out;
}

// ---- Furigana ghi sẵn trong dữ liệu (câu hội thoại): 引[ひ]っ越[こ]し, cách đọc trong ngoặc vuông ngay sau cụm chữ Hán ----
const RUBY = /([㐀-鿿々〆]+)\[([^\]]+)\]/g;
export const stripRuby = s => s.replace(/\[[^\]]*\]/g, '');
// Cùng dạng với annotate: [{ text, ruby? }]. Câu chưa ghi furigana thì nhờ annotate đoán theo từ điển.
export function parseRuby(s) {
  if (!s.includes('[')) return annotate(s);
  const out = [];
  let last = 0;
  for (const m of s.matchAll(RUBY)) {
    if (m.index > last) out.push({ text: s.slice(last, m.index) });
    out.push({ text: m[1], ruby: m[2] });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ text: s.slice(last) });
  return out;
}

// ---- Bật/tắt furigana: thói quen dùng giao diện, lưu riêng, không vào dữ liệu học ----
const PREF_KEY = 'nihongo-n5:furigana';
export function getFuriganaPref() {
  try {
    return localStorage.getItem(PREF_KEY) !== 'off';
  } catch {
    return true;
  }
}
export function setFuriganaPref(on) {
  try {
    localStorage.setItem(PREF_KEY, on ? 'on' : 'off');
  } catch {
    // không lưu được thì lần sau về mặc định (bật)
  }
}
