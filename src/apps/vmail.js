// 음성사서함: 음성 줄은 재생 카드(버튼·진행 막대·길이·받아쓰기)로.
import { el } from '../phone/dom.js';
import { icon } from '../phone/icons.js';
import { t, lang } from '../i18n/i18n.js';
import { playVoice, stop, watch } from '../audio/audio.js';
import { sceneLine, sceneChoices } from './scene.js';

const clock = s => (Number.isFinite(s) ? `0:${String(Math.round(s)).padStart(2, '0')}` : '–:––');

function player(l) {
  const card = el('div', 'vm');
  const button = el('button', 'vm-play');
  const bar = el('i'), track = el('span', 'vm-track'), time = el('small', '', clock(NaN));
  button.setAttribute('aria-label', t('vmail.play'));
  button.append(icon('play'));
  track.append(bar);
  const head = el('div', 'vm-head');
  head.append(button, track, time);
  card.append(el('b', '', t('who.' + l.who)), head, el('p', '', t(l.k)));
  const probe = new Audio(`assets/voice/${lang}/${l.v}.mp3`);
  probe.preload = 'metadata';
  probe.onloadedmetadata = () => { time.textContent = clock(probe.duration); };
  const set = ({ at, length, playing }) => {
    bar.style.width = playing && length ? `${(at / length) * 100}%` : '0';
    button.replaceChildren(icon(playing ? 'pause' : 'play'));
    card.classList.toggle('playing', playing);
  };
  button.onclick = () => (card.classList.contains('playing') ? stop() : playVoice(l.v, lang));
  return { card, id: l.v, set };
}

export function renderVmail(ctx, w, n) {
  const players = [];
  (n.lines || []).forEach(l => {
    if (l.kind !== 'say') { w.append(sceneLine(l)); return; }
    const p = player(l);
    players.push(p);
    w.append(p.card);
  });
  watch(state => players.find(p => p.id === state.id)?.set(state));
  sceneChoices(ctx, w, n);
}
