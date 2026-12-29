// Màn làm bài TOEIC. Lượt làm (store.session) lưu liên tục nên tải lại trang vẫn làm tiếp.
//   Thi thật (exam): mỗi phần có màn giới thiệu. Listening phát audio liền mạch từ đầu tới cuối, màn hình tự chuyển theo
//     câu đang đọc (vẫn bấm sang câu khác để sửa đáp án được, như tô phiếu). Reading đếm ngược, đi lại tự do, hết giờ tự nộp.
//     Nộp bài mới chấm và xem đáp án.
//   Luyện tập (practice): mỗi màn một câu / nhóm câu; phần nghe phát đúng đoạn của nhóm đó (nghe lại, đổi tốc độ được);
//     chọn xong thấy đúng sai ngay, trả lời hết nhóm thì hiện lời thoại và giải thích.
import { h, fill, icon, ICON, toast, mmss } from '../dom.js';
import { loadTests, audioUrl, segmentOf } from '../data.js';
import { qid, partInfo, testName, LETTERS } from '../parts.js';
import { getState, save, recordAnswer, addAttempt, RATE_OPTIONS } from '../store.js';
import { grade, questionsOf } from '../session.js';
import { scoreOf } from '../score.js';
import { figure, transcript, explanation, questionBlock } from './parts-ui.js';

const SAVE_EVERY = 5; // giây
const WARN_AT = 5 * 60; // nhắc khi còn 5 phút

export function mount(root) {
  const session = getState().session;
  if (!session) {
    toast('Không có bài nào đang làm. Chọn một đề để bắt đầu.');
    location.replace('#/tests');
    return undefined;
  }
  let alive = true;
  let stop = () => {};
  fill(root, h('p', { class: 't-loading', role: 'status' }, 'Đang tải đề…'));
  loadTests(session.screens.map(s => s.test)).then(
    tests => {
      if (!alive) return;
      // Đề đã đổi (nhóm câu không còn) thì bài dở không mở lại được: bỏ đi thay vì vỡ màn hình
      if (!session.screens.every(sc => tests.get(sc.test)?.groupMap.has(sc.group))) {
        getState().session = null;
        save();
        toast('Bài đang làm dở không còn khớp với đề, đã bỏ. Chọn đề để làm lại.');
        location.replace('#/tests');
        return;
      }
      stop = start(root, session, tests);
    },
    err => alive && fill(root, h('div', { class: 'card t-empty', role: 'alert' }, h('h1', null, 'Không mở được bài'), h('p', null, err.message), h('a', { class: 'btn', href: '#/' }, 'Về trang chủ'))),
  );
  return () => {
    alive = false;
    stop();
  };
}

function start(root, session, tests) {
  const exam = session.mode === 'exam';
  const prefs = getState().prefs;
  const audio = new Audio();
  audio.preload = 'auto';
  let stopAt = null; // luyện tập: dừng ở cuối đoạn của nhóm câu
  let audioTest = null;
  let ticker = 0;
  let sinceSave = 0;
  let warned = false;
  let ended = false;
  let paused = false; // thi thật, phần nghe: người dùng bấm tạm dừng
  let focusQ = null; // câu đang chọn bằng bàn phím trong màn nhiều câu
  let follow = true; // phần nghe thi thật: màn hình chạy theo audio
  let audioDone = false; // phần nghe thi thật (bài chỉ có phần nghe): audio đã hết, chờ nộp bài
  let disposed = false; // đã rời màn làm bài: audio đang tải dở không được tự phát nữa

  const sec = () => session.sections[session.section];
  const screen = i => {
    const s = session.screens[i];
    const test = tests.get(s.test);
    return { test, group: test.groupMap.get(s.group) };
  };
  const idOf = (test, q) => qid(test.id, q);
  const isLcGroup = g => g.part <= 4;
  const revealed = new Set(session.revealed);
  const flags = new Set(session.flags);
  const persist = () => {
    session.revealed = [...revealed];
    session.flags = [...flags];
    getState().session = session;
    save();
  };

  // ---- Audio ----
  function useTest(testId) {
    if (audioTest === testId) return;
    audioTest = testId;
    audio.src = audioUrl(testId);
  }
  const ready = () =>
    audio.readyState >= 1
      ? Promise.resolve()
      : new Promise((resolve, reject) => {
          const ok = () => (cleanupListen(), resolve());
          const bad = () => (cleanupListen(), reject(new Error('Không tải được audio.')));
          const cleanupListen = () => {
            audio.removeEventListener('loadedmetadata', ok);
            audio.removeEventListener('error', bad);
          };
          audio.addEventListener('loadedmetadata', ok);
          audio.addEventListener('error', bad);
          audio.load();
        });
  async function playFrom(testId, from, to, rate = 1) {
    useTest(testId);
    try {
      await ready();
      if (disposed) return;
      audio.currentTime = from;
      audio.playbackRate = rate;
      stopAt = to;
      await audio.play();
    } catch (err) {
      if (err.name !== 'AbortError') toast(err.name === 'NotAllowedError' ? 'Bấm nút phát để nghe.' : 'Không phát được audio. Kiểm tra mạng rồi thử lại.');
    }
    drawAudio();
  }

  // Thi thật: thời điểm bắt đầu của từng màn trong phần nghe
  const starts = () => {
    const s = sec();
    const out = [];
    for (let i = s.from; i <= s.to; i += 1) {
      const { test, group } = screen(i);
      out.push([i, segmentOf(test, group).from]);
    }
    return out;
  };
  let startList = null;
  function onTime() {
    const s = sec();
    if (exam && s.audio && session.started) {
      const t = audio.currentTime;
      session.audioAt = t;
      startList ??= starts();
      let idx = null;
      for (const [i, at] of startList) if (t + 0.05 >= at) idx = i;
      const target = idx ?? s.from;
      if (idx !== null && target !== autoAt) {
        autoAt = target;
        if (follow || target > session.cur) {
          follow = true;
          go(target, { auto: true });
        }
      }
      // chừa 8 giây sau câu cuối để kịp chọn đáp án
      if (t >= s.audio.to + 8 && !audioDone) endListening();
      drawAudio();
      return;
    }
    if (stopAt !== null && audio.currentTime >= stopAt) {
      audio.pause();
      stopAt = null;
    }
    drawAudio();
  }
  let autoAt = null;
  audio.addEventListener('timeupdate', onTime);
  audio.addEventListener('play', () => drawAudio());
  audio.addEventListener('pause', () => drawAudio());
  audio.addEventListener('ended', () => {
    if (exam && sec().audio && session.started && !audioDone) endListening();
    drawAudio();
  });
  // Hết audio phần nghe: bài còn phần đọc thì sang luôn (như phòng thi), không thì chờ người làm nộp bài
  function endListening() {
    if (session.section < session.sections.length - 1) {
      toast('Hết phần nghe. Sang phần đọc.');
      finishSection();
      return;
    }
    audioDone = true;
    audio.pause();
    toast('Hết phần nghe. Kiểm tra lại đáp án rồi nộp bài.');
    draw();
  }

  // ---- Đồng hồ ----
  function tick() {
    if (!session.started || ended) return;
    const s = sec();
    const listening = exam && s.audio;
    if (listening && (paused || audio.paused)) return;
    session.elapsed += 1;
    session.sectionElapsed += 1;
    sinceSave += 1;
    if (sinceSave >= SAVE_EVERY) {
      sinceSave = 0;
      persist();
    }
    if (exam && s.limitSec) {
      const left = s.limitSec - session.sectionElapsed;
      if (left <= WARN_AT && !warned) {
        warned = true;
        toast('Còn 5 phút.');
      }
      if (left <= 0) {
        toast('Hết giờ: bài được nộp.');
        finishSection();
        return;
      }
    }
    drawClock();
  }
  ticker = setInterval(tick, 1000);

  // ---- Điều hướng ----
  function go(i, { auto = false } = {}) {
    const s = sec();
    const next = Math.max(s.from, Math.min(s.to, i));
    if (!auto && exam && s.audio) follow = next === autoAt;
    if (next === session.cur && !auto) return;
    session.cur = next;
    focusQ = null;
    // Luyện tập: đoạn của nhóm cũ không phát tràn sang màn mới (nhất là khi tắt tự phát hoặc sang Part đọc)
    if (!exam && !audio.paused) {
      audio.pause();
      stopAt = null;
    }
    persist();
    draw();
    if (!exam && session.started && isLcGroup(screen(next).group) && prefs.autoplay) playScreen();
    if (!auto) document.querySelector('.t-stage')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }
  function screenOfQuestion(testId, q) {
    for (let i = sec().from; i <= sec().to; i += 1) {
      const s = session.screens[i];
      if (s.test === testId && tests.get(testId).groupMap.get(s.group).qs.includes(q)) return i;
    }
    return null;
  }

  function playScreen() {
    const { test, group } = screen(session.cur);
    const seg = segmentOf(test, group);
    if (seg) playFrom(test.id, seg.from, seg.to, prefs.rate);
  }

  // ---- Trả lời ----
  function choose(test, q, letter) {
    const id = idOf(test, q);
    if (!exam && revealed.has(id)) return;
    session.answers[id] = letter;
    focusQ = q;
    if (!exam) {
      revealed.add(id);
      recordAnswer(id, letter === test.question(q).answer);
    }
    persist();
    draw();
    // thi thật Part 1, 2, 5: chọn xong tự sang câu sau trong phần đọc (phần nghe đã có audio dẫn)
  }
  function toggleFlag(test, q) {
    const id = idOf(test, q);
    if (flags.has(id)) flags.delete(id);
    else flags.add(id);
    persist();
    draw();
  }

  function finishSection() {
    if (ended) return;
    audioUi = null; // sự kiện pause đến sau khi đã sang phần mới không được vẽ lại thanh audio của phần nghe
    audio.pause();
    stopAt = null;
    startList = null;
    autoAt = null;
    if (session.section < session.sections.length - 1) {
      session.section += 1;
      session.started = false;
      session.sectionElapsed = 0;
      session.audioAt = null;
      session.cur = sec().from;
      warned = false;
      persist();
      draw();
      return;
    }
    submit();
  }

  function submit() {
    if (ended) return;
    ended = true;
    audio.pause();
    clearInterval(ticker);
    const items = grade(session, tests);
    const withQ = items.map(it => ({ ...it }));
    let score = null;
    const sc = scoreOf(withQ);
    if (session.kind === 'full' && sc.total !== null) score = { lc: sc.lc, rc: sc.rc, total: sc.total };
    else if (session.kind === 'lc' && sc.lc !== null) score = { lc: sc.lc, rc: null, total: sc.lc };
    else if (session.kind === 'rc' && sc.rc !== null) score = { lc: null, rc: sc.rc, total: sc.rc };
    if (exam) for (const it of items) if (it.chosen) recordAnswer(it.id, it.ok);
    const attempt = addAttempt({ id: session.id, at: Date.now(), kind: session.kind, mode: session.mode, title: session.title, seconds: session.elapsed, items: items.map(({ id, chosen, ok }) => ({ id, chosen, ok })), score });
    getState().session = null;
    save();
    location.hash = attempt ? `#/result/${attempt.id}` : '#/history';
  }

  function confirmSubmit() {
    const qs = questionsOf(session, tests);
    const blank = qs.filter(x => !session.answers[x.id]).length;
    const msg = blank ? `Còn ${blank} câu chưa trả lời. Nộp bài và chấm điểm?` : 'Nộp bài và chấm điểm?';
    if (confirm(msg)) submit();
  }

  function leave() {
    audio.pause();
    persist();
    location.hash = '#/';
  }

  // ---- Vẽ ----
  const clockEl = h('span', { class: 'timer t-clock', role: 'timer', 'aria-live': 'off' });
  const audioBox = h('div', { class: 't-audio' });
  const wrap = h('div', { class: `t-run${exam ? ' exam' : ' practice'}` });
  fill(root, wrap);

  function drawClock() {
    const s = sec();
    if (exam && s.limitSec) {
      const left = Math.max(0, s.limitSec - session.sectionElapsed);
      clockEl.textContent = `Còn ${mmss(left)}`;
      clockEl.classList.toggle('low', left <= WARN_AT);
      clockEl.setAttribute('aria-label', `Còn ${Math.ceil(left / 60)} phút`);
    } else if (exam && s.audio) {
      clockEl.textContent = `${mmss(Math.max(0, audio.currentTime - s.audio.from))} / ${mmss(s.audio.to - s.audio.from)}`;
      clockEl.classList.remove('low');
    } else {
      clockEl.textContent = mmss(session.elapsed);
      clockEl.classList.remove('low');
    }
  }

  // Khung audio dựng một lần cho mỗi màn (giữ tiêu điểm bàn phím), khi audio chạy chỉ cập nhật chữ và thanh tiến độ
  let audioUi = null;
  function buildAudio() {
    audioUi = null;
    const s = sec();
    const { test, group } = screen(session.cur);
    const track = h('span');
    const bar = h('div', { class: 't-audio-track', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100' }, track);
    if (exam && s.audio) {
      const btn = h('button', { class: 'btn small', type: 'button', onclick: togglePause });
      const note = h('span', { class: 't-audio-note' });
      const back = h('button', { class: 'btn small', type: 'button', hidden: true, onclick: () => { follow = true; go(autoAt ?? session.cur, { auto: true }); } }, 'Về câu đang đọc');
      bar.setAttribute('aria-label', 'Tiến độ phần nghe');
      fill(audioBox, btn, bar, note, back);
      audioUi = { kind: 'exam', btn, bar, track, note, back };
    } else if (isLcGroup(group)) {
      const seg = segmentOf(test, group);
      const btn = h('button', { class: 'btn small primary', type: 'button', 'aria-keyshortcuts': 'Space', onclick: () => {
        const mine = audioTest === test.id && audio.currentTime > seg.from + 0.2 && audio.currentTime < seg.to - 0.3;
        if (!audio.paused && stopAt !== null) {
          audio.pause();
          stopAt = null;
          updateAudio();
        } else playFrom(test.id, mine ? audio.currentTime : seg.from, seg.to, prefs.rate);
      } });
      const again = h('button', { class: 'btn small', type: 'button', 'aria-keyshortcuts': 'R', onclick: () => playFrom(test.id, seg.from, seg.to, prefs.rate) }, icon(...ICON.replay), 'Nghe lại');
      bar.setAttribute('aria-label', 'Tiến độ đoạn nghe');
      const rate = h('label', { class: 't-rate' }, h('span', { class: 'sr-only' }, 'Tốc độ đọc'), h('select', { onchange: e => { prefs.rate = Number(e.target.value); audio.playbackRate = prefs.rate; save(); } }, RATE_OPTIONS.map(r => h('option', { value: r, selected: r === prefs.rate }, `${r}×`))));
      fill(audioBox, btn, again, bar, rate);
      audioUi = { kind: 'seg', btn, bar, track, seg, test: test.id };
    } else fill(audioBox);
    updateAudio();
  }

  function updateAudio() {
    drawClock();
    if (!audioUi) return;
    const s = sec();
    const setPos = pos => {
      audioUi.track.style.width = `${pos * 100}%`;
      audioUi.bar.setAttribute('aria-valuenow', String(Math.round(pos * 100)));
    };
    if (audioUi.kind === 'exam') {
      const playing = !audio.paused;
      fill(audioUi.btn, icon(...(playing ? ICON.pause : ICON.play)), playing ? 'Tạm dừng' : audioDone ? 'Đã hết audio' : 'Nghe tiếp');
      audioUi.btn.disabled = audioDone;
      audioUi.note.textContent = audioDone ? 'Hết phần nghe' : playing ? 'Đang phát' : 'Đã dừng';
      audioUi.back.hidden = follow || audioDone;
      setPos(Math.max(0, Math.min(1, (audio.currentTime - s.audio.from) / (s.audio.to - s.audio.from))));
      return;
    }
    const { seg } = audioUi;
    const mine = audioTest === audioUi.test;
    const playing = mine && !audio.paused && stopAt !== null;
    const mid = mine && audio.currentTime > seg.from + 0.2 && audio.currentTime < seg.to - 0.3;
    fill(audioUi.btn, icon(...(playing ? ICON.pause : ICON.play)), playing ? 'Dừng' : mid ? 'Nghe tiếp' : 'Nghe');
    setPos(mine ? Math.max(0, Math.min(1, (audio.currentTime - seg.from) / (seg.to - seg.from))) : 0);
  }
  const drawAudio = updateAudio;

  function togglePause() {
    if (audio.paused) {
      paused = false;
      // Audio từng lỗi mạng: nạp lại rồi phát tiếp từ chỗ đang nghe
      if (audio.error) {
        const s = sec();
        audioTest = null;
        playFrom(s.audio.test, session.audioAt ?? s.audio.from, Infinity, 1).then(() => (stopAt = null));
        return;
      }
      audio.play().catch(() => toast('Không phát được audio. Kiểm tra mạng rồi thử lại.'));
    } else {
      paused = true;
      audio.pause();
    }
    drawAudio();
  }

  function intro() {
    const s = sec();
    const count = questionsOf({ screens: session.screens.slice(s.from, s.to + 1) }, tests).length;
    const listening = Boolean(s.audio);
    const resumeAt = session.audioAt;
    const begin = async () => {
      session.started = true;
      persist();
      draw();
      if (listening) {
        await playFrom(s.audio.test, resumeAt ?? s.audio.from, Infinity, 1);
        stopAt = null;
      }
    };
    return h(
      'section',
      { class: 'card t-intro' },
      h('p', { class: 'eyebrow' }, session.title),
      h('h1', null, s.name),
      h(
        'ul',
        { class: 't-intro-facts' },
        h('li', null, h('strong', null, count), ' câu'),
        listening ? h('li', null, h('strong', null, mmss(s.audio.to - s.audio.from)), ' audio') : s.limitSec && h('li', null, h('strong', null, Math.round(s.limitSec / 60)), ' phút'),
        session.sections.length > 1 && h('li', null, 'Phần ', h('strong', null, session.section + 1), ` / ${session.sections.length}`),
      ),
      listening
        ? h('p', null, 'Audio phát liền một mạch như phòng thi, câu hỏi tự chuyển theo audio. Bấm sang câu khác để sửa đáp án vẫn được. Thi thật không được dừng; ở đây có nút tạm dừng khi cần.')
        : h('p', null, 'Đồng hồ đếm ngược. Đi lại giữa các câu tự do, đánh dấu câu cần xem lại. Hết giờ bài tự nộp.'),
      h('p', { class: 'muted' }, 'Bàn phím: A B C D (hoặc 1–4) để chọn, ← → để chuyển câu, F để đánh dấu.'),
      h('div', { class: 't-intro-actions' }, h('button', { class: 'btn primary', type: 'button', onclick: begin }, resumeAt ? 'Nghe tiếp' : 'Bắt đầu'), h('button', { class: 'btn', type: 'button', onclick: leave }, 'Để sau')),
    );
  }

  function navigator() {
    const s = sec();
    const items = [];
    // Bài trộn nhiều đề: số câu gốc có thể trùng nhau (câu 47 của hai đề) nên ô đánh số 1, 2, 3…; số gốc ở nhãn và chú thích
    const multi = session.screens.some(x => x.test !== session.screens[0].test);
    for (let i = s.from; i <= s.to; i += 1) {
      const { test, group } = screen(i);
      for (const q of group.qs) {
        const id = idOf(test, q);
        const chosen = session.answers[id];
        const shown = !exam && revealed.has(id);
        const ok = shown && chosen === test.question(q).answer;
        const state = shown ? (ok ? 'ok' : 'ng') : chosen ? 'done' : 'todo';
        const label = `${multi ? `${items.length + 1}. ` : ''}Câu ${q}${multi ? ` (${testName(test.id)})` : ''}: ${state === 'ok' ? 'đúng' : state === 'ng' ? 'sai' : chosen ? 'đã trả lời' : 'chưa trả lời'}${flags.has(id) ? ', đã đánh dấu' : ''}`;
        items.push(
          h(
            'li',
            null,
            h(
              'button',
              {
                class: `t-qn ${state}${i === session.cur ? ' cur' : ''}${flags.has(id) ? ' flag' : ''}`,
                type: 'button',
                'aria-label': label,
                title: multi ? `Câu ${q} · ${testName(test.id)}` : null,
                'aria-current': i === session.cur ? 'step' : null,
                onclick: () => {
                  go(i);
                  requestAnimationFrame(() => document.getElementById(`q-${q}`)?.scrollIntoView({ block: 'nearest' }));
                  side.classList.remove('open');
                },
              },
              multi ? items.length + 1 : q,
            ),
          ),
        );
      }
    }
    return h('ol', { class: 't-qnav' }, items);
  }

  const side = h('aside', { class: 't-side', 'aria-label': 'Danh sách câu' });

  function stage() {
    const { test, group } = screen(session.cur);
    const multiTest = session.screens.some(x => x.test !== session.screens[0].test);
    const qs = group.qs.map(q => ({ q, question: test.question(q), id: idOf(test, q) }));
    const allShown = !exam && qs.every(x => revealed.has(x.id));
    const lc = isLcGroup(group);
    const part = partInfo(group.part);
    const blocks = qs.map(({ q, question, id }) =>
      questionBlock(test.id, q, question, {
        chosen: session.answers[id] ?? null,
        reveal: !exam && revealed.has(id),
        onChoose: exam || !revealed.has(id) ? L => choose(test, q, L) : null,
        flagged: flags.has(id),
        onFlag: exam ? () => toggleFlag(test, q) : null,
      }),
    );
    const media = [];
    if (group.part === 1 && group.images?.[0]) media.push(figure(test.id, group.images[0], `Ảnh câu ${group.qs[0]}`));
    if ((group.part === 3 || group.part === 4) && group.images?.length) media.push(...group.images.map((img, k) => figure(test.id, img, `Bảng / hình câu ${group.qs[0]}–${group.qs.at(-1)}${group.images.length > 1 ? ` (${k + 1})` : ''}`)));
    if (group.part >= 6) media.push(...group.images.map((img, k) => figure(test.id, img, `Đoạn văn câu ${group.qs[0]}–${group.qs.at(-1)}${group.images.length > 1 ? ` (${k + 1}/${group.images.length})` : ''}`)));
    const script = allShown && lc && prefs.transcript ? transcript(group, qs[0].question, qs.length === 1 ? qs[0].q : null) : null;
    const notes = allShown
      ? qs
          .map(({ q, question }) => {
            const e = explanation(question);
            return e && h('div', { class: 't-sol-q' }, qs.length > 1 && h('p', { class: 't-sol-head' }, `Câu ${q} · đáp án `, h('strong', null, question.answer)), e);
          })
          .filter(Boolean)
      : [];
    const explain =
      (script || notes.length > 0) &&
      h('section', { class: 't-solution', 'aria-label': 'Lời giải' }, h('h2', null, script ? (notes.length ? 'Lời thoại và giải thích' : 'Lời thoại') : 'Giải thích'), script, notes);
    // Hai cột khi có hình / đoạn văn bên trái; Part 3, 4 không có hình thì một cột, thanh audio ở trên
    const split = media.length > 0 && group.part >= 3 && group.part !== 5;
    const heading = h(
      'div',
      { class: 't-stage-head' },
      h('p', { class: 'eyebrow' }, `Part ${group.part} · ${part.name}${multiTest ? ` · ${testName(test.id)}` : ''}`),
      group.title && h('p', { class: 't-group-title', lang: 'en' }, group.title),
    );
    const left = [lc && audioBox, media];
    const content = split
      ? h('div', { class: `t-split p${group.part}` }, h('div', { class: 't-split-media' }, left), h('div', { class: 't-split-qs' }, blocks, explain))
      : h('div', { class: `t-single p${group.part}` }, lc && audioBox, media, blocks, explain);
    return h('div', { class: 't-stage', tabindex: '-1' }, heading, content);
  }

  function footer() {
    const s = sec();
    const first = session.cur <= s.from;
    const last = session.cur >= s.to;
    const lockedByAudio = exam && s.audio;
    const { test, group } = screen(session.cur);
    const allShown = group.qs.every(q => revealed.has(idOf(test, q)));
    const nextLabel = last ? (exam && session.section < session.sections.length - 1 ? `Sang ${session.sections[session.section + 1].name}` : 'Nộp bài') : 'Câu tiếp';
    return h(
      'div',
      { class: 't-run-foot' },
      h('button', { class: 'btn', type: 'button', disabled: first || null, onclick: () => go(session.cur - 1), 'aria-keyshortcuts': 'ArrowLeft' }, icon(...ICON.back), 'Câu trước'),
      lockedByAudio && !audioDone
        ? h('span', { class: 't-foot-note' }, 'Câu hỏi tự chuyển theo audio', session.section < session.sections.length - 1 && h('button', { class: 'btn small', type: 'button', onclick: () => confirm(`Bỏ phần còn lại của ${s.name} và sang ${session.sections[session.section + 1].name}?`) && finishSection() }, `Sang ${session.sections[session.section + 1].name}`))
        : lockedByAudio
        ? h('button', { class: 'btn primary', type: 'button', onclick: confirmSubmit }, 'Nộp bài')
        : h(
            'button',
            {
              class: `btn${!exam && allShown ? ' primary' : ''}${exam && last ? ' primary' : ''}`,
              type: 'button',
              'aria-keyshortcuts': 'ArrowRight',
              onclick: () => {
                if (!last) return go(session.cur + 1);
                if (exam && session.section < session.sections.length - 1) {
                  if (confirm(`Kết thúc ${s.name} và sang ${session.sections[session.section + 1].name}? Không quay lại phần này được.`)) finishSection();
                  return;
                }
                if (exam) return confirmSubmit();
                return submit();
              },
            },
            nextLabel,
            !last && icon(...ICON.next),
          ),
    );
  }

  function draw() {
    const s = sec();
    const answered = questionsOf({ screens: session.screens.slice(s.from, s.to + 1) }, tests).filter(x => session.answers[x.id]).length;
    const total = questionsOf({ screens: session.screens.slice(s.from, s.to + 1) }, tests).length;
    const bar = h(
      'header',
      { class: 't-run-bar' },
      h('div', { class: 't-run-title' }, h('strong', null, session.title), h('span', null, `${exam ? `${s.name} · ` : ''}${answered}/${total} câu`)),
      clockEl,
      h('div', { class: 't-run-actions' }, h('button', { class: 'btn small t-side-toggle', type: 'button', 'aria-expanded': String(side.classList.contains('open')), onclick: e => { side.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', String(side.classList.contains('open'))); } }, icon(...ICON.grid), 'Câu'), exam && session.started && h('button', { class: 'btn small primary', type: 'button', onclick: confirmSubmit }, 'Nộp bài'), h('button', { class: 'btn small', type: 'button', onclick: leave }, 'Thoát')),
    );
    if (exam && !session.started) {
      fill(wrap, bar, intro());
      drawClock();
      return;
    }
    fill(side, h('p', { class: 't-side-head' }, h('strong', null, exam ? s.name : 'Các câu'), h('span', null, `${answered}/${total}`)), navigator(), h('ul', { class: 't-legend' }, h('li', null, h('i', { class: 'done' }), 'Đã chọn'), exam ? h('li', null, h('i', { class: 'flag' }), 'Đánh dấu') : [h('li', null, h('i', { class: 'ok' }), 'Đúng'), h('li', null, h('i', { class: 'ng' }), 'Sai')]));
    fill(wrap, bar, h('div', { class: 't-run-body' }, h('div', { class: 't-run-main' }, stage(), footer()), side));
    buildAudio();
  }

  // ---- Bàn phím ----
  function onKey(e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input, select, textarea, dialog')) return;
    if (exam && !session.started) return;
    const s = sec();
    const { test, group } = screen(session.cur);
    const key = e.key.toUpperCase();
    const pick = ['A', 'B', 'C', 'D'].indexOf(key) >= 0 ? key : ['1', '2', '3', '4'].includes(e.key) ? LETTERS[Number(e.key) - 1] : null;
    if (pick) {
      const q = focusQ && group.qs.includes(focusQ) && !session.answers[idOf(test, focusQ)] ? focusQ : group.qs.find(x => !session.answers[idOf(test, x)]) ?? focusQ ?? group.qs[0];
      const question = test.question(q);
      if (LETTERS.indexOf(pick) < question.options.length && (exam || !revealed.has(idOf(test, q)))) {
        e.preventDefault();
        choose(test, q, pick);
      }
      return;
    }
    if (e.key === 'ArrowRight' && !(exam && s.audio && !audioDone)) {
      e.preventDefault();
      if (session.cur < s.to) go(session.cur + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(session.cur - 1);
    } else if (e.key === 'Enter' && !exam && group.qs.every(q => revealed.has(idOf(test, q))) && !e.target.closest('button, a')) {
      e.preventDefault();
      if (session.cur < s.to) go(session.cur + 1);
      else submit();
    } else if (key === 'F' && exam) {
      e.preventDefault();
      toggleFlag(test, focusQ ?? group.qs[0]);
    } else if ((e.key === ' ' || key === 'R') && !exam && isLcGroup(group) && !e.target.closest('button, a')) {
      e.preventDefault();
      const seg = segmentOf(test, group);
      if (key === 'R') playFrom(test.id, seg.from, seg.to, prefs.rate);
      else if (!audio.paused && stopAt !== null) {
        audio.pause();
        stopAt = null;
      } else playFrom(test.id, audioTest === test.id && audio.currentTime > seg.from && audio.currentTime < seg.to - 0.3 ? audio.currentTime : seg.from, seg.to, prefs.rate);
    }
  }
  document.addEventListener('keydown', onKey);
  const onHide = () => persist();
  window.addEventListener('pagehide', onHide);

  // Mở lại lượt đang làm dở: phần nghe thi thật cần bấm "Nghe tiếp" (trình duyệt chặn tự phát)
  if (exam && sec().audio && session.started) session.started = false;
  draw();
  if (!exam && session.started === false) {
    session.started = true;
    persist();
    if (isLcGroup(screen(session.cur).group) && prefs.autoplay) playScreen();
  }

  return () => {
    disposed = true;
    clearInterval(ticker);
    audio.pause();
    audio.removeAttribute('src');
    audio.load(); // huỷ phần đang tải
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('pagehide', onHide);
    if (!ended) persist();
  };
}
