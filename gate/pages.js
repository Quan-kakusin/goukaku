// Trang đăng nhập / đăng ký, tự chứa (kiểu dáng viết thẳng trong trang). Chưa đăng nhập thì chỉ tải được logo,
// font và tranh đồi cỏ (gate.js, PUBLIC_FILES) nên trang không dùng gì khác.
// Màu lấy theo css/tokens.css: trời kem, đồi cỏ ở đáy như trang chủ, thẻ trắng, nút đen bo 12px.
import { NAME_RULE, PASSWORD_MIN } from './auth.js';

export const LOGIN = '/dang-nhap';
export const REGISTER = '/dang-ky';
export const LOGOUT = '/dang-xuat';

const FONT = (file, range) =>
  `@font-face{font-family:'Plus Jakarta Sans';font-style:normal;font-display:swap;font-weight:200 800;src:url(/fonts/${file}.woff2) format('woff2-variations');unicode-range:${range}}`;
const STYLE = `
${FONT('jakarta-vietnamese', 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB')}
${FONT('jakarta-latin-ext', 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF')}
${FONT('jakarta-latin', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD')}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;min-height:100dvh;display:grid;grid-template-rows:1fr auto;background:#fefcf7;color:#0d0c0a;font:16px/1.5 'Plus Jakarta Sans','Segoe UI',system-ui,sans-serif}
main{position:relative;z-index:1;display:grid;place-items:center;padding:32px 16px 0}
.ground{position:relative;height:clamp(150px,24vw,300px);margin-top:-80px;background:url(/art/hills.webp) center bottom/cover no-repeat}
.ground p{position:absolute;bottom:12px;left:0;right:0;margin:0;text-align:center;color:#fff;font-size:12px;font-weight:600;text-shadow:0 1px 3px rgba(0,0,0,.45)}
form{width:100%;max-width:400px;display:grid;gap:16px;padding:32px 28px 28px;border-radius:28px;background:#fff;box-shadow:0 24px 60px -18px rgba(40,50,90,.28),0 2px 8px rgba(40,50,90,.08)}
.brand{display:flex;align-items:center;gap:10px;margin:0;font-size:24px;font-weight:700;letter-spacing:-.04em}
h1{margin:4px 0 0;font-size:28px;line-height:1.2;font-weight:600;letter-spacing:-.03em}
.lead{margin:-8px 0 0;color:#45433d;font-size:15px}
.apps{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}
.apps li{display:flex;align-items:center;gap:8px;padding:4px 12px 4px 4px;border-radius:999px;background:#f4f3f0;color:#45433d;font-size:13px}
.apps b{display:grid;place-items:center;min-width:28px;height:28px;padding:0 8px;border-radius:999px;color:#0d0c0a;font-size:12px;font-weight:600}
.apps .ja{background:#f9d2cf;font-family:'Hiragino Sans','Yu Gothic UI','Noto Sans JP',Meiryo,sans-serif}
.apps .en{background:#bedffe}
nav{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:14px;background:#ebe9e3}
nav a{display:grid;place-items:center;min-height:44px;border-radius:10px;color:#45433d;font-size:15px;text-decoration:none}
nav a:hover{color:#0d0c0a}
nav a[aria-current=page]{background:#fff;color:#0d0c0a;font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.08)}
label{display:grid;gap:6px;font-size:14px;font-weight:500}
.pw{position:relative}
input{display:block;width:100%;min-height:48px;padding:0 14px;border:1px solid #c9c5bc;border-radius:12px;background:#fff;font:inherit;color:inherit}
input:hover{border-color:#7f7b72}
.pw input{padding-right:76px}
.eye{position:absolute;top:4px;right:4px;min-width:44px;min-height:40px;padding:0 12px;border:0;border-radius:9px;background:transparent;color:#45433d;font:inherit;font-size:13px;font-weight:600;cursor:pointer}
.eye:hover{background:#f4f3f0;color:#0d0c0a}
.go{min-height:50px;margin-top:4px;border:0;border-radius:12px;background:#000;color:#fff;font:inherit;font-weight:600;cursor:pointer}
.go:hover{background:#2b2a27}
.go:active{background:#45433d}
input:focus-visible,button:focus-visible,nav a:focus-visible{outline:2px solid #0d0c0a;outline-offset:2px}
small{color:#66625a;font-size:13px;line-height:1.5}
.alert{display:flex;gap:8px;align-items:flex-start;margin:0;padding:10px 12px;border-radius:12px;background:#fdeceb;color:#c4251c;font-size:14px;font-weight:500}
.alert::before{content:'!';display:grid;place-items:center;flex:none;width:20px;height:20px;margin-top:1px;border-radius:999px;background:#c4251c;color:#fff;font-size:12px;font-weight:700}
@media (max-width:420px){main{padding-top:16px}form{padding:24px 18px 20px;border-radius:22px}h1{font-size:24px}}
`;

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Nút "Hiện / Ẩn" mật khẩu; không có JavaScript thì nút ẩn và ô vẫn dùng bình thường
const SCRIPT = `for(const b of document.querySelectorAll('.eye')){b.hidden=false;b.onclick=()=>{const i=b.previousElementSibling,show=i.type==='password';i.type=show?'text':'password';b.textContent=show?'Ẩn':'Hiện';b.setAttribute('aria-pressed',String(show))}}`;

// mode: 'login' | 'register'. message là câu cố định trong gate.js; name và next là thứ người dùng gửi nên phải thoát ký tự.
// next: trang sẽ mở sau khi đăng nhập (gate.js đã kiểm là trang của app).
export function authPage({ mode = 'login', message = '', name = '', next = '' } = {}) {
  const register = mode === 'register';
  const query = next ? `?next=${encodeURIComponent(next)}` : '';
  const tab = (href, text, on) => `<a href="${href}${esc(query)}"${on ? ' aria-current="page"' : ''}>${text}</a>`;
  const password = (label, field, auto, focus) =>
    `<label>${label}<span class="pw"><input type="password" name="${field}" autocomplete="${auto}" required${focus ? ' autofocus' : ''}><button type="button" class="eye" aria-pressed="false" aria-label="Hiện ${label.toLowerCase()}" hidden>Hiện</button></span></label>`;
  const fields = [
    `<label>Tên đăng nhập<input name="username" value="${esc(name)}" autocomplete="username" autocapitalize="none" spellcheck="false" required${name ? '' : ' autofocus'}></label>`,
    password('Mật khẩu', 'password', register ? 'new-password' : 'current-password', Boolean(name)),
    register && password('Nhập lại mật khẩu', 'confirm', 'new-password', false),
    register && `<small>Tên đăng nhập ${NAME_RULE}. Mật khẩu ít nhất ${PASSWORD_MIN} ký tự.</small>`,
    next && `<input type="hidden" name="next" value="${esc(next)}">`,
  ].filter(Boolean);
  return `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#fefcf7">
<title>${register ? 'Đăng ký' : 'Đăng nhập'} · lumj</title>
<link rel="icon" href="/logo.png" type="image/png">
<style>${STYLE}</style>
</head>
<body>
<main>
<form method="post" action="${register ? REGISTER : LOGIN}${esc(query)}">
<p class="brand"><img src="/logo.png" alt="" width="36" height="36">lumj</p>
<h1>${register ? 'Tạo tài khoản mới' : 'Chào mừng quay lại'}</h1>
<p class="lead">Một tài khoản cho cả hai góc học.</p>
<ul class="apps" aria-label="Hai góc học"><li><b class="ja" lang="ja">日本語</b>Tiếng Nhật N4</li><li><b class="en">EN</b>Luyện thi TOEIC</li></ul>
<nav aria-label="Tài khoản">${tab(LOGIN, 'Đăng nhập', !register)}${tab(REGISTER, 'Đăng ký', register)}</nav>${message ? `\n<p class="alert" role="alert">${message}</p>` : ''}
${fields.join('\n')}
<button class="go">${register ? 'Tạo tài khoản' : 'Đăng nhập'}</button>
</form>
</main>
<div class="ground" aria-hidden="true"><p>lumj · học mỗi ngày một ít</p></div>
<script>${SCRIPT}</script>
</body>
</html>
`;
}
