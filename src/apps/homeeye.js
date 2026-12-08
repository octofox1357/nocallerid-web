// HomeEye: 저장된 영상은 네 자리 비밀번호로 잠겨 있다. 틀리면 틀렸다고만 알려 준다.
import { $, el } from '../phone/dom.js';
import { t } from '../i18n/i18n.js';
import { buzz } from '../audio/sfx.js';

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

export function homeEyeApp(ctx) {
  const { game, state } = ctx;
  return {
    render() {
      $('homeeye').querySelector('.bar b').textContent = t('app.homeeye');
      const w = $('homeeye').querySelector('.body'), n = state.node;
      w.replaceChildren(el('p', 'note', t(n?.air ? 'homeeye.offline' : 'homeeye.online')), el('p', 'note', t('homeeye.clips')));
      const choices = n ? game.visibleChoices(n).filter(c => c.code) : [];
      if (!choices.length) return;
      let typed = '';
      const dots = el('div', 'pin'), msg = el('p', 'pinmsg');
      const draw = () => { dots.textContent = '●'.repeat(typed.length) + '○'.repeat(4 - typed.length); };
      const press = k => {
        msg.textContent = '';
        dots.classList.remove('wrong');
        typed = k === '⌫' ? typed.slice(0, -1) : typed + k;
        if (typed.length === 4) {
          const c = choices.find(x => x.code === typed);
          if (c) { ctx.go(game.choose(c.i)); return; }
          typed = '';
          msg.textContent = t('homeeye.wrong');
          dots.classList.add('wrong');
          buzz(120);
        }
        draw();
      };
      draw();
      const hint = el('button', 'back', t('homeeye.hintbtn'));
      hint.onclick = () => { hint.replaceWith(el('p', 'hint', t('homeeye.hint'))); };
      w.append(el('p', 'hint', t('homeeye.enter')), dots, msg, keys(press), hint);
    },
  };
}
