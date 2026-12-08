// 홈 화면: 폰마다 다른 앱 배치, 배지, 장면이 기다리는 앱 강조.
import { $, el } from '../phone/dom.js';
import { t } from '../i18n/i18n.js';
import { hm, dateLabel } from '../phone/clock.js';
import { icon } from '../phone/icons.js';
import { unread } from '../phone/notify.js';

const APPS = {
  doyun: [
    { id: 'calls', c: '#188038', dock: 1 },
    { id: 'contacts', c: '#1a73e8', dock: 1 },
    { id: 'settings', c: '#5f6368', dock: 1 },
  ],
  temp: [
    { id: 'calls', c: '#188038', dock: 1 },
    { id: 'sms', c: '#1a73e8', stub: 1, dock: 1 },
    { id: 'web', c: '#e37400', stub: 1, dock: 1 },
    { id: 'contacts', c: '#1a73e8', dock: 1 },
    { id: 'photos', c: '#d93025', stub: 1 },
    { id: 'maps', c: '#188038', stub: 1 },
    { id: 'vmail', c: '#8e24aa' },
    { id: 'settings', c: '#5f6368' },
    { id: 'homeeye', c: '#5f6368', after: 'web' },   // 인터넷 기록을 본 뒤에 눈에 띈다
  ],
};

export function homeApp(ctx) {
  const { game, state } = ctx;

  function open(a) {
    const next = game.openApp(a.id);
    if (next) { ctx.show('game'); ctx.go(next); return; }
    if (state.node?.app?.id === a.id) { ctx.show(a.id); return; }
    if (a.stub || a.id === 'vmail' || a.id === 'homeeye') { state.stubApp = a.id; ctx.show('stub'); return; }
    ctx.show(a.id);
  }
  function appButton(a) {
    const b = el('button', 'app-i');
    const ic = icon(a.id, 'ic');
    ic.style.background = a.c;
    b.append(ic, el('span', '', t('app.' + a.id)));
    const u = unread(game);
    const badge = a.id === 'calls' ? u.missed : a.id === 'vmail' ? u.vmail : 0;
    if (badge) b.append(el('span', 'badge', badge));
    const targets = state.node ? game.openTargets(state.node) : [];
    if (targets.length === 1 && targets[0] === a.id) b.classList.add('hot');
    b.onclick = () => open(a);
    return b;
  }
  function render() {
    if (!state.node) return;
    $('wt').textContent = hm(state.node.time);
    $('wd').textContent = `${dateLabel(state.node.time)} · ${t('phone.' + game.phone)}`;
    $('search').replaceChildren(icon('search'), el('span', '', t('home.search')));
    const chip = $('ongoing');
    chip.textContent = t('home.ongoing');
    chip.onclick = () => ctx.show(ctx.sceneView());
    chip.style.display = ctx.sceneView() === 'home' ? 'none' : '';   // 돌아갈 장면 화면이 없다
    $('grid').innerHTML = '';
    $('dock').innerHTML = '';
    const list = (APPS[game.phone] || APPS.temp).filter(a => !a.after || game.s.seen[a.after]);
    list.forEach(a => $(a.dock ? 'dock' : 'grid').append(appButton(a)));
  }
  return { render };
}
