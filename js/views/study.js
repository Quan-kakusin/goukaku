// Màn hình học của mục Từ vựng: thẻ lật (flash) và gõ romaji. Trắc nghiệm dùng màn hình làm bài (exam-run).
// Dữ liệu buổi học do trang bộ từ đưa sang qua study-session.js. Mỗi câu trả lời ghi vào mức nhớ của mục (progress.js).

import { h, show, fill, mark, ring, speakButton, toast } from '../ui.js';
import { takeStudy, startStudy } from '../study-session.js';
import { recordReview } from '../progress.js';
import { scoreFlash, scoreTyping, isCorrect } from '../words.js';
import { shuffle } from '../questions.js';
import { romajiOf } from '../romaji.js';
import { convertInput, finalizeKana } from '../ime.js';
import { verdict } from '../exam.js';
import { encouragement } from '../insights.js';


const SHOW_CORRECT_MS = 1800;
const SHOW_RETYPE_MS = 1500;
const SHOW_REVEAL_MS = 3500;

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

  const wordBig = c =>
    c.deck === 'kanji'
      ? h('div', { class: 'fc-word grid', lang: 'ja' }, h('span', null, c.word))
      : h('div', { class: `fc-word${[...c.word].length > 5 ? ' long' : ''}`, lang: 'ja' }, c.word);
  const reading = c => h('div', { class: 'fc-sub' }, speakButton(c.kana), c.kana !== c.word && h('span', { lang: 'ja' }, c.kana), h('span', { class: 'romaji' }, romajiOf(c)));
  // Mặt Nhật: chỉ chữ (đoán nghĩa / cách đọc). Mặt sau của thẻ Nhật → Việt thêm cách đọc rồi nghĩa.
  const jpFront = c => [wordBig(c), h('div', { class: 'fc-sub' }, speakButton(c.kana))];
  const jpFull = c => [wordBig(c), reading(c)];
  const viBlock = c => [h('div', { class: 'fc-meaning' }, c.vi)];
  const extras = c => {
    const rows = [];
    if (c.deck === 'kanji') {
      rows.push(['Hán Việt', c.hv, false, true], ['On', c.on, true, true], ['Kun', c.kun, true, true]);
      if (c.parts) rows.push(['Cấu tạo', c.parts]);
      if (c.note) rows.push(['Mẹo nhớ', c.note]);
      if (c.words?.length) rows.push(['Ví dụ', c.words.slice(0, 3).map(w => `${w.word} (${w.kana})`).join(' · '), true]);
    } else if (c.deck === 'vocab') {
      if (c.kanji && c.kanji !== c.kana) rows.push(['Chữ Hán', c.kanji, true]);
      if (c.type) rows.push(['Loại từ', c.type]);
    }
    return rows.length ? h('div', { class: 'fc-extra' }, ...rows.map(([k, v, ja, short]) => h('div', { class: short ? 'short' : undefined }, h('b', null, `${k}: `), h('span', { lang: ja ? 'ja' : undefined }, v)))) : null;
  };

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
    const faceFront = front === 'jp' ? jpFront(c) : viBlock(c);
    const faceBack = front === 'jp' ? [reading(c), ...viBlock(c)] : jpFull(c);
    card.classList.toggle('flipped', flipped);
    fill(
      card,
      h('div', { class: 'card-top' }, h('span', { class: 'chip' }, `Thẻ ${idx + 1}/${cards.length}`), h('span', { class: 'chip' }, flipped ? 'Mặt sau' : 'Mặt trước')),
      h('div', { class: 'fc-face' }, ...faceFront),
      flipped && h('div', { class: 'fc-face back' }, ...faceBack, extras(c), c.ex && c.deck === 'vocab' && h('div', { class: 'fc-example' }, h('div', { lang: 'ja' }, c.ex), h('div', { class: 'muted' }, c.exVi))),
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
    back(cfg),
    h('div', { class: 'study-head' }, h('div', null, h('p', { class: 'eyebrow' }, `Thẻ lật · ${cfg.label}`), h('h1', null, 'Lật thẻ')), side),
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
  let state = 'typing'; // typing | done | revealing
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
    } else if (state === 'revealing' && e.key === 'Enter') {
      e.preventDefault();
      actions.endReveal?.();
    } else if (state === 'typing' && e.key === 'Escape') {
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
  const card = h('div', { class: 'typing-card' });

  function record(outcome) {
    if (recorded) return;
    recorded = true;
    results.push({ word: words[idx], outcome, tries });
    recordReview(words[idx].id, outcome === 'first');
  }

  function next() {
    clear();
    idx += 1;
    tries = 0;
    recorded = false;
    state = 'typing';
    if (idx >= words.length) return result();
    return draw();
  }

  function draw() {
    const w = words[idx];
    bar.style.width = `${(idx / words.length) * 100}%`;
    const input = h('input', { type: 'text', id: 'ty-input', class: 'typing-input', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-describedby': 'ty-feedback', 'aria-label': kjOf(w) ? 'Gõ cách đọc bằng romaji' : 'Gõ từ tiếng Nhật bằng romaji', lang: 'ja' });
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
      next();
    };
    const skip = h('button', { class: 'btn', type: 'button', onclick: skipWord }, h('kbd', null, 'Esc'), 'Bỏ qua');
    const reveal = h('button', { class: 'btn', type: 'button', onclick: () => revealAnswer() }, h('kbd', null, 'Ctrl+Enter'), 'Xem đáp án');
    const goNext = h('button', { class: 'btn primary', type: 'button', onclick: () => next() }, h('kbd', null, 'Enter'), 'Từ kế ›');
    const again = h('button', { class: 'btn primary', type: 'button', onclick: () => endReveal() }, h('kbd', null, 'Enter'), 'Gõ lại');
    goNext.hidden = again.hidden = true;
    actions.skip = skipWord;
    actions.reveal = () => revealAnswer();
    actions.endReveal = () => endReveal();

    function revealAnswer() {
      record('revealed');
      state = 'revealing';
      clear();
      frozen = input.value;
      input.classList.add('wrong');
      check.hidden = skip.hidden = reveal.hidden = true;
      again.hidden = false;
      fill(feedback, h('p', { class: 'result ng', lang: 'ja' }, `Đáp án: ${w.kana} (${romajiOf(w)})`), h('p', { class: 'muted' }, 'Ghi nhớ nhé, đáp án sẽ ẩn đi rồi bạn gõ lại từ này.'));
      timer = setTimeout(endReveal, SHOW_REVEAL_MS);
    }

    function endReveal() {
      clear();
      state = 'typing';
      frozen = null;
      input.value = '';
      shown = { raw: '', text: '' };
      input.classList.remove('wrong');
      check.hidden = skip.hidden = reveal.hidden = false;
      again.hidden = true;
      fill(feedback, h('p', { class: 'muted' }, 'Gõ lại từ vừa xem. Đáp án đã được ẩn.'));
      input.focus();
    }

    function done(message, ms) {
      state = 'done';
      frozen = input.value;
      input.classList.remove('wrong');
      input.classList.add('right');
      check.hidden = skip.hidden = reveal.hidden = true;
      goNext.hidden = false;
      fill(
        feedback,
        h('div', { class: 'feedback-row' }, message, h('div', { class: 'feedback-text' }, h('p', { class: 'answer-line', lang: 'ja' }, kjOf(w) ? `${w.word} = ${w.kana} · ${w.vi}` : `${w.word} · ${w.vi}`), h('p', { class: 'muted' }, 'Tự sang từ kế sau ít giây.'))),
      );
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
          if (state === 'revealing') return endReveal();
          const value = finalizeKana(input.value).trim();
          if (!value) {
            fill(feedback, h('p', { class: 'muted' }, 'Hãy gõ từ này, hoặc bấm "Bỏ qua".'));
            input.focus();
            return;
          }
          // Chỉ có nghĩa tiếng Việt để đoán nên nhận cả từ khác cùng nghĩa trong bộ đang luyện
          if (isCorrect(value, w) || words.some(x => x !== w && x.vi === w.vi && isCorrect(value, x))) {
            record(tries === 0 ? 'first' : 'retry');
            done(mark(true), tries === 0 ? SHOW_CORRECT_MS : SHOW_RETYPE_MS);
            return;
          }
          tries += 1;
          input.value = '';
          shown = { raw: '', text: '' };
          input.setAttribute('aria-invalid', 'true');
          fill(feedback, h('div', { class: 'feedback-row' }, mark(false)));
          input.focus();
        },
      },
      input,
      h('div', { class: 'row' }, check, skip, reveal, goNext, again),
      feedback,
    );

    fill(
      card,
      h('div', { class: 'card-top' }, h('span', { class: 'chip' }, `Từ ${idx + 1}/${words.length}`), h('span', { class: 'chip' }, cfg.label)),
      kjOf(w) ? h('div', null, h('div', { class: 'fc-meaning kanji-prompt', lang: 'ja' }, w.word), h('p', { class: 'muted' }, w.vi)) : h('div', { class: 'fc-meaning' }, w.vi),
      form,
    );
    input.focus();
    live.textContent = kjOf(w) ? `Từ ${idx + 1} trên ${words.length}. Từ kanji: ${w.word}. Nghĩa: ${w.vi}.` : `Từ ${idx + 1} trên ${words.length}. Nghĩa: ${w.vi}.`;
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
    back(cfg),
    h('div', { class: 'study-head' }, h('div', null, h('p', { class: 'eyebrow' }, `Gõ romaji · ${cfg.label}`), h('h1', null, 'Gõ romaji'))),
    cfg.note && h('p', { class: 'muted' }, cfg.note),
    h('div', { class: 'progress' }, bar),
    card,
    live,
  );
  draw();
  return stop;
}
