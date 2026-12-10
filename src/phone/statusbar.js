// 상태바: 이야기 속 시각, 알림 아이콘, 위치·비행기 모드·신호·배터리.
import { $, el } from './dom.js';
import { icon } from './icons.js';
import { hm } from './clock.js';
import { unread } from './notify.js';

export function renderStatus(game, n, flips) {
  const left = el('span', 'sb-l');
  left.append(el('b', '', hm(n.time)));
  const u = unread(game);
  if (u.missed) left.append(icon('missed'));
  if (u.vmail) left.append(icon('vmail'));
  const right = el('span', 'sb-r');
  const v = game.statusOf(n);          // 지금 손에 든 폰의 값
  if (!v.noloc) right.append(icon('pin'));
  if (v.air) right.append(...(v.wifi ? [icon('wifi')] : []), icon('plane'));   // 비행기 모드에서도 와이파이만 다시 켤 수 있다
  else right.append(...(flips?.wifi ? [] : [icon('wifi')]), icon('signal'));
  const batt = el('span', 'batt' + (v.batt <= 15 ? ' low' : ''));
  const fill = el('i');
  fill.style.width = `${v.batt}%`;
  batt.append(fill);
  right.append(el('em', '', `${v.batt}%`), batt);
  if (v.charging) right.append(icon('bolt'));
  $('sb').replaceChildren(left, right);
}
