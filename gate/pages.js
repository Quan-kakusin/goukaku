// Trang đăng nhập / đăng ký, tự chứa (kiểu dáng viết thẳng trong trang, chỉ mượn logo).
// Màu lấy theo css/tokens.css: nền trắng, thẻ kem, nút đen bo 12px.
import { NAME_RULE, PASSWORD_MIN } from './auth.js';

export const LOGIN = '/dang-nhap';
export const REGISTER = '/dang-ky';
export const LOGOUT = '/dang-xuat';

const STYLE = `
*{box-sizing:border-box}
body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:24px;background:#fff;color:#0d0c0a;font-family:'Plus Jakarta Sans',system-ui,sans-serif}
form{width:100%;max-width:360px;display:grid;gap:14px;padding:32px 28px;border-radius:24px;background:#f4f3f0}
h1{display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 4px;font-size:28px;font-weight:800;letter-spacing:-.06em}
nav{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:14px;background:#ebe9e3}
nav a{display:grid;place-items:center;min-height:40px;border-radius:10px;color:#45433d;font-size:14px;text-decoration:none}
nav a[aria-current=page]{background:#fff;color:#0d0c0a;font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.08)}
label{font-size:14px}
input,button{width:100%;min-height:48px;border-radius:12px;font:inherit}
input{display:block;margin-top:6px;padding:0 14px;border:1px solid #e6e3dc;background:#fff}
button{border:0;background:#000;color:#fff;cursor:pointer}
input:focus-visible,button:focus-visible,nav a:focus-visible{outline:2px solid #0d0c0a;outline-offset:2px}
small{color:#66625a;font-size:13px;line-height:1.5}
p{margin:0;font-size:14px;color:#c4251c}
`;

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// mode: 'login' | 'register'. message là câu cố định trong gate.js; name là thứ người dùng gõ nên phải thoát ký tự.
export function authPage({ mode = 'login', message = '', name = '' } = {}) {
  const register = mode === 'register';
  const tab = (href, text, on) => `<a href="${href}"${on ? ' aria-current="page"' : ''}>${text}</a>`;
  const fields = [
    `<label>Tên đăng nhập<input name="username" value="${esc(name)}" autocomplete="username" autocapitalize="none" spellcheck="false" required${name ? '' : ' autofocus'}></label>`,
    `<label>Mật khẩu<input type="password" name="password" autocomplete="${register ? 'new-password' : 'current-password'}" required${name ? ' autofocus' : ''}></label>`,
    register && `<label>Nhập lại mật khẩu<input type="password" name="confirm" autocomplete="new-password" required></label>`,
    register && `<small>Tên đăng nhập ${NAME_RULE}. Mật khẩu ít nhất ${PASSWORD_MIN} ký tự.</small>`,
  ].filter(Boolean);
  return `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${register ? 'Đăng ký' : 'Đăng nhập'} · lumj</title>
<link rel="icon" href="/logo.png" type="image/png">
<style>${STYLE}</style>
</head>
<body>
<form method="post" action="${register ? REGISTER : LOGIN}">
<h1><img src="/logo.png" alt="" width="36" height="36">lumj</h1>
<nav aria-label="Tài khoản">${tab(LOGIN, 'Đăng nhập', !register)}${tab(REGISTER, 'Đăng ký', register)}</nav>
${fields.join('\n')}
<button>${register ? 'Tạo tài khoản' : 'Đăng nhập'}</button>${message ? `\n<p role="alert">${message}</p>` : ''}
</form>
</body>
</html>
`;
}
