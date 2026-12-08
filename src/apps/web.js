// 인터넷 앱: 방문 기록. 앱을 열면 기록을 본 것으로 친다.
import { $, el } from '../phone/dom.js';
import { icon } from '../phone/icons.js';
import { t } from '../i18n/i18n.js';
import { day, hm } from '../phone/clock.js';
import { sendable } from '../phone/share.js';

export function webApp(ctx) {
  const { game } = ctx;
  return {
    render() {
      $('web').querySelector('.bar b').textContent = t('app.web');
      const w = $('web').querySelector('.body');
      const bar = el('div', 'urlbar');
      bar.append(icon('search'), el('span', '', t('web.title')));
      w.replaceChildren(bar);
      let date = '', list = null;
      const entries = game.list('web');
      entries.forEach(e => {
        if (day(e.at) !== date) {
          date = day(e.at);
          list = el('div', 'history');
          w.append(el('p', 'sgroup-t', date), list);
        }
        const row = el('div', 'hrow');
        row.append(icon('search'), el('span', 'grow', t(e.k)), el('time', '', hm(e.at)));
        list.append(sendable(ctx, row, e.id));
      });
      if (entries.length) ctx.opened(entries[0].id);
    },
  };
}
