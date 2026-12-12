import test from 'node:test';
import assert from 'node:assert/strict';
import { COOKIE, gate, tokenOf } from '../gate/gate.js';
import middleware, { config } from '../middleware.js';

const PASSWORD = 'mat-khau-chi-de-test';
const PASS = 'ĐI TIẾP';
const TO_GUEST = url => `VIẾT LẠI ${url.pathname}`;
const call = (path, { password = PASSWORD, cookie, form, method = form ? 'POST' : 'GET' } = {}) => {
  const request = new Request(`https://lumj.test${path}`, {
    method,
    headers: cookie ? { cookie } : {},
    body: form ? new URLSearchParams(form) : undefined,
  });
  return gate(request, password, () => PASS, TO_GUEST, async () => {});
};
const owner = async () => `${COOKIE}=${await tokenOf(PASSWORD)}`;
const APP_FILES = ['/assets/index-abc.js', '/assets/index-abc.css'];
const SHARED = ['/art/hero.webp', '/logo.png', '/icons/home.webp', '/_guest/assets/index-C3n_x-1.js', '/_guest/assets/font-latin-eXO_d.woff2', '/_guest/logo.png'];

test('khách vào trang chủ thì được bản khách', async () => {
  for (const path of ['/', '/index.html', '/?x=1']) assert.equal(await call(path), 'VIẾT LẠI /_guest/index.html', path);
  for (const path of SHARED) assert.equal(await call(path), PASS, path);
});

test('khách không tải được file của bản đầy đủ, kể cả khi lách đường dẫn', async () => {
  const tricks = [
    '/_guest/../assets/index-abc.js', '/_guest/%2e%2e/assets/index-abc.js', '/_guest/..%2fassets/index-abc.js', '/art/%2e%2e%2fassets/index-abc.js',
    '/_guest//assets/x.js', '/_guest', '/assets', '/middleware.js', '/gate/gate.js', '/art\\..\\assets\\index-abc.js',
  ];
  for (const path of [...APP_FILES, ...tricks]) {
    const res = await call(path);
    assert.equal(res.status ?? res, 404, path);
  }
});

test('máy đã mở khoá thì đi tiếp tới app', async () => {
  const cookie = await owner();
  for (const path of ['/', ...APP_FILES]) assert.equal(await call(path, { cookie }), PASS, path);
  assert.equal(await call('/', { cookie: `a=1; ${cookie}; b=2` }), PASS);
});

test('cookie giả hoặc của mật khẩu cũ không qua được', async () => {
  for (const cookie of [`${COOKIE}=abc`, `${COOKIE}=`, `x${await owner()}`, `${COOKIE}=${await tokenOf('mat-khau-cu')}`]) {
    assert.notEqual(await call('/', { cookie }), PASS, cookie);
  }
});

test('nhập đúng mật khẩu thì được cấp cookie chỉ server đọc được', async () => {
  const res = await call('/mo', { form: { password: PASSWORD } });
  assert.equal(res.status, 303);
  assert.equal(res.headers.get('location'), '/');
  const set = res.headers.get('set-cookie');
  assert.ok(set.startsWith(await owner()));
  for (const flag of ['HttpOnly', 'Secure', 'SameSite=Lax', 'Max-Age=31536000']) assert.ok(set.includes(flag), flag);
  assert.ok(!set.includes(PASSWORD), 'cookie không chứa mật khẩu');
});

test('sai hoặc bỏ trống thì không được cookie', async () => {
  for (const password of ['sai', '', `${PASSWORD} `]) {
    const res = await call('/mo', { form: { password } });
    assert.equal(res.status, 401);
    assert.equal(res.headers.get('set-cookie'), null);
  }
  assert.equal((await call('/mo')).status, 200);
  assert.equal((await call('/mo', { method: 'POST' })).status, 401);
});

test('/khoa xoá cookie', async () => {
  const res = await call('/khoa', { cookie: await owner() });
  assert.match(res.headers.get('set-cookie'), new RegExp(`^${COOKIE}=; .*Max-Age=0`));
});

test('server chưa cài mật khẩu thì khoá hết, không mở toang', async () => {
  const empty = `${COOKIE}=`;
  assert.notEqual(await call('/', { password: '', cookie: empty }), PASS);
  assert.equal((await call('/assets/index-abc.js', { password: '', cookie: empty })).status, 404);
  assert.equal((await call('/mo', { password: '' })).status, 503);
  // biến môi trường chưa đặt là undefined: gọi thẳng vì call() có mật khẩu mặc định
  const res = await gate(new Request('https://lumj.test/assets/index-abc.js', { headers: { cookie: empty } }), undefined, () => PASS, TO_GUEST);
  assert.equal(res.status, 404);
});

test('middleware chặn mọi đường dẫn và cho chủ đi tiếp bằng next() của Vercel', async () => {
  assert.equal(config.matcher, '/:path*');
  const before = process.env.GATE_PASSWORD;
  process.env.GATE_PASSWORD = PASSWORD;
  try {
    const res = await middleware(new Request('https://lumj.test/art/hero.webp', { headers: { cookie: await owner() } }));
    assert.equal(res.headers.get('x-middleware-next'), '1');
    const guest = await middleware(new Request('https://lumj.test/'));
    assert.equal(guest.headers.get('x-middleware-rewrite'), 'https://lumj.test/_guest/index.html');
  } finally {
    if (before === undefined) delete process.env.GATE_PASSWORD;
    else process.env.GATE_PASSWORD = before;
  }
});
