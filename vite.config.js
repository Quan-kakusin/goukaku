// Vite chỉ gom và nén JS/CSS; code vẫn là JavaScript thuần (ES modules), không framework.
// public/ (logo) được chép nguyên vào dist/.
// Build hai lần: bản đầy đủ vào dist/, bản rút gọn cho tài khoản thường (ít dữ liệu, không đề thi) vào dist/_guest/.
// Ai được bản nào do gate/gate.js quyết định theo tài khoản đăng nhập.
import { defineConfig } from 'vite';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gate } from './gate/gate.js';
import { memoryStore } from './gate/store.js';
import { guestData } from './gate/guest-data.js';

const root = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(root, 'public');

// Chạy thử đăng nhập trên máy: npm run build && OWNER_USERNAME=... OWNER_PASSWORD=... npm run preview.
// Tài khoản đăng ký lưu trong bộ nhớ (mất khi tắt). Trên Vercel thì middleware.js làm việc này, tài khoản lưu ở Redis.
function localGate(env) {
  const store = memoryStore();
  return {
    name: 'local-gate',
    configurePreviewServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const chunks = [];
        if (req.method === 'POST') for await (const chunk of req) chunks.push(chunk);
        const request = new Request(new URL(req.url, 'http://localhost'), {
          method: req.method,
          headers: Object.entries(req.headers).filter(([k]) => !k.startsWith(':')),
          body: req.method === 'POST' ? Buffer.concat(chunks) : undefined,
        });
        const answer = await gate(request, env, () => null, url => url.pathname, { store });
        if (answer === null) return next();
        if (typeof answer === 'string') {
          req.url = answer;
          return next();
        }
        const headers = Object.fromEntries([...answer.headers].filter(([k]) => k !== 'set-cookie'));
        res.writeHead(answer.status, { ...headers, 'set-cookie': answer.headers.getSetCookie() });
        res.end(await answer.text());
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const guest = mode === 'guest';
  return {
    publicDir,
    base: guest ? '/_guest/' : '/',
    plugins: [guest && guestData(), process.env.OWNER_PASSWORD && localGate(process.env)].filter(Boolean),
    build: { outDir: guest ? 'dist/_guest' : 'dist', emptyOutDir: true, target: 'es2022', chunkSizeWarningLimit: 1000 },
    server: { host: '127.0.0.1', port: 8000, strictPort: true },
  };
});
