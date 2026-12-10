// 메모 앱: 목록과 내용.
import { $, el, backButton } from '../phone/dom.js';
import { icon } from '../phone/icons.js';
import { t } from '../i18n/i18n.js';
import { day, dayTime } from '../phone/clock.js';
import { sendable } from '../phone/share.js';

export function memoApp(ctx) {
  const { game, state } = ctx;
  const close = () => { state.memo = null; render(); };

  function render() {
    $('memo').querySelector('.bar b').textContent = t('app.memo');
    const w = $('memo').querySelector('.body');
    const list = game.list('memo'), open = list.find(m => m.id === state.memo);
    if (open) {
      const back = backButton(t('memo.back'));
      back.onclick = close;
      const paper = el('div', 'paper');
      paper.append(el('h4', '', t(open.k)), el('small', '', dayTime(open.at)), el('p', '', t(open.body)));
      w.replaceChildren(back, sendable(ctx, paper, open.id));
      return;
    }
    w.replaceChildren(...list.map(m => {
      const row = el('button', 'rc row');
      const text = el('span', 'grow');
      text.append(el('h4', '', t(m.k)), el('small', '', day(m.at)));
      row.append(text, icon('chevron', 'chev'));
      row.onclick = () => { state.memo = m.id; render(); ctx.opened(m.id); };
      return sendable(ctx, row, m.id);
    }));
  }
  return {
    render,
    back: () => { if (!state.memo) return false; close(); return true; },
  };
}
