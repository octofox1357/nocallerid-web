// 앱 화면에서 진행되는 장면의 공통 부분: 줄과 목록형 선택지.
import { el } from '../phone/dom.js';
import { icon } from '../phone/icons.js';
import { t, lang } from '../i18n/i18n.js';
import { playVoice } from '../audio/audio.js';

export const sceneFor = (ctx, appId) => (ctx.state.node?.app?.id === appId ? ctx.state.node : null);
export const pick = (ctx, c) => () => ctx.go(ctx.game.choose(c.i));

export function sceneLine(l) {
  if (l.kind !== 'say') return el('p', l.kind === 'sys' ? 'note' : 'hint', t(l.k));
  const e = el('span', l.who === 'me' ? 'rl me' : 'rl');
  e.append(el('b', '', t('who.' + l.who)), document.createTextNode(t(l.k)));
  if (l.v) e.onclick = () => playVoice(l.v, lang);
  return e;
}
export const sceneLines = (w, n) => (n.lines || []).forEach(l => w.append(sceneLine(l)));

// toggle·code·tile 선택지는 각 앱이 자기 모양으로 그린다. 나머지는 목록 행.
export function sceneChoices(ctx, w, n) {
  ctx.game.visibleChoices(n).filter(c => !c.toggle && !c.code && !c.tile).forEach(c => {
    if (c.open) {                      // 다른 앱으로: 홈으로 나가서 그 앱을 직접 누른다
      const b = el('button', 'go', t(c.k));
      b.onclick = () => ctx.show('home');
      w.append(b);
      return;
    }
    const row = el('button', 'rc row');
    const text = el('span', 'grow');
    text.append(el('h4', '', t(n.app.rows?.[c.i] || c.k)));
    if (n.app.sub?.[c.i]) text.append(el('small', '', t(n.app.sub[c.i])));
    row.append(text, icon('chevron', 'chev'));
    row.onclick = pick(ctx, c);
    w.append(row);
  });
}
