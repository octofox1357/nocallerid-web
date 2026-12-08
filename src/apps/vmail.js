// 음성사서함: app 이 vmail 인 장면은 선택지를 메시지 목록으로 보여 준다.
import { $, el } from '../phone/dom.js';
import { t } from '../i18n/i18n.js';

export function renderVmail(ctx, n) {
  const w = $('vmBody'), { rows, sub } = n.app;
  w.innerHTML = '';
  $('vmT').textContent = t('vmail.title');
  (n.lines || []).forEach(l => w.append(el('p', 'hint', t(l.k))));
  ctx.game.visibleChoices(n).forEach(c => {
    const r = el('div', 'rc vrow');
    r.append(el('h4', '', t(rows[c.i] || c.k)), el('small', '', sub[c.i] ? t(sub[c.i]) : ''));
    r.onclick = () => ctx.go(ctx.game.choose(c.i));
    w.append(r);
  });
}
