// 통화 중 화면: 게임이 진행되는 곳. 장면 하나를 받아 그린다.
import { $, el } from './dom.js';
import { t, lang } from '../i18n/i18n.js';
import { playVoice, playQueue } from '../audio/audio.js';
import { createCallTimer } from './clock.js';
import { showRing, showHangup } from './overlays.js';

export function createCallScreen(ctx) {
  const { game } = ctx;
  const log = $('log'), box = $('choices');

  const status = () => t('call.hd', { t: timer.text() });
  const timer = createCallTimer(() => { if (timer.running() && !$('game').classList.contains('pov')) $('gstat').textContent = status(); });

  function header(n) {
    if (n.call) timer.start();
    else timer.reset();
    $('game').classList.toggle('pov', !n.call);     // 통화가 아니면 이야기 화면
    if (!n.call) { $('gstat').textContent = ''; $('gname').textContent = t('pov.label'); $('av').textContent = ''; return; }
    const speaker = [...(n.lines || [])].reverse().find(l => l.kind === 'say' && l.who !== 'me');
    // peer: 폰 화면에 뜬 발신 표시(위조될 수 있다). 없으면 목소리로 안 것.
    const name = n.peer ? t(n.peer) : speaker ? t('who.' + speaker.who) : t('phone.' + (n.phone || 'temp'));
    $('gname').textContent = name;
    $('av').textContent = name.slice(0, 1);
    $('gstat').textContent = status();
  }

  // 말풍선: 화자 이름 + 대사
  const bubble = (cls, who, text) => {
    const p = el('p', cls);
    p.append(el('span', 'who', t('who.' + who)), document.createTextNode(text));
    return p;
  };
  function lines(n) {
    (n.lines || []).forEach(l => {
      if (l.kind !== 'say') { log.append(el('p', l.kind === 'sys' ? 'l sys' : 'l', t(l.k))); return; }
      const p = bubble(l.who === 'me' ? 'l say me' : 'l say', l.who, t(l.k));
      if (l.v) {
        p.onclick = () => playVoice(l.v, lang);
        p.title = t('voice.replay');
      }
      log.append(p);
    });
  }

  // items: { label, say?, pick() }. say 는 입 밖에 낸 말이라 "나" 말풍선으로 남긴다.
  function buttons(items) {
    box.innerHTML = '';
    items.forEach(item => {
      const b = el('button', 'ch', item.label);
      b.onclick = () => {
        box.innerHTML = '';
        if (item.say) log.append(bubble('l say me pick', 'me', item.label));
        item.pick();
      };
      box.append(b);
    });
  }
  const advance = i => ctx.go(game.choose(i));
  const choiceItem = c => ({
    label: t(c.k),
    say: c.say,
    pick: () => (c.hangup ? showHangup(c.hangup, () => advance(c.i)) : advance(c.i)),
  });

  function fail(n) {
    const d = el('div', 'fail l');
    d.append(el('b', '', t('fail.label')), el('br'),
      document.createTextNode(`${t('fail.how')}: ${t(n.how)}`), el('br'),
      document.createTextNode(`${t('fail.why')}: ${t(n.why)}`));
    log.append(d);
    buttons([{ label: t('fail.back'), pick: () => ctx.go(game.goBack()) }]);
  }
  function episodeEnd(n) {
    log.append(el('p', 'l sys', t(n.title)), el('p', 'l', t(n.body)));
    buttons([{ label: t('end.restart'), pick: ctx.restart }]);
  }
  const speak = n => { const q = game.cues(n); if (q.length) playQueue(q, lang); };

  function scene(n) {
    lines(n);
    if (n.ring) { showRing(n, game.visibleChoices(n), advance); speak(n); return; }
    speak(n);
    const targets = game.openTargets(n);
    if (!targets.length) {
      if (n.type !== 'end') buttons(game.visibleChoices(n).map(choiceItem));
      return;
    }
    // 앱을 기다리는 장면: 버튼은 홈으로 갈 뿐이고, 앱은 직접 누른다.
    // 갈 곳이 둘 이상이면(함정이 있으면) 어느 앱인지 알려 주지 않는다.
    const single = targets.length === 1;
    if (single) log.append(el('p', 'l sys', t('hint.app', { app: t('app.' + targets[0]) })));
    const label = single ? t(game.visibleChoices(n)[0].k) : t('hint.home');
    buttons([{ label, pick: () => ctx.show('home') }]);
  }

  function render(n) {
    header(n);
    box.innerHTML = '';
    if (n.app) { ctx.show(n.app.id); speak(n); return; }
    if (ctx.view() !== 'game') ctx.show('game');
    if (n.type === 'fail') fail(n);
    else if (n.type === 'episodeEnd') episodeEnd(n);
    else scene(n);
    log.scrollTop = n.call ? log.scrollHeight : 0;
  }

  return { render, clear: () => { log.innerHTML = ''; } };
}
