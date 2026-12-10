// Nén các PNG trong thư mục tạm sang WebP bằng Edge/Chrome không giao diện (đặt biến CLAY_BROWSER nếu đường dẫn khác).
// Tên "icons__home.png" thành public/icons/home.webp.

import { spawn } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const BROWSER = process.env.CLAY_BROWSER ?? '/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function open() {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const port = 9300 + Math.floor(Math.random() * 500);
    const proc = spawn(BROWSER, ['--headless=new', `--remote-debugging-port=${port}`, '--no-first-run', '--disable-gpu', `--user-data-dir=C:\\Users\\Public\\clay-build-${port}`, 'about:blank'], { stdio: 'ignore' });
    for (let i = 0; i < 80; i += 1) {
      try {
        const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
        const page = targets.find(t => t.type === 'page');
        if (page) return { proc, url: page.webSocketDebuggerUrl };
      } catch {}
      await sleep(300);
    }
    proc.kill();
  }
  throw new Error('Không mở được trình duyệt để nén WebP');
}

export async function toWebp(from, to) {
  const { proc, url } = await open();
  const ws = new WebSocket(url);
  await new Promise(r => (ws.onopen = r));
  let id = 0;
  const pending = new Map();
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) pending.get(m.id)(m);
  };
  const send = (method, params = {}) => new Promise(r => { id += 1; pending.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  let total = 0;
  const files = readdirSync(from).filter(f => f.endsWith('.png'));
  for (const file of files) {
    const data = readFileSync(`${from}/${file}`).toString('base64');
    const expression = `new Promise((ok, bad) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); ok(c.toDataURL('image/webp', ${/^art__(hero|footer)\.png$/.test(file) ? 0.84 : /^art__study-/.test(file) ? 0.76 : 0.9}).split(',')[1]); }; i.onerror = bad; i.src = 'data:image/png;base64,${data}'; })`;
    const reply = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    const webp = Buffer.from(reply.result.result.value, 'base64');
    total += webp.length;
    writeFileSync(`${to}/${file.slice(0, -4).replaceAll('__', '/')}.webp`, webp);
  }
  await send('Browser.close');
  proc.kill();
  console.log(`xong: ${files.length} ảnh WebP, ${Math.round(total / 1024)} KB`);
}
