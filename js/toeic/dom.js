// Tiện ích DOM cho góc TOEIC (giống js/ui.js của app tiếng Nhật nhưng không kéo theo dữ liệu tiếng Nhật).

import { glider } from '../motion.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

// Tạo phần tử DOM. Không dùng innerHTML nên chữ trong dữ liệu luôn an toàn.
export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v || '';
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k in el && !k.includes('-')) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(Infinity).filter(c => c != null && c !== false));
  return el;
}

// Như el.replaceChildren(...) nhưng bỏ qua false/null/undefined
export function fill(el, ...kids) {
  el.replaceChildren(...kids.flat(Infinity).filter(c => c != null && c !== false));
}

export function icon(...paths) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  for (const d of paths) {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', d);
    svg.append(p);
  }
  return svg;
}

export const ICON = {
  play: ['M8 5.5v13l10.5-6.5z'],
  pause: ['M8 5v14', 'M16 5v14'],
  replay: ['M4 12a8 8 0 1 0 2.4-5.7', 'M4 4v4.5h4.5'],
  back: ['M15 5l-7 7 7 7'],
  next: ['M9 5l7 7-7 7'],
  flag: ['M6 21V4', 'M6 4h11l-2 4 2 4H6'],
  star: ['M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z'],
  check: ['M5 12.5l4.5 4.5L19 7.5'],
  close: ['M6 6l12 12', 'M18 6 6 18'],
  grid: ['M4 4h6v6H4z', 'M14 4h6v6h-6z', 'M4 14h6v6H4z', 'M14 14h6v6h-6z'],
  text: ['M5 6h14', 'M5 11h14', 'M5 16h9'],
};

let toastTimer = 0;
export function toast(msg) {
  document.querySelector('.toast')?.remove();
  clearTimeout(toastTimer);
  const el = h('div', { class: 'toast', role: 'status' }, msg);
  document.body.append(el);
  toastTimer = setTimeout(() => el.remove(), 3200);
}

// Vòng điểm (fraction 0..1) có chữ ở giữa; cùng kiểu .ring của app tiếng Nhật
export function ring(fraction, { label, sub, description }) {
  const pct = Math.round(Math.min(1, Math.max(0, fraction)) * 100);
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 36 36');
  svg.setAttribute('aria-hidden', 'true');
  const circle = cls => {
    const c = document.createElementNS(SVG_NS, 'circle');
    for (const [k, v] of Object.entries({ cx: 18, cy: 18, r: 16, pathLength: 100, class: cls })) c.setAttribute(k, v);
    return c;
  };
  const value = circle('ring-value');
  value.style.strokeDasharray = `${pct} 100`;
  if (pct === 0) value.style.display = 'none';
  svg.append(circle('ring-track'), value);
  return h('div', { class: 'ring', role: 'img', 'aria-label': description ?? `${label} ${sub}` }, svg, h('div', { class: 'ring-label', 'aria-hidden': 'true' }, h('strong', null, label), h('small', null, sub)));
}

export function download(name, text, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = h('a', { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const mmss = sec => {
  const s = Math.max(0, Math.round(sec));
  const hh = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return hh ? `${hh}:${String(mm).padStart(2, '0')}:${ss}` : `${mm}:${ss}`;
};

export const spoken = sec => {
  const m = Math.round(sec / 60);
  if (m < 1) return `${Math.round(sec)} giây`;
  return m >= 60 ? `${Math.floor(m / 60)} giờ ${m % 60 ? `${m % 60} phút` : ''}`.trim() : `${m} phút`;
};

// "30/12 · 14:05"; hôm nay thì "Hôm nay · 14:05"
export function dateText(at) {
  const d = new Date(at);
  const pad = n => String(n).padStart(2, '0');
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return `Hôm nay · ${time}`;
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}${d.getFullYear() === today.getFullYear() ? '' : `/${d.getFullYear()}`} · ${time}`;
}

// Hàng thẻ gạch chân dùng chung (cùng kiểu .tabs của app tiếng Nhật)
export function tabs(label, items, active) {
  return h(
    'nav',
    { class: 'tabs', 'aria-label': label },
    items.map(([href, text, key]) => h('a', { href, 'aria-current': key === active ? 'page' : null }, text)),
  );
}

// Ô nền trượt của hộp chọn (.segmented) và gạch chân trượt của tab (.tabs), như app tiếng Nhật.
// Theo dõi cả trang: hộp mới vẽ ra tự có dấu trượt, đổi aria-pressed là dấu trượt theo.
export function autoGlide(root) {
  const places = new WeakMap();
  const scan = () => {
    for (const box of root.querySelectorAll('.segmented, .tabs')) {
      if (places.has(box)) continue;
      const tabsRow = box.classList.contains('tabs');
      places.set(box, glider(box, tabsRow ? '[aria-current="page"]' : '[aria-pressed="true"]', tabsRow ? `toeic:${box.getAttribute('aria-label')}` : null));
    }
  };
  new MutationObserver(records => {
    scan();
    for (const r of records) if (r.type === 'attributes') places.get(r.target.closest('.segmented, .tabs'))?.();
  }).observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-current'] });
  scan();
}
