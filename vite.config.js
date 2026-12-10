// Vite chỉ gom và nén JS/CSS; code vẫn là JavaScript thuần (ES modules), không framework.
// public/ (logo) được chép nguyên vào dist/.
import { defineConfig } from 'vite';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(root, 'public');

export default defineConfig({
  publicDir,
  build: { outDir: 'dist', emptyOutDir: true, target: 'es2022', chunkSizeWarningLimit: 1000 },
  server: { host: '127.0.0.1', port: 8000, strictPort: true },
});
