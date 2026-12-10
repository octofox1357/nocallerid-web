// 통화 중 화면: 게임이 진행되는 곳. 장면 하나를 받아 그린다.
import { $, el } from './dom.js';
import { t, lang } from '../i18n/i18n.js';
import { icon } from './icons.js';
import { playQueue, playing, stop as stopVoice } from '../audio/audio.js';
import { createCallTimer } from './clock.js';
import { showRing, showHangup } from './overlays.js';
import { card } from './notify.js';

export function createCallScreen(ctx) {
  const { game } = ctx;
  const log = $('log'), box = $('choices');
  let onTap = null;      // 이야기 화면을 누르면 넘어가는 장면
  let onSpoken = null;   // 상대가 말을 마치면 끊는 통화
  let seq = null;        // 한 줄씩 보여 주는 중: { i, cues, next() }
  $('game').addEventListener('click', e => {
    if (e.target.closest('button')) return;
    if (seq) { stopVoice(); seq.next(); return; }     // 누르면 바로 다음 줄
    if (!e.target.closest('.say')) onTap?.();
  });

  const status = () => t('call.hd', { t: timer.text() });
  const timer = createCallTimer(() => { if (timer.running() && !$('game').classList.contains('pov')) $('gstat').textContent = status(); });

  function header(n) {
    if (n.call) timer.start();
    else timer.reset();
    $('game').classList.toggle('pov', !n.call);     // 통화가 아니면 이야기 화면
    if (!n.call) { $('gstat').textContent = ''; $('gname').textContent = t('pov.label'); $('av').textContent = ''; return; }
    const speaker = [...game.linesOf(n)].reverse().find(l => l.kind === 'say' && l.who !== 'me');
    // peer: 폰 화면에 뜬 발신 표시(위조될 수 있다). 없으면 목소리로 안 것.
    const name = n.peer ? t(n.peer) : speaker ? t('who.' + speaker.who) : t('phone.' + (n.phone || 'temp'));
    $('gname').textContent = name;
    $('av').textContent = name.slice(0, 1);
    $('gstat').textContent = status();
  }

  // 말풍선: 화자 이름 + 대사
  const bubble = (cls, who, text) => {
    const p = el('p', cls);
    p.append(el('span', 'who', t('who.' + who)), el('span', 'words', text));
    return p;
  };
  function line(l) {
    if (l.kind !== 'say') { log.append(el('p', 'l ' + l.kind, t(l.k))); return; }
    const p = bubble(l.who === 'me' ? 'l say me' : 'l say', l.who, t(l.k));
    if (l.v) {
      p.onclick = () => { if (!onSpoken && !seq) playQueue([l.v], lang); };   // 말하는 중에는 그대로 둔다
      p.title = t('voice.replay');
    }
    log.append(p);
  }
  const lines = n => game.linesOf(n).forEach(line);

  // 글만 있는 줄은 읽을 만큼의 애니메이션이 끝나면 넘어간다 (타이머 없음)
  function beat(text, done) {
    const b = el('i', 'beat');
    b.style.setProperty('--d', `${Math.min(4, 0.9 + text.length * 0.07).toFixed(2)}s`);
    b.addEventListener('animationend', done);
    log.append(b);
  }
  // 한 줄씩: 줄의 소리가 끝나면 다음 줄. 다 보이면 then().
  function reveal(n, then) {
    const list = game.linesOf(n), me = seq = { i: -1 };
    const next = () => {
      if (seq !== me) return;
      log.querySelector('.beat')?.remove();
      const l = list[++me.i];
      if (!l) { seq = null; then(); return; }
      line(l);
      const i = me.i, done = () => { if (me.i === i) next(); };
      me.cues = game.cues({ lines: [l] });
      me.play = () => playQueue(me.cues, lang, done, () => beat(t(l.k), done));
      if (me.cues.length) me.play(); else beat(t(l.k), done);
      log.scrollTop = log.scrollHeight;
    };
    me.next = next;
    next();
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
    // 실패는 하린을 놓치는 것이다: 무엇을 잃었는지, 석 달 뒤에 온 문자, 그 결과
    log.append(
      el('p', 'l narr', t(n.lost)),
      el('p', 'l caption later', t('fail.later')),
      card('sms', t('fail.mom'), t('fail.from')),
      el('p', 'l narr lost', t('fail.title')),
    );
    buttons([{ label: t('fail.back'), pick: () => ctx.go(game.goBack()) }]);
  }
  function episodeEnd(n) {
    log.append(el('p', 'l caption', t(n.title)), el('p', 'l narr', t(n.body)));
    const tally = game.tallyOf(n);
    if (tally.length) {
      const got = tally.filter(c => c.done).length;
      log.append(el('p', 'l caption tally-h', t('end.tally', { n: got, m: tally.length })));
      tally.forEach(c => log.append(el('p', 'l tally ' + (c.done ? 'on' : 'off'), c.done ? t(c.k) : t('end.tally.none'))));
    }
    const next = n.next && game.eps[n.next];
    buttons([...(next ? [{ label: t(n.nextLabel || 'end.next'), pick: () => ctx.nextEpisode(n.next) }] : []), { label: t('end.restart'), pick: ctx.restart }]);
  }
  const speak = n => { const q = game.cues(n); if (q.length) playQueue(q, lang, onSpoken); };

  // 버튼은 고를 것이 있거나 입으로 하는 말에만. tap 은 화면을 눌러 넘기고, auto 는 통화가 알아서 끝난다.
  function offer(choices, toItem) {
    const tap = choices.find(c => c.tap);
    if (tap) {
      onTap = () => { onTap = null; toItem(tap).pick(); };
      const cue = el('div', 'tapcue');
      cue.append(icon('chevron'));
      box.replaceChildren(cue);
      return;
    }
    buttons(choices.filter(c => !c.auto).map(toItem));
  }
  // 상대가 끊으면 통화 종료 화면. 그 뒤에는 이야기 화면에서 이어 간다.
  function remoteEnd() {
    onSpoken = null;
    const choices = game.visibleChoices(ctx.state.node);
    showHangup(choices[0].hangup, () => {
      if (choices[0].auto) { advance(choices[0].i); return; }
      timer.reset();
      $('game').classList.add('pov');
      $('gstat').textContent = '';
      $('gname').textContent = t('pov.label');
      $('av').textContent = '';
      offer(choices, c => ({ label: t(c.k), pick: () => advance(c.i) }));
    });
  }

  function scene(n) {
    const choices = game.visibleChoices(n);
    if (n.ring) {
      lines(n);
      showRing(n, choices, i => choiceItem(choices.find(c => c.i === i)).pick(), game.linesOf(n), game.phone === 'temp' && !!game.s.flags.vibrate);
      speak(n);
      return;
    }
    // 앱을 기다리는 장면은 버튼 없이 폰을 직접 눌러서 간다. 상대가 끊는 통화에서 tap 은 끊긴 뒤의 일이다.
    const act = () => {
      if (game.openTargets(n).length || n.type === 'end') return;
      offer(n.remoteEnd ? choices.filter(c => !c.tap) : choices, choiceItem);
    };
    // 처음 보는 장면은 한 줄씩, 본 장면은 한 번에
    if (!game.revisit && game.linesOf(n).length) {
      reveal(n, () => { act(); if (n.remoteEnd) remoteEnd(); log.scrollTop = n.call ? log.scrollHeight : log.scrollTop; });
      return;
    }
    lines(n);
    if (n.remoteEnd) onSpoken = remoteEnd;
    speak(n);
    act();
  }

  function render(n, quiet) {
    header(n);
    box.innerHTML = '';
    onTap = onSpoken = seq = null;
    log.querySelector('.beat')?.remove();
    if (n.app) { ctx.show(n.app.id); speak(n); return; }
    if (game.waitsAtHome(n)) {
      // 폰을 보고 있었다면 그대로 둔다. 홈과 대화창만 새 알림·말을 다시 그린다.
      if (!quiet || ctx.view() === 'game') ctx.show('home');
      else if (['home', 'sms'].includes(ctx.view())) ctx.show(ctx.view());
      return;
    }
    if (ctx.view() !== 'game') ctx.show('game');
    if (n.type === 'fail') fail(n);
    else if (n.type === 'episodeEnd') episodeEnd(n);
    else scene(n);
    if (!seq) log.scrollTop = n.call ? log.scrollHeight : 0;
  }

  // 폰을 보느라 멈춘 통화로 돌아오면 이 장면의 말을 다시 한다 (말이 끝나야 상대가 끊는다)
  // (글만 있는 줄의 애니메이션은 화면이 다시 보이면 저절로 다시 돈다)
  const resume = () => {
    if (playing()) return;
    if (seq?.cues?.length) seq.play();
    else if (onSpoken) speak(ctx.state.node);
  };

  return { render, resume, clear: () => { log.innerHTML = ''; } };
}
