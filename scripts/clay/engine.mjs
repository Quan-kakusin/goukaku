// Bộ dựng hình đất sét 3D nhỏ (ray marching) cho lumj: khối bo tròn, ánh sáng mềm, bóng đổ, vân đất sét.
// Không cần thư viện ngoài. Chạy song song bằng worker_threads, xuất PNG RGBA.

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { deflateSync } from 'node:zlib';
import { cpus } from 'node:os';

// ---------- Khối cơ bản ----------
export const lin = hex => [1, 3, 5].map(i => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2));
function matrix([rx = 0, ry = 0, rz = 0] = []) {
  const [a, b, c] = [rx, ry, rz].map(d => (d * Math.PI) / 180);
  const [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)];
  // R = Rz * Ry * Rx; lưu dạng chuyển vị để đưa điểm về hệ của khối
  return [cc * cb, sc * cb, -sb, cc * sb * sa - sc * ca, sc * sb * sa + cc * ca, cb * sa, cc * sb * ca + sc * sa, sc * sb * ca - cc * sa, cb * ca];
}
const prim = (type, c, p, color, bound, rot, extra = {}) => ({ type, c, p, color: lin(color), bound, m: rot ? matrix(rot) : null, ...extra });

export const sphere = (c, r, color, extra) => prim(0, c, [r], color, r, null, extra);
export const box = (c, [w, h, d], r, color, rot, extra) => prim(1, c, [w / 2, h / 2, d / 2, r], color, Math.hypot(w, h, d) / 2, rot, extra);
export function capsule(a, b, r, color, extra) {
  const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const h = [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2, (b[2] - a[2]) / 2];
  return prim(2, c, [h[0], h[1], h[2], r], color, Math.hypot(...h) + r, null, extra);
}
export const torus = (c, R, r, color, rot, extra) => prim(3, c, [R, r], color, R + r, rot, extra);
export const cylinder = (c, r, h, round, color, rot, extra) => prim(4, c, [r, h / 2, round], color, Math.hypot(r, h / 2), rot, extra);
export const cone = (c, r1, r2, h, round, color, rot, extra) => prim(5, c, [r1, r2, h / 2, round], color, Math.hypot(Math.max(r1, r2), h / 2), rot, extra);
export const ellipsoid = (c, [a, b, d], color, rot, extra) => prim(6, c, [a, b, d], color, Math.max(a, b, d), rot, extra);
// Nét "đất sét lăn": nối các điểm bằng khối con nhộng
export const stroke = (points, r, color, extra) => points.slice(1).map((p, i) => capsule(points[i], p, r, color, extra));

export function sd(o, x, y, z) {
  const q = o.p;
  switch (o.type) {
    case 0:
      return Math.hypot(x, y, z) - q[0];
    case 1: {
      const r = q[3];
      const a = Math.abs(x) - q[0] + r, b = Math.abs(y) - q[1] + r, c = Math.abs(z) - q[2] + r;
      return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(Math.max(a, b, c), 0) - r;
    }
    case 2: {
      const [hx, hy, hz, r] = q;
      const px = x + hx, py = y + hy, pz = z + hz, bx = 2 * hx, by = 2 * hy, bz = 2 * hz;
      const t = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1)));
      return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - r;
    }
    case 3:
      return Math.hypot(Math.hypot(x, y) - q[0], z) - q[1];
    case 4: {
      const [r, h, rd] = q;
      const a = Math.hypot(x, z) - r + rd, b = Math.abs(y) - h + rd;
      return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - rd;
    }
    case 5: {
      const [r1, r2, h0, rd] = q;
      const h = h0 - rd, a = r1 - rd, b = r2 - rd;
      const qx = Math.hypot(x, z), qy = y;
      const cax = qx - Math.min(qx, qy < 0 ? a : b), cay = Math.abs(qy) - h;
      const k2x = b - a, k2y = 2 * h;
      const t = Math.max(0, Math.min(1, ((b - qx) * k2x + (h - qy) * k2y) / (k2x * k2x + k2y * k2y)));
      const cbx = qx - b + k2x * t, cby = qy - h + k2y * t;
      const s = cbx < 0 && cay < 0 ? -1 : 1;
      return s * Math.sqrt(Math.min(cax * cax + cay * cay, cbx * cbx + cby * cby)) - rd;
    }
    default: {
      const k0 = Math.hypot(x / q[0], y / q[1], z / q[2]);
      const k1 = Math.hypot(x / (q[0] * q[0]), y / (q[1] * q[1]), z / (q[2] * q[2]));
      return k1 ? (k0 * (k0 - 1)) / k1 : -Math.min(q[0], q[1], q[2]);
    }
  }
}

// ---------- Nhiễu cho vân đất sét ----------
function hash(i, j, k) {
  let n = (i * 374761393 + j * 668265263 + k * 1442695041) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
export function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  const f = t => t * t * (3 - 2 * t);
  const u = f(x - i), v = f(y - j), w = f(z - k);
  const mix = (a, b, t) => a + (b - a) * t;
  return mix(
    mix(mix(hash(i, j, k), hash(i + 1, j, k), u), mix(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v),
    mix(mix(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), mix(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v),
    w,
  );
}

// ---------- Dựng một dải hàng ảnh ----------
function renderRows(job, y0, y1) {
  const { prims, cam, rect, ss, floor, wall, sky, light = [-0.45, 0.75, 0.5], grain = 1 } = job;
  const [W, H] = cam.size;
  const unit = cam.span / H;
  const pitch = ((cam.pitch ?? 14) * Math.PI) / 180;
  const yaw = ((cam.yaw ?? 0) * Math.PI) / 180;
  const fwd = [-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
  const right = [Math.cos(yaw), 0, -Math.sin(yaw)];
  const up = [right[1] * fwd[2] - right[2] * fwd[1], right[2] * fwd[0] - right[0] * fwd[2], right[0] * fwd[1] - right[1] * fwd[0]];
  const ll = Math.hypot(...light);
  const L = light.map(v => v / ll);
  let hit = -1;

  const map = (x, y, z) => {
    let best = 1e9;
    for (let i = 0; i < prims.length; i += 1) {
      const o = prims[i];
      let dx = x - o.c[0], dy = y - o.c[1], dz = z - o.c[2];
      if (Math.sqrt(dx * dx + dy * dy + dz * dz) - o.bound >= best) continue;
      const m = o.m;
      if (m) [dx, dy, dz] = [m[0] * dx + m[1] * dy + m[2] * dz, m[3] * dx + m[4] * dy + m[5] * dz, m[6] * dx + m[7] * dy + m[8] * dz];
      const d = sd(o, dx, dy, dz);
      if (d < best) {
        best = d;
        hit = i;
      }
    }
    return best;
  };
  const shadow = (x, y, z) => {
    let res = 1, t = 0.06;
    for (let i = 0; i < 40 && t < 14; i += 1) {
      const h = map(x + L[0] * t, y + L[1] * t, z + L[2] * t);
      if (h < 0.002) return 0;
      res = Math.min(res, (6 * h) / t);
      t += Math.max(0.05, Math.min(h, 0.7));
    }
    return Math.max(0, Math.min(1, res));
  };
  const occlusion = (x, y, z, n, floorY) => {
    let occ = 0, w = 1;
    for (let i = 1; i <= 5; i += 1) {
      const h = 0.11 * i;
      const px = x + n[0] * h, py = y + n[1] * h, pz = z + n[2] * h;
      let d = map(px, py, pz);
      if (floorY !== undefined) d = Math.min(d, py - floorY);
      occ += Math.max(0, h - d) * w;
      w *= 0.75;
    }
    return Math.max(0, 1 - 1.15 * occ);
  };
  const shade = (albedo, n, x, y, z, sh, ao, gloss) => {
    const ndl = n[0] * L[0] + n[1] * L[1] + n[2] * L[2];
    const diffuse = Math.max(0, (ndl + 0.3) / 1.3) * (0.35 + 0.65 * sh);
    const hemi = 0.5 + 0.5 * n[1];
    const hx = L[0] - fwd[0], hy = L[1] - fwd[1], hz = L[2] - fwd[2];
    const hl = Math.hypot(hx, hy, hz);
    const spec = Math.pow(Math.max(0, (n[0] * hx + n[1] * hy + n[2] * hz) / hl), 28) * gloss * sh;
    const rim = Math.pow(1 - Math.max(0, -(n[0] * fwd[0] + n[1] * fwd[1] + n[2] * fwd[2])), 3) * 0.12;
    const speck = 1 + (noise(x * 22, y * 22, z * 22) - 0.5) * 0.16 * grain;
    return [0, 1, 2].map(c => {
      const amb = ([0.36, 0.34, 0.32][c] * (1 - hemi) + [0.44, 0.5, 0.6][c] * hemi) * ao;
      return albedo[c] * speck * (diffuse * [1.12, 1.07, 0.98][c] * (0.55 + 0.45 * ao) + amb + rim) + spec;
    });
  };

  const rw = rect[2];
  const out = new Uint8Array(rw * (y1 - y0) * 4);
  for (let py = y0; py < y1; py += 1) {
    for (let px = 0; px < rw; px += 1) {
      let R = 0, G = 0, B = 0, A = 0;
      for (let sy = 0; sy < ss; sy += 1) {
        for (let sx = 0; sx < ss; sx += 1) {
          const u = (rect[0] + px + (sx + 0.5) / ss - W / 2) * unit;
          const v = (H / 2 - (rect[1] + py + (sy + 0.5) / ss)) * unit;
          const ox = cam.target[0] - fwd[0] * 60 + right[0] * u + up[0] * v;
          const oy = cam.target[1] - fwd[1] * 60 + right[1] * u + up[1] * v;
          const oz = cam.target[2] - fwd[2] * 60 + right[2] * u + up[2] * v;
          // mặt sàn và tường phía sau (nếu có)
          let tFloor = 1e9, tWall = 1e9;
          if (floor && fwd[1] < 0) tFloor = (floor.y - oy) / fwd[1];
          if (wall && fwd[2] < 0) tWall = (wall.z - oz) / fwd[2];
          const tPlane = Math.min(tFloor, tWall);
          let t = 20, found = false, last = 1;
          for (let i = 0; i < 150 && t < Math.min(120, tPlane); i += 1) {
            const d = map(ox + fwd[0] * t, oy + fwd[1] * t, oz + fwd[2] * t);
            last = d;
            if (d < 0.0025) {
              found = true;
              break;
            }
            t += d * 0.9;
          }
          if (!found && t < Math.min(120, tPlane) && last < 0.04) found = map(ox + fwd[0] * t, oy + fwd[1] * t, oz + fwd[2] * t) < 0.05; // tia lướt qua mép
          let col = null, alpha = 1;
          if (found) {
            const x = ox + fwd[0] * t, y = oy + fwd[1] * t, z = oz + fwd[2] * t;
            const o = prims[hit];
            const e = 0.004;
            const k1 = map(x + e, y - e, z - e), k2 = map(x - e, y - e, z + e), k3 = map(x - e, y + e, z - e), k4 = map(x + e, y + e, z + e);
            let n = [k1 - k2 - k3 + k4, -k1 - k2 + k3 + k4, -k1 + k2 - k3 + k4];
            // vân tay trên đất sét
            n = n.map((c, i) => c / (Math.hypot(k1 - k2 - k3 + k4, -k1 - k2 + k3 + k4, -k1 + k2 - k3 + k4) || 1) + (noise(x * 3.1 + i * 17, y * 3.1, z * 3.1) - 0.5) * 0.11 * grain);
            const nl = Math.hypot(...n);
            n = n.map(c => c / nl);
            col = shade(o.color, n, x, y, z, shadow(x + n[0] * 0.02, y + n[1] * 0.02, z + n[2] * 0.02), occlusion(x, y, z, n, floor?.y), o.gloss ?? 0.16);
          } else if (tPlane < 1e8) {
            const x = ox + fwd[0] * tPlane, y = oy + fwd[1] * tPlane, z = oz + fwd[2] * tPlane;
            const plane = tFloor < tWall ? floor : wall;
            const n = tFloor < tWall ? [0, 1, 0] : [0, 0, 1];
            const sh = shadow(x, y + 0.01, z + 0.01);
            const ao = occlusion(x, y, z, n);
            if (plane.catcher) {
              alpha = Math.min(0.5, (1 - sh) * 0.28 + (1 - ao) * 0.55);
              col = [0.02, 0.015, 0.008];
            } else {
              const speck = 1 + (noise(x * 26, y * 26, z * 26) - 0.5) * 0.2;
              const k = (0.62 + 0.38 * sh) * (0.5 + 0.5 * ao) * speck;
              col = lin(plane.color).map(c => c * k);
            }
          } else if (sky) {
            const k = Math.max(0, Math.min(1, (rect[1] + py) / (H * (sky.stop ?? 0.7))));
            const a = lin(sky.top), b = lin(sky.bottom);
            col = [0, 1, 2].map(c => a[c] + (b[c] - a[c]) * k);
          } else {
            alpha = 0;
            col = [0, 0, 0];
          }
          R += Math.min(1, col[0]) * alpha;
          G += Math.min(1, col[1]) * alpha;
          B += Math.min(1, col[2]) * alpha;
          A += alpha;
        }
      }
      const i = ((py - y0) * rw + px) * 4;
      if (A > 0) {
        out[i] = Math.round(255 * Math.pow(R / A, 1 / 2.2));
        out[i + 1] = Math.round(255 * Math.pow(G / A, 1 / 2.2));
        out[i + 2] = Math.round(255 * Math.pow(B / A, 1 / 2.2));
        out[i + 3] = Math.round((255 * A) / (ss * ss));
      }
    }
  }
  return out;
}

if (!isMainThread && workerData?.kind !== 'land') {
  parentPort.on('message', ([y0, y1]) => {
    const data = renderRows(workerData, y0, y1);
    parentPort.postMessage({ y0, data }, [data.buffer]);
  });
}

// Toạ độ ảnh (px) của một điểm trong không gian
export function project(point, cam) {
  const [W, H] = cam.size;
  const unit = cam.span / H;
  const pitch = ((cam.pitch ?? 14) * Math.PI) / 180;
  const yaw = ((cam.yaw ?? 0) * Math.PI) / 180;
  const d = point.map((v, i) => v - cam.target[i]);
  const u = d[0] * Math.cos(yaw) - d[2] * Math.sin(yaw);
  const v = -d[0] * Math.sin(yaw) * Math.sin(pitch) + d[1] * Math.cos(pitch) - d[2] * Math.cos(yaw) * Math.sin(pitch);
  return [W / 2 + u / unit, H / 2 - v / unit];
}

// Vùng ảnh (px) bao quanh các khối, để mỗi vật thể thành một lớp riêng
export function bounds(prims, cam, pad = 0.5) {
  const [W, H] = cam.size;
  const unit = cam.span / H;
  const box2 = [1e9, 1e9, -1e9, -1e9];
  for (const o of prims) {
    const [u, v] = project(o.c, cam);
    const r = (o.bound + pad) / unit;
    box2[0] = Math.min(box2[0], u - r);
    box2[1] = Math.min(box2[1], v - r);
    box2[2] = Math.max(box2[2], u + r);
    box2[3] = Math.max(box2[3], v + r);
  }
  const x = Math.max(0, Math.floor(box2[0])), y = Math.max(0, Math.floor(box2[1]));
  return [x, y, Math.min(W, Math.ceil(box2[2])) - x, Math.min(H, Math.ceil(box2[3])) - y];
}

export async function render(scene) {
  const job = { ss: 2, ...scene, prims: scene.prims.flat(Infinity), rect: scene.rect ?? [0, 0, ...scene.cam.size] };
  const [, , w, h] = job.rect;
  const out = new Uint8Array(w * h * 4);
  const queue = [];
  for (let y = 0; y < h; y += 8) queue.push([y, Math.min(h, y + 8)]);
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

// ---------- PNG ----------
const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc = buf => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4), sum = Buffer.alloc(4), body = Buffer.concat([Buffer.from(type), data]);
  len.writeUInt32BE(data.length);
  sum.writeUInt32BE(crc(body));
  return Buffer.concat([len, body, sum]);
};
export function png({ width, height, data }) {
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head.set([8, 6, 0, 0, 0], 8);
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) raw.set(data.subarray(y * width * 4, (y + 1) * width * 4), y * (width * 4 + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
