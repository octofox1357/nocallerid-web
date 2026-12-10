// 음성사서함: 메시지 카드. 재생(또는 글로 보기)을 누르면 받아쓰기가 펼쳐지고 들은 것으로 남는다.
import { $, el } from '../phone/dom.js';
import { icon } from '../phone/icons.js';
import { t, lang } from '../i18n/i18n.js';
import { playVoice, playQueue, stop, watch } from '../audio/audio.js';
import { dayTime } from '../phone/clock.js';
import { sendable } from '../phone/share.js';

const clock = s => (Number.isFinite(s) ? `0:${String(Math.round(s)).padStart(2, '0')}` : '–:––');

export function vmailApp(ctx) {
  const { game } = ctx;

  function card(m) {
    const box = el('div', 'vm');
    const heard = () => !!m.dead || !!game.s.opened[m.id];   // dead: 지워진 메시지의 자리표시
    const text = el('p', '', t(m.k));
    const lines = m.bg ? [text, el('p', 'vm-bg', t(m.bg))] : [text];   // bg: 말 말고 들리는 소리. 소리를 꺼 놓아도 단서를 놓치지 않게
    const show = on => lines.forEach(p => { p.hidden = !on; });
    show(heard());
    const who = el('b', '', t(m.from));
    who.append(el('small', '', dayTime(m.at)));
    box.append(who);
    if (!heard()) box.classList.add('new');
    const reveal = () => {
      show(true);
      box.classList.remove('new');
      ctx.opened(m.id);
    };
    if (!m.dead) sendable(ctx, box, m.id);

    // 음성이 없는 메시지(도윤·숨소리)는 받아쓰기만 연다
    if (!m.v) {
      const read = el('button', 'mb', t('vmail.read'));
      read.onclick = () => { read.remove(); if (m.sfx) playQueue([{ sfx: m.sfx }]); reveal(); };
      box.append(...(heard() ? [] : [read]), ...lines);
      return { box };
    }
    const button = el('button', 'vm-play');
    button.setAttribute('aria-label', t('vmail.play'));
    button.append(icon('play'));
    const bar = el('i'), track = el('span', 'vm-track'), time = el('small', '', clock(NaN));
    track.append(bar);
    const head = el('div', 'vm-head');
    head.append(button, track, time);
    box.append(head, ...lines);
    const probe = new Audio(`assets/voice/${lang}/${m.v}.mp3`);
    probe.preload = 'metadata';
    probe.onloadedmetadata = () => { time.textContent = clock(probe.duration); };
    const set = ({ at, length, playing }) => {
      bar.style.width = playing && length ? `${(at / length) * 100}%` : '0';
      button.replaceChildren(icon(playing ? 'pause' : 'play'));
      box.classList.toggle('playing', playing);
    };
    button.onclick = () => {
      if (box.classList.contains('playing')) { stop(); return; }
      playVoice(m.v, lang);
      reveal();
    };
    return { box, id: m.v, set };
  }

  return {
    render() {
      $('vmail').querySelector('.bar b').textContent = t('app.vmail');
      const w = $('vmail').querySelector('.body');
      const cards = game.list('vmail').map(card);
      w.replaceChildren(...cards.map(c => c.box));
      watch(state => cards.find(c => c.id === state.id)?.set?.(state));
    },
  };
}
