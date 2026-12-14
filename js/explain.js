// Thông tin của mục đang hỏi trong một câu trắc nghiệm, để hộp giải thích trình bày từng phần thay vì một đoạn chữ.
// Trả về null khi câu không gắn với từ hay chữ nào (đề thi thử): màn hình dùng đoạn giải thích có sẵn.
// Kết quả: { written, kana, vi, ex, exVi, forms, hv, note }

export function studyInfo(q, { words = [], kanjiWords = [], kanji = [] } = {}) {
  const ref = q?.ref ?? {};
  if (ref.wordId) {
    const w = words.find(x => x.id === ref.wordId);
    if (!w) return null;
    const written = w.kanji && w.kanji !== w.kana ? w.kanji : w.word;
    // Động từ ghi dạng ます (sách Minna): thêm gốc bỏ ます để tô được dạng て, ない… trong câu ví dụ (さがします → さがし)
    const stems = [w.kana, ...String(w.kanji ?? '').split('、')].filter(f => f?.endsWith('ます')).map(f => f.slice(0, -2));
    return { written, kana: w.kana, vi: w.vi, ex: w.ex ?? '', exVi: w.exVi ?? '', forms: [w.kana, w.kanji, w.word, ...stems], hv: '', note: '' };
  }
  if (ref.word) {
    const kw = kanjiWords.find(x => x.word === ref.word);
    if (!kw) return null;
    const k = kanji.find(x => x.char === kw.kanji);
    return { written: kw.word, kana: kw.kana, vi: kw.vi, ex: '', exVi: '', forms: [], hv: k ? `${k.char} ${k.hv}` : '', note: k?.note ?? '' };
  }
  if (ref.char) {
    const k = kanji.find(x => x.char === ref.char);
    return k ? { written: k.char, kana: '', vi: k.vi, ex: '', exVi: '', forms: [], hv: `${k.char} ${k.hv}`, note: k.note ?? '' } : null;
  }
  return null;
}
