// Cửa chặn chạy ở server: máy đã mở khoá thì dùng bản đầy đủ, còn lại nhận bản khách ở /_guest/ (ít dữ liệu, không đề thi).
// Khách không tải được file nào của bản đầy đủ. Mật khẩu nằm ở biến môi trường, không nằm trong repo.
import { unlockPage } from './pages.js';

export const COOKIE = 'lumj_gate';
export const UNLOCK = '/mo'; // trang nhập mật khẩu; bản khách mở nó khi bấm hai lần vào cái cây
export const LOCK = '/khoa'; // khoá lại máy đang dùng; bản đầy đủ mở nó khi bấm hai lần vào cái cây
const YEAR = 60 * 60 * 24 * 365;
const WRONG_DELAY_MS = 1000;

// Thứ khách được tải: bản khách và hình vẽ. Tên file chỉ gồm chữ, số, gạch, chấm đơn nên không lách bằng .. hay %2f được.
const GUEST_FILES = /^\/(?:(?:_guest|art|icons)\/(?:[\w-]+\/)*[\w-]+(?:\.[\w-]+)+|logo\.png)$/;

const bytes = text => new TextEncoder().encode(text);

// Cookie là chữ ký tạo từ mật khẩu: không đoán ra được, và đổi mật khẩu thì mọi máy phải mở khoá lại
export async function tokenOf(password) {
  const key = await crypto.subtle.importKey('raw', bytes(password), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signed = await crypto.subtle.sign('HMAC', key, bytes('lumj-owner-v1'));
  return Array.from(new Uint8Array(signed), b => b.toString(16).padStart(2, '0')).join('');
}

// So sánh không dừng sớm, để thời gian trả lời không lộ đúng tới đâu
export function same(a, b) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

const cookieOf = request => request.headers.get('cookie')?.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]*)`))?.[1] ?? '';

const SAFE = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff' };
const html = (body, status = 200) => new Response(body, { status, headers: { ...SAFE, 'content-type': 'text/html; charset=utf-8' } });
const goHome = cookie => new Response(null, { status: 303, headers: { ...SAFE, location: '/', 'set-cookie': cookie } });
const cookie = (value, age) => `${COOKIE}=${value}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`;

// pass() cho yêu cầu đi tiếp tới file thật, rewrite(url) trả file khác mà giữ nguyên địa chỉ
export async function gate(request, password, pass, rewrite, wait = ms => new Promise(r => setTimeout(r, ms))) {
  const { pathname } = new URL(request.url);

  if (pathname === LOCK) return goHome(cookie('', 0));

  if (pathname === UNLOCK) {
    if (!password) return html(unlockPage('Chưa cài mật khẩu trên server.'), 503);
    if (request.method !== 'POST') return html(unlockPage());
    const typed = (await request.formData().catch(() => null))?.get('password');
    const token = await tokenOf(password);
    if (typeof typed === 'string' && typed && same(await tokenOf(typed), token)) return goHome(cookie(token, YEAR));
    await wait(WRONG_DELAY_MS);
    return html(unlockPage('Sai mật khẩu.'), 401);
  }

  // Không có mật khẩu thì coi như ai cũng là khách: thà khoá nhầm còn hơn mở toang
  if (password && same(cookieOf(request), await tokenOf(password))) return pass();

  if (pathname === '/' || pathname === '/index.html') return rewrite(new URL('/_guest/index.html', request.url));
  if (GUEST_FILES.test(pathname)) return pass();
  return new Response('Không tìm thấy', { status: 404, headers: { ...SAFE, 'content-type': 'text/plain; charset=utf-8' } });
}
