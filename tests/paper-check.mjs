// Kiểm tra một đề N4 đúng khuôn đề thật. Dùng cho test và khi soạn đề: node tests/paper-check.mjs data/jlpt/n4-01.js
import { pathToFileURL } from 'node:url';

// [id mục, kind, số câu, số lựa chọn]
export const N4_PARTS = [
  { key: 'moji', minutes: 25, sections: [['m1', 'moji', 7, 4], ['m2', 'moji', 5, 4], ['m3', 'moji', 8, 4], ['m4', 'moji', 4, 4], ['m5', 'moji', 4, 4]] },
  { key: 'bunpou-dokkai', minutes: 55, sections: [['g1', 'bunpou', 13, 4], ['g2', 'bunpou', 4, 4], ['g3', 'bunpou', 4, 4], ['d4', 'dokkai', 3, 4], ['d5', 'dokkai', 3, 4], ['d6', 'dokkai', 2, 4]] },
  { key: 'choukai', minutes: 35, sections: [['c1', 'choukai', 8, 4], ['c2', 'choukai', 7, 4], ['c3', 'choukai', 5, 3], ['c4', 'choukai', 8, 3]] },
];

const JA = /[぀-ヿ㐀-鿿]/;
const VI = /[à-ỹđ]/i;

export function checkPaper(paper) {
  const errors = [];
  const bad = (where, why) => errors.push(`${where}: ${why}`);
  if (!/^n4-\d\d$/.test(paper.id ?? '')) bad('paper', 'id phải dạng n4-NN');
  if (paper.level !== 'n4') bad('paper', "level phải là 'n4'");
  if (!paper.title || !paper.desc) bad('paper', 'thiếu title/desc');
  const answers = [];
  const prompts = new Set();
  N4_PARTS.forEach((spec, p) => {
    const part = paper.parts?.[p];
    if (!part || part.key !== spec.key) return bad('parts', `phần ${p + 1} phải là ${spec.key}`);
    if (part.minutes !== spec.minutes) bad(spec.key, `giờ phải là ${spec.minutes}`);
    if (!part.name || !part.vi || !part.intro) bad(spec.key, 'thiếu name/vi/intro');
    if (Boolean(part.listening) !== (spec.key === 'choukai')) bad(spec.key, 'listening chỉ bật cho phần nghe');
    if (part.sections.length !== spec.sections.length) bad(spec.key, `phải có ${spec.sections.length} mục`);
    spec.sections.forEach(([id, kind, count, nChoices], s) => {
      const sec = part.sections[s];
      if (!sec || sec.id !== id) return bad(spec.key, `mục ${s + 1} phải có id ${id}`);
      if (sec.kind !== kind) bad(id, `kind phải là ${kind}`);
      for (const k of ['mondai', 'title', 'instr', 'instrVi']) if (!sec[k]) bad(id, `thiếu ${k}`);
      if (sec.questions.length !== count) bad(id, `cần ${count} câu, đang có ${sec.questions.length}`);
      if (kind === 'choukai' && sec.plays !== 1) bad(id, 'plays phải là 1 như thi thật');
      if (id === 'g2' && !sec.sort) bad(id, 'thiếu sort: true');
      sec.questions.forEach((q, i) => {
        const at = `${id}-${i + 1}`;
        if (!q.prompt) bad(at, 'thiếu prompt');
        if (q.choices?.length !== nChoices) bad(at, `cần ${nChoices} lựa chọn`);
        else if (new Set(q.choices).size !== nChoices) bad(at, 'lựa chọn trùng nhau');
        if (!Number.isInteger(q.answer) || q.answer < 1 || q.answer > nChoices) bad(at, 'answer ngoài khoảng');
        else if (id !== 'g2') answers.push(q.answer);
        if (!q.explain || !VI.test(q.explain)) bad(at, 'explain phải viết bằng tiếng Việt');
        const key = `${q.prompt}|${q.passage ?? ''}|${(q.audio ?? []).map(a => a[1]).join('')}|${(q.choices ?? []).join('')}`;
        if (prompts.has(key)) bad(at, 'trùng câu khác');
        prompts.add(key);
        if ((id === 'm1' || id === 'm2' || id === 'm4') && !/【[^】]+】/.test(q.prompt)) bad(at, 'thiếu phần gạch chân 【】');
        if ((id === 'm3' || id === 'g1') && !q.prompt.includes('（')) bad(at, 'thiếu chỗ trống （　　）');
        if (id === 'm5' && !q.choices?.every(c => c.includes(q.prompt))) {
          // từ có thể được chia (動詞), chỉ cần chung hai chữ đầu
          if (!q.choices?.every(c => c.includes([...q.prompt].slice(0, 1).join('')))) bad(at, 'cả 4 câu phải dùng từ đang hỏi');
        }
        if (id === 'g2' && ((q.prompt.match(/★/g) ?? []).length !== 1 || (q.prompt.match(/＿/g) ?? []).length < 3)) bad(at, 'cần 4 ô trống trong đó một ô ★');
        if (kind === 'dokkai' || id === 'g3') {
          const passage = q.passage ?? sec.passage;
          if (!passage || !JA.test(passage)) bad(at, 'thiếu passage');
          if (!(q.passageVi ?? sec.passageVi)) bad(at, 'thiếu passageVi');
        }
        if (kind === 'choukai') {
          if (!Array.isArray(q.audio) || !q.audio.length) return bad(at, 'thiếu audio');
          if (!q.audio.every(l => ['ナ', '男', '女'].includes(l[0]) && JA.test(l[1]))) bad(at, "mỗi dòng audio là ['ナ'|'男'|'女', câu tiếng Nhật]");
          if (q.scriptVi?.length !== q.audio.length) bad(at, 'scriptVi phải có đúng số dòng như audio');
          if (nChoices === 3) {
            if (!q.bare || q.choices.join() !== '1,2,3') bad(at, "câu nghe 3 lựa chọn: bare: true, choices ['1','2','3']");
            const read = q.audio.map(l => l[1]).filter(t => /^[1-3１-３][.．、]/.test(t)).length;
            if (read !== 3) bad(at, 'audio phải đọc đủ 3 lựa chọn "1. …", "2. …", "3. …"');
          }
        }
      });
    });
    return undefined;
  });
  // đáp án không được dồn vào một vị trí
  for (let n = 1; n <= 4; n += 1) {
    const share = answers.filter(a => a === n).length / answers.length;
    if (share > 0.38) bad('paper', `đáp án ${n} chiếm ${Math.round(share * 100)}%, cần trải đều hơn`);
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { default: paper } = await import(pathToFileURL(process.argv[2]).href);
  const errors = checkPaper(paper);
  console.log(errors.length ? errors.join('\n') : 'Đề đúng khuôn.');
  process.exit(errors.length ? 1 : 0);
}
