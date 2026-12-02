// Thể ます và thể て của các động từ trong hai mục kanji (data/kanji-n5.js, data/kanji-thi.js), để ghép vào lời giải thích (hàm thuần).
// Nhóm động từ ghi tay vì nhìn đuôi không phân biệt được (入る, 走る kết thúc giống nhóm 2 nhưng là nhóm 1).
export const VERB_GROUP = {
  会う: 1, 言う: 1, 買う: 1, 行く: 1, 書く: 1, 聞く: 1, 話す: 1, 立つ: 1, 飲む: 1, 休む: 1, 読む: 1,
  入る: 1, 走る: 1, 分かる: 1, 作る: 1, 始まる: 1,
  食べる: 2, 出る: 2, 見せる: 2, 見る: 2, 下りる: 2, 生まれる: 2, 止める: 2,
  来る: 3,
};

// Nhóm 1: âm cuối → [âm đứng trước ます, đuôi thể て]
const GODAN = {
  う: ['い', 'って'], く: ['き', 'いて'], ぐ: ['ぎ', 'いで'], す: ['し', 'して'], つ: ['ち', 'って'],
  ぬ: ['に', 'んで'], ぶ: ['び', 'んで'], む: ['み', 'んで'], る: ['り', 'って'],
};

const LOOKS_LIKE_GROUP2 = /[いきぎしじちぢにひびぴみりえけげせぜてでねへべぺめれ]る$/;

// { group, masu: { word, kana }, te: { word, kana }, rule } hoặc null nếu không phải động từ
export function verbForms(word, kana) {
  const group = VERB_GROUP[word];
  if (!group) return null;
  if (group === 3) {
    // 来る đổi cả cách đọc: くる → きます, きて
    return {
      group,
      masu: { word: '来ます', kana: 'きます' },
      te: { word: '来て', kana: 'きて' },
      rule: 'bất quy tắc: くる đổi thành きます, きて',
    };
  }
  const end = word.slice(-1);
  const make = tail => ({ word: word.slice(0, -1) + tail, kana: kana.slice(0, -1) + tail });
  if (group === 2) return { group, masu: make('ます'), te: make('て'), rule: 'bỏ る rồi thêm ます hoặc て' };
  const [i, defaultTe] = GODAN[end];
  const irregular = word === '行く';
  const te = irregular ? 'って' : defaultTe;
  let rule = `đuôi ${end} đổi thành ${i}ます và ${te}`;
  if (irregular) rule += ' (ngoại lệ, không phải いて)';
  if (LOOKS_LIKE_GROUP2.test(kana)) rule += '. Nhìn giống nhóm 2 nhưng là nhóm 1';
  return { group, masu: make(`${i}ます`), te: make(te), rule };
}

// Đoạn giải thích nhiều dòng (hiện bằng white-space: pre-line). Chuỗi rỗng nếu không phải động từ.
export function verbNote(word, kana) {
  const v = verbForms(word, kana);
  if (!v) return '';
  const show = f => `${f.word} (${f.kana})`;
  return [
    '',
    `Thể ます (nói lịch sự): ${show(v.masu)}`,
    `Thể て (nối câu, nhờ vả ～てください): ${show(v.te)}`,
    `Động từ nhóm ${v.group}: ${v.rule}.`,
  ].join('\n');
}
