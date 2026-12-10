// 설정 앱. 장면이 기다리는 스위치는 이야기를 넘기고, app.free 의 스위치는 켜고 끄기만 된다. 나머지는 지금 장면의 상태를 보여 준다.
import { $, el } from '../phone/dom.js';
import { icon } from '../phone/icons.js';
import { t } from '../i18n/i18n.js';
import { soundOn, setSound, sfx, buzz } from '../audio/sfx.js';
import { renderStatus } from '../phone/statusbar.js';
import { hm } from '../phone/clock.js';

const ICONS = { wifi: 'wifi', air: 'plane', data: 'data', loc: 'pin' };

// 장면이 앱 안이면 done(이미 바꾼 항목), 밖이면 상태바와 같은 air·noloc 값으로.
const isDone = (n, key) => (n.app?.done
  ? n.app.done.includes(key)
  : key === 'loc' ? !!n.noloc : key === 'wifi' ? !!n.air && !n.wifi : !!n.air);

function row(iconName, label, value) {
  const r = el('button', 'srow');
  const text = el('span', 'grow', label);
  r.append(icon(iconName, 'sic c-' + iconName), text);
  if (value !== undefined) r.append(el('small', '', value));
  return r;
}
function group(title, ...rows) {
  const g = el('div', 'sgroup');
  g.append(...rows);
  return [el('p', 'sgroup-t', t(title)), g];
}

export function settingsApp(ctx) {
  const { game, state } = ctx;
  function render() {
    $('stT').textContent = t('app.settings');
    const w = $('stBody');
    w.innerHTML = '';
    const n = state.node;
    if (!n) return;
    const choices = n.app?.id === 'settings' ? game.visibleChoices(n) : [];
    const status = game.statusOf(n), mine = game.onStage();   // mine: 장면이 벌어지는 폰을 들고 있다
    const toggle = key => {
      const free = !!n.app?.free?.includes(key);
      const done = isDone(status, key) || (free && !!state.flips[key]);
      const on = key === 'air' ? done : !done && !(key === 'data' && isDone(status, 'air'));
      const r = row(ICONS[key], t('setting.' + key), t(on ? 'setting.on' : 'setting.off'));
      r.classList.add('sw');
      if (on) r.classList.add('on');
      r.append(el('i'));
      const c = choices.find(x => x.toggle === key);
      if (c) r.onclick = () => ctx.go(game.choose(c.i));
      else if (free) r.onclick = () => { state.flips[key] = !state.flips[key]; renderStatus(game, n, state.flips); render(); };
      else r.disabled = true;
      return r;
    };
    const sound = row('sound', t('set.sound'), t(soundOn() ? 'setting.on' : 'setting.off'));
    sound.classList.add('sw');
    if (soundOn()) sound.classList.add('on');
    sound.append(el('i'));
    sound.onclick = () => { setSound(!soundOn()); render(); };
    // 소리 모드: 진동이면 전화가 와도 벨소리가 나지 않는다
    const vibrate = mine && !!game.s.flags.vibrate;
    const mode = row('bell', t('set.mode'), t(vibrate ? 'set.mode.vibrate' : 'set.mode.ring'));
    mode.disabled = !mine;                  // 내 폰의 벨소리는 이야기에 나오지 않는다
    mode.onclick = () => {
      game.setVibrate(!vibrate);
      ctx.store.save(game.s);
      if (!vibrate) { sfx('vibrate'); buzz([200, 100, 200]); }
      render();
    };
    const about = row('info', t('set.about'), t('phone.' + game.phone));
    about.disabled = true;
    const restart = el('button', 'btn', t('settings.restart'));
    restart.onclick = () => {
      restart.textContent = t('settings.confirm');
      restart.onclick = ctx.restart;
    };
    // 이 폰이 밖으로 남긴 기록: 상대가 볼 수 있는 것은 이것뿐이다 (글로 경고하지 않고 기록만 보여 준다)
    const sent = game.phone === 'temp' ? (game.s.dialed || []).filter(d => d.phone === 'temp') : [];
    const conn = [
      ...game.list('conn').map(c => ({ icon: c.icon || 'info', text: t(c.k), at: c.at })),
      ...sent.map(d => ({ icon: 'outgoing', text: t('set.conn.call', { name: t(d.name) }), at: d.time })),
    ].sort((a, b) => a.at.localeCompare(b.at)).map(c => row(c.icon, c.text, hm(c.at)));
    conn.forEach(r => { r.disabled = true; });
    w.append(
      ...group('set.group.net', toggle('wifi'), toggle('air'), toggle('data')),
      ...(conn.length ? group('set.group.conn', ...conn) : []),
      ...group('set.group.loc', toggle('loc')),
      ...group('set.group.sound', mode, sound),
      ...group('set.group.phone', about),
    );
    w.append(el('p', 'hint settings-end', t('settings.hint')), restart);
  }
  return { render };
}
