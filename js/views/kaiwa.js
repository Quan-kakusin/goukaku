// Mục Hội thoại. #/kaiwa: danh sách bài; #/kaiwa/<bài>[/mau-cau|/vi-du]: một bài, chia ba thẻ: Hội thoại, Mẫu câu, Ví dụ.
// Câu nào cũng hiện bản dịch tiếng Việt, dưới là nút ẩn/hiện câu tiếng Nhật (furigana ghi sẵn, nghe từng câu).
// Trên đầu: hiện hết tiếng Nhật, furigana, nghe lần lượt cả thẻ. Bản khách không có dữ liệu của mục này.

import { h, show, fill, speakButton, toast, tabRow } from '../ui.js';
import { N4_LESSONS } from '../../data/n4.js';
import { getMemory, statusOf } from '../progress.js';
import { romajiOf } from '../romaji.js';
import { senseList } from './word-parts.js';
import { getFuriganaPref, setFuriganaPref, parseRuby, stripRuby } from '../furigana.js';
import { speakScript, hasJapaneseVoice } from '../tts.js';
import { getKaiwaJaPref, setKaiwaJaPref } from '../prefs.js';

const STATUS = { new: 'Chưa học', learning: 'Đang nhớ', mastered: 'Đã thuộc' };
// Ba thẻ của một bài; id là đoạn cuối đường dẫn (#/kaiwa/26/mau-cau)
const TABS = [
  { id: '', label: 'Hội thoại', count: l => l.kaiwa?.lines.length ?? 0, play: 'Nghe cả bài' },
  { id: 'mau-cau', label: 'Mẫu câu', count: l => l.bunkei.length, play: 'Nghe tất cả' },
  { id: 'vi-du', label: 'Ví dụ', count: l => l.reibun.length, play: 'Nghe tất cả' },
];
const hasTalk = l => TABS.some(t => t.count(l) > 0);
const spoken = ja => stripRuby(ja).replace(/\s+/g, ''); // dấu cách kiểu Minna làm giọng máy ngắt quãng
// Câu tiếng Nhật ghi furigana sẵn (引[ひ]っ越[こ]し) → chữ kèm <ruby>; tắt furigana thì chỉ còn chữ
const jaNodes = (s, furi) => parseRuby(s).map(p => (p.ruby && furi ? h('ruby', null, p.text, h('rp', null, '('), h('rt', null, p.ruby), h('rp', null, ')')) : p.text));
const tabRoute = (n, tab) => `kaiwa/${n}${tab.id ? `/${tab.id}` : ''}`;

export function mount(root, params = []) {
  return params[0] ? lessonPage(root, params[0], params[1] ?? '') : list(root);
}

// ---------- Danh sách bài ----------
function list(root) {
  const head = h(
    'header',
    { class: 'page-head' },
    h('h1', null, 'Hội thoại'),
    h('p', null, 'Hội thoại, mẫu câu và ví dụ của từng bài, Minna no Nihongo Sơ cấp 2. Đọc bản tiếng Việt, bấm "Tiếng Nhật" dưới mỗi câu để xem câu gốc.'),
  );
  if (!N4_LESSONS.some(hasTalk)) {
    show(root, h('div', { class: 'kaiwa-page' }, head, h('section', { class: 'card' }, h('h2', null, 'Chưa có hội thoại'), h('p', { class: 'muted' }, 'Hội thoại sẽ có khi bài học được thêm.'))));
    return undefined;
  }
  const card = l => {
    const badge = h('span', { class: 'g-badge', 'aria-hidden': 'true' }, String(l.n));
    if (!hasTalk(l)) return h('div', { class: 'kaiwa-card off' }, badge, h('span', { class: 'kaiwa-card-text' }, h('strong', null, `Bài ${l.n}`), h('small', null, 'Chưa có hội thoại')));
    const counts = TABS.filter(t => t.count(l)).map(t => `${t.count(l)} ${t.id ? t.label.toLowerCase() : 'lượt thoại'}`);
    return h(
      'a',
      { class: 'kaiwa-card', href: `#/kaiwa/${l.n}`, 'aria-label': `Bài ${l.n}: ${l.kaiwa?.title ?? ''}` },
      badge,
      h(
        'span',
        { class: 'kaiwa-card-text' },
        h('strong', null, l.kaiwa?.title ?? `Bài ${l.n}`),
        l.kaiwa?.titleJa && h('small', { class: 'kaiwa-card-ja', lang: 'ja' }, stripRuby(l.kaiwa.titleJa)),
        h('small', null, counts.join(' · ')),
      ),
    );
  };
  show(root, h('div', { class: 'kaiwa-page' }, head, h('div', { class: 'kaiwa-grid' }, ...N4_LESSONS.map(card))));
  return undefined;
}

// ---------- Một bài ----------
function lessonPage(root, id, tabId) {
  const lessons = N4_LESSONS.filter(hasTalk);
  const lesson = lessons.find(l => String(l.n) === id);
  const back = h('a', { class: 'back-link', href: '#/kaiwa' }, 'Hội thoại');
  if (!lesson) {
    show(root, h('div', { class: 'kaiwa-page' }, back, h('section', { class: 'card' }, h('h1', null, 'Chưa có hội thoại'), h('p', { class: 'muted' }, 'Bài này chưa có hội thoại.'))));
    return undefined;
  }
  const tabs = TABS.filter(t => t.count(lesson) > 0);
  const tab = tabs.find(t => t.id === tabId) ?? tabs[0];
  const { title = `Bài ${lesson.n}`, titleJa = '', voice = {}, checked = true } = lesson.kaiwa ?? {};
  let furi = getFuriganaPref();
  let playing = null;

  // Mỗi câu: bong bóng tiếng Việt, nút "Tiếng Nhật", khung câu tiếng Nhật (vẽ khi mở)
  const rows = [];
  function makeRow({ who, vi, ja, side, speaker, tag = 'li' }) {
    const box = h('div', { class: 'kaiwa-ja', id: `kaiwa-ja-${rows.length}`, hidden: true });
    const row = { ja, box, speaker };
    row.toggle = ja ? h('button', { class: 'kaiwa-toggle', type: 'button', 'aria-expanded': 'false', 'aria-controls': box.id, onclick: () => setOpen(row, box.hidden) }, 'Tiếng Nhật') : null;
    row.li = h(tag, { class: `kaiwa-line ${side}` }, who && h('span', { class: 'kaiwa-who' }, who), h('p', { class: 'kaiwa-text' }, vi), row.toggle, ja && box);
    rows.push(row);
    return row.li;
  }
  const num = i => h('span', { class: 'kaiwa-num', 'aria-hidden': 'true' }, String(i + 1));

  let body;
  if (tab.id === 'mau-cau') {
    body = h('ol', { class: 'bunkei-list' }, ...lesson.bunkei.map(([vi, ja], i) => h('li', { class: 'kaiwa-item' }, num(i), makeRow({ vi, ja, side: 'pattern', speaker: '女', tag: 'div' }))));
  } else if (tab.id === 'vi-du') {
    // Mỗi ví dụ là một đoạn hỏi đáp ngắn giữa hai người, nói xen kẽ: người hỏi bên trái, người đáp ("…" trong sách) bên phải
    const example = (turns, i) =>
      h('li', { class: 'kaiwa-item' }, num(i), h('div', { class: 'kaiwa-lines mini' }, ...turns.map(([vi, ja], j) => makeRow({ vi, ja, side: j % 2 ? 'second' : 'first', speaker: j % 2 ? '男' : '女', tag: 'div' }))));
    body = h('ol', { class: 'reibun-list' }, ...lesson.reibun.map(example));
  } else {
    // Người nói đầu bên trái, người thứ hai bên phải; người thứ ba trở đi bên trái với màu khác
    const lines = lesson.kaiwa.lines;
    const speakers = [...new Set(lines.map(([who]) => who))];
    const side = who => ['first', 'second', 'third'][Math.min(speakers.indexOf(who), 2)];
    body = h('ol', { class: 'kaiwa-lines' }, ...lines.map(([who, vi, ja]) => makeRow({ who, vi, ja, side: side(who), speaker: voice[who] ?? '女' })));
  }

  // Tên tiếng Nhật là tên của hội thoại nên chỉ hiện ở thẻ Hội thoại
  const titleJaEl = titleJa && !tab.id ? h('p', { class: 'kaiwa-title-ja', lang: 'ja' }) : null;
  // Nút nghe đứng trước câu để trên điện thoại nổi sang góc phải, chữ dùng hết bề ngang (máy tính: CSS đưa ra sau)
  const paintJa = row => fill(row.box, speakButton(spoken(row.ja)), h('p', { lang: 'ja' }, ...jaNodes(row.ja, furi)));
  const paintTitle = () => titleJaEl && fill(titleJaEl, ...jaNodes(titleJa, furi));
  function setOpen(row, on) {
    if (!row.ja) return;
    if (on) paintJa(row);
    row.box.hidden = !on;
    row.toggle.setAttribute('aria-expanded', String(on));
    syncAll();
  }

  // Công cụ: hiện hết tiếng Nhật, furigana, nghe lần lượt cả thẻ
  const voiced = rows.filter(r => r.ja);
  const allBox = h('input', {
    type: 'checkbox',
    onchange: e => {
      setKaiwaJaPref(e.target.checked);
      rows.forEach(r => setOpen(r, e.target.checked));
    },
  });
  function syncAll() {
    const open = voiced.filter(r => !r.box.hidden).length;
    allBox.checked = open === voiced.length;
    allBox.indeterminate = open > 0 && !allBox.checked;
    if (titleJaEl) titleJaEl.hidden = open === 0;
  }
  const furiBox = h('input', {
    type: 'checkbox',
    checked: furi,
    onchange: e => {
      furi = e.target.checked;
      setFuriganaPref(furi);
      paintTitle();
      voiced.filter(r => !r.box.hidden).forEach(paintJa);
    },
  });
  const mark = row => rows.forEach(r => r.li.classList.toggle('speaking', r === row));
  const playBtn = h('button', { class: 'btn small', type: 'button', onclick: () => play() }, `▶ ${tab.play}`);
  function play() {
    if (playing) {
      playing.stop();
      return;
    }
    if (!hasJapaneseVoice()) {
      toast('Máy chưa có giọng đọc tiếng Nhật. Hãy cài gói ngôn ngữ Nhật trong Windows.');
      return;
    }
    playBtn.textContent = '■ Dừng';
    playing = speakScript(
      voiced.map(r => [r.speaker, spoken(r.ja)]),
      { onLine: i => mark(voiced[i]) },
    );
    playing.done.then(() => {
      playing = null;
      playBtn.textContent = `▶ ${tab.play}`;
      mark(null);
    });
  }
  const tools =
    voiced.length > 0 &&
    h('div', { class: 'kaiwa-tools' }, h('label', { class: 'check' }, allBox, h('span', null, 'Hiện hết tiếng Nhật')), h('label', { class: 'check' }, furiBox, h('span', null, 'Furigana')), playBtn);

  // Từ mới của mục 会話 trong bài, kèm chấm mức nhớ (chỉ ở thẻ Hội thoại)
  const memory = getMemory();
  const vocab = tab.id ? [] : (lesson.kaiwa.words ?? []).map(w => lesson.vocab.find(v => v.kanji === w)).filter(Boolean);
  const wordRow = c =>
    h(
      'li',
      { class: 'cv' },
      h('i', { class: `dot ${statusOf(memory, c.id)}`, title: STATUS[statusOf(memory, c.id)] }),
      h('span', { class: 'vhead' }, h('span', { class: 'vword', lang: 'ja' }, c.word), c.kanji !== c.kana && h('span', { class: 'vkanji', lang: 'ja' }, c.kanji), h('span', { class: 'vsub', lang: 'ja' }, romajiOf(c))),
      h('div', { class: 'vmean' }, senseList(c.vi)),
      h('span', null, speakButton(c.kana)),
    );

  // Sang bài trước/sau, giữ thẻ đang xem nếu bài kia có
  const at = lessons.indexOf(lesson);
  const pagerLink = (l, text) => (l ? h('a', { class: 'btn', href: `#/${tabRoute(l.n, tab.count(l) ? tab : TABS[0])}` }, text) : h('span'));
  const pager = h('nav', { class: 'kaiwa-pager', 'aria-label': 'Bài khác' }, pagerLink(lessons[at - 1], `‹ Bài ${lessons[at - 1]?.n}`), pagerLink(lessons[at + 1], `Bài ${lessons[at + 1]?.n} ›`));

  show(
    root,
    h(
      'div',
      { class: 'kaiwa-page' },
      back,
      h('header', { class: 'page-head' }, h('p', { class: 'eyebrow' }, `Bài ${lesson.n}`), h('h1', null, title), titleJaEl),
      tabs.length > 1 &&
        tabRow(
          'Phần của bài',
          tabs.map(t => [tabRoute(lesson.n, t), t.label]),
          tabRoute(lesson.n, tab),
        ),
      tools,
      voiced.length > 0 && !checked && h('p', { class: 'kaiwa-note' }, 'Câu tiếng Nhật chưa được đối chiếu với sách, có thể khác bản in vài chữ.'),
      h('section', { class: `card kaiwa ${tab.id || 'hoi-thoai'}`, 'aria-label': tab.label }, body),
      vocab.length > 0 && h('section', { class: 'card kaiwa-words' }, h('h2', null, `Từ mới trong hội thoại (${vocab.length})`), h('ul', { class: 'cv-list' }, ...vocab.map(wordRow))),
      pager,
    ),
  );
  paintTitle();
  if (getKaiwaJaPref()) rows.forEach(r => setOpen(r, true));
  else syncAll();
  return () => playing?.stop();
}
