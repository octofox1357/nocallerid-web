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
  // 끊기 선택지가 한 곳으로만 갈 때 끊는다. 지금 끊을 수 없는 통화면 흔들린다.
  end.onclick = () => {
    const n = ctx.state.node;
    const hang = n?.call ? ctx.game.visibleChoices(n).filter(c => c.hangup) : [];
    if (hang.length && new Set(hang.map(c => c.to)).size === 1) {
      showHangup(hang[0].hangup, () => ctx.go(ctx.game.choose(hang[0].i)));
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
