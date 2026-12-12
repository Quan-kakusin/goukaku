// Vite chỉ gom và nén JS/CSS; code vẫn là JavaScript thuần (ES modules), không framework.
// public/ (logo) được chép nguyên vào dist/.
// Build hai lần: bản đầy đủ vào dist/, bản khách (ít dữ liệu, không đề thi) vào dist/_guest/. Máy nào được bản nào do gate/gate.js quyết định.
import { defineConfig } from 'vite';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gate } from './gate/gate.js';
import { guestData } from './gate/guest-data.js';

const root = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(root, 'public');

// Chạy thử cửa chặn trên máy: npm run build && GATE_PASSWORD=... npm run preview. Trên Vercel thì middleware.js làm việc này.
function localGate(password) {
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
        const answer = await gate(request, password, () => null, url => url.pathname);
        if (answer === null) return next();
        if (typeof answer === 'string') {
          req.url = answer;
          return next();
        }
        res.writeHead(answer.status, Object.fromEntries(answer.headers));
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
    plugins: [guest && guestData(), process.env.GATE_PASSWORD && localGate(process.env.GATE_PASSWORD)].filter(Boolean),
    build: { outDir: guest ? 'dist/_guest' : 'dist', emptyOutDir: true, target: 'es2022', chunkSizeWarningLimit: 1000 },
    server: { host: '127.0.0.1', port: 8000, strictPort: true },
  };
});
