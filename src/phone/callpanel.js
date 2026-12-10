// 통화 화면의 버튼. 스피커·음소거 등은 켜짐 표시만, 키패드는 열리고, 종료는 끊기 선택지를 고른다.
import { $, el } from './dom.js';
import { t } from '../i18n/i18n.js';
import { keys } from '../apps/homeeye.js';
import { showHangup } from './overlays.js';

export function createCallPanel(ctx) {
  const dial = $('dial'), end = document.querySelector('.gend');
  const buttons = [...document.querySelectorAll('#gpanel .gb')];

  function closeDial() {
    dial.replaceChildren();
    buttons.find(b => b.dataset.btn === 'keypad').classList.remove('on');
  }
  function openDial() {
    const typed = el('div', 'pin');
    const close = el('button', 'go', t('call.keypad.close'));
    close.onclick = closeDial;
    dial.replaceChildren(typed, keys(k => { typed.textContent = k === '⌫' ? typed.textContent.slice(0, -1) : typed.textContent + k; }), close);
  }
  buttons.forEach(b => {
    b.onclick = () => {
      const on = b.classList.toggle('on');
      if (b.dataset.btn === 'keypad') (on ? openDial : closeDial)();
    };
  });
  // 끊는 것 말고는 갈 길이 없는 통화만 끊는다. 할 말·할 일이 남은 통화면 흔들린다.
  // (통화를 끝내며 다른 일을 하는 선택지, 예: 문 열기, 를 끊기 버튼이 대신 고르면 안 된다)
  end.onclick = () => {
    const n = ctx.state.node;
    if (ctx.game.s.dial) { showHangup({ name: n.peer }, () => ctx.go(ctx.game.hangUp())); return; }   // 내가 건 전화는 언제든 끊는다
    const cs = n?.call ? ctx.game.visibleChoices(n) : [];
    if (cs.length && cs.every(c => c.hangup && c.to === cs[0].to)) {
      showHangup(cs[0].hangup, () => ctx.go(ctx.game.choose(cs[0].i)));
    } else end.classList.add('shake');
  };
  end.addEventListener('animationend', () => end.classList.remove('shake'));

  return {
    render(n) {
      closeDial();
      if (!n.call) buttons.forEach(b => b.classList.remove('on'));   // 통화가 끝나면 초기화
    },
  };
}
