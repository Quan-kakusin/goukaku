// Màn hình học của mục Từ vựng: thẻ lật (flash) và gõ romaji. Trắc nghiệm dùng màn hình làm bài (exam-run).
// Dữ liệu buổi học do trang bộ từ đưa sang qua study-session.js. Mỗi câu trả lời ghi vào mức nhớ của mục (progress.js).

import { h, show, fill, mark, ring, speakButton, toast } from '../ui.js';
import { takeStudy, startStudy } from '../study-session.js';
import { recordReview } from '../progress.js';
import { scoreFlash, scoreTyping, isCorrect } from '../words.js';
import { shuffle } from '../questions.js';
import { romajiOf } from '../romaji.js';
import { convertInput, finalizeKana } from '../ime.js';
import { requeue, kanaHint } from '../review.js';
import { askedMeaning } from '../meaning.js';
import { verdict } from '../exam.js';
import { encouragement } from '../insights.js';
import { senseList, exampleLine, answerBox } from './word-parts.js';
import { studyInfo } from '../explain.js';
import { KANJI_N4 } from '../../data/n4.js';


// Đủ lâu để đọc hộp đáp án; Enter thì đi tiếp ngay
const SHOW_CORRECT_MS = 3000;
const SHOW_RETYPE_MS = 3000;

export function mount(root) {
  const cfg = takeStudy();
  if (!cfg) {
    toast('Buổi học đã kết thúc. Hãy chọn bộ từ để bắt đầu lại.');
    location.replace('#/words');
    return undefined;
  }
  return cfg.mode === 'typing' ? typing(root, cfg) : flash(root, cfg);
}

const back = cfg => h('a', { class: 'back-link', href: cfg.back ?? '#/words' }, 'Thoát');

// ---------- Thẻ lật ----------
function flash(root, cfg) {
  let cards = cfg.cards;
  let front = cfg.front ?? 'jp';
  const results = [];
  let idx = 0;
  let flipped = false;
  let onKey = null;
  const stop = () => {
    if (onKey) document.removeEventListener('keydown', onKey);
    onKey = null;
  };

  const live = h('div', { class: 'sr-only', role: 'status', 'aria-live': 'polite' });
  const bar = h('div', { class: 'progress-fill' });
  const card = h('div', { class: 'flashcard' });
  const controls = h('div', { class: 'fc-actions' });
  const side = h('div', { class: 'segmented', role: 'group', 'aria-label': 'Mặt trước của thẻ' });

  // ---- Các khối của thẻ ----
  // Chữ Nhật luôn nằm trên một dòng: cỡ chữ co theo số ký tự (--chars)
  const big = text => h('div', { class: 'fc-jp', lang: 'ja', style: `--chars:${Math.max(3, [...text].length)}` }, text);
  const sound = c => h('div', { class: 'fc-sound' }, speakButton(c.kana), flipped && h('span', null, romajiOf(c)));
  const written = c => (c.kanji && c.kanji !== c.kana ? c.kanji : c.word);

  // Khung chữ Nhật: mặt trước chỉ có chữ; sau khi lật thêm cách viết chữ Hán, cách đọc và (kanji) âm Hán Việt, On, Kun
  const hero = c => {
    if (c.deck === 'kanji') {
      return h(
        'div',
        { class: 'fc-hero kanji' },
        h('div', { class: 'fc-box', lang: 'ja' }, h('span', null, c.word)),
        flipped
          ? h('div', { class: 'fc-read' }, h('strong', null, c.hv), h('dl', null, h('dt', null, 'On'), h('dd', { lang: 'ja' }, c.on || '–'), h('dt', null, 'Kun'), h('dd', { lang: 'ja' }, c.kun || '–')), sound(c))
          : sound(c),
        flipped && examples(c),
      );
    }
    if (!flipped) return h('div', { class: 'fc-hero' }, big(c.word), sound(c));
    const text = written(c);
    // cách đọc, nút nghe và romaji chung một dòng phía trên chữ
    return h('div', { class: 'fc-hero' }, h('div', { class: 'fc-sound' }, speakButton(c.kana), text !== c.kana && h('span', { class: 'fc-ruby', lang: 'ja' }, c.kana), h('span', null, romajiOf(c))), big(text));
  };

  const block = (title, cls, ...kids) => h('section', { class: `fc-block ${cls}` }, h('h3', null, title), ...kids);
  const meaning = c => block('Nghĩa', 'fc-mean', senseList(c.vi));
  // Cột bên phải: câu ví dụ có tô từ đang học (từ vựng) hoặc cấu tạo và mẹo nhớ (kanji)
  const aside = c => {
    if (c.deck === 'kanji') return (c.parts || c.note) && block('Mẹo nhớ', '', c.parts && h('p', { class: 'fc-parts', lang: 'ja' }, c.parts), c.note && h('p', { class: 'fc-note' }, c.note));
    if (!c.ex) return null;
    return block('Ví dụ', '', exampleLine(c.ex, [c.kana, c.kanji, c.word]), h('p', { class: 'fc-ex-vi' }, speakButton(c.ex), h('span', null, c.exVi)));
  };
  const examples = c =>
    c.deck === 'kanji' && c.words?.length > 0 && h('ul', { class: 'fc-words' }, ...c.words.slice(0, 3).map(w => h('li', null, h('b', { lang: 'ja' }, w.word), h('span', { lang: 'ja' }, w.kana), h('small', null, w.vi))));

  function answer(known) {
    const c = cards[idx];
    recordReview(c.id, known);
    results.push({ word: c, known });
    idx += 1;
    flipped = false;
    if (idx >= cards.length) return finish();
    return draw();
  }

  function finish() {
    stop();
    result();
  }

  function draw() {
    const c = cards[idx];
    bar.style.width = `${(idx / cards.length) * 100}%`;
    for (const b of side.children) b.setAttribute('aria-pressed', String((b.dataset.side === front)));
    card.classList.toggle('flipped', flipped);
    const extra = flipped && aside(c);
    fill(
      card,
      h('div', { class: 'card-top' }, h('span', { class: 'chip' }, `Thẻ ${idx + 1}/${cards.length}`), h('span', { class: 'chip' }, flipped ? c.type || (c.deck === 'kanji' ? 'Kanji' : 'Từ vựng') : 'Mặt trước')),
      ...(flipped ? [hero(c), h('div', { class: extra ? 'fc-detail' : 'fc-detail one' }, meaning(c), extra)] : [front === 'jp' ? hero(c) : meaning(c)]).filter(Boolean),
    );
    fill(
      controls,
      ...(flipped
        ? [
            h('button', { class: 'btn', type: 'button', onclick: () => answer(false) }, h('kbd', null, '1'), '✗ Chưa nhớ'),
            h('button', { class: 'btn primary', type: 'button', onclick: () => answer(true) }, h('kbd', null, '2'), '✓ Đã nhớ'),
          ]
        : [h('button', { class: 'btn primary', type: 'button', onclick: () => { flipped = true; draw(); } }, h('kbd', null, 'Space'), 'Lật thẻ')]),
    );
    controls.querySelector('button.primary').focus({ preventScroll: true });
    live.textContent = flipped ? `Mặt sau: ${front === 'jp' ? c.vi : c.kana}` : `Thẻ ${idx + 1} trên ${cards.length}. ${front === 'jp' ? c.kana : c.vi}`;
  }

  for (const [id, label] of [['jp', 'Nhật → Việt'], ['vi', 'Việt → Nhật']]) {
    side.append(h('button', { class: 'seg', type: 'button', 'data-side': id, onclick: () => { front = id; flipped = false; draw(); } }, label));
  }

  onKey = e => {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target instanceof Element && e.target.closest('input, select, textarea'))) return;
    const onButton = e.target instanceof Element && e.target.closest('button, a');
    if (!flipped && (e.key === ' ' || e.key === 'Enter') && !onButton) {
      e.preventDefault();
      flipped = true;
      draw();
    } else if (flipped && (e.key === '1' || e.key === 'ArrowLeft')) {
      e.preventDefault();
      answer(false);
    } else if (flipped && (e.key === '2' || e.key === 'ArrowRight')) {
      e.preventDefault();
      answer(true);
    }
  };
  document.addEventListener('keydown', onKey);

  function result() {
    const g = scoreFlash(results);
    const unknown = results.filter(r => !r.known).map(r => r.word);
    show(
      root,
      back(cfg),
      h(
        'section',
        { class: 'result-hero' },
        ring(g.percent / 100, { label: `${g.known}/${g.total}`, sub: 'đã nhớ', description: `Đã nhớ ${g.known} trên ${g.total} thẻ` }),
        h('div', null, h('p', { class: 'eyebrow' }, `Thẻ lật · ${cfg.label}`), h('h1', null, `Nhớ ${g.percent}% số thẻ`), h('p', { class: 'muted' }, encouragement(g.percent / 100))),
      ),
      h(
        'div',
        { class: 'row result-actions' },
        h('button', { class: 'btn primary', type: 'button', disabled: unknown.length === 0, onclick: () => startStudy({ ...cfg, label: `${cfg.label} · chưa nhớ`, cards: shuffle(unknown), front }) }, `Học lại thẻ chưa nhớ (${unknown.length})`),
        h('button', { class: 'btn', type: 'button', onclick: () => startStudy({ ...cfg, cards: shuffle(cfg.cards), front }) }, 'Làm lại cả bộ'),
        h('a', { class: 'btn', href: cfg.back ?? '#/words' }, 'Về bộ từ'),
      ),
      unknown.length > 0 &&
        h(
          'section',
          { class: 'card' },
          h('h2', null, 'Thẻ chưa nhớ'),
          h('ul', { class: 'word-miss' }, ...unknown.map(c => h('li', null, speakButton(c.kana), h('span', { class: 'vword', lang: 'ja' }, c.word), c.kana !== c.word && h('span', { lang: 'ja' }, c.kana), h('span', { class: 'muted' }, c.vi)))),
        ),
    );
  }

  show(
    root,
    h('div', { class: 'study-head slim' }, h('div', { class: 'row' }, back(cfg), h('p', { class: 'eyebrow' }, `Thẻ lật · ${cfg.label}`)), side),
    h('h1', { class: 'sr-only' }, 'Lật thẻ'),
    h('div', { class: 'progress' }, bar),
    card,
    controls,
    live,
  );
  draw();
  return stop;
}

// ---------- Gõ romaji ----------
function typing(root, cfg) {
  const words = cfg.items;
  // Mục nhìn chữ Hán gõ cách đọc (kj: true) hay nhìn nghĩa gõ từ; mục không có cờ thì theo cấu hình chung
  const kjOf = w => (w.kj !== undefined ? w.kj : Boolean(cfg.kanji));
  const results = [];
  let idx = 0;
  let tries = 0;
  let state = 'typing'; // typing | copy (gõ theo đáp án) | done
  let recorded = false;
  let timer = null;
  let onKey = null;
  const clear = () => {
    clearTimeout(timer);
    timer = null;
  };
  const stop = () => {
    clear();
    if (onKey) document.removeEventListener('keydown', onKey);
    onKey = null;
  };
  const actions = {};

  onKey = e => {
    if (e.repeat || e.isComposing || e.metaKey || e.altKey) return;
    if (state === 'done' && e.key === 'Enter' && !e.ctrlKey) {
      e.preventDefault();
      next();
    } else if (state !== 'done' && e.key === 'Escape') {
      e.preventDefault();
      actions.skip?.();
    } else if (state === 'typing' && e.key === 'Enter' && e.ctrlKey) {
      e.preventDefault();
      actions.reveal?.();
    }
  };
  document.addEventListener('keydown', onKey);

  const live = h('div', { class: 'sr-only', role: 'status', 'aria-live': 'polite' });
  const bar = h('div', { class: 'progress-fill' });
  // Đếm riêng từ vựng và kanji: mỗi loại đã tới mục thứ mấy trên tổng, luôn hiện kể cả lúc ôn lại từ sai
  const count = h('p', { class: 'study-count' });
  const kinds = [['Từ vựng', w => !kjOf(w)], ['Kanji', w => kjOf(w)]].map(([label, has]) => ({ label, has, total: words.filter(has).length })).filter(k => k.total > 0);
  const card = h('div', { class: 'typing-card' });

  // Thông tin cho hộp đáp án. Mục kanji có id 'kj:<chữ>', mục từ vựng mang sẵn đủ dữ liệu.
  const infoOf = w => {
    const info =
      kjOf(w) && String(w.id).startsWith('kj:')
        ? studyInfo({ ref: { word: w.word } }, { kanjiWords: [{ ...w, kanji: w.id.slice(3) }], kanji: KANJI_N4 })
        : studyInfo({ ref: { wordId: w.id } }, { words: [w] });
    return info && { ...info, romaji: romajiOf(w) };
  };

  // Hàng chờ: mọi từ một lượt; từ nào phải sửa thì chèn lại phía sau cho tới khi gõ đúng ngay
  let queue = words.map(w => ({ w, again: false }));
  let dirty = false; // lần gặp này đã gõ sai hoặc phải xem đáp án
  let skipped = false;
  let cleared = 0;
  const toFix = () => queue.slice(idx).filter(x => x.again).length;

  // Điểm và tiến độ nhớ chỉ tính lần gặp đầu tiên
  function record(outcome) {
    if (recorded || queue[idx].again) return;
    recorded = true;
    results.push({ word: queue[idx].w, outcome, tries });
    recordReview(queue[idx].w.id, outcome === 'first');
  }

  function next() {
    clear();
    if (dirty && !skipped) queue = requeue(queue, idx, { w: queue[idx].w, again: true });
    else cleared += 1;
    idx += 1;
    tries = 0;
    recorded = false;
    dirty = false;
    skipped = false;
    state = 'typing';
    if (idx >= queue.length) return result();
    return draw();
  }

  function draw() {
    const { w, again: repeat } = queue[idx];
    const reached = queue.slice(0, idx + 1).filter(x => !x.again).map(x => x.w);
    const tally = kinds.map(k => ({ ...k, now: k.has(w), n: reached.filter(k.has).length }));
    bar.style.width = `${(cleared / words.length) * 100}%`;
    fill(count, tally.map((k, i) => [i > 0 && ' · ', h('span', { class: k.now ? 'now' : null }, `${k.label} `, h('strong', null, String(k.n)), `/${k.total}`)]));
    const input = h('input', { type: 'text', id: 'ty-input', class: 'typing-input', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-describedby': 'ty-feedback', 'aria-label': kjOf(w) ? 'Gõ cách đọc bằng romaji' : 'Gõ từ tiếng Nhật bằng romaji', placeholder: kjOf(w) ? 'Gõ cách đọc bằng romaji' : 'Gõ romaji, tự đổi sang kana', lang: 'ja' });
    let composing = false;
    input.addEventListener('compositionstart', () => { composing = true; });
    input.addEventListener('compositionend', () => { composing = false; hold(); });
    let frozen = null;
    const hold = () => {
      if (frozen === null) return false;
      if (input.value !== frozen) input.value = frozen;
      return true;
    };
    let shown = { raw: '', text: '' };
    input.addEventListener('input', () => {
      if (hold() || composing) return;
      input.classList.remove('wrong', 'miss');
      input.removeAttribute('aria-invalid');
      shown = convertInput(input.value, shown, { target: w.kana });
      if (shown.text !== input.value) {
        input.value = shown.text;
        input.setSelectionRange(shown.text.length, shown.text.length);
      }
    });
    const feedback = h('div', { class: 'feedback', id: 'ty-feedback', role: 'status', 'aria-live': 'polite' });
    const check = h('button', { class: 'btn primary', type: 'submit' }, h('kbd', null, 'Enter'), 'Kiểm tra');
    const skipWord = () => {
      record('skipped');
      skipped = true;
      next();
    };
    const skip = h('button', { class: 'btn', type: 'button', onclick: skipWord }, h('kbd', null, 'Esc'), 'Bỏ qua');
    const reveal = h('button', { class: 'btn', type: 'button', onclick: () => revealAnswer() }, h('kbd', null, 'Ctrl+Enter'), 'Xem đáp án');
    const goNext = h('button', { class: 'btn primary', type: 'button', onclick: () => next() }, h('kbd', null, 'Enter'), 'Từ kế ›');
    goNext.hidden = true;
    actions.skip = skipWord;
    actions.reveal = () => revealAnswer();
    let misses = 0; // số lần sai trong bước đang làm

    const clearInput = () => {
      input.value = '';
      shown = { raw: '', text: '' };
      input.classList.remove('wrong', 'miss');
      input.removeAttribute('aria-invalid');
    };

    // Hiện đáp án và cho gõ theo một lần
    function revealAnswer() {
      record('revealed');
      dirty = true;
      state = 'copy';
      misses = 0;
      clearInput();
      reveal.hidden = true;
      fill(feedback, answerBox({ ok: false, head: [h('span', null, 'Đáp án'), h('span', { class: 'muted' }, 'Gõ theo một lần, sau đó sẽ ẩn đi.')], info: infoOf(w), plain: `${w.kana} (${romajiOf(w)})` }));
      input.focus();
      feedback.scrollIntoView({ block: 'nearest' });
    }

    // Ẩn đáp án, gõ lại bằng trí nhớ
    function recall() {
      state = 'typing';
      misses = 0;
      clearInput();
      reveal.hidden = false;
      fill(feedback, h('p', { class: 'muted' }, 'Tốt. Giờ gõ lại mà không nhìn.'));
      input.focus();
    }

    function miss(value, ...advice) {
      clearInput();
      input.setAttribute('aria-invalid', 'true');
      void input.offsetWidth; // chạy lại hiệu ứng rung khi sai liên tiếp
      input.classList.add('wrong', 'miss');
      const line = h('p', { class: 'ty-miss' }, mark(false), h('span', null, 'Bạn gõ ', h('strong', { lang: 'ja' }, value), '. ', ...advice));
      if (state === 'copy') {
        feedback.querySelector(':scope > .ty-miss')?.remove();
        feedback.prepend(line);
      } else fill(feedback, line);
      input.focus();
    }

    function done(ms) {
      state = 'done';
      frozen = input.value;
      input.classList.remove('wrong', 'miss');
      input.classList.add('right');
      check.hidden = skip.hidden = reveal.hidden = true;
      goNext.hidden = false;
      fill(feedback, answerBox({ ok: true, head: [mark(true), h('span', { class: 'muted' }, dirty ? 'Từ này sẽ quay lại sau vài từ.' : 'Tự sang từ kế sau ít giây.')], info: infoOf(w), plain: `${w.word} · ${w.vi}` }));
      goNext.focus({ preventScroll: true });
      feedback.scrollIntoView({ block: 'nearest' });
      clear();
      timer = setTimeout(next, ms);
    }

    const form = h(
      'form',
      {
        class: 'typing-form',
        onsubmit: e => {
          e.preventDefault();
          if (state === 'done') return next();
          const value = finalizeKana(input.value).trim();
          if (!value) {
            if (state === 'typing') fill(feedback, h('p', { class: 'muted' }, 'Hãy gõ từ này, hoặc bấm "Bỏ qua".'));
            input.focus();
            return;
          }
          if (state === 'copy') return isCorrect(value, w) ? recall() : miss(value, 'Gõ đúng như đáp án nhé.');
          // Chỉ có nghĩa tiếng Việt để đoán nên nhận cả từ khác cùng nghĩa trong bộ đang luyện
          const meaning = askedMeaning(w.vi);
          if (isCorrect(value, w) || words.some(x => x !== w && askedMeaning(x.vi) === meaning && isCorrect(value, x))) {
            record(tries === 0 ? 'first' : 'retry');
            done(tries === 0 && !dirty ? SHOW_CORRECT_MS : SHOW_RETYPE_MS);
            return;
          }
          tries += 1;
          misses += 1;
          dirty = true;
          // Sai lần một: gợi ý. Sai lần hai: cho xem đáp án.
          if (misses >= 2) return revealAnswer();
          return miss(value, 'Gợi ý: ', h('strong', { class: 'ty-hint', lang: 'ja' }, kanaHint(w.kana)));
        },
      },
      input,
      h('div', { class: 'ty-actions' }, skip, reveal, check, goNext),
      feedback,
    );

    const asked = kjOf(w)
      ? h('div', { class: 'ty-prompt' }, h('div', { class: 'fc-jp', lang: 'ja', style: `--chars:${Math.max(3, [...w.word].length)}` }, w.word), senseList(w.vi, { hideJa: true }))
      : h('div', { class: 'ty-prompt' }, senseList(w.vi, { hideJa: true }));
    fill(
      card,
      h(
        'div',
        { class: 'card-top' },
        repeat && h('span', { class: 'chip' }, 'Ôn lại từ sai'),
        toFix() > 0 && h('span', { class: 'chip fix' }, `Còn ${toFix()} từ cần sửa`),
        h('span', { class: 'chip kind' }, w.type || (kjOf(w) ? 'Đọc kanji' : 'Từ vựng')),
      ),
      asked,
      form,
    );
    input.focus();
    const at = tally.find(k => k.now);
    const where = repeat ? 'Ôn lại từ đã sai' : `${at.label} ${at.n} trên ${at.total}`;
    live.textContent = kjOf(w) ? `${where}. Từ kanji: ${w.word}. Nghĩa: ${w.vi}.` : `${where}. Nghĩa: ${w.vi}.`;
  }

  function result() {
    stop();
    const g = scoreTyping(results);
    const v = verdict(g.percent);
    const missed = results.filter(r => r.outcome !== 'first');
    const stat = (value, label, cls = '') => h('div', { class: `stat ${cls}` }, h('strong', null, String(value)), h('span', null, label));
    show(
      root,
      back(cfg),
      h(
        'section',
        { class: 'result-hero' },
        ring(g.percent / 100, { label: `${g.percent}%`, sub: v.label, description: `Điểm ${g.percent} phần trăm, xếp loại ${v.label}` }),
        h('div', null, h('p', { class: 'eyebrow' }, `Gõ romaji · ${cfg.label}`), h('h1', null, `${g.points % 1 === 0 ? g.points : g.points.toFixed(1)}/${g.total} điểm`), h('p', { class: 'muted' }, encouragement(g.percent / 100))),
      ),
      h('div', { class: 'stats' }, stat(g.first, 'Đúng ngay', 'good'), stat(g.retry, 'Đúng sau khi gõ lại'), stat(g.skipped, 'Bỏ qua', 'bad'), stat(g.revealed, 'Xem đáp án', 'bad')),
      h(
        'div',
        { class: 'row result-actions' },
        h('button', { class: 'btn primary', type: 'button', disabled: missed.length === 0, onclick: () => startStudy({ ...cfg, label: `${cfg.label} · luyện lại`, items: shuffle(missed.map(r => r.word)) }) }, `Luyện lại từ chưa đúng ngay (${missed.length})`),
        h('button', { class: 'btn', type: 'button', onclick: () => startStudy({ ...cfg, items: shuffle(words) }) }, 'Làm lại cả bộ'),
        h('a', { class: 'btn', href: cfg.back ?? '#/words' }, 'Về bộ từ'),
      ),
      missed.length > 0 &&
        h(
          'section',
          { class: 'card' },
          h('h2', null, 'Từ cần luyện thêm'),
          h('ul', { class: 'word-miss' }, ...missed.map(r => h('li', null, speakButton(r.word.kana), h('span', { class: 'vword', lang: 'ja' }, r.word.word), kjOf(r.word) && h('span', { lang: 'ja' }, r.word.kana), h('span', { class: 'muted' }, r.word.vi)))),
        ),
    );
  }

  show(
    root,
    h('div', { class: 'study-head slim' }, h('div', { class: 'row' }, back(cfg), h('p', { class: 'eyebrow' }, `Gõ romaji · ${cfg.label}`))),
    h('h1', { class: 'sr-only' }, 'Gõ romaji'),
    h('div', { class: 'study-meter' }, count, h('div', { class: 'progress' }, bar)),
    card,
    live,
  );
  draw();
  return stop;
}
