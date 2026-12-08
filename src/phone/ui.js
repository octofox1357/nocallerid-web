// 화면 조립: 모듈을 연결하고, 장면 이동(go)과 다시 시작(restart)을 맡는다.
import { $ } from './dom.js';
import { stop as stopVoice, stopRing } from '../audio/audio.js';
import { renderStatus } from './statusbar.js';
import { showBanner } from './notify.js';
import { icon } from './icons.js';
import { createRouter } from './router.js';
import { createCallScreen } from './call.js';
import { setupLock, hideLock, hideRing } from './overlays.js';
import { homeApp } from '../apps/home.js';
import { callsApp } from '../apps/calls.js';
import { contactsApp } from '../apps/contacts.js';
import { settingsApp } from '../apps/settings.js';
import { sceneApp, stubApp } from '../apps/appview.js';
import { createCallPanel } from './callpanel.js';
import { sfx, buzz } from '../audio/sfx.js';

export function mountUI(game, store) {
  const sceneView = () => ctx.state.node?.app?.id || (game.waitsAtHome(ctx.state.node) ? 'home' : 'game');
  const router = createRouter(sceneView, view => {
    if (view !== ctx.state.node?.app?.id) return false;
    const next = game.leaveApp();
    if (next) { router.show('game'); go(next); }
    return !!next;
  });
  // 모듈끼리는 ctx 로만 주고받는다. state 는 저장하지 않는 화면 상태.
  const ctx = {
    game, store,
    state: { node: null, openCall: null, openContact: null, stubApp: 'sms' },
    show: router.show,
    view: router.current,
    sceneView,
    go,
    restart,
  };
  const panel = createCallPanel(ctx);
  const call = createCallScreen(ctx);
  const home = homeApp(ctx);

  router.add('home', home);
  router.add('game');
  ['vmail', 'photos', 'web', 'homeeye'].forEach(id => router.add(id, sceneApp(ctx, id)));
  router.add('calls', callsApp(ctx));
  router.add('contacts', contactsApp(ctx));
  router.add('settings', settingsApp(ctx));
  router.add('stub', stubApp(ctx));

  function go(n) {
    $('phone').dataset.phone = game.phoneOf(n);
    stopVoice();
    stopRing();
    if (!(n.call && ctx.state.node?.call)) call.clear();   // 통화만 이어서 쌓는다
    ctx.state.openCall = null;
    if (n.call && !ctx.state.node?.call) sfx('callConnect');
    hideRing();
    ctx.state.node = n;
    store.save(game.s);
    renderStatus(game, n);
    // 알림을 누르면 그 앱이 열린다
    showBanner(n.notify, () => { const next = game.openApp(n.notify.app); if (next) { router.show('game'); go(next); } });
    // 폰을 써야 하는 장면에서는 홈 버튼이 은은하게 깜박인다
    $('nh').classList.toggle('cue', game.visibleChoices(n).some(c => c.open || c.leave));
    panel.render(n);
    call.render(n);
  }
  function restart() {
    game.reset();
    store.clear();
    call.clear();
    router.show('game');
    go(game.start());
  }

  // 누르는 모든 것에 같은 소리. 숫자 키만 다른 소리 + 짧은 진동.
  $('device').addEventListener('click', e => {
    const hit = e.target.closest('button, .rc, .ct h4, .ncard');
    if (!hit || hit.id === 'rans' || hit.id === 'rdec') return;
    if (hit.classList.contains('key')) { sfx('keypad'); buzz(10); }
    else sfx('tap');
  }, true);

  $('nr').append(icon('recents'));
  $('nh').append(icon('home'));
  $('nb').append(icon('back'));

  // 잠금 화면: 첫 터치로 소리를 허용한 뒤 시작한다. 주소에 #n:<장면> 또는 #<화면> 이 있으면 바로 연다.
  function begin() {
    sfx('unlock');
    hideLock();
    go(game.s.node ? game.node() : game.start());
    const hash = location.hash.slice(1);
    if (hash.startsWith('n:')) go(game.enter(hash.slice(2)));
    else if (router.has(hash)) router.show(hash);
  }
  // 잠금 화면은 이어 할 장면의 시각과 폰을 보여 준다
  const resume = game.s.node ? game.node() : game.node(game.eps[game.s.ep].start);
  $('phone').dataset.phone = game.phoneOf(resume);
  renderStatus(game, resume);
  setupLock(game, resume, begin);
  router.show('game');
  if (location.hash.length > 1) begin();
}
