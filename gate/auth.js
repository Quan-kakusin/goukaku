// Phần tính toán của đăng nhập: băm mật khẩu, ký cookie phiên, kiểm tên đăng nhập. Hàm thuần (WebCrypto), chạy được
// cả trên Vercel (middleware) lẫn Node (test). Không chạm mạng; kho tài khoản nằm ở store.js.

const enc = new TextEncoder();
const hex = buf => Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
const unhex = s => new Uint8Array(s.match(/../g).map(b => parseInt(b, 16)));

// So sánh không dừng sớm, để thời gian trả lời không lộ đúng tới đâu
export function same(a, b) {
  const x = String(a);
  const y = String(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < x.length; i += 1) diff |= x.charCodeAt(i) ^ (y.charCodeAt(i) || 0);
  return diff === 0;
}

// ---- Tên đăng nhập và mật khẩu ----
export const NAME_RULE = '3–20 ký tự: chữ thường không dấu, số, dấu chấm, gạch dưới, gạch ngang';
export const PASSWORD_MIN = 6;
export const cleanName = name => String(name ?? '').trim().toLowerCase();
export const validName = name => /^[a-z0-9._-]{3,20}$/.test(name);

// PBKDF2-SHA256, muối ngẫu nhiên riêng từng tài khoản. Kho chỉ giữ { salt, hash, iter }, không bao giờ giữ mật khẩu.
const ITER = 100000;
async function derive(password, salt, iter) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, key, 256));
}
export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return { salt: hex(salt), hash: await derive(password, salt, ITER), iter: ITER };
}
// record rỗng (tên chưa có) vẫn băm một lần cho tốn thời gian như thật, để không dò được tên nào đã đăng ký
export async function checkPassword(password, record) {
  const salt = record ? unhex(record.salt) : new Uint8Array(16);
  const hash = await derive(String(password), salt, record?.iter ?? ITER);
  return Boolean(record) && same(hash, record.hash);
}

// ---- Cookie phiên: tên.vai.hạn.chữ ký (HMAC). Không có bí mật thì không giả được; đổi bí mật thì mọi phiên hết hạn. ----
export const OWNER = 'owner';
export const MEMBER = 'member';
const b64 = s => btoa(String.fromCharCode(...enc.encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));

async function sign(secret, text) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(text)));
}
export async function makeSession(secret, name, role, days, now = Date.now()) {
  const body = `${b64(name)}.${role}.${Math.floor(now / 1000) + days * 86400}`;
  return `${body}.${await sign(secret, body)}`;
}
// Trả về { name, role } nếu cookie đúng chữ ký và còn hạn, ngược lại null
export async function readSession(secret, token, now = Date.now()) {
  const parts = String(token ?? '').split('.');
  if (!secret || parts.length !== 4) return null;
  const [name64, role, exp, sig] = parts;
  if (![OWNER, MEMBER].includes(role) || !/^\d+$/.test(exp) || Number(exp) * 1000 < now) return null;
  if (!same(sig, await sign(secret, `${name64}.${role}.${exp}`))) return null;
  try {
    return { name: unb64(name64), role };
  } catch {
    return null;
  }
}
