// Tranh đất sét nhiều lớp (nền đứng yên + từng vật chuyển động), dùng ở trang chủ và màn "chưa có đề"
import { h } from '../ui.js';
import { BAND_PARTS } from '../hero-layers.js';

export const place = ({ left, top, width }) => `left:${left}%;top:${top}%;width:${width}%`;

export function clayScene(art, extra = '') {
  return h(
    'div',
    { class: `band-art ${extra}`.trim(), 'aria-hidden': 'true' },
    h('img', { src: `/art/${art}.webp`, alt: '', width: 840, height: 546, loading: 'lazy' }),
    ...BAND_PARTS[art].map(p => h('img', { class: `layer part-${art}-${p.name}`, src: `/art/${art}-${p.name}.webp`, alt: '', loading: 'lazy', style: place(p) })),
  );
}
