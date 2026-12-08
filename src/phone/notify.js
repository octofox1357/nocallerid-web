// 알림: 안 본 것(상태바·잠금 화면·배지)과 위에서 내려오는 배너.
import { $, el } from './dom.js';
import { icon } from './icons.js';
import { t } from '../i18n/i18n.js';
import { sfx, buzz } from '../audio/sfx.js';

export const VOICEMAILS = 12;

export function unread(game) {
  const onTemp = game.phone === 'temp';
  return {
    missed: onTemp ? Object.values(game.recs).filter(r => r.missed).length : 0,
    vmail: onTemp && game.s.seen.vm0 && !game.s.seen.vm ? VOICEMAILS : 0,
  };
}

export function card(app, text, when) {
  const d = el('div', 'ncard');
  const body = el('div');
  const head = el('p', 'nhead');
  head.append(el('b', '', t('app.' + app)), el('small', '', when));
  body.append(head, el('p', 'ntext', text));
  d.append(icon(app, 'nic ' + app), body);
  return d;
}

// 배너는 CSS 애니메이션이 끝나면 스스로 사라진다 (타이머 없음). stay 는 누를 때까지 남는다.
export function showBanner(notify, onTap) {
  const box = $('banner');
  box.replaceChildren();
  if (!notify) return;
  const c = card(notify.app, t(notify.text), t('notify.now'));
  c.onclick = () => { c.remove(); onTap?.(); };
  if (notify.stay) c.classList.add('stay');
  else c.addEventListener('animationend', () => c.remove());
  box.append(c);
  sfx('notification');
  buzz([40, 60, 40]);
}
