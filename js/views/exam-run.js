// Màn hình làm bài. Hai chế độ:
//   practice (luyện tập): chọn xong thấy đúng/sai và giải thích ngay, không thể đổi đáp án.
//   exam (thi thử): không báo đúng/sai, có thể đổi đáp án và đánh dấu xem lại, có đồng hồ, nộp bài rồi mới chấm.
// Đề thi thử N5 đầy đủ chạy theo từng phần thi (cfg.parts): mỗi phần có màn giới thiệu và giờ riêng, nộp phần này mới sang phần sau và không quay lại.

import { h, show, fill, mark, toast, jaText } from '../ui.js';
import { getFuriganaPref, setFuriganaPref } from '../furigana.js';
import { takePending, setLast } from '../exam-session.js';
import { toItem, makeEntry, formatDuration, spokenDuration } from '../exam.js';
import { addExam, save } from '../storage.js';
import { recordAnswer } from '../mistakes.js';
import { KINDS, LOOKUP_WORDS, shuffle } from '../questions.js';
import { GAP, dueRetry } from '../review.js';
import { getRetypePref, setRetypePref } from '../prefs.js';
import { convertInput, finalizeKana } from '../ime.js';
import { isCorrect } from '../words.js';
import { KANJI_LOOKUP_N4 } from '../../data/n4.js';
import { studyInfo } from '../explain.js';
import { answerBox } from './word-parts.js';
import { lessonTitle, getAllWords } from '../deck.js';
import { memoryIdOfQuestion } from '../decks.js';
import { recordReview } from '../progress.js';
import { speakScript, hasJapaneseVoice } from '../tts.js';
import { scriptBlock } from './script-block.js';

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

export function mount(root) {
  const cfg = takePending();
  if (!cfg) {
    toast('Phiên làm bài đã kết thúc. Hãy chọn một đề để bắt đầu lại.');
    location.replace('#/exams');
    return undefined;
  }

  const { questions, title } = cfg;
  const exam = cfg.mode === 'exam';
  const total = questions.length;
  const answers = Array(total).fill(null);
  const flags = Array(total).fill(false);
  const multi = Array.isArray(cfg.parts);
  const parts = multi ? cfg.parts : [{ name: null, from: 0, to: total - 1, limitSec: cfg.limitSec ?? null }];
  const totalLimit = parts.every(p => p.limitSec) ? parts.reduce((a, p) => a + p.limitSec, 0) : null;
  const partSeconds = [];
  const playsLeft = new Map();
  let partIdx = 0;
  let gate = multi; // đang ở màn giới thiệu của một phần thi
  let partStart = Date.now();
  let idx = parts[0].from;
  let finished = false;
  let timerId = null;
  let announced = new Set();
  let player = null;
  // Luyện tập: câu sai quay lại sau vài câu. answers[] giữ lần trả lời đầu (để tính điểm), lần làm lại không đổi nó.
  let pending = []; // { i, due }: câu còn phải làm lại, đến lượt khi đã trả lời đủ `due` câu
  let steps = 0;
  let retry = null; // đang làm lại một câu: { i, choices, chosen, typed }
  let retype = getRetypePref();
  const typed = new Set(); // câu đã gõ lại đúng
  const part = () => parts[partIdx];
  const isLastPart = () => partIdx === parts.length - 1;
  const inPart = i => i >= part().from && i <= part().to;
  const partTotal = () => part().to - part().from + 1;

  // ---------- Khung cố định ----------
  const live = h('div', { class: 'sr-only', role: 'status', 'aria-live': 'polite' });
  const barFill = h('div', { class: 'progress-fill' });
  const counter = h('span', { class: 'muted' });
  const timerText = h('span', { class: 'timer-text' });
  const timerEl = parts.some(p => p.limitSec) ? h('div', { class: 'timer', role: 'timer', 'aria-label': 'Thời gian còn lại' }, timerText) : null;
  const card = h('div', { class: 'card exam-card' });
  // Thanh nghe của phần nghe: một file âm thanh cho cả もんだい, giữ nguyên khi chuyển câu để âm thanh không bị ngắt
  const sectionAudio = h('audio', { controls: true, preload: 'auto', 'aria-label': 'File nghe của もんだい này' });
  const audioLabel = h('p', { class: 'audio-bar-label' });
  const audioBar = h('div', { class: 'audio-bar', hidden: true }, audioLabel, sectionAudio);
  const prevBtn = h('button', { class: 'btn', type: 'button', onclick: () => go(idx - 1) }, '‹ Câu trước');
  const nextBtn = h('button', { class: 'btn', type: 'button', onclick: () => advance() }, 'Câu sau ›');
  const headTitle = h('h1', null, title);
  const eyebrow = h('p', { class: 'eyebrow' }, exam ? 'Thi thử' : 'Luyện tập');
  const submitBtn = h('button', { class: 'btn primary', type: 'button', onclick: () => requestSubmit() }, exam ? 'Nộp bài' : 'Kết thúc và xem kết quả');
  const qnavPanel = h('section', { class: 'panel qnav-panel' });
  const metaLine = h('div', { class: 'exam-meta' });
  // Một hàng nút: lùi bên trái, nộp ở giữa, sang câu bên phải. Nút nên bấm tiếp theo được tô đậm.
  const foot = h('div', { class: 'exam-foot' }, prevBtn, submitBtn, nextBtn);
  const confirmBox = h('div', { class: 'confirm-box', role: 'alertdialog', 'aria-label': 'Xác nhận nộp bài', hidden: true });
  const navButtons = questions.map((_, i) => h('button', { class: 'qn', type: 'button', onclick: () => go(i) }, String(i + 1)));
  const navItems = navButtons.map(b => h('li', null, b));

  // ---------- Cập nhật ----------
  const partAnswered = () => answers.slice(part().from, part().to + 1).filter(a => a !== null).length;
  const answeredCount = () => answers.filter(a => a !== null).length;

  function refreshHeader() {
    barFill.style.width = `${(partAnswered() / partTotal()) * 100}%`;
    counter.textContent = `Đã trả lời ${partAnswered()}/${partTotal()}${pending.length ? ` · còn ${pending.length} câu cần sửa` : ''}`;
  }

  function refreshNav() {
    const at = retry ? retry.i : idx;
    navButtons.forEach((btn, i) => {
      const q = questions[i];
      btn.hidden = !inPart(i);
      navItems[i].hidden = !inPart(i);
      btn.textContent = String(i - part().from + 1);
      const answered = answers[i] !== null;
      const state = [];
      btn.className = 'qn';
      if (i === at) btn.className += ' current';
      if (answered) btn.className += ' answered';
      if (flags[i]) btn.className += ' flagged';
      if (!exam && answered) btn.className += answers[i] === q.answer ? ' right' : ' wrong';
      state.push(answered ? 'đã trả lời' : 'chưa trả lời');
      if (!exam && answered) state.push(answers[i] === q.answer ? 'đúng' : 'sai');
      if (flags[i]) state.push('đã đánh dấu');
      btn.setAttribute('aria-label', `Câu ${i - part().from + 1}: ${state.join(', ')}`);
      if (i === at) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
    });
    prevBtn.disabled = idx === part().from;
    // hết đường đi tiếp: câu cuối, không còn câu sai nào chờ làm lại
    const end = idx === part().to && !pending.length;
    nextBtn.disabled = end || mustType();
    nextBtn.classList.toggle('primary', !nextBtn.disabled);
    submitBtn.classList.toggle('primary', end);
    revealNumber();
  }

  // Danh sách số câu cuộn riêng: giữ câu đang làm trong tầm nhìn mà không cuộn cả trang
  function revealNumber() {
    const list = qnavPanel.querySelector('.qnav');
    const item = navItems[retry ? retry.i : idx];
    if (!list || !item.offsetHeight) return;
    const box = list.getBoundingClientRect();
    const at = item.getBoundingClientRect();
    if (at.top < box.top || at.bottom > box.bottom) list.scrollTop += at.top - box.top - box.height / 2;
  }

  // ---------- Câu hỏi ----------
  // 【từ】 là phần gạch chân trong đề thi
  let furi = getFuriganaPref();
  const ja = (q, text) => jaText(text, { furi: furi && !q.plain });
  const paragraphs = (q, text) => text.split('\n').map(line => h('p', null, ...ja(q, line)));

  function stopAudio() {
    player?.stop();
    player = null;
  }

  // q.audioSrc: đặt file cho cả もんだい (chỉ đổi khi sang もんだい khác), không có thì ẩn thanh nghe
  function syncSectionAudio(q) {
    if (!q?.audioSrc) {
      pauseSectionAudio();
      return;
    }
    audioBar.hidden = false;
    audioLabel.textContent = `${q.mondai} · file nghe (bấm ▶, nghe lần lượt 1ばん, 2ばん...)`;
    if (sectionAudio.dataset.src !== q.audioSrc) {
      sectionAudio.pause();
      sectionAudio.dataset.src = q.audioSrc;
      sectionAudio.src = q.audioSrc;
    }
  }

  function pauseSectionAudio() {
    sectionAudio.pause();
    audioBar.hidden = true;
    delete sectionAudio.dataset.src;
    sectionAudio.removeAttribute('src');
    sectionAudio.load();
  }

  function audioBox(q) {
    const left = playsLeft.get(q.id) ?? q.plays ?? 1;
    const status = h('p', { class: 'muted', role: 'status', 'aria-live': 'polite' }, `Còn ${left} lần nghe.`);
    const btn = h('button', { class: 'btn', type: 'button', disabled: left <= 0 }, left > 0 ? '▶ Nghe' : 'Hết lượt nghe');
    btn.addEventListener('click', () => {
      const remaining = playsLeft.get(q.id) ?? q.plays ?? 1;
      if (remaining <= 0 || player) return;
      playsLeft.set(q.id, remaining - 1);
      btn.disabled = true;
      btn.textContent = '♪ Đang phát…';
      status.textContent = 'Đang phát, hãy lắng nghe.';
      const mine = speakScript(q.audio);
      player = mine;
      mine.done.then(() => {
        if (player === mine) player = null;
        if (finished || current().q !== q) return;
        const now = playsLeft.get(q.id);
        btn.disabled = now <= 0;
        btn.textContent = now > 0 ? '▶ Nghe lại' : 'Hết lượt nghe';
        status.textContent = now > 0 ? `Còn ${now} lần nghe.` : 'Đã hết lượt nghe.';
      });
    });
    return h('div', { class: 'audio-box' }, h('div', { class: 'row' }, btn), status);
  }

  // Nghe lại sau khi đã trả lời (luyện tập): không tính lượt, sang câu khác thì dừng
  function replayScript(lines) {
    stopAudio();
    const mine = speakScript(lines);
    player = mine;
    mine.done.then(() => {
      if (player === mine) player = null;
    });
  }

  function showGate() {
    stopAudio();
    pauseSectionAudio();
    const p = part();
    const start = h('button', { class: 'btn primary', type: 'button', onclick: startPart }, `Bắt đầu phần ${partIdx + 1}`);
    const noVoice = p.listening && !p.audioFiles && !hasJapaneseVoice();
    card.replaceChildren(
      ...[
        h('div', { class: 'card-top' }, h('span', { class: 'chip' }, `Phần ${partIdx + 1}/${parts.length}`), h('span', { class: 'chip' }, `${Math.round(p.limitSec / 60)} phút`)),
        h('h2', { lang: 'ja' }, p.name),
        h('p', null, h('strong', null, p.vi)),
        h('p', null, p.intro),
        h('p', { class: 'muted' }, 'Đồng hồ chỉ chạy khi bạn bấm bắt đầu. Nộp phần này rồi thì không quay lại được, giống đề thật.'),
        noVoice && h('p', { class: 'result ng' }, 'Trình duyệt chưa có giọng đọc tiếng Nhật nên phần nghe sẽ không phát được. Hãy cài giọng tiếng Nhật (Windows: Settings → Time & language → Language → thêm Japanese) rồi tải lại trang.'),
        start,
      ].filter(Boolean),
    );
    timerText.textContent = '⏱ --:--';
    timerEl?.classList.remove('low');
    live.textContent = `Phần ${partIdx + 1}: ${p.name}. ${p.vi}.`;
    refreshAll();
    start.focus();
  }

  function startPart() {
    gate = false;
    partStart = Date.now();
    announced = new Set();
    idx = part().from;
    pending = [];
    retry = null;
    refreshAll();
    showQuestion();
    if (part().limitSec) {
      tick();
      timerId = setInterval(tick, 1000);
    }
  }

  function refreshAll() {
    const p = part();
    eyebrow.textContent = multi ? `Thi thử · Phần ${partIdx + 1}/${parts.length} · ${p.name}` : exam ? 'Thi thử' : 'Luyện tập';
    submitBtn.textContent = !exam ? 'Kết thúc và xem kết quả' : multi && !isLastPart() ? 'Nộp phần này, sang phần tiếp' : 'Nộp bài';
    for (const el of [foot, qnavPanel, metaLine]) el.hidden = gate;
    layout.classList.toggle('gate', gate);
    refreshHeader();
    refreshNav();
  }

  // Câu ngắn in thật to, câu dài (đoạn văn, câu nghe) in vừa để đọc
  const promptSize = q => {
    const n = [...q.prompt].length;
    if (q.audio || n > (q.promptLang === 'ja' ? 30 : 80)) return ' long';
    return q.promptLang === 'ja' && n <= 14 ? ' big' : '';
  };
  // Đáp án đủ ngắn thì xếp hai cột cho đỡ trống
  const choiceLayout = q => (q.choices.every(c => [...c].length <= (q.choiceLang === 'ja' ? 16 : 40)) ? ' two' : q.choices.some(c => [...c].length > 60) ? ' wordy' : '');

  function showQuestion() {
    if (gate) return showGate();
    const { q, choices, chosen } = current();
    syncSectionAudio(q);
    const locked = !exam && chosen !== null;
    // bare: lựa chọn là hình hoặc chỉ nghe được, trên nút chỉ ghi số
    const buttons = choices.map((c, i) =>
      h('button', { type: 'button', class: `choice${q.bare ? ' bare' : ''}`, 'data-choice': c, onclick: () => choose(c) }, h('kbd', null, String(i + 1)), h('span', { lang: q.choiceLang }, q.bare ? `Đáp án ${c}` : q.choiceLang === 'ja' ? ja(q, c) : [c]), h('span', { class: 'mark', 'aria-hidden': 'true' })),
    );
    const feedback = h('div', { class: 'feedback', role: 'status', 'aria-live': 'polite' });
    const flagBtn = h('button', { class: 'btn small', type: 'button', 'aria-pressed': String(flags[idx]), onclick: toggleFlag }, flags[idx] ? '⚑ Đã đánh dấu' : '⚐ Đánh dấu xem lại');

    card.replaceChildren(
      ...[
      h('div', { class: 'card-top' }, h('span', { class: `chip${retry ? ' fix' : ''}` }, retry ? 'Làm lại câu sai' : `Câu ${idx - part().from + 1}/${partTotal()}`), h('span', { class: 'chip' }, q.mondai ? `${q.mondai} · ${q.tag.split(' · ')[1]}` : KINDS[q.kind].short), q.lesson && h('span', { class: 'chip' }, lessonTitle(q.lesson))),
      q.instr && h('p', { class: 'q-instr' }, h('span', { lang: 'ja' }, q.instr), h('small', { class: 'muted' }, q.instrVi)),
      h(
        'div',
        { class: 'q-body' },
        q.passage && h('div', { class: 'passage', lang: 'ja' }, ...paragraphs(q, q.passage)),
        q.audio && audioBox(q),
        q.image && h('img', { class: 'q-image', src: q.image, alt: `Hình của câu ${q.prompt}` }),
        h('p', { class: `q-prompt${promptSize(q)}`, lang: q.promptLang }, ...(q.promptLang === 'ja' ? ja(q, q.prompt) : [q.prompt])),
        q.hint && h('p', { class: 'q-hint muted' }, q.hint),
      ),
      h('div', { class: `choices${choiceLayout(q)}`, role: 'group', 'aria-label': 'Các đáp án' }, ...buttons),
      feedback,
      exam && flagBtn,
      ].filter(Boolean),
    );
    card.dataset.idx = String(idx);
    paintChoices(buttons, feedback, q, chosen, locked);
    live.textContent = `${retry ? 'Làm lại câu sai' : `Câu ${idx - part().from + 1} trên ${partTotal()}`}. ${q.audio ? 'Câu nghe, bấm nút Nghe.' : q.audioSrc ? 'Câu nghe, dùng thanh nghe phía trên.' : q.prompt}. ${q.hint ?? ''}`;
  }

  function paintChoices(buttons, feedback, q, chosen, locked) {
    buttons.forEach(b => {
      const c = b.dataset.choice;
      b.classList.remove('selected', 'correct', 'incorrect');
      b.querySelector('.mark').textContent = '';
      b.removeAttribute('aria-disabled');
      if (exam) {
        b.setAttribute('aria-pressed', String(chosen === c));
        if (chosen === c) b.classList.add('selected');
      } else if (locked) {
        b.setAttribute('aria-disabled', 'true');
        if (c === q.answer) {
          b.classList.add('correct');
          b.querySelector('.mark').textContent = '✓';
        } else if (c === chosen) {
          b.classList.add('incorrect');
          b.querySelector('.mark').textContent = '✗';
        }
      }
    });
    card.classList.toggle('answered', !exam && locked);
    // Câu nghe: đã chọn xong thì đưa lời thoại ra để đọc
    if (!exam && locked) fill(feedback, mustType() && retypeForm(retypeTarget(q)), explainBox(q, chosen === q.answer), scriptBlock(q, { replay: replayScript }));
  }

  function current() {
    if (!retry) return { q: questions[idx], choices: questions[idx].choices, chosen: answers[idx] };
    return { q: questions[retry.i], choices: retry.choices, chosen: retry.chosen };
  }

  // ----- Gõ lại để qua câu (bật bằng ô "Sai thì gõ lại") -----
  // Từ cần gõ là từ tiếng Nhật mà câu đang hỏi; câu không gắn với từ nào (chữ Hán đơn, đề thi) thì không bắt gõ
  function retypeTarget(q) {
    const info = studyInfo(q, { words: getAllWords(), kanjiWords: LOOKUP_WORDS, kanji: KANJI_LOOKUP_N4 });
    if (!info?.kana) return null;
    return getAllWords().find(w => w.id === q.ref?.wordId) ?? { word: info.written, kana: info.kana };
  }

  function mustType() {
    if (exam || !retype || gate) return false;
    const { q, chosen } = current();
    if (chosen === null || chosen === q.answer) return false;
    return !(retry ? retry.typed : typed.has(idx)) && Boolean(retypeTarget(q));
  }

  function retypeForm(w) {
    let shown = { raw: '', text: '' };
    let composing = false;
    const input = h('input', { type: 'text', class: 'typing-input retype-input', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', lang: 'ja', 'aria-label': `Gõ lại ${w.kana} bằng romaji`, placeholder: 'Gõ romaji rồi nhấn Enter' });
    input.addEventListener('compositionstart', () => { composing = true; });
    input.addEventListener('compositionend', () => { composing = false; });
    input.addEventListener('input', () => {
      if (composing) return;
      input.classList.remove('wrong', 'miss');
      shown = convertInput(input.value, shown, { target: w.kana });
      if (shown.text !== input.value) input.value = shown.text;
    });
    return h(
      'form',
      {
        class: 'retype',
        onsubmit: e => {
          e.preventDefault();
          if (!isCorrect(finalizeKana(input.value).trim(), w)) {
            input.value = '';
            shown = { raw: '', text: '' };
            void input.offsetWidth;
            input.classList.add('wrong', 'miss');
            return;
          }
          if (retry) retry.typed = true;
          else typed.add(idx);
          e.target.replaceChildren(mark(true), h('span', null, 'Gõ đúng rồi, sang câu tiếp được.'));
          refreshNav();
          (nextBtn.disabled ? submitBtn : nextBtn).focus({ preventScroll: true });
        },
      },
      h('label', null, 'Gõ lại cho nhớ: ', h('strong', { lang: 'ja' }, w.kana)),
      input,
    );
  }

  // ----- Làm lại câu sai -----
  function startRetry(i) {
    const q = questions[i];
    // đề thi có đáp án gắn với số thứ tự (hình, nghe) thì giữ nguyên thứ tự
    retry = { i, choices: q.mondai || q.audio || q.bare ? q.choices : shuffle(q.choices), chosen: null, typed: false };
    playsLeft.delete(q.id);
    stopAudio();
    confirmBox.hidden = true;
    showQuestion();
    refreshNav();
    card.scrollIntoView({ block: 'nearest' });
  }

  // Nút "Câu sau": đến lượt thì chen một câu sai vào trước câu mới
  function advance() {
    if (finished || gate || mustType()) return;
    if (exam) return go(idx + 1);
    const fromRetry = Boolean(retry);
    const last = idx === part().to;
    retry = null;
    if (!fromRetry || last) {
      const due = dueRetry(pending, steps, last);
      if (due) return startRetry(due.i);
    }
    return go(last ? idx : idx + 1);
  }

  // Hộp giải thích (luyện tập)
  function explainBox(q, ok) {
    return answerBox({
      ok,
      head: [mark(ok), !ok && h('span', null, 'Đáp án đúng: ', h('strong', { lang: q.choiceLang }, q.answer))],
      info: studyInfo(q, { words: getAllWords(), kanjiWords: LOOKUP_WORDS, kanji: KANJI_LOOKUP_N4 }),
      plain: q.explain,
    });
  }

  function choose(c) {
    if (finished) return;
    if (!exam && current().chosen !== null) return;
    if (retry) {
      retry.chosen = c;
      steps += 1;
      pending = pending.filter(p => p.i !== retry.i);
      if (c !== questions[retry.i].answer) pending.push({ i: retry.i, due: steps + GAP });
    } else {
      // Thi thử: bấm lại đáp án đang chọn thì bỏ chọn
      answers[idx] = exam && answers[idx] === c ? null : c;
      if (!exam) {
        const ok = c === questions[idx].answer;
        recordReview(memoryIdOfQuestion(questions[idx]), ok);
        steps += 1;
        if (!ok) pending.push({ i: idx, due: steps + GAP });
      }
    }
    const keep = document.activeElement?.dataset?.choice;
    showQuestion();
    // preventScroll: focus() mặc định cuộn trang tới nút "Câu sau", làm các đáp án vừa chọn trượt lên khỏi màn hình
    if (exam && keep) card.querySelector(`[data-choice="${CSS.escape(keep)}"]`)?.focus({ preventScroll: true });
    refreshHeader();
    refreshNav();
    if (!exam) {
      (card.querySelector('.retype-input') ?? (nextBtn.disabled ? submitBtn : nextBtn)).focus({ preventScroll: true });
      revealFeedback();
    }
  }

  // Sau khi chọn đáp án (luyện tập): nếu phần giải thích nằm dưới mép màn hình thì cuộn vừa đủ để thấy, nhưng không bao giờ đẩy các đáp án ra khỏi màn hình
  function revealFeedback() {
    const fb = card.querySelector('.feedback');
    const first = card.querySelector('.choice');
    if (!fb || !first || !fb.childElementCount) return;
    // Điện thoại: thanh điều hướng cố định ở dưới che mất phần cuối màn hình
    const nav = document.querySelector('.nav');
    const bar = nav && getComputedStyle(nav).position === 'fixed' ? nav.offsetHeight : 0;
    const dock = getComputedStyle(foot).position === 'sticky' ? foot.offsetHeight : 0;
    const hiddenBelow = fb.getBoundingClientRect().bottom - (window.innerHeight - bar - dock) + 16;
    const room = first.getBoundingClientRect().top - 16;
    if (hiddenBelow > 0 && room > 0) window.scrollBy({ top: Math.min(hiddenBelow, room), behavior: 'instant' });
  }

  function toggleFlag() {
    flags[idx] = !flags[idx];
    showQuestion();
    card.querySelector('[aria-pressed]:not(.choice)')?.focus({ preventScroll: true });
    refreshNav();
  }

  function go(i) {
    if (finished || gate || !inPart(i)) return;
    stopAudio();
    retry = null;
    idx = i;
    confirmBox.hidden = true;
    showQuestion();
    refreshNav();
    // Sang câu khác: đưa đầu câu hỏi về trong màn hình nếu đang cuộn xuống đọc giải thích
    card.scrollIntoView({ block: 'nearest' });
  }

  // ---------- Nộp bài ----------
  function endPart(auto) {
    stopAudio();
    pauseSectionAudio();
    clearInterval(timerId);
    partSeconds.push(Math.min(Math.round((Date.now() - partStart) / 1000), part().limitSec ?? Infinity));
    if (!multi || isLastPart()) return finish(auto);
    partIdx += 1;
    gate = true;
    confirmBox.hidden = true;
    idx = part().from;
    showGate();
    if (auto) toast('Hết giờ, phần thi đã được nộp. Chuyển sang phần tiếp theo.');
    return undefined;
  }

  function requestSubmit() {
    if (gate) return;
    const p = part();
    const blank = partTotal() - partAnswered();
    const flagged = flags.slice(p.from, p.to + 1).filter(Boolean).length;
    const next = multi && !isLastPart();
    if (!blank && !flagged && !next && !pending.length) return endPart(false);
    const parts = [];
    if (pending.length) parts.push(`${pending.length} câu sai chưa làm lại`);
    if (blank) parts.push(`${blank} câu chưa trả lời`);
    if (flagged) parts.push(`${flagged} câu đã đánh dấu xem lại`);
    const back = h('button', { class: 'btn', type: 'button', onclick: () => { confirmBox.hidden = true; } }, 'Quay lại làm tiếp');
    fill(
      confirmBox,
      parts.length ? h('p', null, h('strong', null, 'Bạn còn '), parts.join(' và '), blank ? '. Câu chưa trả lời được tính là sai.' : '.') : h('p', null, 'Nộp phần này?'),
      next && h('p', { class: 'muted' }, 'Sau khi nộp sẽ không quay lại phần này được.'),
      h('div', { class: 'row' }, back, h('button', { class: 'btn primary', type: 'button', onclick: () => endPart(false) }, next ? 'Nộp phần này' : exam ? 'Nộp bài ngay' : 'Kết thúc luôn')),
    );
    confirmBox.hidden = false;
    back.focus();
  }

  function finish(auto) {
    if (finished) return;
    finished = true;
    pauseSectionAudio();
    clearInterval(timerId);
    stopAudio();
    const seconds = partSeconds.reduce((a, b) => a + b, 0);
    const items = questions.map((q, i) => toItem(q, answers[i], flags[i]));

    // Câu đã trả lời đúng/sai đều đi vào Sổ lỗi sai: sai thì thêm vào, đúng hai lần liên tiếp thì gỡ ra
    questions.forEach((q, i) => {
      if (answers[i] !== null) {
        recordAnswer(q, items[i].ok);
        if (exam) recordReview(memoryIdOfQuestion(q), items[i].ok);
      }
    });

    const entry = makeEntry({ id: newId(), title, mode: cfg.mode, items, seconds, limit: totalLimit, paper: cfg.paper });
    if (cfg.record) {
      try {
        addExam(entry);
        save();
      } catch (err) {
        toast(`Không lưu được kết quả: ${err.message}`);
      }
    }
    if (auto) toast('Hết giờ, bài đã được nộp tự động.');
    if (cfg.record) {
      location.hash = `#/exam/result/${entry.id}`;
    } else {
      setLast(entry);
      location.hash = '#/exam/result/last';
    }
  }

  // ---------- Đồng hồ ----------
  function tick() {
    const left = part().limitSec - Math.floor((Date.now() - partStart) / 1000);
    if (left <= 0) {
      timerText.textContent = '00:00';
      endPart(true);
      return;
    }
    timerText.textContent = `⏱ ${formatDuration(left)}`;
    timerEl.classList.toggle('low', left <= 60);
    // Thông báo cho trình đọc màn hình ở vài mốc quan trọng, không đọc từng giây
    for (const mark of [300, 60, 10]) {
      if (left <= mark && !announced.has(mark)) {
        announced.add(mark);
        if (left > mark - 5) live.textContent = `Còn ${spokenDuration(mark)}`;
      }
    }
  }

  // ---------- Bàn phím ----------
  function onKey(e) {
    if (finished || gate || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target instanceof Element && e.target.closest('input, select, textarea')) return;
    const n = Number(e.key);
    const { choices } = current();
    if (n >= 1 && n <= 4 && choices[n - 1] !== undefined) {
      e.preventDefault();
      choose(choices[n - 1]);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      advance();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(idx - 1);
    } else if ((e.key === 'f' || e.key === 'F') && exam) {
      e.preventDefault();
      toggleFlag();
    }
  }

  // ---------- Dựng trang ----------
  root.classList.add('wide');
  const layout = h('div', { class: 'exam-layout' }, h('div', { class: 'exam-main' }, card, confirmBox, foot), h('aside', { class: 'exam-side', 'aria-label': 'Danh sách câu hỏi' }, qnavPanel));
  show(
    root,
    // Luyện tập: bỏ tiêu đề cho vừa khung hình (chỉ giữ cho trình đọc màn hình). Thi thử cần tiêu đề và đồng hồ.
    exam ? h('div', { class: 'exam-head' }, h('div', null, eyebrow, headTitle), timerEl) : h('div', { class: 'sr-only' }, headTitle),
    metaLine,
    audioBar,
    // Nút câu trước / câu sau và nút nộp bài nằm ngay dưới ô câu hỏi. Màn rộng: danh sách câu hỏi dính bên phải. Màn hẹp: xếp dọc theo thứ tự này.
    layout,
    live,
  );
  const furiBox = h('input', { type: 'checkbox', id: 'furi-toggle', checked: furi, onchange: e => {
    furi = e.target.checked;
    setFuriganaPref(furi);
    if (!gate && !finished) showQuestion();
  } });
  const retypeBox = h('input', { type: 'checkbox', id: 'retype-toggle', checked: retype, onchange: e => {
    retype = e.target.checked;
    setRetypePref(retype);
    if (!gate && !finished) {
      showQuestion();
      refreshNav();
    }
  } });
  fill(
    metaLine,
    counter,
    h('div', { class: 'progress' }, barFill),
    !exam && h('label', { class: 'check furi-toggle', for: 'retype-toggle' }, retypeBox, h('span', null, 'Sai thì gõ lại')),
    h('label', { class: 'check furi-toggle', for: 'furi-toggle' }, furiBox, h('span', null, 'Hiện furigana')),
  );
  qnavPanel.replaceChildren(
    h('h2', null, 'Danh sách câu hỏi'),
    h('ol', { class: 'qnav' }, ...navItems),
    ...(exam ? [h('p', { class: 'muted' }, 'Ô viền đậm: câu hiện tại. Ô đậm: đã trả lời. ⚑: đánh dấu xem lại. Đáp án hiện sau khi nộp bài.')] : []),
  );

  if (gate) showGate();
  else startPart();
  document.addEventListener('keydown', onKey);
  return () => {
    root.classList.remove('wide');
    clearInterval(timerId);
    stopAudio();
    pauseSectionAudio();
    document.removeEventListener('keydown', onKey);
  };
}
