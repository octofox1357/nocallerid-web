// 홈 화면: 폰마다 다른 앱 배치, 배지, 장면이 기다리는 앱 강조.
import { $, el } from '../phone/dom.js';
import { t } from '../i18n/i18n.js';
import { hm, dateLabel } from '../phone/clock.js';

const APPS = {
  doyun: [
    { id: 'calls', ic: '✆', c: '#188038', label: 'app.calls' },
    { id: 'contacts', ic: '☻', c: '#1a73e8', label: 'app.contacts' },
    { id: 'settings', ic: '⚙', c: '#5f6368', label: 'app.settings' },
  ],
  temp: [
    { id: 'calls', ic: '✆', c: '#188038', label: 'app.calls', dock: 1 },
    { id: 'sms', ic: '✉', c: '#1a73e8', label: 'app.sms', stub: 1, dock: 1 },
    { id: 'web', ic: '◎', c: '#e37400', label: 'app.web', stub: 1, dock: 1 },
    { id: 'contacts', ic: '☻', c: '#1a73e8', label: 'app.contacts', dock: 1 },
    { id: 'photos', ic: '▦', c: '#d93025', label: 'app.photos', stub: 1 },
    { id: 'maps', ic: '⌖', c: '#188038', label: 'app.maps', stub: 1 },
    { id: 'vmail', ic: '☎', c: '#8e24aa', label: 'app.vmail', badge: 12 },
    { id: 'settings', ic: '⚙', c: '#5f6368', label: 'app.settings' },
    { id: 'homeeye', ic: '◉', c: '#5f6368', label: 'app.homeeye', after: 'web' },   // 인터넷 기록을 본 뒤에 눈에 띈다
  ],
};

export function homeApp(ctx) {
  const { game, state } = ctx;

  function open(a) {
    const next = game.openApp(a.id);
    if (next) { ctx.show('game'); ctx.go(next); return; }
    if (state.node?.app?.id === a.id) { ctx.show(a.id); return; }
    if (a.stub || a.id === 'vmail' || a.id === 'homeeye') { state.stubName = t(a.label); ctx.show('stub'); return; }
    ctx.show(a.id);
  }
  function icon(a) {
    const b = el('button', 'app-i');
    b.append(Object.assign(el('span', 'ic', a.ic), { style: `background:${a.c}` }), el('span', '', t(a.label)));
    const badge = a.id === 'calls' ? Object.keys(game.recs).length : (a.badge && !game.s.seen.vm ? a.badge : 0);
    if (badge) b.append(el('span', 'badge', badge));
    const targets = state.node ? game.openTargets(state.node) : [];
    if (targets.length === 1 && targets[0] === a.id) b.classList.add('hot');
    b.onclick = () => open(a);
    return b;
  }
  function render() {
    $('wt').textContent = hm();
    $('wd').textContent = `${dateLabel()} · ${t('phone.' + game.phone)}`;
    const chip = $('ongoing');
    chip.textContent = t('home.ongoing');
    chip.onclick = () => ctx.show(ctx.sceneView());
    $('grid').innerHTML = '';
    $('dock').innerHTML = '';
    const list = (APPS[game.phone] || APPS.temp).filter(a => !a.after || game.s.seen[a.after]);
    list.forEach(a => $(a.dock ? 'dock' : 'grid').append(icon(a)));
    // dock 지정이 없는 폰은 앞의 세 개를 dock 에 놓는다
    if (!$('dock').children.length) { list.slice(0, 3).forEach(a => $('dock').append(icon(a))); $('grid').innerHTML = ''; }
  }
  return { render };
}
