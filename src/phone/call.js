// 통화 중 화면: 게임이 진행되는 곳. 장면 하나를 받아 그린다.
import { $, el } from './dom.js';
import { t, lang } from '../i18n/i18n.js';
import { playVoice, playQueue } from '../audio/audio.js';
import { createCallTimer } from './clock.js';
import { showRing, showHangup } from './overlays.js';
import { renderVmail } from '../apps/vmail.js';

export function createCallScreen(ctx) {
  const { game } = ctx;
  const log = $('log'), box = $('choices');

  const status = () => t('call.hd', { t: timer.text() });
  const timer = createCallTimer(() => { if (timer.running() && !$('game').classList.contains('pov')) $('gstat').textContent = status(); });

  function header(n) {
    if (n.pov || n.ring) timer.reset();
    else timer.start();
    $('game').classList.toggle('pov', !!n.pov);
    if (n.pov) { $('gstat').textContent = ''; $('gname').textContent = t('pov.label'); $('av').textContent = ''; return; }
    const speaker = [...(n.lines || [])].reverse().find(l => l.kind === 'say' && l.who !== 'me');
    const name = speaker ? t('who.' + speaker.who) : t('phone.' + (n.phone || 'temp'));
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
      p.onclick = () => playVoice(l.v, lang);
      p.title = t('voice.replay');
      log.append(p);
    });
  }

  // items: { label, cont?, pick() }. cont 는 "계속"처럼 내 말로 남기지 않는 버튼.
  function buttons(items) {
    box.innerHTML = '';
    items.forEach(item => {
      const b = el('button', 'ch', item.label);
      b.onclick = () => {
        box.innerHTML = '';
        if (!item.cont) log.append(bubble('l say me pick', 'me', item.label));
        item.pick();
      };
      box.append(b);
    });
  }
  const advance = i => ctx.go(game.choose(i));
  const sceneChoices = n => game.visibleChoices(n).map(c => ({
    label: c.cont ? t('hint.cont') : t(c.k),
    cont: c.cont,
    pick: () => (c.hangup ? showHangup(c.hangup, () => advance(c.i)) : advance(c.i)),
  }));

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
  function scene(n) {
    lines(n);
    if (n.ring) { showRing(n, game.visibleChoices(n), advance); return; }
    const voices = game.voiceIds(n);
    if (voices.length && ctx.view() === 'game') playQueue(voices, lang);
    if (n.await) {
      log.append(el('p', 'l sys', t('hint.vmail')));
      buttons([{ label: t('hint.home'), pick: () => ctx.show('home') }]);
    } else if (n.type !== 'end') buttons(sceneChoices(n));
  }

  function render(n) {
    header(n);
    box.innerHTML = '';
    if (n.app) { renderVmail(ctx, n); ctx.show('vmail'); return; }
    if (ctx.view() === 'vmail') ctx.show('game');
    if (n.type === 'fail') fail(n);
    else if (n.type === 'episodeEnd') episodeEnd(n);
    else scene(n);
    log.scrollTop = log.scrollHeight;
  }

  return { render, clear: () => { log.innerHTML = ''; } };
}
