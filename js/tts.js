// Đọc tiếng Nhật bằng Web Speech API của trình duyệt (không cần file âm thanh).

const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
let voice = null;
let maleVoice = null;

// Máy có thể có nhiều giọng Nhật (Edge: Nanami nữ, Keita nam...): mỗi giới một giọng, giọng "Natural" nghe thật nhất
const FEMALE = /nanami|七海|haruka|ayumi|sayaka|kyoko|o-ren|female/i; // Edge đặt tên giọng Natural bằng chữ Nhật
const MALE = /keita|圭太|daichi|大智|naoki|直紀|ichiro|otoya|hattori|\bmale/i;
const best = list => list.find(v => /natural|premium|enhanced/i.test(v.name)) ?? list[0] ?? null;

export function chooseVoices(voices) {
  const ja = voices.filter(v => v.lang.startsWith('ja'));
  const female = best(ja.filter(v => FEMALE.test(v.name))) ?? best(ja.filter(v => !MALE.test(v.name))) ?? ja[0] ?? null;
  const male = best(ja.filter(v => MALE.test(v.name)));
  return { female, male: male === female ? null : male };
}

function pickVoice() {
  ({ female: voice, male: maleVoice } = chooseVoices(speechSynthesis.getVoices()));
}

if (supported) {
  pickVoice();
  // Danh sách giọng thường nạp muộn nên phải nghe sự kiện này
  speechSynthesis.addEventListener('voiceschanged', pickVoice);
}

// Trả về false nếu máy chưa có giọng tiếng Nhật
export function speak(text) {
  if (!supported || !voice) return false;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ja-JP';
  u.voice = voice;
  u.rate = 0.9;
  speechSynthesis.speak(u);
  return true;
}

export const hasJapaneseVoice = () => supported && voice !== null;

// Đọc một đoạn hội thoại: lines = [[người nói, câu], ...]. Nam dùng giọng nam nếu máy có, không thì hạ cao độ; người dẫn ('ナ') để nguyên.
// Trả về { stop, done }: done là Promise kết thúc khi đọc hết hoặc bị dừng.
const PITCH = { 女: 1.25, 男: 0.8, ナ: 1 };
const PITCH_TWO = { 女: 1.15, 男: 1, ナ: 1 }; // đã có giọng nam riêng thì chỉ cần tách người nữ khỏi người dẫn
// onLine(i): gọi khi bắt đầu đọc câu i, và onLine(-1) khi đọc xong hoặc bị dừng (để tô câu đang đọc).
export function speakScript(lines, { rate = 0.85, onLine = () => {} } = {}) {
  if (!supported || !voice) return { stop() {}, done: Promise.resolve(false) };
  speechSynthesis.cancel();
  let stopped = false;
  const done = new Promise(resolve => {
    const next = i => {
      if (stopped || i >= lines.length) {
        onLine(-1);
        resolve(!stopped);
        return;
      }
      onLine(i);
      const [who, line] = lines[i];
      const u = new SpeechSynthesisUtterance(line);
      u.lang = 'ja-JP';
      u.voice = who === '男' && maleVoice ? maleVoice : voice;
      u.rate = rate;
      u.pitch = (maleVoice ? PITCH_TWO : PITCH)[who] ?? 1;
      u.onend = () => setTimeout(() => next(i + 1), 450);
      u.onerror = () => {
        onLine(-1);
        resolve(false);
      };
      speechSynthesis.speak(u);
    };
    next(0);
  });
  return {
    stop() {
      stopped = true;
      speechSynthesis.cancel();
    },
    done,
  };
}
