// 화면 조립: 모듈을 연결하고, 장면 이동(go)과 다시 시작(restart)을 맡는다.
import { $ } from './dom.js';
import { t } from '../i18n/i18n.js';
import { stop as stopVoice, stopRing, heartbeat } from '../audio/audio.js';
import { renderStatus } from './statusbar.js';
import { showBanner } from './notify.js';
import { icon } from './icons.js';
import { createRouter } from './router.js';
import { createCallScreen } from './call.js';
import { setupLock, hideLock, hideRing, showHangup } from './overlays.js';
import { homeApp } from '../apps/home.js';
import { callsApp } from '../apps/calls.js';
import { contactsApp } from '../apps/contacts.js';
import { settingsApp } from '../apps/settings.js';
import { vmailApp } from '../apps/vmail.js';
import { photosApp } from '../apps/photos.js';
import { webApp } from '../apps/web.js';
import { memoApp } from '../apps/memo.js';
import { messagesApp } from '../apps/messages.js';
import { homeEyeApp } from '../apps/homeeye.js';
import { hideSheet } from './share.js';
import { createCallPanel } from './callpanel.js';
import { sfx, buzz } from '../audio/sfx.js';

export function mountUI(game, store) {
  const sceneView = () => ctx.state.node?.app?.id || (game.waitsAtHome(ctx.state.node) ? 'home' : 'game');
  // 그 화면에서 나가는 것이 이야기 진행이면 처리하고 true
  function leave(view) {
    const next = game.leaveApp(view);
    if (!next) return false;
    router.show('game');
    go(next);
    // 다음 장면도 HomeEye 의 것이라도, 나가겠다고 누른 사람을 영상 앱으로 되돌려 보내지 않는다
    if (view === 'homeeye' && next.app?.id === view) router.show('home');
    return true;
  }
  // 처음으로 증거를 보내야 할 때: 어느 앱에서든 아래에 길게 누르기 안내가 붙는다. 한 번 보내면 사라진다.
  function coach() {
    const ask = !game.hasSent() && game.asking();
    $('coach').classList.toggle('on', !!ask && router.current() !== 'game');
    if (!ask) return;
    $('coach').querySelector('b').textContent = t('coach.hold', { name: t('contact.' + ask.thread) });
    $('coach').querySelector('small').textContent = t('coach.what');
  }
  const router = createRouter(sceneView, leave, coach);
  // 모듈끼리는 ctx 로만 주고받는다. state 는 저장하지 않는 화면 상태.
  const ctx = {
    game, store,
    state: { node: null, openCall: null, openContact: null, thread: null, memo: null, album: null, flips: {}, dialFrom: null },
    show: router.show,
    view: router.current,
    sceneView,
    leave,
    go,
    restart,
    nextEpisode,
    // 항목을 열어 봤다. 조사 조건이 차면 보던 화면을 둔 채 다음 장면(알림)이 온다.
    opened(id) {
      const next = game.open(id);
      store.save(game.s);
      if (next) go(next, { quiet: true });
      else renderStatus(game, ctx.state.node, ctx.state.flips);
    },
    reply(i) { go(game.reply(i), { quiet: true }); },
    // 먼저 건다. 받으면 통화 화면, 아니면 끊김 화면을 보여 주고 제자리.
    dial(who, name) {
      const from = router.current(), made = game.dial(who, name);
      if (!made) return;
      store.save(game.s);
      if (made.fail) { showHangup({ name, label: made.fail }, () => router.show(from)); return; }
      ctx.state.dialFrom = from;
      router.show('game');
      go(made.node);
    },
    // 다른 폰을 집어 든다. 보던 것은 그 폰의 것이라 모두 접는다.
    switchPhone(phone) {
      game.pickUp(phone);
      Object.assign(ctx.state, { openCall: null, openContact: null, thread: null, memo: null, album: null });
      $('phone').dataset.phone = game.phone;
      $('banner').replaceChildren();
      renderStatus(game, ctx.state.node, ctx.state.flips);
      sfx('unlock');
      router.show('home');
    },
    send(id) {
      ctx.state.thread = game.asking().thread;
      sfx('notification');
      const next = game.send(id);
      if (next) go(next);
      else { store.save(game.s); router.show('sms'); }
    },
  };
  const panel = createCallPanel(ctx);
  const call = createCallScreen(ctx);

  router.add('home', homeApp(ctx));
  router.add('game', { render: () => call.resume() });
  router.add('vmail', vmailApp(ctx));
  router.add('photos', photosApp(ctx));
  router.add('web', webApp(ctx));
  router.add('memo', memoApp(ctx));
  router.add('sms', messagesApp(ctx));
  router.add('homeeye', homeEyeApp(ctx));
  router.add('calls', callsApp(ctx));
  router.add('contacts', contactsApp(ctx));
  router.add('settings', settingsApp(ctx));

  // 알림을 누르면 그 앱이 열린다. 이야기 화면에 있는 동안에는 문자만 열어 볼 수 있다.
  function openNotice(n) {
    if (n.notify.phone && n.notify.phone !== game.phone) ctx.switchPhone(n.notify.phone);
    const next = game.openApp(n.notify.app);
    if (next) { router.show('game'); go(next); return; }
    if (sceneView() === 'game' && !n.notify.thread) return;
    ctx.state.thread = n.notify.thread || null;
    if (n.notify.album) ctx.state.album = n.notify.album;
    router.show(n.notify.app);
  }

  // quiet: 폰을 보고 있는 중에 이야기가 넘어간 것. 재생 중인 소리와 보던 화면을 건드리지 않는다.
  function go(n, { quiet } = {}) {
    // 전화를 끊고 돌아온 것은 새 장면이 아니다: 폰을 바꾸지 않고 알림도 다시 띄우지 않는다
    const resumed = game.resumed;
    game.resumed = false;
    $('phone').dataset.phone = resumed ? game.phone : game.phoneOf(n);
    if (!quiet) stopVoice();
    stopRing();
    heartbeat(n.heart || 0);
    $('phone').dataset.heart = n.heart || '';    // 화면 가장자리도 같은 빠르기로 뛴다
    hideSheet();
    if (!(n.call && ctx.state.node?.call)) call.clear();   // 통화만 이어서 쌓는다
    if (!quiet) ctx.state.openCall = null;
    if (n.app?.thread) ctx.state.thread = n.app.thread;
    if (n.call && !ctx.state.node?.call) sfx('callConnect');
    hideRing();
    ctx.state.node = n;
    if (!n.app?.free) ctx.state.flips = {};     // 손으로 바꾼 스위치는 설정 장면 안에서만 남는다
    store.save(game.s);
    renderStatus(game, n, ctx.state.flips);
    // 폰을 써야 하는 장면에서는 홈 버튼이 은은하게 깜박인다
    $('nh').classList.toggle('cue', game.visibleChoices(n).some(c => c.open || c.leave));
    panel.render(n);
    call.render(n, quiet);
    coach();
    if (resumed) { router.show(ctx.state.dialFrom || 'home'); return; }   // 전화를 걸었던 화면으로
    // 화면을 바꾼 뒤에 띄운다. 앱을 보는 중이면 화면을 계속 가리지 않는다.
    showBanner(game.noticeOf(n), () => openNotice(n), ['home', 'game'].includes(router.current()));
  }
  // 다음 화: 폰은 그대로 두고 이야기만 이어 간다
  function nextEpisode(ep) {
    call.clear();
    router.show('game');
    go(game.beginEpisode(ep));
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
    go(game.s.node ? game.here() : game.start());     // 통화 중에 닫았으면 그 통화부터
    const hash = location.hash.slice(1);
    if (hash.startsWith('n:')) go(game.enterAny(hash.slice(2)));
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
