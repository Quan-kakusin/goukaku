// Chuyển một buổi học (thẻ lật / gõ) từ trang bộ từ sang màn hình học. Chỉ nằm trong bộ nhớ: tải lại trang giữa chừng thì về trang Từ vựng.
// cfg: { mode: 'flash' | 'typing', deck: id bộ, label, cards: [thẻ] (thẻ lật) hoặc items: [từ để gõ], front?, kanji?, kata?, back: hash quay về }

let pending = null;

export function startStudy(cfg) {
  pending = cfg;
  // Đang ở màn hình học (làm lại từ trang kết quả) thì hash không đổi nên không có sự kiện hashchange: tự phát
  if (location.hash === '#/study') window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = '#/study';
}

export function takeStudy() {
  const p = pending;
  pending = null;
  return p;
}
