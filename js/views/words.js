// Mục Từ vựng (#/words): một trang duy nhất cho mỗi cấp N5/N4. Mỗi bài gồm từ vựng và kanji, mở bài thấy thêm lối vào hội thoại (#/kaiwa/<bài>);
// chọn bài (một, vài hoặc tất cả) → học bằng thẻ lật, trắc nghiệm hoặc gõ romaji. Mỗi mục có mức nhớ (xem js/progress.js).

import { h, show, fill, meter, legend, speakButton, toast, icon, field, setPressed } from '../ui.js';
import { foldable, glider } from '../motion.js';
import { getState, save } from '../storage.js';
import { deckOfLevel, allIds, KIND_LABELS, selectionName } from '../decks.js';
import { getLevel } from '../prefs.js';
import { tally, statusOf, getMemory } from '../progress.js';
import { getSelection, setSelection, getStudyOpts, setStudyOpts } from '../prefs.js';
import { shuffle } from '../questions.js';
import { romajiOf } from '../romaji.js';
import { senseList } from './word-parts.js';
import { startExam } from '../exam-session.js';
import { startStudy } from '../study-session.js';
import { parseVocabLines, IMPORT_HELP } from '../import.js';
import { getDeck } from '../deck.js';

const COUNTS = [10, 20, 40, 'all'];
const STAGGER_MAX = 8; // chỉ vài hàng đầu vào lần lượt, phần còn lại vào cùng lúc
const ENTER_MS = 1200; // hết lượt diễn vào trang thì thôi, để tìm kiếm không diễn lại

// #/words/vocab và #/words/kanji mở sẵn bộ lọc loại mục tương ứng; #/words hiện tất cả
export function mount(root, params = []) {
  const deck = deckOfLevel(getLevel());
  return workspace(root, deck, Object.hasOwn(KIND_LABELS, params[0]) ? params[0] : 'all');
}

// ---------- Trang làm việc ----------
function workspace(root, deck, firstKind = 'all') {
  let opts = getStudyOpts();
  let query = '';
  let kind = firstKind; // lọc loại mục: all | vocab | kanji
  let groups = [];
  const selected = new Set();
  const opened = new Set();
  let moreOpen = matchMedia('(min-width: 600px)').matches; // điện thoại: tùy chọn thu gọn cho thanh học đỡ chiếm chỗ
  let shown = 0; // số mục sẽ học ở lần vẽ trước, để chỉ diễn khi nó đổi

  const progressBox = h('section', { class: 'card words-progress' });
  const kindBox = h('div');
  const search = h('input', {
    type: 'search',
    placeholder: 'Tìm theo chữ, cách đọc, romaji hoặc nghĩa…',
    'aria-label': 'Tìm trong bộ từ',
    oninput: e => {
      query = e.target.value;
      drawList();
    },
  });
  const list = h('div', { class: 'group-list' });
  const tools = h(
    'div',
    { class: 'row' },
    h('button', { class: 'btn small', type: 'button', onclick: () => { groups.forEach(g => selected.add(g.id)); persist(); refreshChecks(); drawHead(); drawDock(); } }, 'Chọn tất cả'),
    h('button', { class: 'btn small', type: 'button', onclick: () => { selected.clear(); persist(); refreshChecks(); drawHead(); drawDock(); } }, 'Bỏ chọn'),
  );
  const dock = h('section', { class: 'dock', 'aria-label': 'Bắt đầu học' });

  const reload = () => {
    groups = deck.groups();
    const valid = groups.map(g => g.id);
    selected.clear();
    for (const id of getSelection(deck.id, valid)) selected.add(id);
  };
  const persist = () => setSelection(deck.id, [...selected]);

  // Các thẻ sẽ học: thẻ của nhóm đã chọn, có thể chỉ giữ mục chưa thuộc và trộn thứ tự
  function pool() {
    const memory = getMemory();
    let cards = deck.cards([...selected]);
    if (kind !== 'all') cards = cards.filter(c => c.deck === kind);
    if (opts.onlyNew) cards = cards.filter(c => statusOf(memory, c.id) !== 'mastered');
    return opts.shuffle ? shuffle(cards) : cards;
  }

  // ----- Hàng của một mục -----
  function row(c, memory) {
    const custom = String(c.id).startsWith('c:');
    const written = c.deck === 'vocab' && c.kanji && c.kanji !== c.kana ? c.kanji : '';
    const sub = c.deck === 'kanji' ? [c.hv, c.on, c.kun].filter(Boolean).join(' · ') : romajiOf(c);
    return h(
      'li',
      { class: 'cv' },
      h('i', { class: `dot ${statusOf(memory, c.id)}`, title: { new: 'Chưa học', learning: 'Đang nhớ', mastered: 'Đã thuộc' }[statusOf(memory, c.id)] }),
      h('span', { class: 'vhead' }, h('span', { class: 'vword', lang: 'ja' }, c.word), written && h('span', { class: 'vkanji', lang: 'ja' }, written), h('span', { class: 'vsub', lang: 'ja' }, sub)),
      h('div', { class: 'vmean' }, c.deck === 'kanji' && h('span', { class: 'chip kind' }, 'Kanji'), senseList(c.vi)),
      h(
        'span',
        null,
        speakButton(c.kana),
        custom &&
          h(
            'button',
            {
              class: 'icon-btn',
              type: 'button',
              'aria-label': `Xóa từ ${c.word}`,
              title: 'Xóa từ này',
              onclick: () => {
                if (!confirm(`Xóa từ "${c.word}"?`)) return;
                const s = getState();
                s.custom = s.custom.filter(x => x.id !== c.id);
                save();
                refresh();
              },
            },
            icon('M6 6l12 12', 'M18 6 6 18'),
          ),
      ),
    );
  }

  function groupEl(g, memory) {
    const c = tally(memory, g.ids);
    const box = h('input', {
      type: 'checkbox',
      checked: selected.has(g.id),
      'aria-label': `Chọn ${g.name ?? g.label}`,
      onchange: e => {
        if (e.target.checked) selected.add(g.id);
        else selected.delete(g.id);
        persist();
        drawHead();
        drawDock();
      },
    });
    const num = /\d+/.exec(g.name ?? g.label)?.[0] ?? '…';
    const body = h('ul', { class: 'cv-list' });
    const paint = () => {
      if (body.childElementCount) return;
      body.replaceChildren(
        ...g.cards.map((card, i) => {
          const el = row(card, getMemory());
          el.style.setProperty('--i', Math.min(i, STAGGER_MAX));
          return el;
        }),
      );
    };
    const d = h(
      'details',
      { class: 'group', open: opened.has(g.id) || undefined, ontoggle: e => { if (e.target.open) { opened.add(g.id); paint(); } else opened.delete(g.id); } },
      h(
        'summary',
        null,
        box,
        h('span', { class: 'g-badge', 'aria-hidden': 'true' }, num),
        h('span', { class: 'g-title' }, h('strong', null, g.name ?? g.label), h('small', null, `${g.title ? `${g.title} · ` : ''}${g.cards.length} ${deck.unit} · thuộc ${c.mastered}`)),
        meter(c, { slim: true }),
        (() => {
          const svg = icon('M9 5l7 7-7 7');
          svg.classList.add('g-caret');
          return svg;
        })(),
      ),
      // Bài có hội thoại (chỉ bản đầy đủ): lối vào trang hội thoại nằm đầu danh sách từ
      g.kaiwa && h('a', { class: 'kaiwa-link', href: `#/kaiwa/${g.id}` }, h('span', { class: 'chip' }, 'Hội thoại'), h('span', null, g.title)),
      body,
    );
    if (d.open) paint();
    foldable(d, paint);
    return d;
  }

  function drawList() {
    const memory = getMemory();
    const q = query.trim().toLowerCase();
    if (!q) {
      fill(
        list,
        ...groups.map((g, i) => {
          const el = groupEl(g, memory);
          el.style.setProperty('--i', Math.min(i, STAGGER_MAX));
          return el;
        }),
      );
      return;
    }
    const plain = t => String(t ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
    const needle = plain(q);
    const seen = new Set();
    const hits = groups
      .flatMap(g => g.cards)
      .filter(c => !seen.has(c.id) && seen.add(c.id) && [c.word, c.kanji, c.kana, c.vi, c.hv, c.en, romajiOf(c)].some(t => t && plain(t).includes(needle)));
    fill(list, hits.length ? h('ul', { class: 'cv-list' }, ...hits.slice(0, 80).map(c => row(c, memory))) : h('p', { class: 'muted', style: 'padding:16px' }, 'Không có mục nào khớp.'));
  }

  // ----- Đầu trang: tiến độ các bài đang chọn (chưa chọn bài nào thì cả bộ) -----
  function drawHead() {
    const sel = groups.filter(g => selected.has(g.id));
    const c = tally(getMemory(), sel.length ? [...new Set(sel.flatMap(g => g.ids))] : allIds(deck));
    fill(
      progressBox,
      h(
        'div',
        { class: 'row between' },
        h('span', null, h('strong', null, selectionName(sel)), h('span', { class: 'muted' }, ` · ${c.total} ${deck.unit}`)),
        h('span', { class: 'muted' }, `${c.total ? Math.round((100 * c.mastered) / c.total) : 0}% đã thuộc`),
      ),
      meter(c),
      legend(c),
    );
  }

  // Lọc theo loại mục trong các bài đã chọn
  function drawKind() {
    const options = [['all', 'Tất cả'], ...Object.entries(KIND_LABELS).filter(([k]) => groups.some(g => g.cards.some(c => c.deck === k)))];
    const buttons = options.map(([id, label]) =>
      h('button', { class: 'seg', type: 'button', 'aria-pressed': String(id === kind), onclick: () => { kind = id; buttons.forEach((b, i) => setPressed(b, options[i][0] === id)); move(); drawDock(); } }, label),
    );
    const box = h('div', { class: 'segmented', role: 'group', 'aria-label': 'Loại mục' }, ...buttons);
    const move = glider(box, '[aria-pressed="true"]');
    fill(kindBox, h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Học:'), box));
  }

  // ----- Thanh học cố định ở cuối -----
  function drawDock() {
    const memory = getMemory();
    const sel = groups.filter(g => selected.has(g.id));
    const ids = [...new Set(sel.flatMap(g => g.ids))];
    const c = tally(memory, ids);
    const cards = pool();
    const n = cards.length;
    const go = (label, sub, mode) =>
      h('button', { class: mode === 'flash' ? 'btn primary' : 'btn', type: 'button', disabled: n === 0, onclick: () => start(mode) }, h('img', { src: `/icons/${mode}.webp`, alt: '', width: 30, height: 30 }), label, h('small', null, sub));

    const countSel = h(
      'select',
      { id: 'dock-count', 'aria-label': 'Số câu trắc nghiệm', onchange: e => { opts = { ...opts, count: e.target.value === 'all' ? 'all' : Number(e.target.value) }; setStudyOpts(opts); } },
      ...COUNTS.map(v => h('option', { value: String(v), selected: String(v) === String(opts.count) || undefined }, v === 'all' ? 'Tất cả' : `${v} câu`)),
    );
    const check = (key, text) =>
      h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: opts[key], onchange: e => { opts = { ...opts, [key]: e.target.checked }; setStudyOpts(opts); drawDock(); } }), h('span', null, text));

    dock.classList.toggle('ready', n > 0 && shown === 0);
    const changed = n !== shown;
    shown = n;

    fill(
      dock,
      h(
        'div',
        { class: 'dock-top' },
        h('strong', { class: changed && 'bump' }, sel.length ? [`${sel.length} ${deck.groupWord === 'Bài' ? 'bài' : 'nhóm'} · ${n} ${deck.unit} sẽ học`, h('span', { class: 'dock-detail' }, ` · ${c.mastered} thuộc · ${c.learning} đang nhớ · ${c.new} mới`)] : `Chọn ${deck.groupWord === 'Bài' ? 'bài' : 'nhóm'} để bắt đầu học`),
      ),
      h(
        'details',
        { class: 'dock-more', open: moreOpen || undefined, ontoggle: e => { moreOpen = e.target.open; } },
        h('summary', null, 'Tùy chọn'),
        h('div', { class: 'dock-opts' }, check('onlyNew', 'Bỏ qua mục đã thuộc'), check('shuffle', 'Trộn thứ tự'), h('label', { class: 'check', for: 'dock-count' }, h('span', null, 'Trắc nghiệm:'), countSel)),
      ),
      h('div', { class: 'dock-actions' }, go('Thẻ lật', 'tự đánh giá', 'flash'), go('Trắc nghiệm', '4 đáp án', 'quiz'), go('Gõ romaji', 'gõ từ', 'typing')),
    );
  }

  const refreshChecks = () => {
    list.querySelectorAll('details.group').forEach((d, i) => {
      const box = d.querySelector('summary input[type="checkbox"]');
      if (box) box.checked = selected.has(groups[i]?.id);
    });
  };

  function start(mode) {
    const cards = pool();
    if (!cards.length) return toast('Chưa có mục nào để học. Hãy chọn nhóm hoặc bỏ tùy chọn "Bỏ qua mục đã thuộc".');
    const label = `${selected.size} ${selected.has('0') && selected.size === 1 ? 'nhóm' : 'bài'}${kind === 'all' ? '' : ` · ${KIND_LABELS[kind]}`}`;
    if (mode === 'flash') return startStudy({ mode, deck: deck.id, label, cards, front: 'jp', back: '#/words' });
    if (mode === 'typing') {
      const items = deck.typingItems(cards);
      if (!items.length) return toast('Nhóm đã chọn chưa có mục nào để gõ.');
      return startStudy({ mode, deck: deck.id, label, items, back: '#/words' });
    }
    const questions = deck.quiz(cards, { count: opts.count });
    if (!questions.length) return toast('Nhóm đã chọn chưa ra được câu hỏi nào.');
    // Trắc nghiệm bộ từ không đưa vào Lịch sử làm đề (để Lịch sử chỉ gồm đề thi); kết quả vẫn xem được ngay sau khi nộp.
    return startExam({ title: `Trắc nghiệm · ${label}`, questions, mode: 'practice', record: false, returnHash: '#/words' });
  }

  // ----- Thêm từ riêng (chỉ bộ Từ vựng) -----
  function addPanel() {
    if (!deck.custom) return null;
    const text = h('textarea', { 'aria-label': 'Danh sách từ cần thêm', lang: 'ja', placeholder: 'ねこ | ねこ | Con mèo | ねこが すきです。| Tôi thích mèo.' });
    const errors = h('div', { class: 'field-error', role: 'alert', hidden: true });
    return h(
      'details',
      { class: 'card add-panel' },
      h('summary', null, 'Thêm từ của bạn'),
      h('p', { class: 'muted' }, IMPORT_HELP),
      field('Mỗi dòng một từ', text, errors),
      h(
        'button',
        {
          class: 'btn primary',
          type: 'button',
          onclick: () => {
            const s = getState();
            const existing = new Set(getDeck().map(w => `${w.kanji ?? w.word}|${w.kana}`));
            const { rows, errors: bad } = parseVocabLines(text.value, existing);
            errors.hidden = bad.length === 0;
            errors.textContent = bad.slice(0, 5).map(e => `Dòng ${e.line}: ${e.message}`).join(' ');
            text.toggleAttribute('aria-invalid', bad.length > 0);
            if (!rows.length) return;
            rows.forEach((r, i) => s.custom.push({ id: `c:${Date.now()}-${i}`, lesson: 0, ...r }));
            save();
            text.value = '';
            toast(`Đã thêm ${rows.length} từ vào nhóm "Từ của bạn".`);
            refresh();
          },
        },
        'Thêm vào bộ từ',
      ),
    );
  }

  function refresh() {
    reload();
    drawKind();
    drawHead();
    drawList();
    drawDock();
  }

  // Hai bên: danh sách bài ở bên trái; tiến độ và bảng bắt đầu học dính bên phải (điện thoại: xếp dọc, bảng học dính ở cuối màn hình)
  const layout = h(
    'div',
    { class: 'words-layout enter' },
    h('div', { class: 'words-main' }, h('div', { class: 'words-controls' }, search, h('div', { class: 'words-bar' }, kindBox, tools)), list, addPanel()),
    h('aside', { class: 'words-side', 'aria-label': 'Tiến độ và bắt đầu học' }, progressBox, dock),
  );
  show(root, h('h1', { class: 'sr-only' }, 'Từ vựng'), layout);
  refresh();
  const entered = setTimeout(() => layout.classList.remove('enter'), ENTER_MS);
  return () => clearTimeout(entered);
}
