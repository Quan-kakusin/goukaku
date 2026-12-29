// Trang chủ TOEIC: tranh đầu trang, bài đang dở, điểm ước tính, độ chính xác từng Part, lần làm gần đây.
import { h, fill, ring, dateText } from '../dom.js';
import { PARTS, parseQid, partOf } from '../parts.js';
import { getState } from '../store.js';
import { estimate } from '../score.js';
import { withLibrary, resumeCard } from './common.js';
import { attemptRow } from './history.js';

// Thống kê từ các lần làm: mỗi câu chỉ tính lần trả lời gần nhất
export function partStats() {
  const latest = new Map();
  for (const a of [...getState().attempts].reverse()) for (const it of a.items) if (it.chosen) latest.set(it.id, it.ok);
  const parts = Object.fromEntries(PARTS.map(p => [p.n, { total: 0, correct: 0 }]));
  for (const [id, ok] of latest) {
    const p = parts[partOf(parseQid(id).q)];
    p.total += 1;
    if (ok) p.correct += 1;
  }
  return parts;
}

function scorePanel() {
  const { attempts, notes } = getState();
  const full = attempts.find(a => a.kind === 'full' && a.score?.total);
  const parts = partStats();
  const sum = list => list.reduce((acc, n) => ({ total: acc.total + parts[n].total, correct: acc.correct + parts[n].correct }), { total: 0, correct: 0 });
  const lcStat = sum([1, 2, 3, 4]);
  const rcStat = sum([5, 6, 7]);
  const lc = full?.score.lc ?? (lcStat.total >= 20 ? estimate(lcStat.correct, lcStat.total, 'lc') : null);
  const rc = full?.score.rc ?? (rcStat.total >= 20 ? estimate(rcStat.correct, rcStat.total, 'rc') : null);
  const total = lc !== null && rc !== null ? lc + rc : null;
  const done = Object.values(parts).reduce((a, p) => a + p.total, 0);
  const sectionBar = (name, value) =>
    h(
      'div',
      { class: 't-sbar' },
      h('div', { class: 't-sbar-head' }, h('span', null, name), h('strong', null, value === null ? 'chưa đủ dữ liệu' : `${value} / 495`)),
      h('div', { class: 't-meter', role: 'img', 'aria-label': `${name}: ${value ?? 'chưa có'} trên 495` }, value !== null && h('span', { class: 't-meter-fill', style: { width: `${(value / 495) * 100}%` } })),
    );
  return h(
    'section',
    { class: 't-score' },
    ring(total ? total / 990 : 0, { label: total ?? '—', sub: '/ 990', description: total ? `Điểm ước tính ${total} trên 990` : 'Chưa có điểm ước tính' }),
    h(
      'div',
      { class: 't-score-body' },
      h('h2', null, total ? 'Điểm ước tính' : 'Làm một đề để biết điểm'),
      h('p', { class: 'muted' }, full ? `Theo lần thi thử cả đề ${dateText(full.at)}.` : total ? 'Quy từ tỉ lệ đúng khi luyện từng Part (chưa thi thử cả đề).' : 'Thi thử cả đề hoặc luyện mỗi kỹ năng ít nhất 20 câu.'),
      sectionBar('Listening', lc),
      sectionBar('Reading', rc),
      h('ul', { class: 't-mini-stats' }, h('li', null, h('strong', null, done), ' câu đã làm'), h('li', null, h('strong', null, attempts.filter(a => a.kind === 'full').length), ' lần thi cả đề'), h('li', null, h('a', { href: '#/notebook' }, h('strong', null, Object.values(notes).filter(n => n.wrong).length), ' câu trong sổ sai'))),
    ),
  );
}

function partTiles() {
  const stats = partStats();
  return h(
    'section',
    { class: 't-section' },
    h('div', { class: 't-section-head' }, h('h2', null, 'Luyện theo Part'), h('a', { class: 't-more', href: '#/parts' }, 'Tất cả Part')),
    h(
      'div',
      { class: 't-part-grid' },
      PARTS.map(p => {
        const st = stats[p.n];
        const pct = st.total ? Math.round((100 * st.correct) / st.total) : null;
        return h(
          'a',
          { class: `t-part-tile ${p.section}`, href: `#/parts/${p.n}` },
          h('img', { src: p.section === 'lc' ? '/icons/listen.webp' : '/icons/read.webp', alt: '', width: 40, height: 40 }),
          h('span', { class: 't-part-no' }, `Part ${p.n}`),
          h('strong', null, p.name),
          h('span', { class: 't-part-meta' }, pct === null ? 'Chưa luyện' : `Đúng ${pct}% · ${st.total} câu`),
          h('span', { class: 't-meter slim', role: 'img', 'aria-label': pct === null ? 'Chưa luyện' : `Đúng ${pct}%` }, pct !== null && h('span', { class: 't-meter-fill', style: { width: `${pct}%` } })),
        );
      }),
    ),
  );
}

export function mount(root) {
  const hero = h(
    'section',
    { class: 't-hero' },
    h(
      'div',
      { class: 't-hero-copy' },
      h('p', { class: 'eyebrow' }, 'TOEIC Listening & Reading'),
      h('h1', null, 'Luyện TOEIC mỗi ngày một ít'),
      h('p', { class: 't-hero-lead' }, 'Thi thử như phòng thi thật, luyện riêng từng Part, xem lời thoại và giải thích từng câu.'),
      h('div', { class: 't-hero-actions' }, h('a', { class: 'btn primary', href: '#/tests' }, 'Thi thử cả đề →'), h('a', { class: 'btn', href: '#/parts' }, 'Luyện theo Part')),
    ),
    h('div', { class: 't-hero-art' }, h('img', { src: '/art/toeic-full.webp', alt: '', width: 840, height: 546 })),
  );
  return withLibrary(
    root,
    () => {
      const recent = getState().attempts.slice(0, 4);
      fill(
        root,
        hero,
        resumeCard(),
        scorePanel(),
        partTiles(),
        recent.length > 0 && h('section', { class: 't-section' }, h('div', { class: 't-section-head' }, h('h2', null, 'Gần đây'), h('a', { class: 't-more', href: '#/history' }, 'Lịch sử')), h('div', { class: 't-history' }, recent.map(attemptRow))),
      );
    },
    { head: hero },
  );
}
