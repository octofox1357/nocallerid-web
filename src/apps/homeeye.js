// HomeEye: 저장된 영상은 네 자리 비밀번호로 잠겨 있다. 틀리면 틀렸다고만 알려 준다.
// clips 가 있는 장면에 들어간 뒤로는 잠금이 풀린 상태라 영상 목록을 보여 준다. 재생은 장면에 wifi 가 있을 때만.
import { $, el } from '../phone/dom.js';
import { t } from '../i18n/i18n.js';
import { buzz, sfx } from '../audio/sfx.js';
import { dayTime } from '../phone/clock.js';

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

  // 저장 영상 카드. 누르면 그 자리에서 재생한다. 카메라 이름과 시각은 앱이 영상 위에 그린다.
  function clipCard(c, online) {
    // 안 튼 영상에는 점이 붙는다 (볼 수 있을 때만)
    const card = el('button', 'clip' + (game.s.watched?.[c.id] ? ' seen' : online ? ' new' : ''));
    const screen = el('span', 'clip-screen');
    const poster = el('img');
    poster.src = `assets/video/${c.id}.jpg`;
    poster.alt = '';
    if (online) screen.append(poster);               // 영상은 서버에 있다: 끊겨 있으면 검은 화면
    card.append(screen, el('b', '', t(c.name)), el('small', '', dayTime(c.at)));
    card.addEventListener('animationend', () => card.classList.remove('nope'));
    card.onclick = () => {
      if (!online) { card.classList.add('nope'); buzz(60); return; }
      if (card.classList.contains('playing')) return;
      const video = el('video');
      Object.assign(video, { src: `assets/video/${c.id}.mp4`, poster: poster.src, muted: true, playsInline: true });
      game.markClip(c.id);                           // 틀기만 해도 본 것이다
      ctx.store.save(game.s);
      card.classList.remove('new');
      card.classList.add('seen');
      const done = () => {
        card.classList.remove('playing');
        // 보다가 나갔거나 다른 영상이 아직 돌고 있으면 여기서는 넘어가지 않는다 (나갈 때 넘어간다)
        const busy = ctx.view() !== 'homeeye' || $('homeeye').querySelector('.clip.playing');
        const next = !busy && game.watchDone();
        if (next) { ctx.go(next); return; }          // 마지막 영상은 끝 장면을 둔 채 넘어간다
        screen.replaceChildren(poster);
      };
      video.onended = done;
      video.onerror = done;                          // 재생할 수 없어도 막히지 않는다
      screen.replaceChildren(video, el('em', '', `${t(c.name)} · ${dayTime(c.at)}`));
      card.classList.add('playing');
      card.scrollIntoView({ block: 'nearest' });
      if (c.sfx) sfx(c.sfx);
      video.play().catch(() => {});
    };
    return card;
  }

  return {
    render() {
      $('homeeye').querySelector('.bar b').textContent = t('app.homeeye');
      const w = $('homeeye').querySelector('.body'), n = state.node;
      // 한 번 풀면 장면이 지나가도 계속 열려 있다
      const clips = n?.clips || Object.keys(game.s.seen).map(id => game.node(id)?.clips).find(Boolean);
      const choices = n ? game.visibleChoices(n).filter(c => c.code) : [];
      // 위치와 통신을 다 끊기 전에는 연결 중(키패드 없음), 끊은 뒤에는 연결 실패, 다시 켜면 연결됨
      const online = !!n?.wifi;
      const status = online ? 'homeeye.connected' : clips || choices.length ? 'homeeye.offline' : 'homeeye.online';
      w.replaceChildren(el('p', 'note', t(status)));
      if (clips) {
        if (online) w.append(el('p', 'hint', t(n?.stopped || 'homeeye.stopped')));     // 오늘 일은 왜 안 찍혔는지. 장면이 따로 정할 수 있다(3화는 다시 찍히기 시작함)
        w.append(...clips.map(c => clipCard(c, online)));
        return;
      }
      w.append(el('p', 'note', t('homeeye.clips')));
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
