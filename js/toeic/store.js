// Dữ liệu người học của góc TOEIC, một khoá localStorage riêng (không đụng nihongo-n5:* của app tiếng Nhật).
//   attempts: các lần làm bài, mới nhất trước
//   notes:    mã câu ("t01:147") → { wrong, right, last, saved }: sổ câu sai và câu đánh dấu
//   prefs:    tốc độ đọc, tự phát audio, hiện lời thoại
//   session:  bài đang làm dở (lưu liên tục để tải lại trang vẫn làm tiếp)
import { parseQid } from './parts.js';

export const KEY = 'lumj-toeic:v1';
export const MAX_ATTEMPTS = 60;
const RATES = [0.75, 0.9, 1, 1.1, 1.25];

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const num = v => typeof v === 'number' && Number.isFinite(v);
const letter = v => (typeof v === 'string' && /^[A-D]$/.test(v) ? v : null);

export const defaults = () => ({ version: 1, attempts: [], notes: {}, prefs: { rate: 1, autoplay: true, transcript: true }, session: null });

function normalizeItem(it) {
  if (!isObj(it) || !parseQid(it.id)) return null;
  return { id: it.id, chosen: letter(it.chosen), ok: it.ok === true };
}

function normalizeAttempt(a) {
  if (!isObj(a) || typeof a.id !== 'string' || !num(a.at) || !Array.isArray(a.items)) return null;
  const items = a.items.slice(0, 200).map(normalizeItem).filter(Boolean);
  if (!items.length) return null;
  const score = isObj(a.score) && num(a.score.total) ? { lc: a.score.lc, rc: a.score.rc, total: a.score.total } : null;
  return {
    id: a.id.slice(0, 40),
    at: a.at,
    kind: ['full', 'lc', 'rc', 'part', 'mix', 'notebook'].includes(a.kind) ? a.kind : 'mix',
    mode: a.mode === 'exam' ? 'exam' : 'practice',
    title: typeof a.title === 'string' ? a.title.slice(0, 120) : 'Bài luyện',
    seconds: num(a.seconds) ? Math.max(0, Math.round(a.seconds)) : 0,
    answered: items.filter(i => i.chosen).length,
    correct: items.filter(i => i.ok).length,
    score,
    items,
  };
}

function normalizeNote(n) {
  if (!isObj(n)) return null;
  const out = { wrong: num(n.wrong) ? Math.max(0, n.wrong) : 0, right: num(n.right) ? Math.max(0, n.right) : 0, last: num(n.last) ? n.last : 0, streak: num(n.streak) ? Math.max(0, n.streak) : 0, saved: n.saved === true };
  return out.wrong || out.saved ? out : null;
}

// Bài đang làm dở: chỉ giữ khi đủ khung (màn hình, phần thi, vị trí) để màn làm bài không vỡ khi dữ liệu hỏng
function validSession(x) {
  if (!isObj(x) || !Array.isArray(x.screens) || !x.screens.length || !Array.isArray(x.sections) || !x.sections.length) return false;
  if (!x.screens.every(sc => isObj(sc) && /^t\d{2}$/.test(sc.test) && typeof sc.group === 'string')) return false;
  if (!x.sections.every(sec => isObj(sec) && Number.isInteger(sec.from) && Number.isInteger(sec.to) && sec.from >= 0 && sec.to < x.screens.length && sec.from <= sec.to)) return false;
  return Number.isInteger(x.cur) && x.cur >= 0 && x.cur < x.screens.length && Number.isInteger(x.section) && x.section >= 0 && x.section < x.sections.length && isObj(x.answers);
}

export function normalize(raw) {
  const s = defaults();
  if (!isObj(raw)) return s;
  if (Array.isArray(raw.attempts)) s.attempts = raw.attempts.map(normalizeAttempt).filter(Boolean).slice(0, MAX_ATTEMPTS);
  if (isObj(raw.notes)) for (const [id, n] of Object.entries(raw.notes)) if (parseQid(id) && normalizeNote(n)) s.notes[id] = normalizeNote(n);
  if (isObj(raw.prefs)) {
    if (RATES.includes(raw.prefs.rate)) s.prefs.rate = raw.prefs.rate;
    if (typeof raw.prefs.autoplay === 'boolean') s.prefs.autoplay = raw.prefs.autoplay;
    if (typeof raw.prefs.transcript === 'boolean') s.prefs.transcript = raw.prefs.transcript;
  }
  if (validSession(raw.session)) s.session = raw.session;
  return s;
}

let state = null;
export function getState() {
  if (state) return state;
  try {
    state = normalize(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
  } catch {
    state = defaults();
  }
  return state;
}

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(getState()));
    return true;
  } catch {
    window.dispatchEvent(new Event('save-failed'));
    return false;
  }
}

export function replaceState(raw) {
  if (!isObj(raw) || !Array.isArray(raw.attempts)) throw new Error('File không phải dữ liệu TOEIC của lumj.');
  state = normalize(raw);
  save();
}

export function resetState() {
  state = defaults();
  save();
}

export const RATE_OPTIONS = RATES;

// Ghi một câu vào sổ: sai thì cộng lần sai; đúng liên tiếp 2 lần thì ra khỏi sổ (trừ khi đã đánh dấu)
export function recordAnswer(id, ok, at = Date.now()) {
  const s = getState();
  const n = s.notes[id] ?? { wrong: 0, right: 0, last: 0, streak: 0, saved: false };
  n.last = at;
  if (ok) {
    n.right += 1;
    n.streak += 1;
    if (n.streak >= 2 && n.wrong) n.wrong = 0;
  } else {
    n.wrong += 1;
    n.streak = 0;
  }
  if (n.wrong || n.saved) s.notes[id] = n;
  else delete s.notes[id];
}

export function toggleSaved(id) {
  const s = getState();
  const n = s.notes[id] ?? { wrong: 0, right: 0, last: Date.now(), streak: 0, saved: false };
  n.saved = !n.saved;
  if (n.wrong || n.saved) s.notes[id] = n;
  else delete s.notes[id];
  save();
  return n.saved;
}

export function addAttempt(attempt) {
  const s = getState();
  const clean = normalizeAttempt(attempt);
  if (!clean) return null;
  s.attempts = [clean, ...s.attempts.filter(a => a.id !== clean.id)].slice(0, MAX_ATTEMPTS);
  save();
  return clean;
}

export const getAttempt = id => getState().attempts.find(a => a.id === id) ?? null;

// Lần trả lời gần nhất của từng câu (để trang lời giải đánh dấu câu mình đã chọn)
export function lastAnswers() {
  const out = new Map();
  for (const a of [...getState().attempts].reverse()) for (const it of a.items) if (it.chosen) out.set(it.id, it);
  return out;
}
