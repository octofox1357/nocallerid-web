// 전화 앱: 최근 기록과 녹취.
import { $, el } from '../phone/dom.js';
import { icon } from '../phone/icons.js';
import { avatar } from '../phone/avatar.js';
import { t } from '../i18n/i18n.js';
import { hm, dateLabel } from '../phone/clock.js';
import { sceneFor, sceneLines, sceneChoices } from './scene.js';

// 전화·연락처 화면 아래의 탭
export function phoneTabs(ctx, current) {
  const nav = el('div', 'tabs');
  [['calls', 'tab.recents'], ['contacts', 'tab.contacts']].forEach(([id, label]) => {
    const b = el('button', id === current ? 'on' : '', t(label));
    b.onclick = () => ctx.show(id);
    nav.append(b);
  });
  const view = $(current);
  view.querySelector('.tabs')?.remove();
  view.append(nav);
}

export function callsApp(ctx) {
  const { game, state } = ctx;
  const peerName = rec => t(rec.contact ? 'contact.' + rec.contact : 'calls.peer');
  const close = () => { state.openCall = null; render(); };

  function entry(id) {
    const rec = game.recs[id];
    const d = el('div', 'rc row' + (rec.missed ? ' miss' : ''));
    const text = el('span', 'grow');
    const sub = el('small');
    sub.append(icon(rec.missed ? 'missed' : 'incoming', 'dir'), document.createTextNode(rec.head ? t(rec.head) : ''));
    text.append(el('h4', '', peerName(rec)), sub);
    d.append(avatar(peerName(rec)), text, el('time', '', hm(rec.time)));
    d.onclick = () => { state.openCall = id; render(); };
    return d;
  }

  function render() {
    $('callsT').textContent = t('app.calls');
    const w = $('callsBody');
    w.innerHTML = '';
    phoneTabs(ctx, 'calls');
    if (state.openCall && game.recs[state.openCall]) { detail(w, game.recs[state.openCall]); return; }
    state.openCall = null;
    const scene = sceneFor(ctx, 'calls');
    if (scene) sceneLines(w, scene);
    else w.append(el('p', 'hint', t('calls.hint')));
    const ids = Object.keys(game.recs).reverse();
    if (!ids.length) w.append(el('p', 'hint', t('calls.empty')));
    let day = '';
    ids.forEach(id => {
      const label = dateLabel(game.recs[id].time);
      if (label !== day) { day = label; w.append(el('p', 'sgroup-t', day)); }
      w.append(entry(id));
    });
    if (scene) sceneChoices(ctx, w, scene);
  }
  function detail(w, rec) {
    const back = el('button', 'back', t('calls.back'));
    back.onclick = close;
    const head = el('div', 'who-head');
    head.append(avatar(peerName(rec), 'big'), el('h4', '', peerName(rec)),
      el('p', 'hint', `${dateLabel(rec.time)} ${hm(rec.time)}`), el('p', 'hint', rec.head ? t(rec.head) : ''));
    w.append(back, head);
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
