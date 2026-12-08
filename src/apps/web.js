// 인터넷 앱: 주소창과 방문 기록. 장면의 첫 screen 줄은 주소창 제목, 나머지 screen 줄은 검색 기록.
import { el } from '../phone/dom.js';
import { icon } from '../phone/icons.js';
import { t } from '../i18n/i18n.js';
import { sceneLine, sceneChoices } from './scene.js';

export function renderWeb(ctx, w, n) {
  const [title, ...entries] = (n.lines || []).filter(l => l.kind === 'screen');
  if (title) {
    const bar = el('div', 'urlbar');
    bar.append(icon('search'), el('span', '', t(title.k)));
    w.append(bar);
  }
  const list = el('div', 'history');
  entries.forEach(l => {
    const row = el('div', 'hrow');
    row.append(icon('search'), el('span', '', t(l.k)));
    list.append(row);
  });
  w.append(list, ...(n.lines || []).filter(l => l.kind !== 'screen').map(sceneLine));
  sceneChoices(ctx, w, n);
}
