import test from 'node:test';
import assert from 'node:assert/strict';
import { COOKIE, NAME_COOKIE, LOGIN, REGISTER, LOGOUT, gate, secretOf } from '../gate/gate.js';
import { OWNER, MEMBER, makeSession, readSession, hashPassword, checkPassword } from '../gate/auth.js';
import { memoryStore, redisStore, FAIL_LIMIT } from '../gate/store.js';
import { blobFiles, clampRange, CHUNK, TOEIC_FILE } from '../gate/toeic-files.js';
import middleware, { config } from '../middleware.js';

// Mật khẩu chỉ để test; mật khẩu thật nằm ở biến môi trường trên Vercel
const ENV = { OWNER_USERNAME: 'chu', OWNER_PASSWORD: 'mat-khau-chu-de-test' };
const PASS = 'ĐI TIẾP';
const APP_FILES = ['/assets/index-abc.js', '/assets/index-abc.css', '/assets/toeic-Xy_1.js', '/art/hero.webp', '/icons/home.webp', '/nihongo/index.html', '/toeic/index.html', '/index.html'];
const TRICKS = ['/art/%2e%2e%2fassets/index-abc.js', '/assets', '/middleware.js', '/gate/gate.js', '/art\\..\\assets\\index-abc.js', '/fonts/../assets/x.js', '/fonts/%2e%2e%2fx.woff2'];
// Đề TOEIC: đường dẫn hợp lệ và đường dẫn tìm cách lách ra ngoài thư mục đề
const TOEIC_OK = ['/_toeic/index.json', '/_toeic/t01/test.json', '/_toeic/t01/audio.mp3', '/_toeic/t01/img/p7-147-1.webp'];
const TOEIC_TRICKS = ['/_toeic/', '/_toeic/%2e%2e%2fsecret.json', '/_toeic/..%2fx.json', '/_toeic/t01/test.js', '/_toeic/a/b/c/d.json', '/_toeic/t01/.env', '/_toeic//x.json'];
// Kho đề giả: trả lại đường dẫn được hỏi
const fakeToeic = async (request, pathname) => new Response(`ĐỀ ${pathname}`, { status: 200 });

function setup({ env = ENV, store = memoryStore(), toeic = fakeToeic } = {}) {
  const call = (path, { cookie, form, method = form ? 'POST' : 'GET' } = {}) =>
    gate(new Request(`https://lumj.test${path}`, { method, headers: cookie ? { cookie } : {}, body: form ? new URLSearchParams(form) : undefined }), env, () => PASS, { store, wait: async () => {}, toeic });
  // đăng nhập / đăng ký xong thì lấy cookie phiên từ câu trả lời
  const cookieFrom = res => res.headers.getSetCookie().map(c => c.split(';')[0]).join('; ');
  return { store, call, cookieFrom };
}
const statusOf = res => res.status ?? res;

test('chưa đăng nhập: trang nào cũng chuyển sang đăng nhập (nhớ trang muốn mở), chỉ tải được logo, font, nền; không file app hay đề nào', async () => {
  const { call } = setup();
  for (const path of ['/', '/index.html', '/?x=1']) {
    const res = await call(path);
    assert.equal(res.status, 303, path);
    assert.equal(res.headers.get('location'), LOGIN);
  }
  for (const [path, next] of [['/toeic/', '/toeic/'], ['/toeic', '/toeic/'], ['/nihongo/', '/nihongo/'], ['/nihongo/index.html', '/nihongo/index.html']]) {
    assert.equal((await call(path)).headers.get('location'), `${LOGIN}?next=${encodeURIComponent(next)}`, path);
  }
  for (const path of ['/logo.png', '/fonts/jakarta-vietnamese.woff2', '/art/hills.webp']) assert.equal(await call(path), PASS, path);
  for (const path of [...APP_FILES.filter(p => !p.endsWith('.html')), ...TRICKS, ...TOEIC_OK, ...TOEIC_TRICKS]) assert.equal(statusOf(await call(path)), 404, path);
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
  for (const path of ['/', '/nihongo/', '/toeic/', ...APP_FILES]) assert.equal(await call(path, { cookie }), PASS, path);
  for (const path of ['/nihongo', '/toeic']) assert.equal((await call(path, { cookie })).headers.get('location'), `${path}/`);
  // đề TOEIC: chủ tải được qua kho riêng; đường dẫn lạ vẫn 404
  for (const path of TOEIC_OK) assert.equal(await (await call(path, { cookie })).text(), `ĐỀ ${path}`, path);
  for (const path of TOEIC_TRICKS) assert.equal(statusOf(await call(path, { cookie })), 404, path);
  const flaky = setup({ toeic: async () => { throw new Error('mất mạng'); } });
  assert.equal((await flaky.call('/_toeic/index.json', { cookie })).status, 502);
  // đã đăng nhập thì vào trang đăng nhập sẽ về trang chọn góc học, hoặc trang đang muốn mở
  assert.equal((await call(LOGIN, { cookie })).headers.get('location'), '/');
  assert.equal((await call(`${LOGIN}?next=%2Ftoeic%2F`, { cookie })).headers.get('location'), '/toeic/');
});

test('đăng nhập xong mở tiếp đúng trang đang muốn vào; next lạ (trang ngoài, //, \\) thì về trang chọn góc học', async () => {
  const { call } = setup();
  const page = await (await call(`${LOGIN}?next=%2Ftoeic%2F`)).text();
  assert.match(page, /name="next" value="\/toeic\/"/);
  const ok = await call(LOGIN, { form: { username: 'chu', password: ENV.OWNER_PASSWORD, next: '/toeic/' } });
  assert.equal(ok.headers.get('location'), '/toeic/');
  for (const next of ['https://evil.test/', '//evil.test', '/\\evil.test', '/toeic/../x', '/assets/index-abc.js', 'javascript:alert(1)', '/index.html']) {
    const res = await call(LOGIN, { form: { username: 'chu', password: ENV.OWNER_PASSWORD, next } });
    assert.equal(res.headers.get('location'), '/', next);
  }
  const bad = await (await call(`${LOGIN}?next=https%3A%2F%2Fevil.test`)).text();
  assert.doesNotMatch(bad, /evil/);
});

test('đăng ký: tài khoản mới dùng app như chủ (không còn bản rút gọn), riêng đề TOEIC thì không tải được', async () => {
  const { call, cookieFrom, store } = setup();
  const res = await call(REGISTER, { form: { username: 'Ban.Hoc_1', password: 'abc12345', confirm: 'abc12345' } });
  assert.equal(res.status, 303);
  const saved = await store.getUser('ban.hoc_1');
  assert.ok(saved && !JSON.stringify(saved).includes('abc12345'), 'kho chỉ giữ mật khẩu đã băm');
  assert.equal(res.headers.get('location'), '/');
  const cookie = cookieFrom(res);
  for (const path of ['/', '/nihongo/', '/toeic/', ...APP_FILES]) assert.equal(await call(path, { cookie }), PASS, path);
  for (const path of [...TOEIC_OK, ...TOEIC_TRICKS]) assert.equal(statusOf(await call(path, { cookie })), 404, path);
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
  assert.equal(await call('/', { cookie: `a=1; ${COOKIE}=${member}; b=2` }), PASS);
  // vai sửa thành chủ không tải được đề
  assert.equal(statusOf(await call('/_toeic/index.json', { cookie: `${COOKIE}=${forged[2]}` })), 404);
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
    const hub = await middleware(new Request('https://lumj.test/', { headers: { cookie: member } }));
    assert.equal(hub.headers.get('x-middleware-next'), '1');
    assert.equal((await middleware(new Request('https://lumj.test/_toeic/index.json', { headers: { cookie: member } }))).status, 404);
    // chưa có kho đề (không BLOB_READ_WRITE_TOKEN) thì chủ cũng nhận 404, app hiện "chưa có đề"
    assert.equal((await middleware(new Request('https://lumj.test/_toeic/index.json', { headers: { cookie } }))).status, 404);
    assert.equal((await middleware(new Request('https://lumj.test/'))).headers.get('location'), LOGIN);
  } finally {
    for (const key of Object.keys(ENV)) if (!(key in before)) delete process.env[key];
  }
});

test('kho đề riêng tư: đọc đúng file bằng khoá server, audio trả từng đoạn nhỏ, không có khoá thì tắt', async () => {
  assert.equal(blobFiles({}), null);
  assert.equal(blobFiles({ BLOB_READ_WRITE_TOKEN: 'sai-dinh-dang' }), null);
  const seen = [];
  const fetcher = async (url, init) => {
    seen.push([url, init.headers]);
    if (url.endsWith('missing.json')) return new Response('nope', { status: 404 });
    if (url.endsWith('busy.json')) return new Response('down', { status: 503 });
    const headers = { 'content-length': '5', etag: '"e1"', 'x-secret': 'khong-duoc-lo' };
    return url.endsWith('.mp3') ? new Response('audio', { status: 206, headers: { ...headers, 'content-range': 'bytes 0-4/99' } }) : new Response('{"a":1}', { status: 200, headers });
  };
  const files = blobFiles({ BLOB_READ_WRITE_TOKEN: 'vercel_blob_rw_STORE123_bimat' }, fetcher);
  const json = await files(new Request('https://lumj.test/_toeic/t01/test.json'), '/_toeic/t01/test.json');
  assert.equal(seen[0][0], 'https://store123.private.blob.vercel-storage.com/toeic/t01/test.json');
  assert.equal(seen[0][1].authorization, 'Bearer vercel_blob_rw_STORE123_bimat');
  assert.equal(json.headers.get('content-type'), 'application/json; charset=utf-8');
  assert.equal(json.headers.get('cache-control'), 'private, no-cache', 'lần nào cũng hỏi lại qua cửa chặn');
  assert.equal(seen[0][1]['accept-encoding'], 'identity');
  assert.equal(json.headers.get('content-length'), null, 'thân 200 để runtime tự tính độ dài');
  assert.equal(json.headers.get('x-secret'), null, 'chỉ chép header cần thiết');
  assert.equal(await json.text(), '{"a":1}');
  const mp3 = await files(new Request('https://lumj.test/_toeic/t01/audio.mp3', { headers: { range: 'bytes=0-' } }), '/_toeic/t01/audio.mp3');
  assert.equal(seen[1][1].range, `bytes=0-${CHUNK - 1}`);
  assert.equal(mp3.status, 206);
  assert.equal(mp3.headers.get('content-range'), 'bytes 0-4/99');
  assert.equal(await files(new Request('https://lumj.test/_toeic/missing.json'), '/_toeic/missing.json'), null);
  assert.equal((await files(new Request('https://lumj.test/_toeic/busy.json'), '/_toeic/busy.json')).status, 502, 'kho lỗi tạm không giả làm "chưa có đề"');
});

test('khoảng audio: luôn tối đa CHUNK byte, sai cú pháp thì bỏ', () => {
  assert.equal(clampRange('bytes=0-'), `bytes=0-${CHUNK - 1}`);
  assert.equal(clampRange('bytes=100-199'), 'bytes=100-199');
  assert.equal(clampRange(`bytes=10-${10 + 5 * CHUNK}`), `bytes=10-${10 + CHUNK - 1}`);
  for (const bad of [null, '', 'bytes=-500', 'bytes=5-1', 'items=0-1', 'bytes=0-1,5-9']) assert.equal(clampRange(bad), null, String(bad));
  for (const ok of ['/_toeic/index.json', '/_toeic/t10/img/p3-62-1.webp']) assert.match(ok, TOEIC_FILE);
  for (const bad of ['/_toeic/../x.json', '/_toeic/t01/x.html', '/_toeic/t01/a.b.json']) assert.doesNotMatch(bad, TOEIC_FILE);
});
