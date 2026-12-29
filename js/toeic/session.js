// Dựng một lượt làm bài từ đề đã tải. Hàm thuần (không DOM, không lưu trữ) để test được.
//   screens: từng màn hình, mỗi màn là một nhóm câu của một đề ({ test, group })
//   sections (thi thật): Listening phát audio liền mạch (audio), Reading có giờ (limitSec)
//   mode: 'exam' (như thi thật, nộp bài mới chấm) | 'practice' (chọn xong thấy đúng sai và lời giải ngay)
import { PARTS, SECTIONS, partInfo, testName, qid } from './parts.js';
import { partSegment } from './data.js';

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

const base = (kind, mode, title, screens, sections) => ({
  id: newId(),
  kind,
  mode,
  title,
  screens,
  sections,
  answers: {},
  flags: [],
  revealed: [],
  cur: 0,
  section: 0,
  started: false, // đã bấm "Bắt đầu" của phần đang làm
  elapsed: 0, // giây đã làm (cộng dồn qua các lần mở lại)
  sectionElapsed: 0,
  audioAt: null,
  createdAt: Date.now(),
});

const screensOf = (test, filter) => test.groups.filter(filter).map(g => ({ test: test.id, group: g.id }));
const range = (from, to) => g => g.qs[0] >= from && g.qs.at(-1) <= to;

// Listening thi thật: phát từ đầu file (có lời giới thiệu) tới hết câu 100
const lcSection = (test, from = 0) => ({ name: 'Listening', from, to: from + test.groups.filter(range(1, 100)).length - 1, audio: { test: test.id, from: 0, to: test.cues.lcEnd }, limitSec: null });
const rcSection = (test, from) => ({ name: 'Reading', from, to: from + test.groups.filter(range(101, 200)).length - 1, audio: null, limitSec: SECTIONS.rc.minutes * 60 });

export function fullSession(test, mode) {
  const screens = screensOf(test, () => true);
  const lcCount = test.groups.filter(range(1, 100)).length;
  const sections = mode === 'exam' ? [lcSection(test), rcSection(test, lcCount)] : [{ name: 'Cả đề', from: 0, to: screens.length - 1, audio: null, limitSec: null }];
  return base('full', mode, `${testName(test.id)} · Cả đề`, screens, sections);
}

export function sectionSession(test, section, mode) {
  const info = SECTIONS[section];
  const screens = screensOf(test, range(info.from, info.to));
  const sec = section === 'lc' ? lcSection(test) : rcSection(test, 0);
  const sections = mode === 'exam' ? [sec] : [{ name: info.name, from: 0, to: screens.length - 1, audio: null, limitSec: null }];
  return base(section, mode, `${testName(test.id)} · ${info.name}`, screens, sections);
}

export function partSession(test, n, mode) {
  const part = partInfo(n);
  const screens = screensOf(test, g => g.part === part.n);
  let section = { name: `Part ${part.n}`, from: 0, to: screens.length - 1, audio: null, limitSec: null };
  if (mode === 'exam' && part.section === 'lc') section = { ...section, audio: { test: test.id, ...partSegment(test, part.n) } };
  if (mode === 'exam' && part.section === 'rc') section = { ...section, limitSec: part.minutes * 60 };
  return base('part', mode, `${testName(test.id)} · Part ${part.n}`, screens, [section]);
}

// Trộn nhóm câu của một Part từ nhiều đề (luyện tập). size: số câu muốn làm (Part 3, 4, 6, 7 lấy theo nhóm nên có thể dư vài câu)
export function mixSession(tests, n, size, random = Math.random) {
  const part = partInfo(n);
  const pool = tests.flatMap(t => t.groups.filter(g => g.part === part.n).map(g => ({ test: t.id, group: g.id, count: g.qs.length })));
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const screens = [];
  let total = 0;
  for (const s of pool) {
    if (total >= size) break;
    screens.push({ test: s.test, group: s.group });
    total += s.count;
  }
  return base('mix', 'practice', `Part ${part.n} · ${part.name} · trộn đề`, screens, [{ name: `Part ${part.n}`, from: 0, to: screens.length - 1, audio: null, limitSec: null }]);
}

// Luyện lại câu trong sổ: mỗi câu kéo theo cả nhóm của nó (đoạn hội thoại, đoạn văn), giữ thứ tự đề → câu
export function notebookSession(tests, ids) {
  const seen = new Set();
  const screens = [];
  const sorted = [...ids].sort((a, b) => a.test.localeCompare(b.test) || a.q - b.q);
  for (const { test, q } of sorted) {
    const g = tests.get(test)?.groupOf(q);
    if (!g || seen.has(`${test}/${g.id}`)) continue;
    seen.add(`${test}/${g.id}`);
    screens.push({ test, group: g.id });
  }
  return base('notebook', 'practice', 'Sổ câu sai · luyện lại', screens, [{ name: 'Sổ câu sai', from: 0, to: screens.length - 1, audio: null, limitSec: null }]);
}

// Danh sách câu của lượt làm, theo thứ tự màn hình
export function questionsOf(session, tests) {
  return session.screens.flatMap(s => tests.get(s.test).groupMap.get(s.group).qs.map(q => ({ id: qid(s.test, q), test: s.test, q })));
}

// Chấm: so đáp án đã chọn với đáp án đúng
export function grade(session, tests) {
  return questionsOf(session, tests).map(({ id, test, q }) => {
    const chosen = session.answers[id] ?? null;
    return { id, q, chosen, ok: chosen !== null && chosen === tests.get(test).question(q).answer };
  });
}

export const PART_SIZES = PARTS.map(p => ({ n: p.n, sizes: p.n <= 2 || p.n === 5 ? [10, 20, 30] : [9, 15, 24] }));
