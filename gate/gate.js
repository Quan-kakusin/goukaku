// Cửa chặn chạy ở server trước mọi yêu cầu: đăng nhập, đăng ký, đăng xuất, và ai được tải gì.
//   Chưa đăng nhập   → chỉ thấy trang đăng nhập / đăng ký (mở trang nào của app cũng được chuyển sang đăng nhập).
//   Đã đăng nhập     → trang chọn ngôn ngữ (/), app tiếng Nhật (/nihongo/) và app TOEIC (/toeic/), như nhau cho mọi tài khoản.
//   Đề TOEIC         → chỉ tài khoản chủ (OWNER_USERNAME, OWNER_PASSWORD ở biến môi trường) tải được /_toeic/...:
//                      đề có bản quyền nằm ở kho Vercel Blob riêng tư (toeic-files.js), không ở repo hay bản build.
// Tài khoản đăng ký nằm ở kho Redis (store.js). Không có mật khẩu nào nằm trong repo.
import { LOGIN, REGISTER, LOGOUT, authPage } from './pages.js';
import { OWNER, MEMBER, NAME_RULE, PASSWORD_MIN, cleanName, validName, hashPassword, checkPassword, makeSession, readSession, same } from './auth.js';
import { storeFromEnv, FAIL_LIMIT } from './store.js';
import { TOEIC_PREFIX, TOEIC_FILE, blobFiles } from './toeic-files.js';

export { LOGIN, REGISTER, LOGOUT };
export const COOKIE = 'lumj_session'; // phiên đăng nhập, chỉ server đọc
export const NAME_COOKIE = 'lumj_name'; // tên để trang chọn ngôn ngữ chào và hiện "Đăng xuất"; quyền chỉ nằm ở COOKIE
const DAYS = 180;
const WRONG_DELAY_MS = 1000;

// Trang của app: chưa đăng nhập thì chuyển sang đăng nhập thay vì báo không tìm thấy
const PAGES = /^\/(?:index\.html|(?:nihongo|toeic)(?:\/|\/index\.html)?)?$/;
const APP_DIR = /^\/(nihongo|toeic)$/;
// Trang mở tiếp sau khi đăng nhập: chỉ nhận trang của app (không cho chuyển ra trang ngoài)
const nextPage = value => (typeof value === 'string' && PAGES.test(value) && value !== '/index.html' ? value : '');
const loginFor = pathname => {
  const next = nextPage(APP_DIR.test(pathname) ? `${pathname}/` : pathname);
  return next && next !== '/' ? `${LOGIN}?next=${encodeURIComponent(next)}` : LOGIN;
};
// File trang đăng nhập cần: logo, font, đồi cỏ làm nền. Tên file chỉ gồm chữ, số, gạch nên không lách bằng .. hay %2f được.
const PUBLIC_FILES = /^\/(?:logo\.png|fonts\/[\w-]+\.woff2|art\/hills\.webp)$/;

// Bí mật ký cookie: SESSION_SECRET nếu có, không thì ghép từ mật khẩu chủ và khoá Redis (đều chỉ server biết).
// Đổi mật khẩu chủ thì mọi phiên cũ hết hiệu lực.
export const secretOf = env =>
  env.SESSION_SECRET || (env.OWNER_PASSWORD ? `lumj-session-v1|${env.OWNER_PASSWORD}|${env.KV_REST_API_TOKEN ?? env.UPSTASH_REDIS_REST_TOKEN ?? ''}` : '');

const SAFE = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff' };
const html = (body, status = 200) => new Response(body, { status, headers: { ...SAFE, 'content-type': 'text/html; charset=utf-8' } });
const notFound = () => new Response('Không tìm thấy', { status: 404, headers: { ...SAFE, 'content-type': 'text/plain; charset=utf-8' } });
function redirect(location, cookies = []) {
  const headers = new Headers({ ...SAFE, location });
  for (const c of cookies) headers.append('set-cookie', c);
  return new Response(null, { status: 303, headers });
}
const cookieOf = (request, name) => request.headers.get('cookie')?.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`))?.[1] ?? '';
const FLAGS = 'Path=/; Secure; SameSite=Lax';
const signIn = async (secret, name, role, now) => [
  `${COOKIE}=${await makeSession(secret, name, role, DAYS, now)}; Max-Age=${DAYS * 86400}; HttpOnly; ${FLAGS}`,
  `${NAME_COOKIE}=${encodeURIComponent(name)}; Max-Age=${DAYS * 86400}; ${FLAGS}`,
];
const signOut = () => [COOKIE, NAME_COOKIE].map(c => `${c}=; Max-Age=0; HttpOnly; ${FLAGS}`);
// Kho lỗi (Redis tạm hỏng) thì coi như không có, để tài khoản chủ vẫn đăng nhập được
const soft = (promise, fallback) => promise.catch(() => fallback);

// pass() cho yêu cầu đi tiếp tới file thật
// toeic(request, pathname) trả file đề cho tài khoản chủ (null nếu không có): mặc định đọc kho Blob riêng tư.
export async function gate(request, env = {}, pass, { wait = ms => new Promise(r => setTimeout(r, ms)), store = storeFromEnv(env), now = Date.now(), toeic = blobFiles(env) } = {}) {
  const url = new URL(request.url);
  const { pathname } = url;
  const secret = secretOf(env);
  const ownerName = cleanName(env.OWNER_USERNAME);
  const session = await readSession(secret, cookieOf(request, COOKIE), now);
  // phiên chủ chỉ còn hiệu lực khi tên vẫn trùng OWNER_USERNAME hiện tại
  const role = session && (session.role === MEMBER || (ownerName && same(session.name, ownerName))) ? session.role : null;

  if (pathname === LOGOUT) return redirect(LOGIN, signOut());

  if (pathname === LOGIN || pathname === REGISTER) {
    const mode = pathname === LOGIN ? 'login' : 'register';
    if (!secret || !ownerName) return html(authPage({ mode, message: 'Server chưa cài tài khoản.' }), 503);
    if (request.method !== 'POST') {
      const next = nextPage(url.searchParams.get('next'));
      return role ? redirect(next || '/') : html(authPage({ mode, next }));
    }
    const form = await request.formData().catch(() => null);
    const field = key => (typeof form?.get(key) === 'string' ? form.get(key) : '');
    const name = cleanName(field('username'));
    const next = nextPage(field('next'));
    const again = (message, status) => html(authPage({ mode, message, name, next }), status);
    const password = field('password');
    if (!name || !password) return again('Nhập tên đăng nhập và mật khẩu.', 400);

    if (mode === 'login') {
      if (store && (await soft(store.fails(name), 0)) >= FAIL_LIMIT) return again('Sai quá nhiều lần. Đợi 15 phút rồi thử lại.', 429);
      let who = null;
      if (name === ownerName) who = env.OWNER_PASSWORD && same(password, env.OWNER_PASSWORD) ? OWNER : null;
      else if (await checkPassword(password, store ? await soft(store.getUser(name), null) : null)) who = MEMBER;
      if (!who) {
        if (store) await soft(store.addFail(name), 0);
        await wait(WRONG_DELAY_MS);
        return again('Sai tên đăng nhập hoặc mật khẩu.', 401);
      }
      if (store) await soft(store.clearFails(name), undefined);
      return redirect(next || '/', await signIn(secret, name, who, now));
    }

    if (!store) return again('Chưa mở đăng ký tài khoản mới.', 503);
    if (!validName(name)) return again(`Tên đăng nhập: ${NAME_RULE}.`, 400);
    if (password.length < PASSWORD_MIN) return again(`Mật khẩu ít nhất ${PASSWORD_MIN} ký tự.`, 400);
    if (password !== field('confirm')) return again('Hai lần nhập mật khẩu không giống nhau.', 400);
    if (name === ownerName) return again('Tên này đã có người dùng.', 409);
    const created = await soft(store.createUser(name, { ...(await hashPassword(password)), created: new Date(now).toISOString() }), null);
    if (created === null) return again('Không lưu được tài khoản, thử lại sau.', 503);
    if (!created) return again('Tên này đã có người dùng.', 409);
    return redirect(next || '/', await signIn(secret, name, MEMBER, now));
  }

  if (pathname.startsWith(TOEIC_PREFIX)) {
    if (role !== OWNER || !toeic || !TOEIC_FILE.test(pathname)) return notFound();
    const answer = await toeic(request, pathname).catch(() => new Response('Kho đề tạm lỗi', { status: 502, headers: { ...SAFE, 'content-type': 'text/plain; charset=utf-8' } }));
    return answer ?? notFound();
  }
  if (role) return APP_DIR.test(pathname) ? redirect(`${pathname}/`) : pass();
  // Chưa đăng nhập: trang app chuyển sang đăng nhập, file khác không cho tải
  if (PUBLIC_FILES.test(pathname)) return pass();
  if (PAGES.test(pathname) || APP_DIR.test(pathname)) return redirect(loginFor(pathname));
  return notFound();
}
