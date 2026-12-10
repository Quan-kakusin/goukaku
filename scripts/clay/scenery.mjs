// Hai cảnh ngoài trời: đầu trang (đồi sau các vật thể) và cuối trang (hồ bi, máng trượt, rừng cây).

import { sphere, capsule, cone, cylinder, ellipsoid } from './engine.mjs';
import { height } from './landscape.mjs';
import { logo } from './scenes.mjs';

export const SKY = '#fefcf7';
const MEADOW = '#6f9c68', HILL = '#1d7458', FAR = '#3a8c6c', DEEP = '#10604c';
const TREE = '#255f54', TREE_FAR = '#3b7d6e';

// Cây kiểu đất sét: dáng nón bo tròn, hoặc ba tầng xếp chồng
const matte = { grain: 0.22, freq: 18, sheen: 0.09, gloss: 0.03, wobble: 0.14 };
function tree(T, x, z, s, kind = 0, color = TREE) {
  const y = height(x, z, T);
  const trunk = cylinder([x, y + 0.16 * s, z], 0.13 * s, 0.5 * s, 0.04, '#8a6a4c', null, matte);
  if (kind === 1) {
    return [trunk, ...[[0.62, 0.62, 0.34], [1.18, 0.52, 0.3], [1.68, 0.4, 0.1]].map(([h, r, top]) => cone([x, y + h * s, z], r * s, top * 0.5 * s, 0.7 * s, 0.2 * s, color, null, matte))];
  }
  return [trunk, cone([x, y + 1.15 * s, z], 0.66 * s, 0.2 * s, 1.9 * s, 0.2 * s, color, null, matte)];
}

// ---------- Cuối trang ----------
export const footerTerrain = {
  color: MEADOW,
  drop: { from: -10, to: -26, depth: 7 },
  hills: [
    { x: -17, z: -11, rx: 9.5, rz: 6, h: 4.3, color: HILL },
    { x: 16, z: -12, rx: 10, rz: 6, h: 4.9, color: HILL },
    { x: -6, z: -17, rx: 10, rz: 5, h: 3.6, color: FAR },
    { x: 7, z: -21, rx: 9, rz: 5, h: 3.2, color: FAR },
    { x: 1, z: -13.5, rx: 8, rz: 4, h: 1.9, color: HILL },
  ],
  basin: { x: 0, z: 5, rx: 12.8, rz: 6.8, d: 1.7, lip: 0.22, color: DEEP },
};
export const footerCamera = { size: [1800, 600], eye: [0, 6.4, 25], target: [0, 1.5, -2], fov: 21.2 };

export const footerTrees = (() => {
  const T = footerTerrain;
  const spots = [
    [-14.2, -9.5, 0.8, 1, TREE_FAR], [-13.2, -9.8, 1.05, 1, TREE_FAR], [-12.1, -9.4, 0.75, 0, TREE_FAR], [-18.5, -6, 1, 1],
    [-4.6, -10.5, 0.75, 1, TREE_FAR], [-3.7, -10, 0.55, 0, TREE_FAR], [-2.8, -10.8, 0.7, 1, TREE_FAR], [-7.8, -15, 0.8, 0, TREE_FAR],
    [11.2, -12, 0.75, 1, TREE_FAR], [12.2, -12.4, 0.9, 0, TREE_FAR], [13.2, -12, 0.65, 1, TREE_FAR], [18.4, -11, 0.8, 0, TREE_FAR],
    [-6.6, -7.2, 0.8, 0], [-5.6, -6.8, 0.95, 1], [-4.7, -7.4, 0.7, 0],
    [8.2, -6.5, 1.25, 0], [9.2, -6, 0.9, 0], [14.6, -5.5, 1.1, 0], [17, -4, 1, 1],
    [-12.6, -2.6, 0.95, 1], [-11.7, -2.2, 0.8, 0],
    [11.3, -2.7, 1.55, 1], [12.9, -2.1, 1.3, 0],
  ];
  return spots.flatMap(([x, z, s, kind, color]) => tree(T, x, z, s, kind, color));
})();
// Ba cây gần nhất tách lớp riêng để lay theo gió (bóng của chúng vẫn nằm trong nền)
export const footerSwaying = [tree(footerTerrain, -10.4, 0.2, 1.65, 0), tree(footerTerrain, 10.3, -0.6, 1.4, 0), tree(footerTerrain, 11.9, 0.5, 1.2, 1)];

// Máng trượt uốn khúc từ cửa hang trên đồi xuống mép hồ
const control = [[-10.2, -7.6], [-9, -6.4], [-6.4, -5.4], [-6.6, -4.1], [-8.6, -3], [-8.3, -1.7], [-6.2, -1.1], [-4.6, -0.6], [-3.9, 0.2]];
const spline = (p0, p1, p2, p3, t) => [0, 1].map(i => 0.5 * (2 * p1[i] + (p2[i] - p0[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t * t + (3 * p1[i] - p0[i] - 3 * p2[i] + p3[i]) * t * t * t));
export const slidePath = (() => {
  const pts = [];
  for (let i = 0; i < control.length - 1; i += 1) {
    for (let k = 0; k < 6; k += 1) pts.push(spline(control[Math.max(0, i - 1)], control[i], control[i + 1], control[Math.min(control.length - 1, i + 2)], k / 6));
  }
  pts.push(control.at(-1));
  // độ cao đi xuống đều, không bao giờ chìm dưới đất
  const y = pts.map(([x, z]) => height(x, z, footerTerrain) + 0.2);
  y[y.length - 1] += 0.25;
  for (let i = y.length - 2; i >= 0; i -= 1) y[i] = Math.max(y[i], y[i + 1] + 0.012);
  return pts.map(([x, z], i) => [x, y[i], z]);
})();
const glossy = { grain: 0.08, gloss: 0.22, sheen: 0.06, wobble: 0.04 };
const slide = slidePath.slice(1).flatMap((b, i) => {
  const a = slidePath[i];
  const len = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
  const side = [-(b[2] - a[2]) / len, (b[0] - a[0]) / len];
  const rail = k => capsule([a[0] + side[0] * k, a[1] + 0.17, a[2] + side[1] * k], [b[0] + side[0] * k, b[1] + 0.17, b[2] + side[1] * k], 0.11, '#2f86dd', glossy);
  return [rail(0.3), rail(-0.3), capsule([a[0], a[1] - 0.06, a[2]], [b[0], b[1] - 0.06, b[2]], 0.2, '#1f66bd', glossy)];
});
const [mx, my, mz] = slidePath[0];
const tunnel = [ellipsoid([mx - 0.1, my + 0.42, mz - 0.15], [0.62, 0.74, 0.35], '#0a0d0c', [0, 35, 0], { flat: true })];
const loose = [[6.6, -2.2, '#f08a3c'], [7.2, -1.8, '#2f8fd8'], [9, -2.6, '#f5c933']].map(([x, z, color]) => sphere([x, height(x, z, footerTerrain) + 0.3, z], 0.3, color, { gloss: 0.3 }));

export const footerProps = [slide, tunnel, loose];

// Hồ bi: lưới lệch có xê dịch, vun cao ở giữa
export const BALL_COLORS = ['#f77fbc', '#ffd23f', '#3fc4ee', '#f3efe6', '#ad8ff2', '#ff9a3d', '#f25560'];
export const footerPit = (() => {
  const b = footerTerrain.basin;
  const balls = [];
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const step = 0.34;
  for (const [layer, lift] of [[0, 0], [1, -0.24]]) {
    for (let row = 0, z = b.z - b.rz; z <= b.z + b.rz; z += step * 0.87, row += 1) {
      for (let x = b.x - b.rx + (row % 2) * step * 0.5 + layer * 0.17; x <= b.x + b.rx; x += step) {
        const e = Math.hypot((x - b.x) / b.rx, (z - b.z) / b.rz);
        if (e > 0.97) continue;
        const mound = -1.05 + 1.65 * Math.pow(1 - e * e, 0.8);
        balls.push({ c: [x + (rnd() - 0.5) * 0.13, mound + lift + (rnd() - 0.5) * 0.16, z + (rnd() - 0.5) * 0.13], r: 0.2, color: BALL_COLORS[Math.floor(rnd() * BALL_COLORS.length)] });
      }
    }
  }
  return balls;
})();

export const LOGO_AT = [0.2, 1.5, 2.2];
export const footerLogo = logo.map(o => ({ ...o, c: [o.c[0] * 0.8 + LOGO_AT[0], o.c[1] * 0.8 + LOGO_AT[1], o.c[2] * 0.8 + LOGO_AT[2]], p: o.p.map(v => v * 0.8), bound: o.bound * 0.8, gloss: 0.18, grain: 0.14, wobble: 0.12 }));

// Viên bi đỏ lăn trên máng rồi rơi xuống hồ ở đây; sóng lan qua từng vòng bi
export const RINGS = 7;
export const SPLASH_AT = [-3.2, 0.1, 2.2];
export const runner = sphere([slidePath[0][0], slidePath[0][1] + 0.36, slidePath[0][2]], 0.3, '#ee4350', { gloss: 0.35 });

// ---------- Đầu trang: đồng cỏ phẳng cho các vật thể, đồi và cây phía sau ----------
export const heroTerrain = {
  color: MEADOW,
  drop: { from: -9, to: -27, depth: 8 },
  front: { z: 3.6, color: DEEP },
  hills: [
    { x: -17, z: -9, rx: 10, rz: 6, h: 4.2, color: HILL },
    { x: 18, z: -10, rx: 11, rz: 6, h: 4.6, color: HILL },
    { x: -6, z: -16, rx: 9, rz: 5, h: 4, color: FAR },
    { x: 8, z: -18, rx: 10, rz: 5, h: 3.6, color: FAR },
    { x: -33, z: -13, rx: 11, rz: 7, h: 5, color: FAR },
    { x: 34, z: -14, rx: 11, rz: 7, h: 5, color: FAR },
  ],
};
export const heroCamera = { size: [2560, 480], eye: [0, 10.1, 38.4], target: [0, 3.2, -0.6], fov: 14.6 };
export const heroTrees = (() => {
  const T = heroTerrain;
  const spots = [
    [-12.6, -3, 1.5, 0], [-11, -3.8, 1.05, 1], [-14.6, -4.5, 1.1, 1], [-9.6, -9, 0.8, 0, TREE_FAR], [-8.7, -9.4, 0.65, 1, TREE_FAR],
    [12.2, -3.2, 1.55, 1], [13.9, -2.4, 1.15, 0], [10.6, -5.5, 0.95, 0], [9, -10, 0.7, 1, TREE_FAR], [8.1, -10.4, 0.55, 0, TREE_FAR],
    [-17.5, -8, 1, 0], [-19, -7, 0.8, 1], [18, -8.5, 1.1, 0], [19.4, -8, 0.85, 1],
    [-24, -6, 1.3, 1], [-26, -5, 1, 0], [24, -5.5, 1.25, 0], [26.2, -6, 0.95, 1], [-4.6, -13, 0.6, 1, TREE_FAR], [4.2, -14.5, 0.6, 0, TREE_FAR],
  ];
  return spots.flatMap(([x, z, s, kind, color]) => tree(T, x, z, s, kind, color));
})();
export const heroLoose = [[-9.4, 1.2, 0.42, '#f08a3c'], [-8.5, 2.3, 0.3, '#2f8fd8'], [9.6, 1.6, 0.38, '#f5c933']].map(([x, z, r, color]) => sphere([x, height(x, z, heroTerrain) + r, z], r, color, { gloss: 0.3 }));
