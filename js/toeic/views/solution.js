// Thẻ lời giải của một nhóm câu: ảnh / đoạn văn, nghe lại đúng đoạn audio, lời thoại tô câu chứa đáp án,
// từng câu với đáp án đúng và đáp án mình chọn, giải thích. Dùng ở trang Lời giải và trang kết quả.
import { h, fill, icon, ICON, toast } from '../dom.js';
import { audioUrl, segmentOf } from '../data.js';
import { partInfo, qid, testName } from '../parts.js';
import { toggleSaved, getState } from '../store.js';
import { figure, transcript, explanation, questionBlock } from './parts-ui.js';

// Một trình phát dùng chung cho cả trang: bấm nghe đoạn khác thì đoạn đang phát dừng
export function segmentPlayer() {
  const audio = new Audio();
  audio.preload = 'none';
  let current = null; // { key, to, btn }
  const label = (btn, playing) => fill(btn, icon(...(playing ? ICON.pause : ICON.play)), playing ? 'Dừng' : 'Nghe lại');
  const stop = () => {
    audio.pause();
    if (current) label(current.btn, false);
    current = null;
  };
  audio.addEventListener('timeupdate', () => current && audio.currentTime >= current.to && stop());
  audio.addEventListener('ended', stop);
  return {
    button(testId, seg) {
      const key = `${testId}:${seg.from}`;
      const btn = h('button', { class: 'btn small', type: 'button' });
      label(btn, false);
      btn.addEventListener('click', async () => {
        if (current?.key === key) return stop();
        stop();
        current = { key, to: seg.to, btn };
        label(btn, true);
        const src = audioUrl(testId);
        if (!audio.src.endsWith(src)) audio.src = src;
        try {
          if (audio.readyState < 1) await new Promise((ok, bad) => { audio.addEventListener('loadedmetadata', ok, { once: true }); audio.addEventListener('error', bad, { once: true }); audio.load(); });
          if (current?.btn !== btn) return; // đã bấm dừng / sang đoạn khác / rời trang trong lúc tải
          audio.currentTime = seg.from;
          audio.playbackRate = getState().prefs.rate;
          await audio.play();
        } catch {
          toast('Không phát được audio. Kiểm tra mạng rồi thử lại.');
          stop();
        }
      });
      return btn;
    },
    stop,
    destroy() {
      stop();
      audio.removeAttribute('src');
      audio.load();
    },
  };
}

// yours: Map mã câu → đáp án mình chọn (lần gần nhất hoặc của một lần làm)
export function solutionCard(test, group, { yours = new Map(), player = null, focus = null, showTestName = false } = {}) {
  const part = partInfo(group.part);
  const lc = group.part <= 4;
  const seg = lc ? segmentOf(test, group) : null;
  const media = [];
  if (group.part === 1 && group.images?.[0]) media.push(figure(test.id, group.images[0], `Ảnh câu ${group.qs[0]}`));
  if (group.part >= 3 && group.images?.length) media.push(...group.images.map((img, k) => figure(test.id, img, `${group.part >= 6 ? 'Đoạn văn' : 'Bảng / hình'} câu ${group.qs[0]}–${group.qs.at(-1)}${group.images.length > 1 ? ` (${k + 1}/${group.images.length})` : ''}`)));
  const first = test.question(group.qs[0]);
  // Cột trái khi có ảnh / đoạn văn / lời thoại (Part 3, 4). Part 1, 2 lời thoại chính là câu hỏi và lựa chọn nên không in lại.
  const aside = media.length > 0 || (lc && group.part >= 3);
  const range = group.qs.length > 1 ? `Câu ${group.qs[0]}–${group.qs.at(-1)}` : `Câu ${group.qs[0]}`;
  const questions = group.qs.map(q => {
    const question = test.question(q);
    const id = qid(test.id, q);
    const chosen = yours.get(id) ?? null;
    const saved = Boolean(getState().notes[id]?.saved);
    const star = h(
      'button',
      { class: `icon-btn t-star${saved ? ' on' : ''}`, type: 'button', 'aria-pressed': String(saved), 'aria-label': `Lưu câu ${q} vào sổ`, title: 'Lưu vào sổ' },
      icon(...ICON.star),
    );
    star.addEventListener('click', () => {
      const on = toggleSaved(id);
      star.classList.toggle('on', on);
      star.setAttribute('aria-pressed', String(on));
      toast(on ? `Đã lưu câu ${q} vào sổ.` : `Đã bỏ câu ${q} khỏi sổ.`);
    });
    const why = explanation(question);
    return h(
      'div',
      { class: `t-sol-item${aside ? '' : ' wide'}${focus === q ? ' focus' : ''}`, id: `sol-${test.id}-${q}` },
      questionBlock(test.id, q, question, { chosen, reveal: true, still: true, tools: star }),
      yours.has(id) && !chosen && h('p', { class: 't-verdict' }, 'Bạn bỏ trống câu này.'),
      why && h('div', { class: 't-explain' }, why),
    );
  });
  return h(
    'article',
    { class: `t-sol-card p${group.part}`, id: `g-${test.id}-${group.id}` },
    // Part 5 (một câu, không audio): số câu đã có ở đầu câu, bỏ phần đầu thẻ
    (group.qs.length > 1 || seg || showTestName) &&
    h('header', { class: 't-sol-card-head' }, h('div', null, h('p', { class: 'eyebrow' }, `Part ${group.part} · ${part.name}${showTestName ? ` · ${testName(test.id)}` : ''}`), h('h3', null, range), group.title && h('p', { class: 't-group-title', lang: 'en' }, group.title)), seg && player && player.button(test.id, seg)),
    h('div', { class: aside ? 't-sol-body' : 't-sol-body single' }, aside && h('div', { class: 't-sol-media' }, media, lc && group.part >= 3 && h('div', { class: 't-sol-script' }, h('p', { class: 't-label' }, 'Lời thoại'), transcript(group, first, focus))), h('div', { class: 't-sol-qs' }, questions)),
  );
}
