// Trang trí hai lề màn học: hai nhân vật đất sét ở góc dưới và vài bong bóng. Trả lời đúng thì gọi cheer() cho chúng nhảy lên.

import { h } from '../ui.js';

export function studyDeco(theme) {
  const el = h(
    'div',
    { class: `deco deco-${theme}`, 'aria-hidden': 'true' },
    ...['a', 'b'].map(k => h('span', { class: `deco-buddy deco-${k}` }, h('img', { src: `/art/deco-${theme}-${k}.webp`, alt: '' }))),
    ...['p', 'q', 'r'].map(k => h('span', { class: `deco-bubble deco-${k}` }, h('i'))),
  );
  el.cheer = () => {
    el.classList.remove('cheer');
    void el.offsetWidth; // chạy lại hiệu ứng khi đúng liên tiếp
    el.classList.add('cheer');
  };
  return el;
}
