// Tách nghĩa tiếng Việt thành từng ý để dễ nhớ, và tìm từ đang học trong câu ví dụ. Hàm thuần, không đụng DOM.
// "đem (rác) ra [ごみを出す]; lấy ra" → [{ text: 'đem (rác) ra', usages: ['ごみを出す'], note: '' }, { text: 'lấy ra', ... }]

const OPEN = '[(（［';
const CLOSE = '])）］';
const JAPANESE = /[぀-ヿ㐀-鿿]/;
const LATIN = /[a-zà-ỹ]/i;

// Cắt theo dấu chấm phẩy, trừ khi nó nằm trong ngoặc
function splitSenses(text) {
  const out = [''];
  let depth = 0;
  for (const ch of text) {
    if (OPEN.includes(ch)) depth += 1;
    else if (CLOSE.includes(ch)) depth = Math.max(0, depth - 1);
    if ((ch === ';' || ch === '；') && depth === 0) out.push('');
    else out[out.length - 1] += ch;
  }
  return out.map(s => s.trim()).filter(Boolean);
}

// Lấy các cụm trong ngoặc vuông ngoài cùng (bên trong có thể còn ngoặc: "[[người] に親切にする]")
function takeBrackets(sense) {
  let text = '';
  let inside = '';
  let depth = 0;
  const groups = [];
  for (const ch of sense) {
    if (ch === '[' || ch === '［') {
      depth += 1;
      if (depth === 1) continue;
    } else if ((ch === ']' || ch === '］') && depth > 0) {
      depth -= 1;
      if (depth === 0) {
        groups.push(inside.trim());
        inside = '';
        continue;
      }
    }
    if (depth) inside += ch;
    else text += ch;
  }
  return [inside ? `${text}[${inside}` : text, groups];
}

// Cụm là cách dùng tiếng Nhật, cho phép có chỗ trống tiếng Việt như "[người]"
const isUsage = part => {
  const bare = part.replace(/\[[^\]]*\]/g, '');
  return JAPANESE.test(bare) && !LATIN.test(bare);
};

export function splitMeaning(vi) {
  return splitSenses(String(vi ?? '')).map(sense => {
    const usages = [];
    const notes = [];
    const [rest, groups] = takeBrackets(sense);
    for (const group of groups) {
      // Toàn cụm tiếng Nhật là cách dùng; có tiếng Việt thì là ghi chú
      const parts = group.split(/[,、]/).map(p => p.trim()).filter(Boolean);
      if (parts.every(isUsage)) usages.push(...parts);
      else notes.push(group);
    }
    const text = rest.replace(/\s+/g, ' ').replace(/[\s,]+$/, '').trim();
    return { text: text || notes.shift() || sense, usages, note: notes.join(' · ') };
  });
}

// Bỏ mọi phần tiếng Nhật (cách dùng, ghi chú, ngoặc tròn) để đề bài không lộ đáp án
// Nghĩa chỉ gồm một ngoặc có tiếng Nhật ("(kính ngữ của 〜さん)") thì giữ nguyên, để đề bài không rỗng.
export function withoutJapanese(senses) {
  return senses.map(x => ({
    text: x.text.replace(/\s*[(（][^()（）]*[(（]?[^()（）]*[)）]/g, m => (JAPANESE.test(m) ? '' : m)).trim() || x.text,
    usages: [],
    note: JAPANESE.test(x.note) ? '' : x.note,
  }));
}

// Nghĩa dùng làm đề bài hoặc lựa chọn: một dòng, không kèm tiếng Nhật
export const askedMeaning = vi =>
  withoutJapanese(splitMeaning(vi))
    .map(x => (x.note ? `${x.text} (${x.note})` : x.text))
    .filter(Boolean)
    .join('; ');

// [trước, từ tìm thấy, sau]. Thử nguyên dạng trước, rồi bỏ đuôi (để bắt dạng chia của động từ, tính từ).
export function findInSentence(sentence, forms) {
  const list = forms.filter(Boolean);
  const stems = list.map(f => f.slice(0, -1)).filter(f => f.length >= 2);
  for (const form of [...list, ...stems]) {
    const at = sentence.indexOf(form);
    if (at >= 0) return [sentence.slice(0, at), form, sentence.slice(at + form.length)];
  }
  return [sentence, '', ''];
}
