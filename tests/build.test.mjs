// Bản đóng gói để deploy (npm run build = vite build) phải đủ file cho trình duyệt và không kèm test/tài liệu.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

// Build vào thư mục tạm (không đụng tới dist/ của dự án); dùng lại cho các test bên dưới
let cached;
function buildOnce() {
  if (cached) return cached;
  const dir = mkdtempSync(join(tmpdir(), 'ja-build-'));
  const dist = join(dir, 'dist');
  execFileSync(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), 'build', '--outDir', dist, '--emptyOutDir'], { cwd: root, stdio: 'pipe' });
  cached = { dir, dist };
  return cached;
}
test.after(() => cached && rmSync(cached.dir, { recursive: true, force: true }));

test('build tạo bản tĩnh đầy đủ: ba trang (chọn góc học, tiếng Nhật, TOEIC), JS/CSS đã gom, logo; không kèm tests/docs/scripts', () => {
  const { dist } = buildOnce();
  for (const f of ['index.html', 'nihongo/index.html', 'toeic/index.html', 'logo.png', 'art/hero.webp', 'art/toeic-full.webp', 'icons/home.webp', 'icons/listen.webp', 'fonts/jakarta-vietnamese.woff2']) assert.ok(existsSync(join(dist, f)), `thiếu ${f}`);
  const assets = readdirSync(join(dist, 'assets'));
  assert.ok(assets.some(f => f.endsWith('.js')) && assets.some(f => f.endsWith('.css')), 'thiếu JS/CSS đã gom');
  for (const f of ['tests', 'docs', 'scripts', 'gate', 'middleware.js', 'package.json', 'node_modules', 'js', 'css', 'data', 'sources', '_toeic', '_guest']) assert.ok(!existsSync(join(dist, f)), `không được đưa ${f} lên host`);
  for (const page of ['index.html', 'nihongo/index.html', 'toeic/index.html']) {
    const html = readFileSync(join(dist, page), 'utf8');
    assert.match(html, /\/assets\/[\w-]+\.js/, page);
    assert.match(html, /noindex/, page);
  }
});

test('đề TOEIC không nằm trong bản build: không mp3, không ảnh đề, không đáp án trong JS', () => {
  const { dist } = buildOnce();
  const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
  const files = walk(dist);
  assert.deepEqual(files.filter(f => /\.mp3$|\/p[1-7]-\d+(-\d+)?\.webp$|test\.json$/.test(f)), []);
  const code = files.filter(f => f.endsWith('.js')).map(f => readFileSync(f, 'utf8')).join('');
  assert.ok(code.includes('/_toeic/'), 'app TOEIC tải đề qua /_toeic/');
  assert.doesNotMatch(code, /refer to the following/i, 'không có chữ của đề trong JS');
});

test('tài khoản nào cũng dùng bản đầy đủ: không còn bản khách, không công tắc ẩn, có nút đăng xuất', () => {
  const { dist } = buildOnce();
  const code = readdirSync(join(dist, 'assets')).filter(f => f.endsWith('.js')).map(f => readFileSync(join(dist, 'assets', f), 'utf8')).join('');
  assert.doesNotMatch(code, /_guest/);
  assert.doesNotMatch(code, /[`'"]\/(mo|khoa)[`'"]/);
  assert.match(code, /[`'"]\/dang-xuat[`'"]/);
});

test('vercel.json và package.json khớp: build bằng vite, kết quả ở dist', () => {
  const cfg = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8'));
  assert.equal(cfg.outputDirectory, 'dist');
  assert.equal(cfg.buildCommand, 'npm run build');
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  assert.equal(pkg.scripts.build, 'vite build');
  assert.ok(pkg.devDependencies.vite, 'vite phải nằm trong devDependencies');
  // app chạy trong trình duyệt không dùng thư viện; @vercel/functions chỉ cho cửa chặn ở server (middleware.js)
  assert.deepEqual(Object.keys(pkg.dependencies ?? {}), ['@vercel/functions']);
});
