// Bản đóng gói để deploy (npm run build = vite build) phải đủ file cho trình duyệt và không kèm test/tài liệu.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { trimLesson } from '../gate/guest-data.js';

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

test('build tạo bản tĩnh đầy đủ: trang, JS/CSS đã gom, logo; không kèm tests/docs/scripts', () => {
  const { dist } = buildOnce();
  for (const f of ['index.html', 'logo.png', 'art/hero.webp', 'icons/home.webp']) assert.ok(existsSync(join(dist, f)), `thiếu ${f}`);
  const assets = readdirSync(join(dist, 'assets'));
  assert.ok(assets.some(f => f.endsWith('.js')) && assets.some(f => f.endsWith('.css')), 'thiếu JS/CSS đã gom');
  for (const f of ['tests', 'docs', 'scripts', 'gate', 'middleware.js', 'package.json', 'node_modules', 'js', 'css', 'data']) assert.ok(!existsSync(join(dist, f)), `không được đưa ${f} lên host`);
  const html = readFileSync(join(dist, 'index.html'), 'utf8');
  assert.match(html, /\/assets\/index-[\w-]+\.js/);
  assert.match(html, /noindex/);
});

test('bản khách: mỗi bài còn một nửa, không có đề thi, phần bị bớt không nằm trong file', async () => {
  const { dir } = buildOnce();
  const out = join(dir, 'guest');
  execFileSync(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), 'build', '--mode', 'guest', '--outDir', out, '--emptyOutDir'], { cwd: root, stdio: 'pipe' });
  const assets = join(out, 'assets');
  const code = readdirSync(assets).filter(f => f.endsWith('.js')).map(f => readFileSync(join(assets, f), 'utf8')).join('');
  assert.match(readFileSync(join(out, 'index.html'), 'utf8'), /\/_guest\/assets\//);

  const { default: lesson } = await import('../data/n4/bai-26.js');
  const kept = trimLesson(lesson);
  assert.equal(kept.vocab.length + kept.kanji.length, 32, 'bài 26 có 64 mục, khách thấy 32');
  assert.ok(code.includes(kept.vocab[0][3]), 'phần được giữ phải có trong bản khách');
  // công tắc ở cái cây: bản khách dẫn tới đăng nhập, bản đầy đủ dẫn tới khoá
  const full = readdirSync(join(buildOnce().dist, 'assets')).filter(f => f.endsWith('.js')).map(f => readFileSync(join(buildOnce().dist, 'assets', f), 'utf8')).join('');
  assert.match(code, /[`'"]\/mo[`'"]/);
  assert.doesNotMatch(code, /[`'"]\/khoa[`'"]/);
  assert.match(full, /[`'"]\/khoa[`'"]/);
  const shown = JSON.stringify(kept);
  const dropped = lesson.vocab.slice(kept.vocab.length).map(w => w[3]).filter(ex => ex && !shown.includes(ex));
  assert.ok(dropped.length > 10);
  assert.deepEqual(dropped.filter(ex => code.includes(ex)), [], 'câu ví dụ của từ bị bớt');
  for (const n of ['01', '02', '03']) {
    const { default: paper } = await import(`../data/jlpt/n4-${n}.js`);
    assert.ok(!code.includes(paper.title) && !code.includes(paper.desc), `đề ${n}`);
    assert.ok(!code.includes(paper.parts[0].sections[0].questions[0].explain), `lời giải đề ${n}`);
  }
});

test('vercel.json và package.json khớp: build bằng vite, kết quả ở dist', () => {
  const cfg = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8'));
  assert.equal(cfg.outputDirectory, 'dist');
  assert.equal(cfg.buildCommand, 'npm run build');
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  assert.equal(pkg.scripts.build, 'vite build && vite build --mode guest');
  assert.ok(pkg.devDependencies.vite, 'vite phải nằm trong devDependencies');
  // app chạy trong trình duyệt không dùng thư viện; @vercel/functions chỉ cho cửa chặn ở server (middleware.js)
  assert.deepEqual(Object.keys(pkg.dependencies ?? {}), ['@vercel/functions']);
});
