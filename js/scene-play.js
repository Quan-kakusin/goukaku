// Đụng vào tranh trang chủ: bấm một vật trên đồi thì nó phản ứng, nắm kéo thì thả ra nảy về, bấm hồ bi thì bi văng và sóng lan.
// Chỉ dùng translate / rotate / scale riêng lẻ nên chồng được lên chuyển động `transform` có sẵn của tranh.
import { h } from './ui.js';

// Những lớp ảnh cùng làm nên một vật
const TOGETHER = [['funnel', 'bits'], ['mailbox', 'flag'], ['windmill', 'fan']];
export const groupOf = name => (name === 'stand' ? ['stand', 'pencil'] : TOGETHER.find(g => g.includes(name)) ?? [name]);

const token = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const slowMs = () => parseFloat(token('--motion-duration-slow')) || 0; // 0 khi người dùng giảm chuyển động

const run = (el, frames, duration, more) => el.animate(frames, { duration, easing: 'ease-in-out', id: 'play', ...more });
const hop = (el, height, duration) => run(el, { translate: ['0% 0%', `0% -${height}%`, '0% 0%', `0% -${height * 0.3}%`, '0% 0%'] }, duration);
const wobble = (el, deg, duration) => run(el, { rotate: [0, -1, 0.8, -0.5, 0.25, 0].map(k => `${k * deg}deg`) }, duration);

// Ranh giới bốn cột trong hero-steps.webp (% bề ngang tranh)
const BARS = [[0, 26.1], [26.1, 40.4], [40.4, 54.6], [54.6, 100]];

// Bốn cột chung một tranh: nhân bản, mỗi bản chỉ lộ một cột rồi nhún lần lượt
function ripple(el, duration) {
  if (el.style.visibility === 'hidden') return;
  const bars = BARS.map(([from, to]) => {
    const bar = el.cloneNode();
    bar.className = 'layer step-bar';
    delete bar.dataset.part;
    bar.style.clipPath = `inset(0 ${100 - to}% 0 ${from}%)`;
    return bar;
  });
  el.after(...bars);
  el.style.visibility = 'hidden';
  const moves = bars.map((bar, i) => run(bar, { scale: ['1 1', '1 1.25', '1 0.92', '1 1.04', '1 1'] }, duration * 0.7, { delay: i * duration * 0.12 }));
  Promise.allSettled(moves.map(m => m.finished)).then(() => {
    bars.forEach(bar => bar.remove());
    el.style.visibility = '';
  });
}

// Cờ đang cụp hay đang dựng tuỳ nhịp của tranh, nên tính góc hiện tại rồi bù cho cờ dựng thẳng
function raise(flag, duration) {
  const { a, b } = new DOMMatrixReadOnly(getComputedStyle(flag).transform);
  const up = (-Math.atan2(b, a) * 180) / Math.PI;
  run(flag, [0, up + 14, up - 8, up, up, 0].map((deg, i) => ({ rotate: `${deg}deg`, offset: [0, 0.2, 0.32, 0.42, 0.8, 1][i] })), duration);
}

const fan = (part, t) => run(part.fan, { rotate: ['0deg', '1440deg'] }, t * 1.8, { easing: token('--ease-out') || 'ease-out' });
const mailbox = (part, t) => {
  run(part.mailbox, { scale: ['1 1', '1.14 0.8', '0.92 1.1', '1 1'] }, t * 0.6);
  raise(part.flag, t * 1.6);
};
const funnel = (part, t) => {
  wobble(part.funnel, 10, t * 0.8);
  run(part.bits, { translate: ['0% 0%', '0% -130%', '0% 0%', '0% -40%', '0% 0%'], rotate: ['0deg', '40deg', '0deg', '-12deg', '0deg'] }, t);
};
const pencil = (part, t) => hop(part.pencil, 55, t * 0.8);

export const REACTIONS = {
  stand: pencil,
  pencil,
  funnel,
  bits: funnel,
  tube: (part, t) => wobble(part.tube, 14, t),
  rope: (part, t) => wobble(part.rope, 18, t),
  windmill: fan,
  fan,
  lens: (part, t) => {
    wobble(part.lens, 14, t);
    run(part.lens, { scale: ['1', '1.18', '1.18', '1'] }, t);
  },
  mailbox,
  flag: mailbox,
  flower: (part, t) => run(part.flower, { rotate: ['0deg', '360deg'], scale: ['1', '1.35', '1'] }, t),
  steps: (part, t) => ripple(part.steps, t),
  ball: (part, t) => hop(part.ball, 320, t),
  ball2: (part, t) => hop(part.ball2, 280, t),
};

// Đường nảy về sau khi thả tay: vượt qua chỗ cũ rồi tắt dần
export const springBack = (dx, dy) => [1, -0.18, 0.07, -0.025, 0].map(k => `${k * dx}px ${k * dy}px`);

// Chỉ tính là trúng khi đúng chỗ có nét vẽ, vì khung các lớp đè lên nhau
const pixels = new WeakMap();
function opaqueAt(img, x, y) {
  const box = img.getBoundingClientRect();
  if (!img.complete || !img.naturalWidth || !box.width) return false;
  let data = pixels.get(img);
  if (!data) {
    const canvas = h('canvas', { width: img.naturalWidth, height: img.naturalHeight });
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    data = ctx.getImageData(0, 0, canvas.width, canvas.height);
    pixels.set(img, data);
  }
  const u = Math.floor(((x - box.left) / box.width) * data.width);
  const v = Math.floor(((y - box.top) / box.height) * data.height);
  return u >= 0 && v >= 0 && u < data.width && v < data.height && data.data[(v * data.width + u) * 4 + 3] > 40;
}

const DRAG_FROM = 6; // nhích ít hơn chừng này px thì vẫn là bấm

export function heroPlay(area) {
  const part = Object.fromEntries([...area.querySelectorAll('[data-part]')].map(el => [el.dataset.part, el]));
  for (const el of Object.values(part)) el.draggable = false;
  const layerAt = (x, y) => document.elementsFromPoint(x, y).find(el => el.dataset.part && area.contains(el) && getComputedStyle(el).opacity > 0.5 && opaqueAt(el, x, y));
  let held = null;

  area.addEventListener('pointerdown', e => {
    if (held || e.button !== 0) return;
    const hit = layerAt(e.clientX, e.clientY);
    if (!hit) return;
    e.preventDefault();
    area.setPointerCapture(e.pointerId);
    const els = groupOf(hit.dataset.part).map(name => part[name]);
    for (const el of els) el.getAnimations().filter(a => a.id === 'play').forEach(a => a.cancel());
    // Không cho kéo ra ngoài khung tranh, vì ra ngoài là bị cắt mất
    const frame = area.getBoundingClientRect();
    const rects = els.map(el => el.getBoundingClientRect());
    const limit = (low, high) => [Math.min(0, low), Math.max(0, high)];
    held = {
      id: e.pointerId,
      name: hit.dataset.part,
      els,
      x: e.clientX,
      y: e.clientY,
      dx: 0,
      dy: 0,
      moved: false,
      alongX: limit(frame.left - Math.min(...rects.map(r => r.left)), frame.right - Math.max(...rects.map(r => r.right))),
      alongY: limit(frame.top - Math.min(...rects.map(r => r.top)), frame.bottom - Math.max(...rects.map(r => r.bottom))),
    };
  });

  area.addEventListener('pointermove', e => {
    if (!held) {
      if (e.pointerType === 'mouse') area.classList.toggle('can-grab', Boolean(layerAt(e.clientX, e.clientY)));
      return;
    }
    if (e.pointerId !== held.id) return;
    const [x, y] = [e.clientX - held.x, e.clientY - held.y];
    if (!held.moved && Math.hypot(x, y) < DRAG_FROM) return;
    held.moved = true;
    area.classList.add('grabbing');
    held.dx = Math.max(held.alongX[0], Math.min(held.alongX[1], x));
    held.dy = Math.max(held.alongY[0], Math.min(held.alongY[1], y));
    for (const el of held.els) {
      el.style.translate = `${held.dx}px ${held.dy}px`;
      el.style.zIndex = '1';
    }
  });

  const release = e => {
    if (!held || e.pointerId !== held.id) return;
    const { name, els, dx, dy, moved } = held;
    held = null;
    area.classList.remove('grabbing');
    const duration = slowMs();
    if (!moved) {
      if (e.type === 'pointerup' && duration) REACTIONS[name](part, duration);
      return;
    }
    for (const el of els) {
      el.style.translate = '';
      run(el, { translate: springBack(dx, dy) }, duration * 0.8, { easing: 'ease-out' }).finished.then(
        () => (el.style.zIndex = ''),
        () => {},
      );
    }
  };
  area.addEventListener('pointerup', release);
  area.addEventListener('pointercancel', release); // vuốt dọc để cuộn trang
}

// Hồ bi trong toạ độ tranh 1800×600: một hình elip, mép trên ở y = 408
const POND = { cx: 900, cy: 648, rx: 1040, ry: 240, width: 1800, height: 600 };
export const inPond = (x, y) => y <= POND.height && ((x - POND.cx) / POND.rx) ** 2 + ((y - POND.cy) / POND.ry) ** 2 <= 1;

const FLAT = 0.3; // vòng sóng nằm trên mặt nước nhìn nghiêng nên dẹt
const MAX_BALLS = 60;
const WAVE_WIDTH = 100; // bề rộng một lưng sóng, đơn vị tranh

// Bi văng lên từ chỗ bấm rồi rơi xuống; càng gần người xem thì viên càng to
function splash(stage, x, y, duration) {
  if (stage.querySelectorAll('.splash-ball').length >= MAX_BALLS) return;
  const scale = stage.getBoundingClientRect().width / POND.width;
  const size = 22 + Math.max(0, (y - (POND.cy - POND.ry)) / 192) * 16;
  const count = 10;
  for (let i = 0; i < count; i += 1) {
    const side = (i / (count - 1) - 0.5) * 2;
    const reach = side * (60 + Math.random() * 90) * scale;
    const height = (80 + Math.random() * 120) * scale;
    const ball = h('img', {
      class: 'layer splash-ball',
      src: `/art/bi-${i % 7}.webp`,
      alt: '',
      style: `left:${((x - size / 2) / POND.width) * 100}%;top:${((y - size / 2) / POND.height) * 100}%;width:${(size / POND.width) * 100}%`,
    });
    stage.append(ball);
    const done = run(
      ball,
      [
        { translate: '0px 0px', opacity: 1, easing: 'cubic-bezier(0.2, 0.7, 0.5, 1)' },
        { translate: `${reach * 0.5}px ${-height}px`, opacity: 1, offset: 0.48, easing: 'cubic-bezier(0.5, 0, 0.8, 0.4)' },
        { translate: `${reach * 0.95}px 0px`, opacity: 1, offset: 0.92 },
        { translate: `${reach}px 0px`, opacity: 0 },
      ],
      duration * (0.75 + Math.random() * 0.35),
      { easing: 'linear' },
    );
    done.finished.finally(() => ball.remove()).catch(() => {});
  }
}

// Chỗ đặt những viên bi nhấp nhô: xếp so le từng hàng trong hồ, hàng gần người xem thì bi to và thưa hơn
export function pitBalls(random = Math.random) {
  const out = [];
  for (let y = 414, row = 0; y < POND.height; row += 1) {
    const size = 15 + ((y - 408) / 192) * 17;
    for (let x = (row % 2) * size * 0.5; x < POND.width; x += size * 0.95) {
      if (inPond(x, y)) out.push({ x: x + (random() - 0.5) * 5, y: y + (random() - 0.5) * 4, size, color: Math.floor(random() * 8) });
    }
    y += size * 0.42;
  }
  return out; // đã theo thứ tự từ xa tới gần
}

// Độ nhô của viên bi ở cách tâm sóng một khoảng far (đo trên mặt hồ), khi sóng đã đi được p (0–1)
export function liftAt(far, p) {
  let lift = 0;
  for (const [behind, strength] of [[0, 1], [150, 0.5]]) {
    const u = (40 + p * 560 - behind - far) / WAVE_WIDTH;
    if (u > 0 && u < 1) lift = Math.max(lift, Math.sin(Math.PI * u) * 24 * (1 - p) * strength);
  }
  return lift;
}

// Sóng: vẽ đè những viên bi đang nhô lên theo vòng tròn lan ra từ chỗ bấm
function waves(stage) {
  const logo = stage.querySelector('.footer-logo');
  const sprites = Array.from({ length: 8 }, (_, i) => h('img', { src: `/art/bi-${i}.webp` }));
  const balls = pitBalls();
  const canvas = h('canvas', { class: 'pond-wave', width: POND.width, height: POND.height });
  stage.querySelector('.footer-bi0').before(canvas);
  const ctx = canvas.getContext('2d');
  let live = [];

  const draw = now => {
    ctx.clearRect(0, 0, POND.width, POND.height);
    live = live.filter(w => now - w.start < w.duration);
    for (const { x, y, size, color } of balls) {
      let lift = 0;
      for (const w of live) lift = Math.max(lift, liftAt(Math.hypot(x - w.x, (y - w.y) / FLAT), Math.max(0, now - w.start) / w.duration));
      if (lift < 0.5) continue;
      ctx.globalAlpha = Math.min(1, lift / 1.5); // chỉ mờ ở sát mép sóng để khỏi nhấp nháy
      ctx.drawImage(sprites[color], x - size / 2, y - size / 2 - lift, size, size);
    }
    ctx.globalAlpha = 1;
    // chữ lumj đứng giữa hồ, không để sóng vẽ đè lên
    if (logo?.complete && stage.offsetWidth) {
      const k = POND.width / stage.offsetWidth;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.drawImage(logo, logo.offsetLeft * k, logo.offsetTop * k, logo.offsetWidth * k, logo.offsetHeight * k);
      ctx.globalCompositeOperation = 'source-over';
    }
    if (live.length && canvas.isConnected) requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, POND.width, POND.height);
  };

  return (x, y, duration) => {
    live.push({ x, y, start: performance.now(), duration });
    if (live.length === 1) requestAnimationFrame(draw);
    else if (live.length > 6) live.shift();
  };
}

export function pondPlay(stage) {
  const wave = waves(stage);
  const at = e => {
    const box = stage.getBoundingClientRect();
    return [((e.clientX - box.left) / box.width) * POND.width, ((e.clientY - box.top) / box.height) * POND.height];
  };
  stage.addEventListener('pointermove', e => stage.classList.toggle('can-splash', inPond(...at(e))));
  stage.addEventListener('click', e => {
    const [x, y] = at(e);
    const duration = slowMs();
    if (!duration || !inPond(x, y)) return;
    splash(stage, x, y, duration);
    wave(x, y, duration * 1.4);
  });
}
