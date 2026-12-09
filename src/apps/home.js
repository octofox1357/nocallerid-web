// 홈 화면: 폰마다 다른 앱 배치, 배지, 장면이 기다리는 앱 강조.
import { $, el } from '../phone/dom.js';
import { t } from '../i18n/i18n.js';
import { hm, dateLabel } from '../phone/clock.js';
import { icon } from '../phone/icons.js';
import { unread } from '../phone/notify.js';

// 어떤 앱이 깔려 있는지는 data/phone.json, 색과 자리는 여기.
const LOOK = {
  calls: { c: '#188038', dock: 1 }, sms: { c: '#1a73e8', dock: 1 }, web: { c: '#e37400', dock: 1 },
  contacts: { c: '#1a73e8', dock: 1 }, photos: { c: '#d93025' }, memo: { c: '#f9ab00' },
  vmail: { c: '#8e24aa' }, settings: { c: '#5f6368' },
  homeeye: { c: '#5f6368', after: 'boot' },   // 집에서 다시 켰을 때 눈에 띈다
};

export function homeApp(ctx) {
  const { game, state } = ctx;
  let since = '', visits = 0;    // 새로 본 것 없이 홈에 돌아온 횟수. 저장하지 않는다.
  function lost() {
    const key = `${game.s.node}:${Object.keys(game.s.opened).length}`;
    visits = key === since ? visits + 1 : 0;
    since = key;
    return visits >= 3 ? game.stuckTarget(state.node) : null;
  }

  function open(a) {
    const next = game.openApp(a.id);
    if (next) { ctx.show('game'); ctx.go(next); return; }
    state.thread = state.memo = state.album = state.openCall = null;
    ctx.show(a.id);
  }
  function appButton(a, nudge) {
    const b = el('button', 'app-i');
    const ic = icon(a.id, 'ic');
    ic.style.background = a.c;
    b.append(ic, el('span', '', t('app.' + a.id)));
    const u = unread(game);
    const badge = { calls: u.missed, vmail: u.vmail, sms: u.sms }[a.id];
    if (badge) b.append(el('span', 'badge', badge));
    const targets = state.node ? game.openTargets(state.node) : [];
    const unfinished = !targets.length && state.node?.app?.id === a.id;   // 할 일이 남은 앱에서 나와 있다
    if (unfinished || (targets.length === 1 && targets[0] === a.id) || nudge === a.id) b.classList.add('hot');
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
    chip.style.display = ctx.sceneView() === 'game' ? '' : 'none';   // 이야기 화면에서 벗어났을 때만
    $('grid').innerHTML = '';
    $('dock').innerHTML = '';
    const list = game.list('apps').map(id => ({ id, ...LOOK[id] })).filter(a => !a.after || game.s.seen[a.after]);
    const nudge = lost();
    list.forEach(a => $(a.dock ? 'dock' : 'grid').append(appButton(a, nudge)));
  }
  return { render };
}
