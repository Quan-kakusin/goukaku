// Chuyển động đáp lại thao tác: gập/mở mượt, và dấu trượt theo mục đang chọn.

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const timing = () => {
  const css = getComputedStyle(document.documentElement);
  return { duration: parseFloat(css.getPropertyValue('--motion-duration-fast')) || 0, easing: css.getPropertyValue('--ease-out').trim() || 'ease-out' };
};

// <details> mở và đóng bằng cách kéo chiều cao. onOpen chạy ngay khi mở để vẽ nội dung trước khi đo.
// Chỉ kéo tới đáy màn hình: bài dài hàng nghìn px thì phần khuất không cần diễn.
export function foldable(details, onOpen) {
  const summary = details.querySelector(':scope > summary');
  let running = null;
  summary.addEventListener('click', e => {
    if (e.target.closest('input, button, a')) return; // ô chọn bài nằm trong summary
    if (still()) {
      if (!details.open) onOpen?.();
      return;
    }
    e.preventDefault();
    const opening = !details.open || details.classList.contains('folding');
    const from = details.offsetHeight;
    running?.cancel();
    if (opening) {
      details.open = true;
      onOpen?.();
    }
    details.classList.toggle('folding', !opening);
    const closed = summary.offsetHeight + details.offsetHeight - details.clientHeight;
    const room = Math.max(closed, window.innerHeight - details.getBoundingClientRect().top);
    const heights = opening ? [from, Math.min(details.offsetHeight, room)] : [Math.min(from, room), closed];
    running = details.animate({ height: heights.map(n => `${n}px`), overflow: ['hidden', 'hidden'] }, { ...timing(), fill: opening ? 'none' : 'forwards' });
    running.onfinish = () => {
      if (!details.classList.contains('folding')) return;
      details.open = false;
      details.classList.remove('folding');
      running.cancel();
    };
  });
}

const lastPlace = new Map(); // vị trí lần trước của dấu trượt, để trang vẽ lại vẫn trượt từ chỗ cũ

// Thêm vào box một dấu nằm đúng chỗ phần tử khớp selector (CSS quyết định nó là ô nền hay gạch chân).
// Trả về hàm gọi lại sau khi đổi mục chọn.
export function glider(box, selector, key) {
  const mark = document.createElement('i');
  mark.className = 'glider';
  mark.setAttribute('aria-hidden', 'true');
  box.append(mark);
  const apply = ([x, y, w, h]) => {
    for (const [name, value] of [['--glide-x', x], ['--glide-y', y], ['--glide-w', w], ['--glide-h', h]]) mark.style.setProperty(name, `${value}px`);
  };
  const place = () => {
    const on = box.querySelector(selector);
    if (!on?.offsetWidth) return;
    const to = [on.offsetLeft, on.offsetTop, on.offsetWidth, on.offsetHeight];
    if (!mark.classList.contains('ready')) {
      apply(lastPlace.get(key) ?? to);
      void mark.offsetWidth;
      mark.classList.add('ready');
    }
    apply(to);
    if (key) lastPlace.set(key, to);
  };
  new ResizeObserver(place).observe(box); // chạy khi box được gắn vào trang và khi đổi cỡ
  return place;
}
