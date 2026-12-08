// 인터넷 앱: 주소창과 방문 기록. 장면의 첫 sys 줄은 목록 제목, 나머지 sys 줄은 검색 기록.
import { el } from '../phone/dom.js';
import { icon } from '../phone/icons.js';
import { t } from '../i18n/i18n.js';
import { sceneLine, sceneChoices } from './scene.js';

export function renderWeb(ctx, w, n) {
  const bar = el('div', 'urlbar');
  bar.append(icon('search'), el('span', '', t('web.history')));
  w.append(bar);
  const list = el('div', 'history');
  const rest = [];
  (n.lines || []).forEach(l => {
    if (l.kind !== 'sys') { rest.push(l); return; }
    const row = el('div', 'hrow');
    row.append(icon('search'), el('span', '', t(l.k)));
    list.append(row);
  });
  w.append(list, ...rest.map(sceneLine));
  sceneChoices(ctx, w, n);
}
