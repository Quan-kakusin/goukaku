// Đề TOEIC (đề, audio, ảnh) có bản quyền nên không nằm trong repo hay trong bản build: chúng ở một kho Vercel Blob
// riêng tư (private). Cửa chặn (gate.js) chỉ gọi hàm này cho tài khoản chủ; hàm đọc file từ kho bằng khoá
// BLOB_READ_WRITE_TOKEN (chỉ server biết) rồi trả về cho trình duyệt. Trên máy, `npm start` đọc từ sources/toeic/.
//   /_toeic/index.json          → toeic/index.json trong kho
//   /_toeic/t01/test.json, ...  → toeic/t01/test.json, ...

export const TOEIC_PREFIX = '/_toeic/';
// Tên file chỉ gồm chữ, số, gạch; đuôi json/mp3/webp. Không có .. hay %2f nên không ra ngoài thư mục toeic/ được.
export const TOEIC_FILE = /^\/_toeic\/(?:[\w-]+\/){0,2}[\w-]+\.(?:json|mp3|webp)$/;
const TYPES = { json: 'application/json; charset=utf-8', mp3: 'audio/mpeg', webp: 'image/webp' };
export const typeOf = path => TYPES[path.split('.').pop()] ?? 'application/octet-stream';

// Một lần trả tối đa CHUNK byte audio: trình duyệt hỏi "bytes=0-" thì nhận 2 MB đầu (206) rồi tự hỏi tiếp đoạn sau.
// Giữ mỗi câu trả lời nhỏ để middleware không vượt giới hạn cỡ trả về.
export const CHUNK = 2 * 1024 * 1024;
export function clampRange(header) {
  const m = /^bytes=(\d+)-(\d*)$/.exec(header ?? '');
  if (!m) return null;
  const from = Number(m[1]);
  const to = m[2] ? Math.min(Number(m[2]), from + CHUNK - 1) : from + CHUNK - 1;
  return to >= from ? `bytes=${from}-${to}` : null;
}

const KEEP = ['content-length', 'content-range', 'accept-ranges', 'etag', 'last-modified'];

export function blobFiles(env, fetcher = fetch) {
  const token = env.BLOB_READ_WRITE_TOKEN ?? '';
  const [, , , storeId = ''] = token.split('_'); // vercel_blob_rw_<store>_<bí mật>
  if (!storeId) return null;
  const base = `https://${storeId.toLowerCase()}.private.blob.vercel-storage.com/toeic/`;
  return async (request, pathname) => {
    // identity: không nhận bản nén, để độ dài chép sang đúng với thân trả lời
    const headers = { authorization: `Bearer ${token}`, 'accept-encoding': 'identity' };
    const range = pathname.endsWith('.mp3') ? clampRange(request.headers.get('range')) : null;
    if (range) headers.range = range;
    const etag = request.headers.get('if-none-match');
    if (etag) headers['if-none-match'] = etag;
    const res = await fetcher(base + pathname.slice(TOEIC_PREFIX.length), { headers });
    if (res.status === 404) return null;
    // Kho lỗi tạm (5xx, 429...): báo 502 để app hiện "thử lại" thay vì "chưa có đề"
    if (![200, 206, 304].includes(res.status)) return new Response('Kho đề tạm lỗi', { status: 502, headers: { 'cache-control': 'no-store', 'content-type': 'text/plain; charset=utf-8' } });
    // no-cache: trình duyệt giữ bản sao nhưng lần nào cũng hỏi lại qua cửa chặn (ETag), đăng xuất là hết đọc được
    const out = new Headers({ 'content-type': typeOf(pathname), 'cache-control': 'private, no-cache', 'x-robots-tag': 'noindex, nofollow', 'x-content-type-options': 'nosniff' });
    for (const key of KEEP) if (res.headers.has(key) && (key !== 'content-length' || res.status === 206)) out.set(key, res.headers.get(key));
    return new Response(res.status === 304 ? null : res.body, { status: res.status, headers: out });
  };
}
