// Dựng lại toàn bộ hình đất sét: node scripts/clay/build.mjs
// Chỉ dựng hình góc TOEIC (icon nghe/đọc/giờ và tranh toeic-full), không đụng hình khác: node scripts/clay/build.mjs toeic
// Xuất PNG rồi nén sang WebP bằng Edge/Chrome (đặt biến CLAY_BROWSER nếu đường dẫn khác).

import { tmpdir } from 'node:os';
import { toWebp } from './webp.mjs';
import { writeMotion } from './motion.mjs';
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render, bounds, png, sphere } from './engine.mjs';
import { renderLand, boundsLand, projectLand } from './landscape.mjs';
import { SKY, heroTerrain, heroCamera, heroTrees, heroLoose, footerTerrain, footerCamera, footerTrees, footerSwaying, footerProps, footerPit, footerLogo, runner, SPLASH_AT, BALL_COLORS, RINGS } from './scenery.mjs';
import { logo, icons, heroLayers, studios, studioCamera, bands, toeicStudio, toeicArt } from './scenes.mjs';

const PUBLIC = fileURLToPath(new URL('../../public/', import.meta.url));
const JS = fileURLToPath(new URL('../../js/', import.meta.url));
mkdirSync(`${PUBLIC}art`, { recursive: true });
mkdirSync(`${PUBLIC}icons`, { recursive: true });
mkdirSync(`${PUBLIC}art`, { recursive: true });
const images = []; // [đường dẫn không đuôi, ảnh] sẽ nén sang WebP
const stage = `${tmpdir()}/lumj-clay`;
rmSync(stage, { recursive: true, force: true });
mkdirSync(stage, { recursive: true });
const catcher = y => ({ y, catcher: true });

const iconCam = { size: [128, 128], span: 3.25, target: [0, -0.05, 0], pitch: 17, yaw: -17 };
const TOEIC_ICONS = ['listen', 'read', 'timer'];
if (process.argv[2] === 'toeic') {
  for (const name of TOEIC_ICONS) images.push([`icons/${name}`, await render({ prims: icons[name], cam: iconCam, ss: 3, grain: 0.5 })]);
  images.push(['art/toeic-full', await render({ prims: toeicArt, cam: studioCamera, ...toeicStudio })]);
  for (const [name, image] of images) writeFileSync(`${stage}/${name.replaceAll('/', '__')}.png`, png(image));
  await toWebp(stage, PUBLIC);
  console.log('toeic');
  process.exit(0);
}

// Logo
const logoCam = { size: [512, 512], span: 3.35, target: [0.06, 0.06, 0], pitch: 10, yaw: -12 };
writeFileSync(`${PUBLIC}logo.png`, png(await render({ prims: logo, cam: logoCam, ss: 3, grain: 0.35 })));
console.log('logo');

// Icon
for (const [name, prims] of Object.entries(icons)) {
  images.push([`icons/${name}`, await render({ prims, cam: iconCam, ss: 3, grain: 0.5 })]);
}
console.log('icons');

const percent = ([x, y, w], [W, H]) => ({ left: Number(((100 * x) / W).toFixed(3)), top: Number(((100 * y) / H).toFixed(3)), width: Number(((100 * w) / W).toFixed(3)) });
const unseen = prims => prims.flat(Infinity).map(o => ({ ...o, ghost: true })); // không hiện nhưng vẫn đổ bóng

// Đầu trang: nền đồi (kèm bóng của các vật đứng yên), mỗi vật thể một lớp
const heroAir = { haze: SKY, fog: [46, 82, 0.24], terrain: heroTerrain };
const standing = heroLayers.filter(l => ['stand', 'windmill', 'mailbox', 'steps', 'lens', 'flower'].includes(l.name)).map(l => l.prims);
images.push(['art/hero', await renderLand({ ...heroAir, cam: heroCamera, prims: [heroTrees, heroLoose, unseen(standing)] })]);
// cùng đồi đó nhưng không có bóng của các vật đứng giữa: làm nền đáy cho các màn học
images.push(['art/hills', await renderLand({ ...heroAir, cam: heroCamera, prims: [heroTrees, heroLoose] })]);
const layers = [];
for (const { name, anim, prims } of heroLayers) {
  const list = prims.flat(Infinity);
  const rect = boundsLand(list, heroCamera, 0.15);
  images.push([`art/hero-${name}`, await renderLand({ cam: heroCamera, terrain: { ...heroTerrain, visible: false }, prims: list, rect })]);
  layers.push({ name, anim, ...percent(rect, heroCamera.size) });
}
console.log('hero');

// Tranh từng khu: nền đứng yên + từng lớp chuyển động; "-full" là ảnh tĩnh đầy đủ cho menu
const places = {};
for (const [name, { base, parts }] of Object.entries(bands)) {
  images.push([`art/${name}`, await render({ prims: base, cam: studioCamera, ...studios[name] })]);
  places[name] = [];
  for (const part of parts) {
    const rect = bounds((part.frame ?? part.prims).flat(Infinity), studioCamera, 0.12);
    images.push([`art/${name}-${part.name}`, await render({ prims: part.prims, cam: studioCamera, rect })]);
    const [x, y, w] = rect;
    places[name].push({ name: part.name, left: Number(((100 * x) / 840).toFixed(2)), top: Number(((100 * y) / 546).toFixed(2)), width: Number(((100 * w) / 840).toFixed(2)) });
  }
  console.log(name);
}
const { base, parts } = bands.vocab;
images.push(['art/vocab-full', await render({ prims: [base, parts.filter(p => p.name !== 'back').map(p => p.prims)], cam: studioCamera, ...studios.vocab })]);
images.push(['art/exam-full', await render({ prims: [bands.exam.base, bands.exam.parts.filter(p => p.name !== 'wrong').map(p => p.prims)], cam: studioCamera, ...studios.exam })]);
images.push(['art/toeic-full', await render({ prims: toeicArt, cam: studioCamera, ...toeicStudio })]);
writeMotion();

// Chân trang: nền (đồi, rừng, máng, hồ bi); cây gần, logo, viên bi đỏ và các vòng bi là lớp riêng
const air = { haze: '#ffffff', fog: [34, 72, 0.22], terrain: footerTerrain };
const bare = { cam: footerCamera, terrain: { ...footerTerrain, visible: false } };
images.push(['art/footer', await renderLand({ ...air, cam: footerCamera, prims: [footerTrees, footerProps, unseen(footerSwaying), unseen(footerLogo)], balls: footerPit })]);
const footerParts = {};
for (const [name, prims] of [...footerSwaying.map((t, i) => [`tree${i}`, t]), ['logo', footerLogo], ['runner', [runner]]]) {
  const rect = boundsLand(prims.flat(Infinity), footerCamera, 0.12);
  images.push([`art/footer-${name}`, await renderLand({ ...bare, prims, rect })]);
  footerParts[name] = percent(rect, footerCamera.size);
}
// Hồ bi chia thành các vòng quanh chỗ bi đỏ rơi (mép lởm chởm) để gợn sóng; logo che bi phía sau nó
const ringOf = o => Math.floor((Math.hypot(o.c[0] - SPLASH_AT[0], (o.c[2] - SPLASH_AT[2]) * 1.3) + (((o.c[0] * 91.7 + o.c[2] * 47.3) % 1 + 1) % 1 - 0.5) * 0.9) / 1.15);
for (let k = 0; k < RINGS; k += 1) {
  const rect = boundsLand(footerPit.filter(o => ringOf(o) === k), footerCamera, 0.05);
  const balls = footerPit.map(o => ({ ...o, mask: ringOf(o) !== k }));
  images.push([`art/footer-ring${k}`, await renderLand({ ...bare, prims: footerLogo.map(o => ({ ...o, mask: true })), balls, rect })]);
  footerParts[`ring${k}`] = percent(rect, footerCamera.size);
}
for (const [i, color] of BALL_COLORS.entries()) {
  images.push([`art/bi-${i}`, await render({ prims: [sphere([0, 0, 0], 1, color, { gloss: 0.3 })], cam: { size: [64, 64], span: 2.1, target: [0, 0, 0], pitch: 0 }, ss: 3, grain: 0.3 })]);
}
const at = projectLand(SPLASH_AT, footerCamera);
const splash = percent([at[0] - 11, at[1] - 11, 22], footerCamera.size);
writeFileSync(`${JS}hero-layers.js`, `// Sinh bởi scripts/clay/build.mjs: vị trí (%) từng lớp trên tranh đầu trang, tranh từng khu và chân trang\nexport const HERO_LAYERS = ${JSON.stringify(layers, null, 2)};\nexport const BAND_PARTS = ${JSON.stringify(places, null, 2)};\nexport const FOOTER_PARTS = ${JSON.stringify(footerParts, null, 2)};\nexport const SPLASH_AT = ${JSON.stringify(splash)};\n`);
console.log('footer');

// ---------- Lưu PNG tạm rồi nén sang WebP ----------
for (const [name, image] of images) writeFileSync(`${stage}/${name.replaceAll('/', '__')}.png`, png(image));
await toWebp(stage, PUBLIC);
process.exit(0);
