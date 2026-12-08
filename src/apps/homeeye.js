// HomeEye: 네 자리 키패드. 맞는 code 선택지가 없으면 틀렸다고만 알려 준다.
import { el } from '../phone/dom.js';
import { t } from '../i18n/i18n.js';
import { sceneLines, sceneChoices } from './scene.js';

export function keys(onKey) {
  const pad = el('div', 'keypad');
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].forEach(k => {
    const b = el('button', 'key', k);
    if (k) b.onclick = () => onKey(k);
    else b.disabled = true;
    pad.append(b);
  });
  return pad;
}

export function renderHomeEye(ctx, w, n) {
  sceneLines(w, n);
  const choices = ctx.game.visibleChoices(n);
  if (choices.some(c => c.code)) {
    let typed = '';
    const dots = el('div', 'pin'), msg = el('p', 'pinmsg');
    const draw = () => { dots.textContent = '●'.repeat(typed.length) + '○'.repeat(4 - typed.length); };
    const press = k => {
      msg.textContent = '';
      dots.classList.remove('wrong');
      typed = k === '⌫' ? typed.slice(0, -1) : typed + k;
      if (typed.length === 4) {
        const c = choices.find(x => x.code === typed);
        if (c) { ctx.go(ctx.game.choose(c.i)); return; }
        typed = '';
        msg.textContent = t('homeeye.wrong');
        dots.classList.add('wrong');
        navigator.vibrate?.(120);
      }
      draw();
    };
    draw();
    w.append(dots, msg, keys(press));
  }
  sceneChoices(ctx, w, n);
}
