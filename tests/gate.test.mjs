import test from 'node:test';
import assert from 'node:assert/strict';
import { COOKIE, NAME_COOKIE, LOGIN, REGISTER, LOGOUT, gate, secretOf } from '../gate/gate.js';
import { OWNER, MEMBER, makeSession, readSession, hashPassword, checkPassword } from '../gate/auth.js';
import { memoryStore, redisStore, FAIL_LIMIT } from '../gate/store.js';
import middleware, { config } from '../middleware.js';

// Mật khẩu chỉ để test; mật khẩu thật nằm ở biến môi trường trên Vercel
const ENV = { OWNER_USERNAME: 'chu', OWNER_PASSWORD: 'mat-khau-chu-de-test' };
const PASS = 'ĐI TIẾP';
const TO_GUEST = url => `VIẾT LẠI ${url.pathname}`;
const APP_FILES = ['/assets/index-abc.js', '/assets/index-abc.css'];
const SHARED = ['/art/hero.webp', '/logo.png', '/icons/home.webp', '/_guest/assets/index-C3n_x-1.js', '/_guest/assets/font-latin-eXO_d.woff2', '/_guest/logo.png'];
const TRICKS = [
  '/_guest/../assets/index-abc.js', '/_guest/%2e%2e/assets/index-abc.js', '/_guest/..%2fassets/index-abc.js', '/art/%2e%2e%2fassets/index-abc.js',
  '/_guest//assets/x.js', '/_guest', '/assets', '/middleware.js', '/gate/gate.js', '/art\\..\\assets\\index-abc.js',
];

function setup({ env = ENV, store = memoryStore() } = {}) {
  const call = (path, { cookie, form, method = form ? 'POST' : 'GET' } = {}) =>
    gate(new Request(`https://lumj.test${path}`, { method, headers: cookie ? { cookie } : {}, body: form ? new URLSearchParams(form) : undefined }), env, () => PASS, TO_GUEST, { store, wait: async () => {} });
  // đăng nhập / đăng ký xong thì lấy cookie phiên từ câu trả lời
  const cookieFrom = res => res.headers.getSetCookie().map(c => c.split(';')[0]).join('; ');
  return { store, call, cookieFrom };
}
const statusOf = res => res.status ?? res;

test('chưa đăng nhập: trang chủ chuyển sang đăng nhập, chỉ tải được logo, không file app nào', async () => {
  const { call } = setup();
  for (const path of ['/', '/index.html', '/?x=1']) {
    const res = await call(path);
    assert.equal(res.status, 303, path);
    assert.equal(res.headers.get('location'), LOGIN);
  }
  assert.equal(await call('/logo.png'), PASS);
  for (const path of [...APP_FILES, ...SHARED.filter(p => p !== '/logo.png'), ...TRICKS]) assert.equal(statusOf(await call(path)), 404, path);
  for (const path of [LOGIN, REGISTER]) {
    const res = await call(path);
    assert.equal(res.status, 200);
    assert.match(await res.text(), /name="username"[\s\S]*name="password"/);
  }
});

test('tài khoản chủ: đăng nhập được bản đầy đủ, cookie chỉ server đọc và không chứa mật khẩu', async () => {
  const { call, cookieFrom } = setup();
  const res = await call(LOGIN, { form: { username: '  CHU ', password: ENV.OWNER_PASSWORD } });
  assert.equal(res.status, 303);
  assert.equal(res.headers.get('location'), '/');
  const [session, name] = res.headers.getSetCookie();
  assert.ok(session.startsWith(`${COOKIE}=`));
  for (const flag of ['HttpOnly', 'Secure', 'SameSite=Lax', 'Path=/']) assert.ok(session.includes(flag), flag);
  assert.ok(name.startsWith(`${NAME_COOKIE}=chu;`) && !name.includes('HttpOnly'), 'tên cho trang Cài đặt đọc');
  assert.ok(!session.includes(ENV.OWNER_PASSWORD));
  const cookie = cookieFrom(res);
  for (const path of ['/', ...APP_FILES, ...SHARED]) assert.equal(await call(path, { cookie }), PASS, path);
  // đã đăng nhập thì vào trang đăng nhập sẽ về app
  assert.equal((await call(LOGIN, { cookie })).headers.get('location'), '/');
});

test('đăng ký: tài khoản mới vào bản rút gọn, không tải được file của bản đầy đủ', async () => {
  const { call, cookieFrom, store } = setup();
  const res = await call(REGISTER, { form: { username: 'Ban.Hoc_1', password: 'abc12345', confirm: 'abc12345' } });
  assert.equal(res.status, 303);
  const saved = await store.getUser('ban.hoc_1');
  assert.ok(saved && !JSON.stringify(saved).includes('abc12345'), 'kho chỉ giữ mật khẩu đã băm');
  const cookie = cookieFrom(res);
  for (const path of ['/', '/index.html']) assert.equal(await call(path, { cookie }), 'VIẾT LẠI /_guest/index.html');
  for (const path of SHARED) assert.equal(await call(path, { cookie }), PASS, path);
  for (const path of [...APP_FILES, ...TRICKS]) assert.equal(statusOf(await call(path, { cookie })), 404, path);
  // đăng nhập lại bằng tài khoản vừa tạo
  assert.equal((await call(LOGIN, { form: { username: 'ban.hoc_1', password: 'abc12345' } })).status, 303);
  assert.equal((await call(LOGIN, { form: { username: 'ban.hoc_1', password: 'sai-roi' } })).status, 401);
});

test('đăng ký sai quy tắc hoặc trùng tên thì không tạo tài khoản, không cấp cookie', async () => {
  const { call } = setup();
  await call(REGISTER, { form: { username: 'trung', password: 'abc12345', confirm: 'abc12345' } });
  const cases = [
    [{ username: 'ab', password: 'abc12345', confirm: 'abc12345' }, 400],
    [{ username: 'có dấu', password: 'abc12345', confirm: 'abc12345' }, 400],
    [{ username: 'hople', password: '12345', confirm: '12345' }, 400],
    [{ username: 'hople', password: 'abc12345', confirm: 'abc1234' }, 400],
    [{ username: 'chu', password: 'abc12345', confirm: 'abc12345' }, 409], // tên của chủ
    [{ username: 'TRUNG', password: 'khac12345', confirm: 'khac12345' }, 409],
    [{ username: '', password: '' }, 400],
  ];
  for (const [form, status] of cases) {
    const res = await call(REGISTER, { form });
    assert.equal(res.status, status, JSON.stringify(form));
    assert.deepEqual(res.headers.getSetCookie(), []);
  }
});

test('đăng nhập sai: không cookie; sai quá nhiều lần thì khoá tạm, kể cả khi sau đó gõ đúng', async () => {
  const { call } = setup();
  for (const form of [{ username: 'chu', password: 'sai' }, { username: 'chu', password: `${ENV.OWNER_PASSWORD} ` }, { username: 'khong-co', password: 'gi-cung-duoc' }, { username: 'chu' }]) {
    const res = await call(LOGIN, { form });
    assert.ok([400, 401].includes(res.status), JSON.stringify(form));
    assert.deepEqual(res.headers.getSetCookie(), []);
  }
  for (let i = 0; i < FAIL_LIMIT; i += 1) await call(LOGIN, { form: { username: 'chu', password: 'sai' } });
  assert.equal((await call(LOGIN, { form: { username: 'chu', password: ENV.OWNER_PASSWORD } })).status, 429);
});

test('tên gõ vào được thoát ký tự khi hiện lại trên trang', async () => {
  const { call } = setup();
  const page = await (await call(LOGIN, { form: { username: '"><script>alert(1)</script>', password: 'x' } })).text();
  assert.ok(!page.includes('<script>alert'));
  assert.match(page, /&lt;script&gt;/);
});

test('cookie giả, sửa vai, hết hạn hay của mật khẩu/tên chủ cũ đều không qua', async () => {
  const { call } = setup();
  const secret = secretOf(ENV);
  const member = await makeSession(secret, 'ban', MEMBER, 1);
  const forged = [
    'abc',
    '',
    member.replace(`.${MEMBER}.`, `.${OWNER}.`),
    await makeSession(secret, 'chu', OWNER, -1), // hết hạn
    await makeSession(secretOf({ ...ENV, OWNER_PASSWORD: 'mat-khau-cu' }), 'chu', OWNER, 1),
    await makeSession(secret, 'chu-cu', OWNER, 1), // OWNER_USERNAME đã đổi
  ];
  for (const value of forged) assert.notEqual(await call('/assets/index-abc.js', { cookie: `${COOKIE}=${value}` }), PASS, value);
  assert.equal(await call('/', { cookie: `a=1; ${COOKIE}=${member}; b=2` }), 'VIẾT LẠI /_guest/index.html');
});

test('đăng xuất xoá cả hai cookie rồi về trang đăng nhập', async () => {
  const { call } = setup();
  const res = await call(LOGOUT);
  assert.equal(res.headers.get('location'), LOGIN);
  const cleared = res.headers.getSetCookie();
  assert.equal(cleared.length, 2);
  for (const c of cleared) assert.match(c, /^lumj_\w+=; .*Max-Age=0/);
});

test('server chưa cài tài khoản chủ thì không ai vào được; chưa có kho thì chủ vẫn vào, chưa mở đăng ký', async () => {
  const bare = setup({ env: {} });
  assert.equal((await bare.call(LOGIN)).status, 503);
  assert.equal((await bare.call('/')).status, 303);
  assert.equal(statusOf(await bare.call('/assets/index-abc.js', { cookie: `${COOKIE}=` })), 404);

  const noStore = setup({ store: null });
  assert.equal((await noStore.call(LOGIN, { form: { username: 'chu', password: ENV.OWNER_PASSWORD } })).status, 303);
  assert.equal((await noStore.call(REGISTER, { form: { username: 'ban', password: 'abc12345', confirm: 'abc12345' } })).status, 503);

  // Redis tạm hỏng: chủ vẫn đăng nhập được, đăng ký báo lỗi chứ không treo
  const broken = new Proxy({}, { get: () => async () => { throw new Error('mất kết nối'); } });
  const down = setup({ store: broken });
  assert.equal((await down.call(LOGIN, { form: { username: 'chu', password: ENV.OWNER_PASSWORD } })).status, 303);
  assert.equal((await down.call(REGISTER, { form: { username: 'ban', password: 'abc12345', confirm: 'abc12345' } })).status, 503);
});

test('mật khẩu băm có muối, kiểm đúng sai; phiên đọc lại được tên và vai', async () => {
  const a = await hashPassword('abc12345');
  const b = await hashPassword('abc12345');
  assert.notEqual(a.hash, b.hash, 'mỗi lần băm một muối khác');
  assert.equal(await checkPassword('abc12345', a), true);
  assert.equal(await checkPassword('abc12346', a), false);
  assert.equal(await checkPassword('abc12345', null), false);
  const token = await makeSession('bi-mat', 'tên lạ.có chấm', MEMBER, 1);
  assert.deepEqual(await readSession('bi-mat', token), { name: 'tên lạ.có chấm', role: MEMBER });
  assert.equal(await readSession('', token), null);
});

test('kho Redis gửi đúng lệnh qua REST', async () => {
  const sent = [];
  const fetcher = async (url, init) => {
    const body = JSON.parse(init.body);
    sent.push([url, init.headers.authorization, body]);
    const answer = url.endsWith('/pipeline') ? [{ result: 'OK' }, { result: 3 }] : { result: body[0] === 'SET' ? null : body[0] === 'GET' ? '{"hash":"x"}' : 1 };
    return new Response(JSON.stringify(answer));
  };
  const store = redisStore('https://redis.test/', 'tok', fetcher);
  assert.deepEqual(await store.getUser('ban'), { hash: 'x' });
  assert.equal(await store.createUser('ban', { hash: 'y' }), false, 'SET NX trả null là tên đã có');
  assert.equal(await store.addFail('ban'), 3);
  assert.deepEqual(sent[0], ['https://redis.test', 'Bearer tok', ['GET', 'lumj:user:ban']]);
  assert.deepEqual(sent[1][2], ['SET', 'lumj:user:ban', '{"hash":"y"}', 'NX']);
  assert.equal(sent[2][0], 'https://redis.test/pipeline');
});

test('middleware chặn mọi đường dẫn, đọc tài khoản chủ từ biến môi trường', async () => {
  assert.equal(config.matcher, '/:path*');
  const before = { ...process.env };
  Object.assign(process.env, ENV);
  try {
    const cookie = `${COOKIE}=${await makeSession(secretOf(process.env), 'chu', OWNER, 1)}`;
    const res = await middleware(new Request('https://lumj.test/assets/index-abc.js', { headers: { cookie } }));
    assert.equal(res.headers.get('x-middleware-next'), '1');
    const member = `${COOKIE}=${await makeSession(secretOf(process.env), 'ban', MEMBER, 1)}`;
    const lite = await middleware(new Request('https://lumj.test/', { headers: { cookie: member } }));
    assert.equal(lite.headers.get('x-middleware-rewrite'), 'https://lumj.test/_guest/index.html');
    assert.equal((await middleware(new Request('https://lumj.test/'))).headers.get('location'), LOGIN);
  } finally {
    for (const key of Object.keys(ENV)) if (!(key in before)) delete process.env[key];
  }
});
