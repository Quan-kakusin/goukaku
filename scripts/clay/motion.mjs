// Sinh css/band-motion.css: chuyển động trong tranh từng khu. Đường đi tính từ toạ độ 3D trong scenes.mjs nên luôn khớp tranh.
// Chạy riêng được (không phải dựng lại ảnh): node scripts/clay/motion.mjs
// Trạng thái mặc định (không chạy, hoặc người dùng giảm chuyển động) là cảnh đã hoàn tất.

import { writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { project } from './engine.mjs';
import { studioCamera as cam, onRamp, RAMP_START, MARKS, PENCIL_TIP } from './scenes.mjs';
import { projectLand } from './landscape.mjs';
import { footerCamera, heroCamera, slidePath, SPLASH_AT, RINGS } from './scenery.mjs';

// Độ dời từ điểm gốc tới điểm đích, tính bằng cqw (phần trăm bề ngang khung tranh)
function move(from, to) {
  const a = project(from, cam), b = project(to, cam);
  const [x, y] = [0, 1].map(i => Number(((100 * (b[i] - a[i])) / cam.size[0]).toFixed(2)));
  return `translate(${x}cqw, ${y}cqw)`;
}
const frames = (name, steps) => `@keyframes ${name} {\n${steps.map(([at, css, ease]) => `  ${at}% { ${css}${ease ? `; animation-timing-function: ${ease}` : ''}; }`).join('\n')}\n}\n`;
const play = (selector, name, extra = '') => `.play .${selector} { animation: ${name} var(--motion-duration-story) ease-in-out infinite; ${extra}}\n`;

// ---- Đầu trang: một cỗ máy dây chuyền, viên bi đỏ chạm tới đâu thì món đó mới động ----
// bi đỏ: đỉnh bậc thang → vào ống → rơi vào phễu → xuống hộp thư → bay qua kính lúp trúng chong chóng → nhảy lại lên bậc
const BALL_HOME = [6.45, 4.48, 0.2];
function heroChain() {
  const home = projectLand(BALL_HOME, heroCamera);
  const at = (p, opacity = 1, size = 1) => {
    const q = projectLand(p, heroCamera);
    const [x, y] = [0, 1].map(i => Number(((100 * (q[i] - home[i])) / heroCamera.size[0]).toFixed(3)));
    return `transform: translate(${x}cqw, ${y}cqw) scale(${((size * home[2]) / q[2]).toFixed(3)}); opacity: ${opacity}`;
  };
  const up = 'cubic-bezier(0.25, 0.7, 0.5, 1)';
  const down = 'cubic-bezier(0.5, 0, 0.8, 0.4)';
  const tubeIn = [5.4, 5.05, 0], tubeOut = [1.8, 5.35, 0], funnelTop = [-2.2, 6.1, 0.3], spout = [-2.2, 3.5, 0.6], mail = [-2.5, 2.3, 1], fan = [2.25, 4.45, 0.2], floor = [3, 0.5, 1.6];
  const hop = (from, to, start, end, height) => [[(start + end) / 2, at([(from[0] + to[0]) / 2, Math.max(from[1], to[1]) + height, (from[2] + to[2]) / 2]), down], [end, at(to), up]];
  const steps = [[3.9, 1.88, 0.2], [4.75, 2.68, 0.2], [5.6, 3.58, 0.2], BALL_HOME];
  const ball = [
    [0, at(BALL_HOME)], [5, at(BALL_HOME), up], [8, at([6, 5.9, 0.1]), down], [11, at(tubeIn, 1, 0.8)], [11.6, at(tubeIn, 0, 0.5)],
    [20, at(tubeOut, 0, 0.5)], [20.6, at(tubeOut, 1, 0.8), up], [24.5, at([-0.2, 7, 0.2]), down], [29, at(funnelTop)], [30.5, at([-2.2, 5.4, 0.2], 0, 0.6)],
    [37, at(spout, 0, 0.6)], [37.5, at(spout, 1, 0.8), down], [42, at(mail), up], [44.5, at([-2.5, 3.2, 1]), down], [47, at(mail)],
    [49.5, at(mail, 1, 1), up], [55, at([-0.1, 6.4, 0.6]), down], [60, at(fan), up], [63.5, at([3.1, 4.7, 0.8]), down], [67.5, at(floor), up],
  ];
  steps.reduce((from, to, i) => {
    const start = 67.5 + i * 4;
    ball.push(...hop(from, to, start, start + 4, 0.55));
    return to;
  }, floor);
  ball.push([100, at(BALL_HOME)]);

  const still = 'transform: none';
  // một cú động: đứng yên tới "from", đi qua các tư thế cách đều rồi đứng yên lại
  const kick = (from, gap, ...poses) => [[0, still], [from, still], ...poses.map((p, i) => [from + (i + 1) * gap, p]), [from + (poses.length + 1) * gap, still], [100, still]];
  const turn = deg => `transform: rotate(${deg}deg)`;
  const parts = {
    ball,
    tube: kick(11, 1.6, turn(3), turn(-3), turn(2.5), turn(-2), turn(1.2)),
    funnel: kick(29.5, 1.4, turn(4), turn(-4), turn(3), turn(-2)),
    bits: kick(29.5, 2, 'transform: translateY(-28%) rotate(9deg)', still, 'transform: translateY(-12%) rotate(-5deg)'),
    pencil: kick(32.5, 1.8, 'transform: translateY(7%)', still, 'transform: translateY(5%)', still, 'transform: translateY(3%)'),
    mailbox: kick(42, 1.4, 'transform: scale(1.08, 0.88)', 'transform: scale(0.96, 1.05)', 'transform: scale(1.02, 0.97)'),
    rope: kick(42.5, 2, turn(2.5), turn(-2), turn(1)),
    flower: [[0, turn(0)], [42, turn(0), 'ease-out'], [56, turn(360)], [100, turn(360)]],
    // lá cờ hộp thư hạ xuống, bật lên khi "thư" tới
    flag: [[0, turn(-85)], [42, turn(-85), 'ease-out'], [45, turn(14)], [47, turn(-6)], [49, turn(0)], [93, turn(0)], [97, turn(-85)], [100, turn(-85)]],
    lens: kick(52, 2.5, turn(7), turn(-5), turn(2.5)),
    fan: [[0, turn(0)], [60, turn(0), 'cubic-bezier(0.15, 0.6, 0.35, 1)'], [92, turn(1440)], [100, turn(1440)]],
    ball2: kick(67.5, 2.4, 'transform: translateY(-75%)', still, 'transform: translateY(-22%)'),
    steps: [[0, still], ...[71.5, 75.5, 79.5, 83.5].flatMap(t => [[t - 0.4, still], [t + 0.8, 'transform: scale(1.02, 0.965)'], [t + 2, still]]), [100, still]],
  };
  const origin = { funnel: '50% 90%', mailbox: '50% 85%', lens: '50% 85%', flag: '80% 88%', steps: '50% 85%', pencil: '50% 100%' };
  return Object.entries(parts)
    .map(([name, steps_]) => `.play .hero-${name} { animation: hero-${name} var(--motion-duration-chain) ease-in-out infinite; }\n${origin[name] ? `.hero-${name} { transform-origin: ${origin[name]}; }\n` : ''}${frames(`hero-${name}`, steps_)}`)
    .join('');
}

export function writeMotion() {
  let css = '/* Sinh bởi scripts/clay/motion.mjs, không sửa tay */\n.band-art .layer { filter: drop-shadow(0.5cqw 0.9cqw 0.9cqw var(--color-clay-shadow)); }\n\n';
  const add = (selector, steps, extra) => {
    css += play(selector, selector, extra) + frames(selector, steps);
  };

  // ---- Từ vựng: lật thẻ あ → a, nhớ đúng thì viên bi rơi xuống máng, lăn đi; viên mới chờ lượt sau ----
  const flip = deg => `transform: perspective(60cqw) rotateY(${deg}deg)`;
  add('part-vocab-front', [[0, `${flip(0)}; opacity: 1`], [28, `${flip(0)}; opacity: 1`, 'ease-in'], [33, `${flip(90)}; opacity: 1`], [33.1, `${flip(90)}; opacity: 0`], [88, `${flip(90)}; opacity: 0`], [88.1, `${flip(90)}; opacity: 1`, 'ease-out'], [93, `${flip(0)}; opacity: 1`], [100, `${flip(0)}; opacity: 1`]]);
  css += '.part-vocab-back { opacity: 0; }\n';
  add('part-vocab-back', [[0, `${flip(-90)}; opacity: 0`], [33, `${flip(-90)}; opacity: 0`], [33.1, `${flip(-90)}; opacity: 1`, 'ease-out'], [38, `${flip(0)}; opacity: 1`], [83, `${flip(0)}; opacity: 1`, 'ease-in'], [88, `${flip(90)}; opacity: 1`], [88.1, `${flip(90)}; opacity: 0`], [100, `${flip(90)}; opacity: 0`]]);
  const ball = (p, opacity = 1) => `transform: ${move(RAMP_START, p)}; opacity: ${opacity}`;
  const sky = [RAMP_START[0], RAMP_START[1] + 4.8, RAMP_START[2]];
  const hop = onRamp(0.09);
  add('part-vocab-ball', [
    [0, ball(sky, 0)], [39.9, ball(sky, 0)], [40, ball(sky), 'cubic-bezier(0.5, 0, 1, 0.6)'], [47, ball(RAMP_START), 'ease-out'], [50, ball([hop[0], hop[1] + 0.35, hop[2]]), 'ease-in'], [53, ball(onRamp(0.13)), 'cubic-bezier(0.55, 0, 0.9, 0.7)'],
    [67, ball(onRamp(1)), 'ease-in'], [72, ball([5.7, 0.52, 0.7]), 'ease-out'], [75, ball([6.15, 0.95, 0.75]), 'ease-in'], [78, ball([6.6, 0.52, 0.8]), 'linear'], [86, ball([8.8, 0.52, 0.9])], [86.1, ball(sky, 0)], [100, ball(sky, 0)],
  ]);

  // ---- Kanji: viết 木 đúng thứ tự nét, viết xong thì chữ "cây" mọc lá, hai viên bi nảy mừng ----
  const hidden = { right: 'inset(-20% 100% -20% -20%)', down: 'inset(-20% -20% 100% -20%)' };
  const shown = 'inset(-20% -20% -20% -20%)';
  const write = (selector, from, to, dir) =>
    add(selector, [[0, `clip-path: ${hidden[dir]}; opacity: 1`], [from, `clip-path: ${hidden[dir]}; opacity: 1`], [to, `clip-path: ${shown}; opacity: 1`], [91, `clip-path: ${shown}; opacity: 1`], [96, `clip-path: ${shown}; opacity: 0`], [100, `clip-path: ${hidden[dir]}; opacity: 0`]]);
  write('part-kanji-stroke1', 6, 15, 'right');
  write('part-kanji-stroke2', 19, 30, 'down');
  write('part-kanji-stroke3', 34, 43, 'down');
  write('part-kanji-stroke4', 47, 56, 'down');
  [59, 63, 67].forEach((at, i) => add(`part-kanji-leaf${i + 1}`, [[0, 'transform: scale(0)'], [at, 'transform: scale(0)', 'ease-out'], [at + 4, 'transform: scale(1.18)'], [at + 7, 'transform: scale(1)'], [91, 'transform: scale(1)', 'ease-in'], [96, 'transform: scale(0)'], [100, 'transform: scale(0)']]));
  const jump = (selector, at, height) =>
    add(selector, [[0, 'transform: none'], [at, 'transform: none', 'ease-out'], [at + 5, `transform: translateY(-${height}cqw)`, 'ease-in'], [at + 10, 'transform: none', 'ease-out'], [at + 13, `transform: translateY(-${height / 3}cqw)`, 'ease-in'], [at + 16, 'transform: none'], [100, 'transform: none']]);
  jump('part-kanji-ball1', 68, 8);
  jump('part-kanji-ball2', 72, 7);

  // ---- Luyện thi: chấm hai câu đúng, câu ba sai, xem lại rồi sửa thành đúng ----
  const tip = ([x, y, z]) => `transform: ${move(PENCIL_TIP, [x, y, z + 0.12])}`;
  const tickPath = ([x, y, z], from) => [[from, tip([x - 0.32, y, z])], [from + 2.5, tip([x - 0.08, y - 0.22, z])], [from + 6, tip([x + 0.32, y + 0.22, z])]];
  const [x3, y3, z3] = MARKS[2];
  add('part-exam-pencil', [
    [0, 'transform: none'], [4, 'transform: none'], ...tickPath(MARKS[0], 11), ...tickPath(MARKS[1], 24),
    [37, tip([x3 - 0.25, y3 + 0.25, z3])], [40, tip([x3 + 0.25, y3 - 0.25, z3])], [42, tip([x3 + 0.25, y3 + 0.25, z3])], [45, tip([x3 - 0.25, y3 - 0.25, z3])],
    [52, 'transform: none'], [58, 'transform: none'], ...tickPath(MARKS[2], 66), [80, 'transform: none'], [100, 'transform: none'],
  ]);
  const mark = (selector, from, to, out, dir = 'right') =>
    add(selector, [[0, `clip-path: ${hidden[dir]}; opacity: 1`], [from, `clip-path: ${hidden[dir]}; opacity: 1`, 'linear'], [to, `clip-path: ${shown}; opacity: 1`], [out, `clip-path: ${shown}; opacity: 1`], [out + 4, `clip-path: ${shown}; opacity: 0`], [100, `clip-path: ${hidden[dir]}; opacity: 0`]]);
  mark('part-exam-tick1', 11, 17, 92);
  mark('part-exam-tick2', 24, 30, 92);
  css += '.part-exam-wrong { opacity: 0; }\n';
  mark('part-exam-wrong', 37, 45, 60, 'down');
  mark('part-exam-tick3', 66, 72, 92);
  jump('part-exam-ball', 76, 9);

  // ---- Cuối trang: bi đỏ ra khỏi hang, lăn theo máng, rơi xuống hồ; bi bắn lên và logo nảy theo ----
  const lifted = ([x, y, z]) => [x, y + 0.36, z];
  const start = projectLand(lifted(slidePath[0]), footerCamera);
  const roll = (p, opacity = 1) => {
    const q = projectLand(p, footerCamera);
    const [x, y] = [0, 1].map(i => Number(((100 * (q[i] - start[i])) / footerCamera.size[0]).toFixed(2)));
    return `transform: translate(${x}cqw, ${y}cqw) scale(${(start[2] / q[2]).toFixed(3)}); opacity: ${opacity}`;
  };
  const path = slidePath.map(lifted);
  const lengths = path.reduce((acc, p, i) => [...acc, i ? acc[i - 1] + Math.hypot(...p.map((v, k) => v - path[i - 1][k])) : 0], []);
  // nhanh dần: thời gian tỉ lệ với căn bậc hai quãng đường đã lăn
  const when = i => Number((8 + 46 * Math.pow(lengths[i] / lengths.at(-1), 0.62)).toFixed(2));
  const end = path.at(-1);
  const arc = [(end[0] + SPLASH_AT[0]) / 2, Math.max(end[1], SPLASH_AT[1]) + 1.3, (end[2] + SPLASH_AT[2]) / 2];
  add('footer-runner', [
    [0, roll(path[0], 0)], [5, roll(path[0], 0)], [7, roll(path[0])],
    ...path.flatMap((p, i) => (i % 2 === 0 || i === path.length - 1 ? [[when(i), roll(p), 'linear']] : [])),
    [58.5, roll(arc), 'ease-in'], [63, roll(SPLASH_AT)], [65, roll([SPLASH_AT[0], SPLASH_AT[1] - 0.5, SPLASH_AT[2]], 0)], [100, roll(path[0], 0)],
  ]);
  const fly = (x, y, opacity) => `transform: translate(${x}cqw, ${y}cqw); opacity: ${opacity}`;
  [[-5, 5.5], [-3, 8], [-1.2, 5], [1.5, 7.5], [3.4, 5.5], [5.2, 3.5], [-6.5, 2.8]].forEach(([dx, up], i) => {
    css += `.footer-bi${i} { opacity: 0; }\n`;
    add(`footer-bi${i}`, [[0, fly(0, 0, 0)], [62.5, fly(0, 0, 0)], [63, fly(0, 0, 1), 'cubic-bezier(0.15, 0.7, 0.5, 1)'], [73, fly(dx * 0.55, -up, 1), 'cubic-bezier(0.5, 0, 0.85, 0.4)'], [84, fly(dx, 0.6, 1)], [85, fly(dx, 0.6, 0)], [100, fly(0, 0, 0)]]);
  });
  add('footer-logo', [[0, 'transform: none'], [68, 'transform: none'], [71, 'transform: scale(1.07, 0.92)', 'ease-out'], [77, 'transform: translateY(-1.8cqw) scale(0.97, 1.04)', 'ease-in'], [83, 'transform: scale(1.05, 0.94)'], [88, 'transform: none'], [100, 'transform: none']]);
  // sóng lan từ chỗ rơi ra ngoài: vòng xa nhấp sau và thấp hơn
  for (let k = 0; k < RINGS; k += 1) {
    const at = 63 + k * 1.8;
    const amp = 0.8 * (1 - k / (RINGS + 1.5));
    const lift = v => `transform: translateY(${(v * amp).toFixed(3)}cqw)`;
    add(`footer-ring${k}`, [[0, 'transform: none'], [at, 'transform: none', 'ease-out'], [at + 2.5, lift(-1)], [at + 5.5, lift(0.3)], [at + 8.5, lift(-0.3)], [at + 11.5, 'transform: none'], [100, 'transform: none']]);
  }
  css += '.footer-tree { transform-origin: 50% 92%; }\n.footer-logo { transform-origin: 50% 90%; }\n';
  css += '.play .footer-tree { animation: breeze var(--motion-duration-float) ease-in-out infinite; }\n.play .footer-tree1 { animation-direction: reverse; }\n';
  css += '@keyframes breeze { 25% { transform: rotate(1.8deg); } 75% { transform: rotate(-1.8deg); } }\n';
  css += '.footer-stage .layer { filter: none; }\n';

  css += heroChain();

  writeFileSync(fileURLToPath(new URL('../../css/band-motion.css', import.meta.url)), css);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) writeMotion();
