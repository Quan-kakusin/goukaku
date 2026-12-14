// Kiểm tra bộ thiết kế: tương phản đạt WCAG AA, CSS chỉ dùng token, đủ trạng thái cho điều khiển, tôn trọng giảm chuyển động, không gradient.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const tokensCss = read('css/tokens.css');
const styleCss = read('css/style.css');

function vars(block) {
  return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(m => [m[1], m[2].replace(/\/\*.*?\*\//g, '').trim()]));
}
function blockOf(css, selector) {
  const start = css.indexOf(`${selector} {`);
  assert.ok(start >= 0, `không thấy khối ${selector}`);
  return css.slice(start, css.indexOf('\n}', start));
}
const tokens = vars(blockOf(tokensCss, ':root'));

// ---- Tương phản WCAG ----
const lin = c => {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const TEXT = 4.5; // WCAG 1.4.3
const UI = 3; // WCAG 1.4.11
const SURFACES = ['surface-base', 'surface-raised', 'surface-inset'];
const PAIRS = [
  ...SURFACES.flatMap(s => [
    ['text-primary', s, TEXT],
    ['text-secondary', s, TEXT],
    ['text-tertiary', s, TEXT],
    ['accent', s, TEXT],
    ['success', s, TEXT],
    ['danger', s, TEXT],
    ['warning', s, TEXT],
    ['border-strong', s, UI],
    ['focus-ring', s, UI],
  ]),
  ['text-primary', 'surface-hover', TEXT],
  ['text-secondary', 'surface-hover', TEXT],
  ['text-tertiary', 'surface-hover', TEXT],
  ['on-action', 'action', TEXT],
  ['on-accent', 'accent', TEXT],
  ['accent', 'accent-soft', TEXT],
  ['success', 'success-soft', TEXT],
  ['danger', 'danger-soft', TEXT],
  ['warning', 'warning-soft', TEXT],
  ['text-primary', 'accent-soft', TEXT],
  ['text-secondary', 'accent-soft', TEXT],
  ['text-secondary', 'success-soft', TEXT],
  ['text-secondary', 'warning-soft', TEXT],
  ['text-secondary', 'danger-soft', TEXT],
  ['text-tertiary', 'surface-hover', TEXT],
  ['border-strong', 'accent-soft', UI],
  ['level-done', 'level-track', 1.5], // đoạn "đã thuộc" nhìn thấy được trên nền thanh
  ['level-learn', 'level-track', 1.5],
];

test('tương phản đạt AA', () => {
  const failures = [];
  for (const [fg, bg, min] of PAIRS) {
    const ratio = contrast(tokens[`color-${fg}`], tokens[`color-${bg}`]);
    if (ratio < min) failures.push(`${fg} trên ${bg}: ${ratio.toFixed(2)} < ${min}`);
  }
  assert.deepEqual(failures, []);
});

test('chỉ có một giao diện sáng, không còn chế độ tối', () => {
  assert.match(tokensCss, /color-scheme: light/);
  assert.doesNotMatch(tokensCss, /data-theme|prefers-color-scheme/);
});

test('bảng màu nhẹ: không gradient, không bóng đổ cứng', () => {
  assert.doesNotMatch(tokensCss + styleCss, /gradient\(/);
  const shadows = Object.entries(tokens).filter(([k]) => k.startsWith('shadow-'));
  assert.ok(shadows.length >= 2);
  for (const [k, v] of shadows) assert.match(v, /rgba\([^)]*0\.\d+\)/, `--${k} phải là bóng mờ nhẹ`);
});

// ---- style.css chỉ dùng token ----
const declarations = styleCss
  .split('\n')
  .map((line, i) => ({ line: i + 1, m: line.match(/^\s*([a-z-]+):\s*(.+?);\s*$/) }))
  .filter(d => d.m)
  .map(d => ({ line: d.line, prop: d.m[1], value: d.m[2] }));

test('style.css không chứa màu thô (hex, rgb, hsl)', () => {
  const bad = declarations.filter(d => /#[0-9a-f]{3,8}\b|\b(rgb|hsl)a?\(/i.test(d.value));
  assert.deepEqual(bad.map(d => `dòng ${d.line}: ${d.prop}: ${d.value}`), []);
});

test('style.css không dùng px/rem/em thô cho cỡ chữ, khoảng cách, bo góc', () => {
  const RAW = /(^|[\s(,])-?\d*\.?\d+(px|rem|em)\b/;
  const props = /^(font-size|padding(-[a-z]+)?|margin(-[a-z]+)?|gap|row-gap|column-gap|border-radius)$/;
  const bad = declarations.filter(d => props.test(d.prop) && RAW.test(d.value.replace(/var\([^)]*\)/g, '')));
  assert.deepEqual(bad.map(d => `dòng ${d.line}: ${d.prop}: ${d.value}`), []);
});

test('mọi var(--token) dùng trong style.css đều được định nghĩa trong tokens.css', () => {
  const defined = new Set(Object.keys(tokens));
  const used = new Set([...styleCss.matchAll(/var\(--([\w-]+)/g)].map(m => m[1]));
  assert.deepEqual([...used].filter(u => !defined.has(u)), []);
});

// ---- Trạng thái bắt buộc ----
test('điều khiển có đủ trạng thái: hover, focus-visible, active, disabled, loading, error', () => {
  const required = [
    '.btn:hover', '.btn:active', '.btn:disabled', '.btn[aria-busy="true"]', '.btn[data-state="error"]', ':focus-visible',
    'input[aria-invalid="true"]', 'input:disabled', 'input:hover', 'select:hover', 'textarea:hover',
    '.choice:hover', '.choice:active', '.choice[aria-disabled="true"]', '.choice.correct', '.choice.incorrect',
    '.seg:hover', '.seg:active', '.seg[aria-pressed="true"]', '.pick:hover', '.pick:active',
    '.qn:hover', '.qn:active', '.history-row:hover', '.history-row:active',
    '.icon-btn:hover', '.icon-btn:active',
    '.nav nav a[aria-current="page"]', '.nav nav a:hover', '.nav nav a:active',
    '.tabs a[aria-current="page"]', '.tabs a:hover', '.tabs a:active',
    'a.card:hover', 'a.card:active', '.group > summary:hover', '.group > summary:active', '.back-link:hover',
  ];
  const missing = required.filter(sel => !styleCss.includes(sel));
  assert.deepEqual(missing, []);
});

test('gợi ý phím tắt (kbd) chỉ hiện trên thiết bị có chuột/bàn phím', () => {
  const base = styleCss.match(/\nkbd \{[^}]*\}/)?.[0] ?? '';
  assert.match(base, /display: none/, 'kbd phải ẩn mặc định để màn hình cảm ứng không thấy');
  assert.match(styleCss, /@media \(hover: hover\) and \(pointer: fine\) \{\s*kbd \{\s*display: inline-block/);
});

test('vòng tiến độ và hiệu ứng tôn trọng giảm chuyển động (dùng token thời lượng)', () => {
  assert.match(styleCss, /\.ring-value \{[^}]*animation: ring-fill var\(--motion-duration-slow\)/);
  assert.match(tokensCss, /prefers-reduced-motion: reduce[\s\S]*--motion-duration-slow: 0ms/, 'phải về 0 khi prefers-reduced-motion');
  assert.match(styleCss, /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(styleCss, /animation: (?!ring-fill|rise)[a-z-]+ \d+m?s/, 'animation phải dùng token thời lượng');
});

test('vùng bấm tối thiểu 44px cho điều khiển chính', () => {
  assert.ok(parseInt(tokens['size-target'], 10) >= 44);
  assert.ok(parseInt(tokens['size-bar'], 10) >= 44, 'thanh điều hướng dưới phải đủ 44px');
  for (const sel of ['.btn {', '.icon-btn {', '.seg,', 'input[type="text"],', '.choice {', '.nav nav a {', '.tabs a {']) {
    const i = styleCss.indexOf(sel);
    assert.ok(i >= 0, sel);
    assert.match(styleCss.slice(i, styleCss.indexOf('}', i)), /min-height: (var\(--size-target\)|calc\(var\(--size-target\))/, `${sel} thiếu min-height target`);
  }
});

test('khung trang: điều hướng có 5 mục (Trang chủ, Từ vựng, Hội thoại, Luyện thi, Cài đặt)', () => {
  const html = read('index.html');
  const links = [...html.matchAll(/<a href="(#\/[^"]*)" data-route="(\w+)"/g)].map(m => m[1]);
  assert.deepEqual(links, ['#/', '#/words', '#/kaiwa', '#/exams', '#/settings']);
});
