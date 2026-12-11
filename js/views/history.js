// Luyện thi → Lịch sử: thống kê các lần làm đề và danh sách để xem lại kết quả.

import { h, show, toast, testTabs } from '../ui.js';
import { getState, save, clearExams } from '../storage.js';
import { SECTIONS } from '../questions.js';
import { historyStats, verdict, formatDuration, PASS_PERCENT } from '../exam.js';

export function mount(root) {
  const exams = getState().exams;
  const stats = historyStats(exams);

  const statsPanel = h(
    'section',
    { class: 'card' },
    h('h2', null, 'Kết quả của bạn'),
    h(
      'div',
      { class: 'stats' },
      h('div', { class: 'stat' }, h('strong', null, String(stats.count)), h('span', null, 'Lần làm đề')),
      h('div', { class: 'stat' }, h('strong', null, `${stats.average}%`), h('span', null, 'Điểm trung bình')),
      h('div', { class: 'stat' }, h('strong', null, `${stats.best}%`), h('span', null, 'Cao nhất')),
      h('div', { class: 'stat' }, h('strong', null, String(stats.questions)), h('span', null, 'Câu đã làm')),
    ),
    ...Object.entries(stats.bySection).map(([k, p]) => {
      const fill = h('span', { class: p >= PASS_PERCENT ? 'ok' : 'low' });
      fill.style.width = `${p}%`;
      return h('div', { class: 'break-row' }, h('span', null, SECTIONS[k]), h('div', { class: 'bar', role: 'img', 'aria-label': `${SECTIONS[k]}: ${p}%` }, fill), h('strong', null, `${p}%`));
    }),
    stats.weakLessons.length > 0 &&
      h(
        'div',
        { class: 'lesson-chips' },
        h('p', { class: 'muted' }, 'Bài làm chưa tốt trong các đề ôn tập, nên xem lại từ vựng:'),
        ...stats.weakLessons.map(w => h('a', { class: 'chip weak', href: '#/words' }, `Bài ${w.lesson}: đúng ${w.percent}% (${w.total} câu)`)),
      ),
  );

  const list = h(
    'section',
    { class: 'card' },
    h('h2', null, 'Các lần làm đề'),
    h(
      'ul',
      { class: 'history' },
      ...exams.map(e => {
        const v = verdict(e.percent);
        return h(
          'li',
          null,
          h(
            'a',
            { class: 'history-row', href: `#/exam/result/${e.id}`, 'aria-label': `${e.title}, ${e.percent} phần trăm, ${v.label}. Xem kết quả chi tiết` },
            h('span', { class: 'hr-main' }, h('strong', null, e.title), h('small', { class: 'muted' }, `${e.mode === 'exam' ? 'Thi thử' : 'Luyện tập'} · ${e.items.length} câu · ${formatDuration(e.seconds)} · ${new Date(e.at).toLocaleDateString('vi-VN')}`)),
            h('span', { class: `verdict ${v.key}` }, `${e.percent}% ${v.label}`),
          ),
        );
      }),
    ),
    h(
      'button',
      {
        class: 'btn danger small',
        type: 'button',
        onclick: () => {
          if (!confirm('Xóa toàn bộ lịch sử làm đề? Sổ lỗi sai và tiến độ ôn từ vẫn giữ nguyên.')) return;
          clearExams();
          save();
          toast('Đã xóa lịch sử làm đề.');
          mount(root);
        },
      },
      'Xóa lịch sử',
    ),
  );

  show(
    root,
    testTabs('history'),
    h('header', { class: 'page-head' }, h('h1', null, 'Lịch sử')),
    exams.length === 0
      ? h('section', { class: 'card empty-state' }, h('img', { class: 'empty-bob', src: '/icons/history.webp', alt: '', width: 96, height: 96 }), h('p', { class: 'muted' }, 'Chưa có lần làm đề nào. Làm một đề ở tab Đề thi để xem điểm, thống kê và lịch sử tại đây.'), h('a', { class: 'btn primary', href: '#/exams' }, 'Đến Đề thi'))
      : [statsPanel, list],
  );
  return undefined;
}
