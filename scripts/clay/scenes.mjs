// Các vật thể đất sét: logo, icon, tranh đầu trang, tranh từng khu, chân trang.

import { sphere, box, capsule, torus, cylinder, cone, ellipsoid, stroke } from './engine.mjs';

export const C = {
  blue: '#3da5ea', sky: '#86cdf3', navy: '#2467b8', orange: '#f6923c', peach: '#ffc08a', red: '#ee4d57', pink: '#f76bb0', rose: '#ffa9cc',
  yellow: '#ffd23f', lime: '#c9e04a', teal: '#2fae9f', deep: '#1f7d78', green: '#5cab5c', leaf: '#2f8168', moss: '#1f7350', violet: '#9a78f0', cream: '#f7ecd2', white: '#fbf8f1', ink: '#33302b', wood: '#e8b878',
};

// ---------- Logo "lumj": chữ L ba dải màu lồng nhau, đặt hơi nghiêng; góc trong là hoa anh đào (サクラサク: tin báo thi đỗ) ----------
const shiny = { gloss: 0.3 };
const LEAN = 14; // độ nghiêng sang phải
const lean = (x, y, z = 0) => {
  const t = (-LEAN * Math.PI) / 180;
  return [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t), z];
};
// một dải: thân đứng, khúc cua tròn quanh cùng một tâm, chân ngang
const band = (r, color) => {
  const c = -0.14;
  const arc = Array.from({ length: 15 }, (_, i) => {
    const t = Math.PI + (i / 14) * (Math.PI / 2);
    return [c + r * Math.cos(t), c + r * Math.sin(t)];
  });
  return stroke([[c - r, 1.16], ...arc, [1.16, c - r]].map(([x, y]) => lean(x, y)), 0.19, color, shiny);
};
const FLOWER = [0.6, 0.6];
// một cánh gồm hai phiến dẹt xoè nhẹ nên đầu cánh có khía
const petal = (deg, i) =>
  [-1, 1].map(k => {
    const t = ((deg + k * 11) * Math.PI) / 180;
    return ellipsoid(lean(FLOWER[0] + Math.cos(t) * 0.35, FLOWER[1] + Math.sin(t) * 0.35, 0.08 + i * 0.01 + k * 0.005), [0.25, 0.145, 0.11], i % 2 ? '#ff7fb2' : '#ff93c0', [0, 0, deg + k * 11 - LEAN], shiny);
  });
const around = (deg, r, z) => lean(FLOWER[0] + Math.cos((deg * Math.PI) / 180) * r, FLOWER[1] + Math.sin((deg * Math.PI) / 180) * r, z);
export const logo = [
  ...band(0.92, '#2f8fe8'),
  ...band(0.55, '#ff8038'),
  ...band(0.18, '#ffc928'),
  ...[90, 162, 234, 306, 18].flatMap(petal),
  sphere(lean(...FLOWER, 0.18), 0.13, '#ffc928', shiny),
  ...[54, 126, 198, 270, 342].map(deg => sphere(around(deg, 0.2, 0.22), 0.042, '#fff0b8')),
];

// ---------- Đồ vật của góc TOEIC: tai nghe (nghe), sách mở (đọc), đồng hồ bấm giờ (thi thử) ----------
const arc = (cx, cy, r, from, to, z = 0, n = 18) => Array.from({ length: n + 1 }, (_, i) => {
  const t = from + ((to - from) * i) / n;
  return [cx + r * Math.cos(t), cy + r * Math.sin(t), z];
});
// xoay một điểm quanh trục đứng (y) đi qua [px, pz]
const turn = ([x, y, z], deg, [px, pz]) => {
  const t = (deg * Math.PI) / 180;
  const dx = x - px;
  const dz = z - pz;
  return [px + dx * Math.cos(t) + dz * Math.sin(t), y, pz - dx * Math.sin(t) + dz * Math.cos(t)];
};
const headphones = ([x, y, z], s, band, cup) => [
  ...stroke(arc(x, y + 0.42 * s, 0.98 * s, 0, Math.PI, z), 0.15 * s, band),
  box([x - 0.98 * s, y - 0.1 * s, z], [0.5 * s, 1.0 * s, 0.8 * s], 0.24 * s, cup),
  box([x + 0.98 * s, y - 0.1 * s, z], [0.5 * s, 1.0 * s, 0.8 * s], 0.24 * s, cup),
  box([x - 0.7 * s, y - 0.1 * s, z], [0.2 * s, 0.78 * s, 0.62 * s], 0.09 * s, C.cream),
  box([x + 0.7 * s, y - 0.1 * s, z], [0.2 * s, 0.78 * s, 0.62 * s], 0.09 * s, C.cream),
];
// sách mở: hai nửa xoè chữ V quanh gáy, mỗi trang bốn dòng chữ
const book = ([x, y, z], s, cover, open = 24) => {
  const half = side => {
    const deg = side * open;
    const at = (dx, dy, dz) => turn([x + side * dx * s, y + dy * s, z + dz * s], deg, [x, z]);
    return [
      box(at(0.66, 0, 0), [1.32 * s, 1.8 * s, 0.14 * s], 0.06 * s, cover, [0, deg, 0]),
      box(at(0.62, 0.02, 0.11), [1.18 * s, 1.66 * s, 0.1 * s], 0.04 * s, C.white, [0, deg, 0]),
      ...[0.5, 0.18, -0.14, -0.46].map((dy, i) => capsule(at(0.3, dy, 0.2), at(i === 3 ? 0.7 : 0.98, dy, 0.2), 0.055 * s, '#c9c2b2')),
    ];
  };
  return [...half(-1), ...half(1), capsule([x, y - 0.88 * s, z], [x, y + 0.88 * s, z], 0.08 * s, cover)];
};
const stopwatch = ([x, y, z], s) => [
  cylinder([x, y, z], 1.0 * s, 0.5 * s, 0.2 * s, C.red, [90, 0, 0]),
  cylinder([x, y, z + 0.18 * s], 0.8 * s, 0.24 * s, 0.08 * s, C.white, [90, 0, 0]),
  capsule([x, y + 1.0 * s, z], [x, y + 1.25 * s, z], 0.13 * s, C.ink),
  cylinder([x, y + 1.32 * s, z], 0.24 * s, 0.16 * s, 0.06 * s, C.yellow),
  capsule([x, y, z + 0.34 * s], [x, y + 0.55 * s, z + 0.34 * s], 0.07 * s, C.ink),
  capsule([x, y, z + 0.34 * s], [x + 0.38 * s, y - 0.22 * s, z + 0.34 * s], 0.07 * s, C.ink),
  sphere([x, y, z + 0.38 * s], 0.11 * s, C.ink),
];

// ---------- Icon ----------
const check = (x, y, z, s, color) => stroke([[x - s, y, z], [x - s * 0.25, y - s * 0.7, z], [x + s, y + s * 0.7, z]], s * 0.32, color);
export const icons = {
  home: [box([0, -0.42, 0], [1.9, 1.45, 1.4], 0.22, C.cream), capsule([-1.18, 0.22, 0.35], [0, 1.2, 0.35], 0.28, C.red), capsule([1.18, 0.22, 0.35], [0, 1.2, 0.35], 0.28, C.red), box([0, 0.36, 0], [1.35, 0.75, 1.2], 0.25, C.red), box([0, -0.67, 0.72], [0.55, 0.9, 0.2], 0.1, C.teal)],
  vocab: [box([-0.5, 0.05, -0.55], [1.55, 2, 0.34], 0.17, C.blue, [0, 0, 13]), box([0.5, 0.1, -0.2], [1.55, 2, 0.34], 0.17, C.orange, [0, 0, -11]), box([0, -0.1, 0.3], [1.65, 2.05, 0.36], 0.18, C.white), capsule([-0.45, 0.35, 0.52], [0.45, 0.35, 0.52], 0.11, C.navy), capsule([-0.45, -0.12, 0.52], [0.45, -0.12, 0.52], 0.11, C.navy), capsule([-0.45, -0.59, 0.52], [0.1, -0.59, 0.52], 0.11, C.navy)],
  kanji: [box([0, -0.05, -0.1], [2.25, 2.25, 0.9], 0.4, C.orange), capsule([-0.68, 0.35, 0.5], [0.68, 0.35, 0.5], 0.17, C.white), capsule([0, 0.78, 0.5], [0, -0.82, 0.5], 0.17, C.white), capsule([-0.05, 0.25, 0.5], [-0.7, -0.6, 0.5], 0.17, C.white), capsule([0.05, 0.25, 0.5], [0.7, -0.6, 0.5], 0.17, C.white)],
  exam: [box([-0.1, -0.1, -0.15], [1.9, 2.4, 0.42], 0.2, C.teal), box([-0.1, -0.2, 0.12], [1.45, 1.8, 0.16], 0.07, C.white), box([-0.1, 1.06, 0.14], [0.85, 0.45, 0.32], 0.15, C.yellow), check(-0.35, 0.22, 0.3, 0.3, C.green), check(-0.35, -0.55, 0.3, 0.3, C.green), capsule([1.25, 0.5, 0.45], [0.55, -0.85, 0.45], 0.2, C.red)],
  solutions: [sphere([0, 0.36, 0], 0.98, C.yellow, { gloss: 0.5 }), cone([0, -0.45, 0], 0.42, 0.68, 0.5, 0.1, C.yellow), cylinder([0, -0.84, 0], 0.5, 0.3, 0.12, C.violet), cylinder([0, -1.16, 0], 0.38, 0.28, 0.12, C.violet), check(0, 0.4, 0.98, 0.32, C.white)],
  mistakes: [box([0.2, -0.08, -0.15], [1.8, 2.3, 0.46], 0.14, C.cream), box([-0.05, 0, 0.18], [1.8, 2.35, 0.3], 0.14, C.red), box([-0.8, 0, 0.3], [0.2, 2.3, 0.16], 0.08, C.rose), capsule([-0.28, 0.42, 0.42], [0.52, -0.38, 0.42], 0.17, C.white), capsule([0.52, 0.42, 0.42], [-0.28, -0.38, 0.42], 0.17, C.white)],
  history: [cylinder([0, 0, -0.1], 1.2, 0.62, 0.28, C.blue, [90, 0, 0]), cylinder([0, 0, 0.14], 0.9, 0.3, 0.1, C.white, [90, 0, 0]), capsule([0, 0, 0.38], [0, 0.55, 0.38], 0.12, C.orange), capsule([0, 0, 0.38], [0.45, -0.22, 0.38], 0.12, C.orange), sphere([0, 0, 0.42], 0.17, C.red)],
  settings: [...[0, 45, 90, 135].map(a => box([0, 0, 0], [0.55, 2.6, 0.62], 0.24, C.violet, [0, 0, a])), cylinder([0, 0, 0], 0.98, 0.64, 0.24, C.violet, [90, 0, 0]), torus([0, 0, 0.34], 0.46, 0.14, C.white), sphere([0, 0, 0.28], 0.28, C.yellow)],
  flash: [box([-0.45, 0.15, -0.25], [1.45, 1.9, 0.34], 0.17, C.pink, [0, 0, 11]), box([0.42, -0.15, 0.18], [1.5, 1.95, 0.36], 0.18, C.blue, [0, 0, -9]), stroke([[0, -0.15, 0.45], [0.88, -0.15, 0.45]], 0.14, C.white), stroke([[0.55, 0.22, 0.45], [0.92, -0.15, 0.45], [0.55, -0.52, 0.45]], 0.14, C.white), sphere([0.95, 1.05, 0], 0.24, C.yellow)],
  quiz: [cylinder([-0.1, -0.1, -0.2], 1.18, 0.5, 0.22, C.red, [90, 0, 0]), cylinder([-0.1, -0.1, 0], 0.82, 0.36, 0.14, C.white, [90, 0, 0]), cylinder([-0.1, -0.1, 0.18], 0.45, 0.3, 0.13, C.red, [90, 0, 0]), sphere([-0.1, -0.1, 0.4], 0.17, C.yellow), capsule([0.02, 0.02, 0.45], [1, 1, 0.75], 0.11, C.navy), sphere([1.06, 1.06, 0.78], 0.26, C.blue)],
  typing: [box([0, -0.15, -0.1], [2.75, 1.65, 0.6], 0.25, C.teal), ...[-0.92, -0.31, 0.31, 0.92].map(x => box([x, 0.17, 0.27], [0.44, 0.44, 0.36], 0.14, C.white)), box([-0.92, -0.5, 0.27], [0.44, 0.44, 0.36], 0.14, C.pink), box([0, -0.5, 0.27], [1.06, 0.44, 0.36], 0.14, C.white), box([0.92, -0.5, 0.27], [0.44, 0.44, 0.36], 0.14, C.orange)],
  all: [cylinder([0, -0.78, 0], 1.18, 0.78, 0.36, C.blue), cylinder([0, -0.08, 0], 0.76, 0.62, 0.28, C.red), sphere([0, 0.72, 0], 0.52, C.yellow, { gloss: 0.4 })],
  // Góc TOEIC: nghe (tai nghe), đọc (sách mở), thi thử có giờ (đồng hồ bấm giờ)
  listen: headphones([0, -0.1, 0], 1, C.navy, C.orange),
  read: book([0, 0, 0], 1.05, C.blue),
  timer: stopwatch([0, -0.15, 0], 1),
  // Hội thoại: hai bong bóng lời nói chồng lên nhau, bong bóng trước có ba chấm
  kaiwa: [
    box([0.5, 0.5, -0.32], [1.6, 1.15, 0.34], 0.42, C.orange, [0, 0, -6]),
    capsule([1.0, -0.05, -0.32], [1.22, -0.4, -0.32], 0.15, C.orange),
    box([-0.25, -0.22, 0.14], [1.95, 1.35, 0.42], 0.48, C.blue, [0, 0, 5]),
    capsule([-0.85, -0.85, 0.14], [-1.12, -1.18, 0.14], 0.18, C.blue),
    ...[-0.82, -0.25, 0.32].map(x => sphere([x, -0.17 + x * 0.09, 0.42], 0.16, C.white)),
  ],
};

// ---------- Vật thể đầu trang: mỗi cái là một lớp riêng để chuyển động (nền đồi cây ở scenery.mjs) ----------
const curl = Array.from({ length: 29 }, (_, i) => {
  const t = i / 28;
  const a = t * Math.PI * 2.1 + 2.6;
  const loop = Math.sin(Math.min(1, Math.max(0, (t - 0.2) / 0.6)) * Math.PI);
  return [1.8 + t * 3.6 + Math.cos(a) * 0.9 * loop, 5.35 + Math.sin(a) * 0.85 * loop - t * 0.3, Math.sin(a) * 0.35 * loop];
});
export const heroLayers = [
  { name: 'stand', anim: 'still', prims: [capsule([-6.35, 0.2, 0], [-6.35, 2.3, 0], 0.22, C.teal), capsule([-4.65, 0.2, 0], [-4.65, 2.3, 0], 0.22, C.teal), capsule([-6.35, 1.9, -0.35], [-4.65, 1.9, -0.35], 0.14, C.deep), box([-5.5, 0.1, 0], [2.6, 0.42, 1.4], 0.18, C.deep)] },
  { name: 'pencil', anim: 'bob', prims: [cylinder([-5.5, 3.2, 0.1], 0.42, 2.9, 0.12, C.blue), cone([-5.5, 1.38, 0.1], 0.06, 0.42, 0.75, 0.03, C.wood), sphere([-5.5, 1.02, 0.1], 0.13, C.ink), cylinder([-5.5, 4.75, 0.1], 0.45, 0.25, 0.08, C.cream), sphere([-5.5, 5.35, 0.1], 0.52, C.pink, { gloss: 0.4 })] },
  { name: 'funnel', anim: 'float', prims: [box([-2.2, 4.85, -0.9], [3.8, 0.4, 0.7], 0.19, C.orange, [0, 0, 7]), cone([-2.2, 5.1, 0], 0.35, 1.45, 1.5, 0.12, C.cream), cylinder([-2.2, 4.05, 0], 0.32, 0.95, 0.12, C.cream), torus([-2.2, 5.86, 0], 1.32, 0.15, C.white, [90, 0, 0])] },
  { name: 'bits', anim: 'jiggle', prims: [sphere([-2.95, 6.25, 0.25], 0.36, C.red), box([-2.3, 6.4, 0.3], [0.58, 0.58, 0.58], 0.13, C.blue, [18, 30, 15]), sphere([-1.68, 6.35, 0], 0.39, C.pink), sphere([-1.2, 6.15, 0.4], 0.3, C.orange), box([-1.95, 6.08, 0.65], [0.45, 0.45, 0.45], 0.1, C.violet, [10, 20, -20])] },
  { name: 'tube', anim: 'sway', prims: [stroke(curl, 0.3, C.blue), torus(curl[0], 0.34, 0.17, C.navy, [0, 70, 30]), torus(curl.at(-1), 0.34, 0.17, C.navy, [0, 70, -30])] },
  { name: 'rope', anim: 'rock', prims: [capsule([-2.2, 1.55, -1], [3.3, 2.85, -1], 0.34, C.lime), ...[0.14, 0.3, 0.46, 0.62, 0.78, 0.9].map(t => torus([-2.2 + 5.5 * t, 1.55 + 1.3 * t, -1], 0.33, 0.07, '#a9c43a', [20, 62, 14]))] },
  { name: 'windmill', anim: 'still', prims: [capsule([2.25, 0.1, -0.6], [2.25, 2.7, -0.6], 0.14, C.teal), cylinder([2.25, 0.1, -0.6], 0.5, 0.28, 0.1, C.deep)] },
  { name: 'fan', anim: 'spin', prims: [ellipsoid([2.25, 3.55, -0.2], [0.27, 0.68, 0.14], C.teal), ellipsoid([2.25, 2.05, -0.2], [0.27, 0.68, 0.14], C.teal), ellipsoid([1.5, 2.8, -0.2], [0.68, 0.27, 0.14], C.teal), ellipsoid([3, 2.8, -0.2], [0.68, 0.27, 0.14], C.teal), sphere([2.25, 2.8, 0], 0.24, C.cream)] },
  { name: 'lens', anim: 'sway', prims: [torus([0, 3, 0.4], 1.28, 0.27, C.cream), cylinder([0, 3, 0.3], 1.2, 0.18, 0.08, '#bfe6f7', [90, 0, 0], { gloss: 0.7 }), capsule([-0.5, 3.75, 0.58], [-0.82, 3.25, 0.58], 0.07, C.white), capsule([0, 1.55, 0.4], [0, 0.25, 0.4], 0.25, C.cream), torus([0, 1.45, 0.4], 0.26, 0.1, C.wood, [90, 0, 0])] },
  { name: 'mailbox', anim: 'still', prims: [cylinder([-2.5, 1.05, 1], 0.78, 1.5, 0.18, C.sky, [0, 0, 90]), box([-2.5, 0.6, 1], [1.5, 0.95, 1.56], 0.18, C.sky), cylinder([-1.76, 1.05, 1], 0.6, 0.14, 0.05, C.blue, [0, 0, 90])] },
  { name: 'flag', anim: 'wave', prims: [capsule([-3.25, 1.05, 1.75], [-3.25, 2.15, 1.75], 0.08, C.red), box([-3.55, 2.05, 1.75], [0.62, 0.4, 0.18], 0.08, C.red)] },
  { name: 'flower', anim: 'bloom', prims: [...[90, 162, 234, 306, 18].map(a => sphere([-4.2 + 0.52 * Math.cos((a * Math.PI) / 180), 0.82 + 0.52 * Math.sin((a * Math.PI) / 180), 2.6], 0.4, C.rose)), sphere([-4.2, 0.82, 2.95], 0.28, C.yellow)] },
  { name: 'steps', anim: 'still', prims: [box([3.9, 0.7, 0.2], [0.82, 1.4, 1.3], 0.16, C.orange), box([4.75, 1.1, 0.2], [0.82, 2.2, 1.3], 0.16, '#f9a65c'), box([5.6, 1.55, 0.2], [0.82, 3.1, 1.3], 0.16, C.peach), box([6.45, 2, 0.2], [0.82, 4, 1.3], 0.16, '#ffd6ae')] },
  { name: 'ball', anim: 'hop', prims: [sphere([6.45, 4.48, 0.2], 0.48, C.red, { gloss: 0.5 })] },
  { name: 'ball2', anim: 'hop2', prims: [sphere([1.7, 0.75, 2.4], 0.42, C.orange, { gloss: 0.5 })] },
];

// ---------- Tranh "studio" cho từng khu ----------
// Phông mỗi khu cùng tông với thẻ của nó: [tường, sàn]
const backdrop = (wall, floor) => ({ floor: { y: 0, color: floor }, wall: { z: -4.5, color: wall } });
export const studios = {
  vocab: backdrop('#6f95ee', '#5379da'),
  kanji: backdrop('#ee8a55', '#d9703d'),
  exam: backdrop('#e272b4', '#cb569b'),
};
// Góc TOEIC (trang chọn góc học, trang chủ TOEIC): tai nghe, sách mở trên bục, đồng hồ bấm giờ, phông xanh ngọc
export const toeicStudio = backdrop('#58c3a5', '#3eaa8c');
export const toeicArt = [
  box([0.35, 0.45, 0], [3.2, 0.9, 1.9], 0.26, C.yellow),
  ...book([0.35, 2.3, 0.1], 1.55, C.blue),
  ...headphones([-3.15, 0.86, 0.6], 1.35, C.navy, C.orange),
  ...stopwatch([3.75, 1.5, 0], 1.38),
  sphere([1.55, 4.05, 0.55], 0.5, C.pink, { gloss: 0.5 }),
  sphere([-1.15, 0.45, 2.0], 0.45, C.yellow, { gloss: 0.5 }),
  box([2.25, 0.5, 1.95], [1.0, 1.0, 1.0], 0.22, C.violet, [0, 25, 0]),
];
export const studioCamera = { size: [840, 546], span: 7.6, target: [0, 2.35, 0], pitch: 17, yaw: -12 };

const hira = [[[-0.5, 0.35], [0.45, 0.42]], [[-0.1, 0.72], [-0.12, 0.2], [-0.05, -0.55]], [[0.3, 0.1], [0.05, -0.35], [-0.35, -0.6], [-0.58, -0.35], [-0.3, -0.02], [0.2, 0.05], [0.52, -0.15], [0.45, -0.48], [0.12, -0.65]]];
const glyph = (lines, [x, y, z], s, r, color) => lines.map(line => stroke(line.map(([a, b]) => [x + a * s, y + b * s, z]), r, color));

// Đường lăn của viên bi trên máng (t từ 0 đầu cao đến 1 đầu thấp)
export const onRamp = t => [1.2 + 3.7 * t, 1.75 - t + 0.64, -0.125 + 0.7 * t];
export const RAMP_START = onRamp(0.05);

const romaji = [Array.from({ length: 15 }, (_, i) => [-0.1 + 0.38 * Math.cos((i / 14) * Math.PI * 2), -0.08 + 0.4 * Math.sin((i / 14) * Math.PI * 2)]), [[0.32, 0.36], [0.32, -0.42], [0.5, -0.5]]];
const card = color => box([-3.35, 1.2, 0.4], [1.7, 2.05, 0.5], 0.24, color, [0, 18, -7]);

// Ba dòng chấm bài: toạ độ dấu trên tờ giấy (giấy hơi ngả ra sau)
export const MARKS = [[-1.1, 3.1, 0.01], [-1.1, 2.08, 0.13], [-1.1, 1.05, 0.26]];
export const PENCIL_TIP = [1.71, 0.32, 0.6];
const cross = ([x, y, z]) => [capsule([x - 0.25, y + 0.25, z], [x + 0.25, y - 0.25, z], 0.1, C.red), capsule([x + 0.25, y + 0.25, z], [x - 0.25, y - 0.25, z], 0.1, C.red)];
const line = (x1, x2, y, z) => capsule([x1, y, z], [x2, y, z], 0.11, '#cfc7b6');

// base: phần đứng yên. parts: từng lớp chuyển động, vẽ chồng theo thứ tự (frame: khối dùng để tính khung ảnh)
export const bands = {
  vocab: {
    base: [
      box([-0.6, 0.18, 0], [3.1, 0.36, 0.8], 0.16, C.yellow), box([-0.6, 0.18, 0], [0.8, 0.36, 2.4], 0.16, C.yellow), capsule([-0.6, 0.2, 0], [-0.6, 1.8, 0], 0.27, C.yellow),
      torus([-0.6, 3, 0], 1.32, 0.27, C.yellow), cylinder([-0.6, 3, -0.16], 1.22, 0.18, 0.08, '#d9f1fb', [90, 0, 0], { gloss: 0.6 }), sphere([-0.6, 2.9, 0.3], 0.55, C.red, { gloss: 0.5 }),
      box([-3.55, 1.3, -0.15], [1.7, 2.05, 0.4], 0.2, C.orange, [0, 18, -15]),
      capsule([1.2, 1.75, 0.2], [4.9, 0.75, 0.9], 0.2, C.cream), capsule([1.2, 1.75, -0.45], [4.9, 0.75, 0.25], 0.2, C.cream), box([3.9, 0.45, 0.3], [0.4, 0.9, 0.8], 0.15, C.cream),
    ],
    parts: [
      { name: 'front', prims: [card(C.white), glyph(hira, [-3.28, 1.22, 0.76], 0.95, 0.12, C.navy)], frame: [card(C.white)] },
      { name: 'back', prims: [card(C.yellow), glyph(romaji, [-3.28, 1.22, 0.76], 0.95, 0.12, C.navy)], frame: [card(C.white)] },
      { name: 'ball', prims: [sphere(RAMP_START, 0.52, C.pink, { gloss: 0.5 })] },
    ],
  },
  kanji: {
    base: [
      box([0, 0.45, 0], [3.8, 0.9, 2], 0.3, C.deep),
      box([-3.3, 0.6, 0.6], [1.2, 1.2, 1.2], 0.27, C.blue, [0, 28, 0]), box([3.2, 0.7, 0.2], [1.4, 1.4, 1.4], 0.3, C.teal, [0, -20, 0]),
    ],
    parts: [
      { name: 'leaf1', prims: [sphere([-0.75, 4.15, -0.2], 0.5, C.green)] },
      { name: 'leaf2', prims: [sphere([0.65, 4.45, -0.35], 0.62, C.green)] },
      { name: 'leaf3', prims: [sphere([1.35, 3.75, -0.4], 0.45, C.leaf)] },
      // 木 theo đúng thứ tự nét: ngang, sổ, phẩy, mác
      { name: 'stroke1', prims: [capsule([-1.45, 3.15, 0], [1.45, 3.15, 0], 0.34, C.cream)] },
      { name: 'stroke2', prims: [capsule([0, 4.35, 0], [0, 1.15, 0], 0.38, C.cream)] },
      { name: 'stroke3', prims: [capsule([-0.1, 2.95, 0.12], [-1.45, 1.45, 0.12], 0.3, C.cream)] },
      { name: 'stroke4', prims: [capsule([0.1, 2.95, 0.12], [1.45, 1.45, 0.12], 0.3, C.cream)] },
      { name: 'ball1', prims: [sphere([-3.3, 1.68, 0.6], 0.5, C.yellow, { gloss: 0.5 })] },
      { name: 'ball2', prims: [sphere([3.2, 1.84, 0.2], 0.45, C.rose)] },
    ],
  },
  exam: {
    base: [
      box([-0.3, 2.25, -0.4], [3.4, 4.3, 0.45], 0.22, C.blue, [-7, 0, 0]), box([-0.3, 2.1, -0.08], [2.75, 3.4, 0.18], 0.08, C.white, [-7, 0, 0]), box([-0.3, 4.35, -0.35], [1.5, 0.6, 0.5], 0.22, C.yellow, [-7, 0, 0]),
      line(-0.25, 0.75, 3.1, 0.01), line(-0.25, 0.75, 2.08, 0.13), line(-0.25, 0.6, 1.05, 0.26),
      box([-3.1, 0.55, 0.7], [1.1, 1.1, 1.1], 0.25, C.teal, [0, 30, 0]),
    ],
    parts: [
      { name: 'tick1', prims: [check(...MARKS[0], 0.32, C.green)] },
      { name: 'tick2', prims: [check(...MARKS[1], 0.32, C.green)] },
      { name: 'wrong', prims: [cross(MARKS[2])] },
      { name: 'tick3', prims: [check(...MARKS[2], 0.32, C.green)] },
      { name: 'ball', prims: [sphere([-3.1, 1.6, 0.7], 0.52, C.orange, { gloss: 0.5 })] },
      { name: 'pencil', prims: [cylinder([2.39, 1.85, 0.6], 0.32, 2.15, 0.1, C.orange, [0, 0, -24]), cone([1.84, 0.62, 0.6], 0.05, 0.32, 0.65, 0.03, C.wood, [0, 0, -24]), sphere([2.89, 2.97, 0.6], 0.36, C.rose)] },
    ],
  },
};

