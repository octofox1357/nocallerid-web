// 전화 앱: 통화 기록과 녹취.
import { $, el } from '../phone/dom.js';
import { t } from '../i18n/i18n.js';
import { sceneFor, sceneLines, sceneChoices } from './scene.js';

export function callsApp(ctx) {
  const { game, state } = ctx;
  const peerName = rec => t(rec.contact ? 'contact.' + rec.contact : 'calls.peer');
  const close = () => { state.openCall = null; render(); };

  function render() {
    $('callsT').textContent = t('app.calls');
    const w = $('callsBody');
    w.innerHTML = '';
    if (state.openCall && game.recs[state.openCall]) { detail(w, game.recs[state.openCall]); return; }
    state.openCall = null;
    const scene = sceneFor(ctx, 'calls');
    if (scene) sceneLines(w, scene);
    else w.append(el('p', 'hint', t('calls.hint')));
    const ids = Object.keys(game.recs);
    if (!ids.length) w.append(el('p', 'hint', t('calls.empty')));
    ids.reverse().forEach(id => {
      const rec = game.recs[id];
      const d = el('div', rec.missed ? 'rc miss' : 'rc');
      d.append(el('h4', '', peerName(rec) + (rec.missed ? ' ↙' : '')), el('small', '', rec.head ? t(rec.head) : ''));
      d.onclick = () => { state.openCall = id; render(); };
      w.append(d);
    });
    if (scene) sceneChoices(ctx, w, scene);
  }
  function detail(w, rec) {
    const back = el('button', 'back', t('calls.back'));
    back.onclick = close;
    w.append(back, el('h4', '', peerName(rec)), el('p', 'hint', rec.head ? t(rec.head) : ''));
    rec.lines.forEach(({ k, who }) => {
      const e = el('span', 'rl');
      if (who) {
        if (who === 'me') e.classList.add('me');
        e.append(el('b', '', who === 'me' ? t('calls.me') : peerName(rec)), document.createTextNode(t(k)));
      } else { e.classList.add('nv'); e.textContent = t(k); }
      w.append(e);
    });
    if (rec.contact) {
      const memo = el('button', 'mb', `${t('calls.memo')} ${peerName(rec)}`);
      memo.onclick = () => { state.openContact = rec.contact; ctx.show('contacts'); };
      w.append(memo);
    }
  }
  return {
    render,
    back: () => { if (!state.openCall) return false; close(); return true; },
  };
}
