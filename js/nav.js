// Thanh trên: rê vào mục có menu thì mở bảng dùng chung; cái mấu ở viền dưới trượt theo mục đang mở,
// bảng co giãn theo nội dung của mục đó.
const CLOSE_DELAY_MS = 140; // đủ để chuột đi qua khe giữa thanh và bảng

export function setupNav(bar = document.querySelector('.nav')) {
  const items = [...bar.querySelectorAll('.nav-item')];
  let timer = 0;

  function open(item) {
    clearTimeout(timer);
    const menu = item.querySelector('.menu');
    if (!menu.offsetWidth) return; // điện thoại: thanh dưới không có menu
    const link = item.querySelector(':scope > a').getBoundingClientRect();
    const fresh = !bar.classList.contains('open');
    // mở lần đầu thì đặt mấu và bảng vào đúng chỗ ngay, không trượt từ vị trí cũ
    if (fresh) bar.classList.add('snap');
    bar.style.setProperty('--notch-x', `${link.left + link.width / 2 - bar.getBoundingClientRect().left}px`);
    bar.style.setProperty('--panel-w', `${menu.offsetWidth}px`);
    bar.style.setProperty('--panel-h', `${menu.offsetHeight}px`);
    if (fresh) {
      void bar.offsetWidth;
      bar.classList.remove('snap');
    }
    for (const other of items) other.classList.toggle('open', other === item);
    bar.classList.add('open');
  }

  function close() {
    clearTimeout(timer);
    bar.classList.remove('open');
    for (const item of items) item.classList.remove('open');
  }

  const closeSoon = () => {
    clearTimeout(timer);
    timer = setTimeout(close, CLOSE_DELAY_MS);
  };

  for (const item of items) {
    item.addEventListener('pointerenter', e => e.pointerType !== 'touch' && open(item));
    item.addEventListener('pointerleave', e => e.pointerType !== 'touch' && closeSoon());
    item.addEventListener('focusin', e => e.target.matches(':focus-visible') && open(item));
    item.addEventListener('focusout', e => !item.contains(e.relatedTarget) && closeSoon());
    item.addEventListener('click', e => {
      if (!e.target.closest('a')) return;
      close();
      document.activeElement?.blur();
    });
  }
  for (const link of bar.querySelectorAll('nav > a, .wordmark')) link.addEventListener('pointerenter', closeSoon);
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    // đang đứng trong bảng thì trả tiêu điểm về mục menu trước khi đóng
    items.find(item => item.contains(document.activeElement))?.querySelector(':scope > a').focus();
    close();
  });
  window.addEventListener('resize', close);
}
