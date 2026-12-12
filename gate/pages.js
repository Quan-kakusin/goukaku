// Trang nhập mật khẩu, tự chứa (kiểu dáng viết thẳng trong trang, chỉ mượn logo).
// Màu lấy theo css/tokens.css: nền trắng, thẻ kem, nút đen bo 12px.
const STYLE = `
*{box-sizing:border-box}
body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:24px;background:#fff;color:#0d0c0a;font-family:'Plus Jakarta Sans',system-ui,sans-serif}
form{width:100%;max-width:340px;display:grid;gap:14px;padding:32px 28px;border-radius:24px;background:#f4f3f0;text-align:center}
h1{display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 4px;font-size:28px;font-weight:800;letter-spacing:-.06em}
label{text-align:left;font-size:14px}
input,button{width:100%;min-height:48px;border-radius:12px;font:inherit}
input{display:block;margin-top:6px;padding:0 14px;border:1px solid #e6e3dc;background:#fff}
button{border:0;background:#000;color:#fff;cursor:pointer}
input:focus-visible,button:focus-visible{outline:2px solid #0d0c0a;outline-offset:2px}
p{margin:0;font-size:14px;color:#c4251c}
a{font-size:14px;color:inherit}
`;

// message chỉ nhận câu cố định trong gate.js, không chèn gì người dùng gõ vào
export const unlockPage = (message = '') => `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>lumj</title>
<link rel="icon" href="/logo.png" type="image/png">
<style>${STYLE}</style>
</head>
<body>
<form method="post" action="/mo">
<h1><img src="/logo.png" alt="" width="36" height="36">lumj</h1>
<label>Mật khẩu<input type="password" name="password" autocomplete="current-password" autofocus required></label>
<button>Đăng nhập</button>${message ? `\n<p role="alert">${message}</p>` : ''}
<a href="/">Về trang chủ</a>
</form>
</body>
</html>
`;
