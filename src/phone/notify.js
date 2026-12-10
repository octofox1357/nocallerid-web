// 알림: 안 본 것(상태바·잠금 화면·배지)과 위에서 내려오는 배너.
import { $, el } from './dom.js';
import { icon } from './icons.js';
import { t } from '../i18n/i18n.js';
import { sfx, buzz } from '../audio/sfx.js';

export function unread(game) {
  const onTemp = game.phone === 'temp';
  const on = !!game.s.node;            // 시작하기 전 잠금 화면에는 아무것도 없다
  return {
    missed: on && onTemp ? Object.entries(game.recs).filter(([id, r]) => r.missed && !game.s.opened['rec_' + id]).length : 0,
    vmail: on ? game.list('vmail').filter(m => !m.dead && !game.s.opened[m.id]).length : 0,
    sms: on ? game.threads().reduce((sum, th) => sum + game.unreadIn(th), 0) : 0,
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
// stay 는 홈·이야기 화면에서만, pin 은 앱을 보는 중에도 남는다.
export function showBanner(notify, onTap, mayStay = true) {
  const box = $('banner');
  box.replaceChildren();
  if (!notify) return;
  const c = card(notify.app, t(notify.text), t(notify.phone ? 'notify.on.' + notify.phone : 'notify.now'));   // 다른 폰에 온 알림은 어느 폰인지 적는다
  c.onclick = () => { c.remove(); onTap?.(); };
  if (notify.pin || (notify.stay && mayStay)) c.classList.add('stay');
  else c.addEventListener('animationend', () => c.remove());
  box.append(c);
  sfx('notification');
  buzz([40, 60, 40]);
}
