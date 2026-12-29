// Tải đề TOEIC từ /_toeic/ (server chỉ trả cho tài khoản chủ, xem gate/toeic-files.js; npm start đọc sources/toeic/).
//   /_toeic/index.json        { tests: [{ id: "t01", title: "Test 1" }, ...] }
//   /_toeic/t01/test.json     { id, title, cues, groups: [...], questions: { "1": {...}, ... } }
//   /_toeic/t01/audio.mp3     audio phần nghe cả đề; cues cho biết mỗi câu / nhóm câu bắt đầu, kết thúc ở giây nào
//   /_toeic/t01/img/...       ảnh Part 1, bảng biểu Part 3/4, đoạn văn Part 6/7
export const BASE = '/_toeic/';

export const asset = (test, path) => `${BASE}${test}/${path}`;
export const audioUrl = test => asset(test, 'audio.mp3');

let index = null;
const tests = new Map();

async function getJson(url) {
  const res = await fetch(url, { credentials: 'same-origin' });
  if (res.status === 404 || res.status === 403) {
    res.body?.cancel(); // không đọc thân trả lời thì huỷ, để kết nối không treo
    return null;
  }
  if (!res.ok) throw new Error(`Không tải được dữ liệu (${res.status}).`);
  return res.json();
}

// null: chưa có đề nào cho tài khoản này. Lỗi mạng thì ném lỗi để trang báo "thử lại".
export function loadIndex() {
  index ??= getJson(`${BASE}index.json`)
    .then(data => {
      if (Array.isArray(data?.tests) && data.tests.length) return data;
      index = null; // lần sau hỏi lại (vd vừa đăng nhập bằng tài khoản chủ)
      return null;
    })
    .catch(err => {
      index = null;
      throw err;
    });
  return index;
}

// Thêm vài chỉ mục cho tiện: nhóm theo id, nhóm của từng câu, các câu theo Part
export function prepare(raw) {
  const groups = new Map(raw.groups.map(g => [g.id, g]));
  const byQ = new Map();
  for (const g of raw.groups) for (const q of g.qs) byQ.set(q, g);
  return { ...raw, groupMap: groups, groupOf: q => byQ.get(Number(q)) ?? null, question: q => raw.questions[String(q)] ?? null };
}

export function loadTest(id) {
  if (!/^t\d{2}$/.test(id)) return Promise.reject(new Error('Mã đề không hợp lệ.'));
  if (!tests.has(id)) {
    tests.set(
      id,
      getJson(asset(id, 'test.json'))
        .then(raw => {
          if (!raw) throw new Error('Không tìm thấy đề này.');
          return prepare(raw);
        })
        .catch(err => {
          tests.delete(id); // "Thử lại" phải tải lại thật
          throw err;
        }),
    );
  }
  return tests.get(id);
}

export const loadTests = ids => Promise.all([...new Set(ids)].map(loadTest)).then(list => new Map(list.map(t => [t.id, t])));

// Giây bắt đầu / kết thúc của một câu (Part 1, 2) hoặc nhóm câu (Part 3, 4) trong audio của đề
export function segmentOf(test, group) {
  const first = group.qs[0];
  const cue = group.part <= 2 ? test.cues.q[first] : test.cues.g[first];
  return cue ? { from: cue[0], to: cue[1] } : null;
}

// Cả một Part liền mạch (có lời hướng dẫn ở đầu): từ đầu Part tới hết câu cuối của Part
export function partSegment(test, part) {
  const groups = test.groups.filter(g => g.part === part);
  const last = segmentOf(test, groups.at(-1));
  return { from: test.cues.parts[part], to: last.to };
}
