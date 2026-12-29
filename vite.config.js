// Vite chỉ gom và nén JS/CSS; code vẫn là JavaScript thuần (ES modules), không framework.
// Ba trang: chọn ngôn ngữ (index.html), app tiếng Nhật (nihongo/), app TOEIC (toeic/). public/ (logo, hình, font) chép nguyên vào dist/.
// Ai được vào trang nào do gate/gate.js quyết định theo tài khoản đăng nhập.
// Đề TOEIC (có bản quyền) không nằm trong repo hay dist/: trên Vercel ở kho Blob riêng tư, trên máy ở sources/toeic/ (đã gitignore).
import { defineConfig } from 'vite';
import { dirname, resolve, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync, statSync, createReadStream } from 'node:fs';
import { Readable } from 'node:stream';
import { gate } from './gate/gate.js';
import { memoryStore } from './gate/store.js';
import { TOEIC_PREFIX, TOEIC_FILE, typeOf } from './gate/toeic-files.js';

const root = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(root, 'public');
const toeicDir = resolve(root, 'sources/toeic');

// Đọc file đề TOEIC trên máy (có hỗ trợ Range để tua audio). Trả null nếu không có.
function localToeic(request, pathname) {
  if (!TOEIC_FILE.test(pathname)) return null;
  const file = normalize(join(toeicDir, pathname.slice(TOEIC_PREFIX.length)));
  if (!file.startsWith(toeicDir + sep) || !existsSync(file)) return null;
  const size = statSync(file).size;
  const headers = { 'content-type': typeOf(pathname), 'accept-ranges': 'bytes', 'cache-control': 'no-cache' };
  const m = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range') ?? '');
  if (m) {
    const start = Number(m[1]);
    const end = Math.min(m[2] ? Number(m[2]) : size - 1, size - 1);
    if (start > end) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } });
    const body = Readable.toWeb(createReadStream(file, { start, end }));
    return new Response(body, { status: 206, headers: { ...headers, 'content-length': String(end - start + 1), 'content-range': `bytes ${start}-${end}/${size}` } });
  }
  return new Response(Readable.toWeb(createReadStream(file)), { headers: { ...headers, 'content-length': String(size) } });
}

const toRequest = async req => {
  const chunks = [];
  if (req.method === 'POST') for await (const chunk of req) chunks.push(chunk);
  return new Request(new URL(req.url, 'http://localhost'), {
    method: req.method,
    headers: Object.entries(req.headers).filter(([k]) => !k.startsWith(':')),
    body: req.method === 'POST' ? Buffer.concat(chunks) : undefined,
  });
};
async function send(res, answer) {
  const headers = Object.fromEntries([...answer.headers].filter(([k]) => k !== 'set-cookie'));
  res.writeHead(answer.status, { ...headers, 'set-cookie': answer.headers.getSetCookie() });
  if (!answer.body) return res.end();
  for await (const chunk of answer.body) res.write(chunk);
  res.end();
}

// npm start: không có đăng nhập, đề TOEIC đọc thẳng từ sources/toeic/
function devToeic() {
  return {
    name: 'dev-toeic',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url.startsWith(TOEIC_PREFIX)) return next();
        const answer = localToeic(await toRequest(req), new URL(req.url, 'http://localhost').pathname);
        if (!answer) {
          res.statusCode = 404;
          return res.end('Không tìm thấy');
        }
        return send(res, answer);
      });
    },
  };
}

// Chạy thử đăng nhập trên máy: npm run build && OWNER_USERNAME=... OWNER_PASSWORD=... npm run preview.
// Tài khoản đăng ký lưu trong bộ nhớ (mất khi tắt). Trên Vercel thì middleware.js làm việc này, tài khoản lưu ở Redis.
function localGate(env) {
  const store = memoryStore();
  return {
    name: 'local-gate',
    configurePreviewServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const answer = await gate(await toRequest(req), env, () => null, { store, toeic: async (request, pathname) => localToeic(request, pathname) });
        if (answer === null) return next();
        return send(res, answer);
      });
    },
  };
}

export default defineConfig({
  publicDir,
  plugins: [devToeic(), process.env.OWNER_PASSWORD && localGate(process.env)].filter(Boolean),
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
    chunkSizeWarningLimit: 1000,
    rolldownOptions: { input: { hub: resolve(root, 'index.html'), nihongo: resolve(root, 'nihongo/index.html'), toeic: resolve(root, 'toeic/index.html') } },
  },
  server: { host: '127.0.0.1', port: 8000, strictPort: true },
});
