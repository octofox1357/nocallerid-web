// 화면 조립: 모듈을 연결하고, 장면 이동(go)과 다시 시작(restart)을 맡는다.
import { $ } from './dom.js';
import { stop as stopVoice, stopRing } from '../audio/audio.js';
import { hm, startStatusClock } from './clock.js';
import { createRouter } from './router.js';
import { createCallScreen } from './call.js';
import { setupLock, hideLock, hideRing } from './overlays.js';
import { homeApp } from '../apps/home.js';
import { callsApp } from '../apps/calls.js';
import { contactsApp } from '../apps/contacts.js';
import { settingsApp, stubApp } from '../apps/settings.js';

export function mountUI(game, store) {
  const router = createRouter();
  // 모듈끼리는 ctx 로만 주고받는다. state 는 저장하지 않는 화면 상태.
  const ctx = {
    game, store,
    state: { node: null, openCall: null, openContact: null, stubName: '' },
    show: router.show,
    view: router.current,
    go,
    restart,
  };
  const call = createCallScreen(ctx);
  const home = homeApp(ctx);

  router.add('home', home);
  router.add('game');
  router.add('vmail');                  // 내용은 장면이 그린다 (call.js → apps/vmail.js)
  router.add('calls', callsApp(ctx));
  router.add('contacts', contactsApp(ctx));
  router.add('settings', settingsApp(ctx));
  router.add('stub', stubApp(ctx));

  function go(n) {
    $('phone').dataset.phone = game.phoneOf(n);
    stopVoice();
    stopRing();
    if (n.pov || ctx.state.node?.pov) call.clear();
    hideRing();
    ctx.state.node = n;
    store.save(game.s);
    call.render(n);
  }
  function restart() {
    game.reset();
    store.clear();
    call.clear();
    router.show('game');
    go(game.start());
  }

  startStatusClock(() => { $('clk').textContent = hm(); if (router.current() === 'home') home.render(); });

  // 잠금 화면: 첫 터치로 소리를 허용한 뒤 시작한다. 주소에 #n:<장면> 또는 #<화면> 이 있으면 바로 연다.
  function begin() {
    hideLock();
    go(game.s.node ? game.node() : game.start());
    const hash = location.hash.slice(1);
    if (hash.startsWith('n:')) go(game.enter(hash.slice(2)));
    else if (router.has(hash)) router.show(hash);
  }
  setupLock(begin);
  router.show('game');
  if (location.hash.length > 1) begin();
}
