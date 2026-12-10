// Nền các màn học, mỗi chế độ một màu nhạt: dải đồi thoải ở đáy, và hai nhân vật đất sét đứng ở hai góc
// (trang cho nhún nhẹ). Màu để dịu cho khung bài ở giữa nổi lên. Chạy riêng: node scripts/clay/backdrops.mjs

import { tmpdir } from 'node:os';
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { render, sphere, ellipsoid, cone, capsule, stroke, png } from './engine.mjs';
import { renderLand } from './landscape.mjs';
import { toWebp } from './webp.mjs';

const camera = { size: [2240, 640], eye: [0, 9.4, 36], target: [0, 3.1, 0], fov: 14.8 };

// sky là màu sương xa, cùng tông với --color-page-*. Màu đất để đậm vì ánh sáng làm nhạt đi, và trang còn giảm độ đậm của dải đồi.
const themes = {
  flash: { sky: '#eef6ff', ground: '#9fc2ee', hill: '#8ab2ea', far: '#b4d0f3' },
  quiz: { sky: '#fff5ee', ground: '#e6a888', hill: '#df9575', far: '#ecbba2' },
  typing: { sky: '#fdf1f7', ground: '#e29cc0', hill: '#da87b2', far: '#e8b3cf' },
};

const terrain = t => ({
  color: t.ground,
  grain: 0.25,
  drop: { from: -8, to: -24, depth: 6 },
  hills: [
    { x: -15, z: -6, rx: 9, rz: 5, h: 2.2, color: t.hill },
    { x: 15.5, z: -7, rx: 10, rz: 5, h: 2.5, color: t.hill },
    { x: -5, z: -14, rx: 10, rz: 5, h: 1.8, color: t.far },
    { x: 7, z: -16, rx: 10, rz: 5, h: 2.1, color: t.far },
  ],
});

// ---------- Nhân vật: cục tròn có mắt, má hồng, miệng cười, hai chân ----------
const soft = { grain: 0.08, gloss: 0.14, sheen: 0.12, wobble: 0.04 };
const INK = '#3a3542';
function buddy({ body, foot, top = [] }) {
  const side = [-1, 1];
  return [
    ellipsoid([0, 0, 0], [1.1, 1, 0.95], body, null, soft),
    ...side.map(s => ellipsoid([s * 0.46, -0.96, 0.25], [0.3, 0.19, 0.36], foot, null, soft)),
    ...side.map(s => ellipsoid([s * 1.08, -0.18, 0.1], [0.2, 0.34, 0.22], body, [0, 0, s * 28], soft)),
    ...side.map(s => ellipsoid([s * 0.34, 0.16, 0.89], [0.11, 0.15, 0.08], INK, null, { gloss: 0.3 })),
    ...side.map(s => sphere([s * 0.34 - 0.03, 0.22, 0.97], 0.04, '#ffffff', { flat: true })),
    ...side.map(s => ellipsoid([s * 0.62, -0.07, 0.76], [0.17, 0.1, 0.08], '#ff9db1', null, soft)),
    ...stroke([[-0.17, -0.09, 0.93], [-0.07, -0.18, 0.95], [0.07, -0.18, 0.95], [0.17, -0.09, 0.93]], 0.04, INK),
    ...top,
  ];
}
// Ba kiểu đỉnh đầu: mầm lá, tai mèo, ăng-ten
const sprout = [capsule([0, 0.9, 0], [0.05, 1.32, 0], 0.07, '#5bb98a', soft), ellipsoid([-0.22, 1.38, 0], [0.28, 0.13, 0.18], '#7fd3a5', [0, 0, 24], soft), ellipsoid([0.3, 1.42, 0], [0.28, 0.13, 0.18], '#7fd3a5', [0, 0, -24], soft)];
const ears = color => [-1, 1].map(s => cone([s * 0.62, 0.9, 0], 0.32, 0.07, 0.56, 0.06, color, [0, 0, s * 28], soft));
const antenna = [capsule([0, 0.9, 0], [0, 1.3, 0], 0.055, '#b9a7ee', soft), sphere([0, 1.42, 0], 0.17, '#ffd86b', { gloss: 0.3 })];

const buddies = {
  flash: { a: buddy({ body: '#ffe08a', foot: '#f5c75c', top: sprout }), b: buddy({ body: '#ffc3d9', foot: '#f29fbf', top: ears('#ffc3d9') }) },
  quiz: { a: buddy({ body: '#b5e6c9', foot: '#8fd0ab', top: antenna }), b: buddy({ body: '#d9cbfa', foot: '#bba7ee', top: sprout }) },
  typing: { a: buddy({ body: '#d9cbfa', foot: '#bba7ee', top: ears('#d9cbfa') }), b: buddy({ body: '#bfe4fb', foot: '#97cdef', top: antenna }) },
};
// Mỗi bên quay mặt nhẹ về phía giữa trang
const spriteCamera = yaw => ({ size: [360, 360], span: 3.4, target: [0, 0.15, 0], pitch: 8, yaw });

export async function backdrops() {
  const out = [];
  for (const [name, t] of Object.entries(themes)) {
    out.push([`art/study-${name}`, await renderLand({ cam: camera, terrain: terrain(t), haze: t.sky, fog: [36, 66, 0.5], prims: [] })]);
    for (const [key, prims] of Object.entries(buddies[name])) out.push([`art/deco-${name}-${key}`, await render({ prims, cam: spriteCamera(key === 'a' ? -16 : 16), ss: 3, grain: 0.25 })]);
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const stage = `${tmpdir()}/lumj-clay-study`;
  rmSync(stage, { recursive: true, force: true });
  mkdirSync(stage, { recursive: true });
  for (const [name, image] of await backdrops()) writeFileSync(`${stage}/${name.replaceAll('/', '__')}.png`, png(image));
  await toWebp(stage, fileURLToPath(new URL('../../public/', import.meta.url)));
  process.exit(0);
}
