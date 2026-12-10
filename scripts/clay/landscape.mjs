// Bộ dựng cảnh ngoài trời: máy quay phối cảnh, địa hình đồi trũng, bề mặt nhám như phủ nỉ,
// hàng nghìn viên bi (giải tích) và vật thể đất sét (SDF), có bóng đổ mềm và bóng kẽ.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { cpus } from 'node:os';
import { sd, lin, noise } from './engine.mjs';

const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

// ---------- Địa hình: mặt đồng, đồi, hồ trũng, mép trước ---------- (chỉ dùng dữ liệu để gửi được sang worker)
export function height(x, z, T) {
  let y = 0;
  if (T.drop) y -= T.drop.depth * smooth(T.drop.from, T.drop.to, z);
  for (const h of T.hills ?? []) {
    const q = ((x - h.x) / h.rx) ** 2 + ((z - h.z) / h.rz) ** 2;
    if (q < 6) y += h.h * Math.exp(-q * Math.sqrt(q));
  }
  if (T.basin) {
    const b = T.basin;
    const e = Math.hypot((x - b.x) / b.rx, (z - b.z) / b.rz);
    y -= b.d * smooth(1.14, 0.82, e);
    y += (b.lip ?? 0) * Math.exp(-(((e - 1.17) / 0.1) ** 2));
  }
  return y;
}
function groundColor(x, z, T, C) {
  const c = [...C.base];
  const blend = (to, w) => {
    for (let i = 0; i < 3; i += 1) c[i] += (to[i] - c[i]) * w;
  };
  (T.hills ?? []).forEach((h, i) => {
    if (!C.hills[i]) return;
    const q = ((x - h.x) / h.rx) ** 2 + ((z - h.z) / h.rz) ** 2;
    blend(C.hills[i], smooth(0.1, 0.22, Math.exp(-q * Math.sqrt(q))));
  });
  if (T.basin) {
    const b = T.basin;
    blend(C.basin, smooth(1.27, 1.2, Math.hypot((x - b.x) / b.rx, (z - b.z) / b.rz)));
  }
  if (T.front) blend(C.front, smooth(T.front.z - 0.5, T.front.z + 0.5, z + Math.sin(x * 0.22) * 0.8));
  return c;
}

// ---------- Máy quay ----------
function basis(cam) {
  const [W, H] = cam.size;
  const fwd = unit(sub(cam.target, cam.eye));
  const right = unit(cross(fwd, [0, 1, 0]));
  const up = cross(right, fwd);
  return { W, H, fwd, right, up, f: H / 2 / Math.tan((cam.fov * Math.PI) / 360) };
}
// [x, y, độ sâu] của một điểm trên ảnh
export function projectLand(point, cam) {
  const { W, H, fwd, right, up, f } = basis(cam);
  const d = sub(point, cam.eye);
  const z = dot(d, fwd);
  return [W / 2 + (dot(d, right) / z) * f, H / 2 - (dot(d, up) / z) * f, z];
}
export function boundsLand(prims, cam, pad = 0.2) {
  const [W, H] = cam.size;
  const { f } = basis(cam);
  const box = [1e9, 1e9, -1e9, -1e9];
  for (const o of prims) {
    const [u, v, z] = projectLand(o.c, cam);
    const r = (((o.bound ?? o.r) + pad) * f) / z;
    box[0] = Math.min(box[0], u - r);
    box[1] = Math.min(box[1], v - r);
    box[2] = Math.max(box[2], u + r);
    box[3] = Math.max(box[3], v + r);
  }
  const x = Math.max(0, Math.floor(box[0])), y = Math.max(0, Math.floor(box[1]));
  return [x, y, Math.min(W, Math.ceil(box[2])) - x, Math.min(H, Math.ceil(box[3])) - y];
}

// ---------- Dựng ảnh ----------
function cell(i, j, k) {
  let n = (i * 374761393 + j * 668265263 + k * 1442695041) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function prepare(job) {
  const view = basis(job.cam);
  const L = unit(job.light ?? [-0.55, 0.7, 0.45]);
  const A = unit(cross(L, [0, 0, 1]));
  const B = cross(L, A);
  const items = [
    ...(job.prims ?? []).map(o => ({ o, ball: false, c: o.c, r: o.bound })),
    ...(job.balls ?? []).map(o => ({ o: { ...o, color: lin(o.color) }, ball: true, c: o.c, r: o.r })),
  ];
  const screen = new Map(), lightGrid = new Map(), near = new Map();
  const put = (map, x0, x1, y0, y1, id) => {
    for (let x = x0; x <= x1; x += 1) for (let y = y0; y <= y1; y += 1) {
      const key = x * 100003 + y;
      const list = map.get(key);
      if (list) list.push(id);
      else map.set(key, [id]);
    }
  };
  items.forEach((it, id) => {
    const [u, v, z] = projectLand(it.c, job.cam);
    const pr = (it.r * view.f) / Math.max(1, z - it.r) + 2;
    if (z > 0 && !it.o.ghost && it.o.draw !== false) put(screen, Math.floor((u - pr) / 24), Math.floor((u + pr) / 24), Math.floor((v - pr) / 24), Math.floor((v + pr) / 24), id);
    const a = dot(it.c, A), b = dot(it.c, B), r = it.r + 0.15;
    put(lightGrid, Math.floor(a - r), Math.floor(a + r), Math.floor(b - r), Math.floor(b + r), id);
    const m = it.r + 0.6;
    put(near, Math.floor(it.c[0] - m), Math.floor(it.c[0] + m), Math.floor(it.c[2] - m), Math.floor(it.c[2] + m), id);
  });
  const T = job.terrain;
  const colors = T && {
    base: lin(T.color), basin: lin(T.basin?.color ?? T.color), front: lin(T.front?.color ?? T.color),
    hills: (T.hills ?? []).map(h => (h.color ? lin(h.color) : null)),
  };
  const sky = job.sky ? lin(job.sky) : null;
  return { view, L, A, B, items, screen, lightGrid, near, T, colors, sky, haze: job.haze ? lin(job.haze) : sky };
}

const local = (o, x, y, z) => {
  const dx = x - o.c[0], dy = y - o.c[1], dz = z - o.c[2];
  const m = o.m;
  if (!m) return sd(o, dx, dy, dz);
  return sd(o, m[0] * dx + m[1] * dy + m[2] * dz, m[3] * dx + m[4] * dy + m[5] * dz, m[6] * dx + m[7] * dy + m[8] * dz);
};

function renderRows(job, S, y0, y1) {
  const { view, L, A, B, items, screen, lightGrid, near, T, colors, sky, haze } = S;
  const { W, H, fwd, right, up, f } = view;
  const ss = job.ss ?? 2;
  const eye = job.cam.eye;

  const shadow = (px, py, pz) => {
    let res = 1;
    const list = lightGrid.get(Math.floor(px * A[0] + py * A[1] + pz * A[2]) * 100003 + Math.floor(px * B[0] + py * B[1] + pz * B[2]));
    if (list) {
      for (const id of list) {
        const it = items[id];
        const ox = it.c[0] - px, oy = it.c[1] - py, oz = it.c[2] - pz;
        const tc = ox * L[0] + oy * L[1] + oz * L[2];
        if (tc + it.r < 0.05) continue;
        const miss = Math.sqrt(Math.max(0, ox * ox + oy * oy + oz * oz - tc * tc));
        if (miss > it.r + 0.35) continue;
        if (it.ball) {
          if (tc > 0.04) res = Math.min(res, clamp01((miss - it.r) / (tc * 0.22) + 0.55));
        } else {
          for (let t = Math.max(0.06, tc - it.r), i = 0; i < 24 && t < tc + it.r; i += 1) {
            const d = local(it.o, px + L[0] * t, py + L[1] * t, pz + L[2] * t);
            res = Math.min(res, clamp01((6 * d) / t));
            if (d < 0.003) break;
            t += Math.max(0.05, d);
          }
        }
        if (res < 0.02) return 0;
      }
    }
    if (T) {
      for (let t = 0.2, i = 0; i < 22 && t < 14; i += 1) {
        const x = px + L[0] * t, z = pz + L[2] * t;
        const gap = py + L[1] * t - height(x, z, T);
        res = Math.min(res, clamp01((5 * gap) / t + 0.05));
        if (res < 0.02) return 0;
        t += Math.max(0.2, gap * 0.8);
      }
    }
    return res;
  };

  const occlusion = (px, py, pz, n, self) => {
    let occ = 0;
    if (T) {
      for (const h of [0.25, 0.7]) {
        const gap = py + n[1] * h - height(px + n[0] * h, pz + n[2] * h, T);
        occ += Math.max(0, h * 0.96 - gap) * 0.45;
      }
    }
    for (const id of near.get(Math.floor(px) * 100003 + Math.floor(pz)) ?? []) {
      if (id === self) continue;
      const it = items[id];
      const ox = it.c[0] - px, oy = it.c[1] - py, oz = it.c[2] - pz;
      const d2 = ox * ox + oy * oy + oz * oz;
      if (d2 > (it.r + 0.9) ** 2) continue;
      if (it.ball) {
        const d = Math.sqrt(d2);
        occ += Math.max(0, (n[0] * ox + n[1] * oy + n[2] * oz) / d) * Math.min(1, (it.r * it.r) / d2) * 0.7;
      } else {
        for (const h of [0.18, 0.45]) occ += Math.max(0, h - local(it.o, px + n[0] * h, py + n[1] * h, pz + n[2] * h)) * 0.55;
      }
    }
    return Math.max(0.12, 1 - occ);
  };

  const shade = (albedo, n, p, d, mat, self) => {
    const sh = shadow(p[0] + n[0] * 0.03, p[1] + n[1] * 0.03, p[2] + n[2] * 0.03);
    const ao = occlusion(p[0], p[1], p[2], n, self);
    const ndl = dot(n, L);
    const diffuse = Math.max(0, (ndl + 0.3) / 1.3) * (0.3 + 0.7 * sh);
    const hemi = 0.5 + 0.5 * n[1];
    const facing = Math.max(0, -dot(n, d));
    const sheen = Math.pow(1 - facing, 2.2) * mat.sheen * ao * (0.5 + 0.5 * sh);
    const half = unit([L[0] - d[0], L[1] - d[1], L[2] - d[2]]);
    const spec = mat.gloss ? Math.pow(Math.max(0, dot(n, half)), 22) * mat.gloss * sh : 0;
    const k = mat.freq;
    const dots = cell(Math.floor(p[0] * k), Math.floor(p[1] * k), Math.floor(p[2] * k)) - 0.5;
    const patch = noise(p[0] * 1.7, p[1] * 1.7, p[2] * 1.7) - 0.5;
    const speck = 1 + dots * mat.grain + patch * mat.grain * 0.35;
    const fleck = dots > 0.4 ? (dots - 0.4) * mat.grain * 0.22 : 0;
    return [0, 1, 2].map(c => {
      const amb = ([0.3, 0.31, 0.27][c] * (1 - hemi) + [0.52, 0.52, 0.52][c] * hemi) * ao;
      const light = diffuse * [1.04, 0.99, 0.9][c] * (0.6 + 0.4 * ao) + amb;
      return albedo[c] * speck * light + (albedo[c] * 1.6 + 0.12) * sheen + fleck * light + spec;
    });
  };

  const rect = job.rect;
  const rw = rect[2];
  const out = new Uint8Array(rw * (y1 - y0) * 4);
  for (let py = y0; py < y1; py += 1) {
    for (let px = 0; px < rw; px += 1) {
      let R = 0, G = 0, Bl = 0, Al = 0;
      for (let sy = 0; sy < ss; sy += 1) {
        for (let sx = 0; sx < ss; sx += 1) {
          const u = rect[0] + px + (sx + 0.5) / ss, v = rect[1] + py + (sy + 0.5) / ss;
          const du = u - W / 2, dv = H / 2 - v;
          const d = unit([fwd[0] * f + right[0] * du + up[0] * dv, fwd[1] * f + right[1] * du + up[1] * dv, fwd[2] * f + right[2] * du + up[2] * dv]);
          let best = 1e9, hit = -1;
          // vật thể trong ô ảnh này
          for (const id of screen.get(Math.floor(u / 24) * 100003 + Math.floor(v / 24)) ?? []) {
            const it = items[id];
            const ox = it.c[0] - eye[0], oy = it.c[1] - eye[1], oz = it.c[2] - eye[2];
            const tc = ox * d[0] + oy * d[1] + oz * d[2];
            const miss2 = ox * ox + oy * oy + oz * oz - tc * tc;
            if (miss2 > it.r * it.r * 1.04 || tc - it.r > best) continue;
            if (it.ball) {
              if (miss2 > it.r * it.r) continue;
              const t = tc - Math.sqrt(it.r * it.r - miss2);
              if (t < best) {
                best = t;
                hit = id;
              }
            } else {
              for (let t = tc - it.r - 0.02, i = 0; i < 90 && t < tc + it.r && t < best; i += 1) {
                const dist = local(it.o, eye[0] + d[0] * t, eye[1] + d[1] * t, eye[2] + d[2] * t);
                if (dist < 0.004) {
                  best = t;
                  hit = id;
                  break;
                }
                t += dist * 0.92;
              }
            }
          }
          // mặt đất
          let ground = -1;
          if (T && T.visible !== false) {
            let prev = 4;
            for (let t = 4, i = 0; i < 220 && t < Math.min(best, 110); i += 1) {
              const gap = eye[1] + d[1] * t - height(eye[0] + d[0] * t, eye[2] + d[2] * t, T);
              if (gap < 0) {
                let lo = prev, hi = t;
                for (let k = 0; k < 10; k += 1) {
                  const mid = (lo + hi) / 2;
                  if (eye[1] + d[1] * mid - height(eye[0] + d[0] * mid, eye[2] + d[2] * mid, T) < 0) hi = mid;
                  else lo = mid;
                }
                ground = hi;
                break;
              }
              prev = t;
              t += Math.max(0.06, Math.min(1.2, gap * 0.45));
            }
          }
          let col, alpha = 1, dist = 0;
          if (ground >= 0 && ground < best) {
            dist = ground;
            const p = [eye[0] + d[0] * ground, eye[1] + d[1] * ground, eye[2] + d[2] * ground];
            const e = 0.04;
            const n = unit([height(p[0] - e, p[2], T) - height(p[0] + e, p[2], T), 2 * e, height(p[0], p[2] - e, T) - height(p[0], p[2] + e, T)]);
            col = shade(groundColor(p[0], p[2], T, colors), n, p, d, { grain: T.grain ?? 0.55, freq: T.freq ?? 17, sheen: 0.2, gloss: 0 }, -1);
          } else if (hit >= 0) {
            dist = best;
            const it = items[hit];
            const p = [eye[0] + d[0] * best, eye[1] + d[1] * best, eye[2] + d[2] * best];
            let n;
            if (it.ball) n = unit(sub(p, it.c));
            else {
              const e = 0.005;
              const k1 = local(it.o, p[0] + e, p[1] - e, p[2] - e), k2 = local(it.o, p[0] - e, p[1] - e, p[2] + e);
              const k3 = local(it.o, p[0] - e, p[1] + e, p[2] - e), k4 = local(it.o, p[0] + e, p[1] + e, p[2] + e);
              n = unit([k1 - k2 - k3 + k4, -k1 - k2 + k3 + k4, -k1 + k2 - k3 + k4]);
              const wobble = (it.o.wobble ?? 0.07);
              n = unit(n.map((c, i) => c + (noise(p[0] * 3 + i * 17, p[1] * 3, p[2] * 3) - 0.5) * wobble));
            }
            if (it.o.mask) {
              col = [0, 0, 0];
              alpha = 0;
            } else if (it.o.flat) col = it.o.color;
            else col = shade(it.o.color, n, p, d, { grain: it.o.grain ?? (it.ball ? 0.06 : 0.12), freq: it.o.freq ?? 20, sheen: it.o.sheen ?? 0.05, gloss: it.o.gloss ?? (it.ball ? 0.22 : 0.12) }, hit);
          } else if (sky) {
            col = sky;
          } else {
            col = [0, 0, 0];
            alpha = 0;
          }
          if (alpha && dist && haze && job.fog) {
            const w = smooth(job.fog[0], job.fog[1], dist) * job.fog[2];
            col = col.map((c, i) => c + (haze[i] - c) * w);
          }
          R += Math.min(1, col[0]) * alpha;
          G += Math.min(1, col[1]) * alpha;
          Bl += Math.min(1, col[2]) * alpha;
          Al += alpha;
        }
      }
      const i = ((py - y0) * rw + px) * 4;
      if (Al > 0) {
        out[i] = Math.round(255 * Math.pow(R / Al, 1 / 2.2));
        out[i + 1] = Math.round(255 * Math.pow(G / Al, 1 / 2.2));
        out[i + 2] = Math.round(255 * Math.pow(Bl / Al, 1 / 2.2));
        out[i + 3] = Math.round((255 * Al) / (ss * ss));
      }
    }
  }
  return out;
}

if (!isMainThread && workerData?.kind === 'land') {
  const scene = prepare(workerData);
  parentPort.on('message', ([y0, y1]) => {
    const data = renderRows(workerData, scene, y0, y1);
    parentPort.postMessage({ y0, data }, [data.buffer]);
  });
}

export async function renderLand(scene) {
  const job = { ...scene, kind: 'land', prims: (scene.prims ?? []).flat(Infinity), balls: (scene.balls ?? []).flat(Infinity), rect: scene.rect ?? [0, 0, ...scene.cam.size] };
  const [, , w, h] = job.rect;
  const out = new Uint8Array(w * h * 4);
  const queue = [];
  for (let y = 0; y < h; y += 6) queue.push([y, Math.min(h, y + 6)]);
  const n = Math.max(1, Math.min(cpus().length - 1, queue.length));
  await Promise.all(
    Array.from({ length: n }, () => new Promise((resolve, reject) => {
      const worker = new Worker(new URL(import.meta.url), { workerData: job });
      const next = () => (queue.length ? worker.postMessage(queue.shift()) : worker.terminate().then(resolve));
      worker.on('message', ({ y0, data }) => {
        out.set(data, y0 * w * 4);
        next();
      });
      worker.on('error', reject);
      next();
    })),
  );
  return { width: w, height: h, data: out, rect: job.rect };
}
