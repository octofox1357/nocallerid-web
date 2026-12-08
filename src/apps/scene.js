// 앱 화면에서 진행되는 장면: 줄을 보여 주고, 선택지를 그 앱의 조작(목록·토글·사진·키패드)으로 그린다.
import { el } from '../phone/dom.js';
import { t, lang } from '../i18n/i18n.js';
import { playVoice } from '../audio/audio.js';

export const sceneFor = (ctx, appId) => (ctx.state.node?.app?.id === appId ? ctx.state.node : null);

export function sceneLines(w, n) {
  (n.lines || []).forEach(l => {
    if (l.kind !== 'say') { w.append(el('p', l.kind === 'sys' ? 'note' : 'hint', t(l.k))); return; }
    const e = el('span', l.who === 'me' ? 'rl me' : 'rl');
    e.append(el('b', '', t('who.' + l.who)), document.createTextNode(t(l.k)));
    e.onclick = () => playVoice(l.v, lang);
    w.append(e);
  });
}

const SETTINGS = ['loc', 'air', 'wifi', 'data'];

function toggles(ctx, w, n, choices) {
  SETTINGS.forEach(key => {
    const done = n.app.done.includes(key);
    const on = key === 'air' ? done : !done;
    const c = choices.find(x => x.toggle === key);
    const row = el('button', 'rc sw' + (on ? ' on' : ''));
    row.append(el('span', '', t('setting.' + key)), el('small', '', t(on ? 'setting.on' : 'setting.off')), el('i'));
    if (c) row.onclick = () => ctx.go(ctx.game.choose(c.i));
    else row.disabled = true;
    w.append(row);
  });
}

function keypad(ctx, w, choices) {
  let typed = '';
  const dots = el('div', 'pin'), msg = el('p', 'pinmsg'), pad = el('div', 'keypad');
  const draw = () => { dots.textContent = '●'.repeat(typed.length) + '○'.repeat(4 - typed.length); };
  const press = d => {
    typed += d;
    msg.textContent = '';
    if (typed.length === 4) {
      const c = choices.find(x => x.code === typed);
      if (c) { ctx.go(ctx.game.choose(c.i)); return; }
      typed = '';
      msg.textContent = t('homeeye.wrong');
    }
    draw();
  };
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].forEach(k => {
    const b = el('button', 'key', k);
    if (k === '⌫') b.onclick = () => { typed = typed.slice(0, -1); draw(); };
    else if (k) b.onclick = () => press(k);
    else b.disabled = true;
    pad.append(b);
  });
  draw();
  w.append(dots, msg, pad);
}

export function sceneChoices(ctx, w, n) {
  const choices = ctx.game.visibleChoices(n);
  const pick = c => () => ctx.go(ctx.game.choose(c.i));
  if (choices.some(c => c.toggle)) toggles(ctx, w, n, choices);
  if (choices.some(c => c.code)) keypad(ctx, w, choices);
  const tiles = el('div', 'tiles');
  choices.filter(c => c.tile).forEach(c => {
    const b = el('button', 'tile', t(c.k));
    b.onclick = pick(c);
    tiles.append(b);
  });
  if (tiles.children.length) w.append(tiles);
  choices.filter(c => !c.toggle && !c.code && !c.tile).forEach(c => {
    if (c.open) {                      // 다른 앱으로: 홈으로 나가서 그 앱을 직접 누른다
      const b = el('button', 'go', t(c.k));
      b.onclick = () => ctx.show('home');
      w.append(b);
      return;
    }
    const row = el('button', 'rc vrow');
    row.append(el('h4', '', t(n.app.rows?.[c.i] || c.k)));
    if (n.app.sub?.[c.i]) row.append(el('small', '', t(n.app.sub[c.i])));
    row.onclick = pick(c);
    w.append(row);
  });
}
