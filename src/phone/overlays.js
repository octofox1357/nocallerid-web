// 전체 화면 덮개: 잠금, 전화 수신, 통화 종료.
import { $, el } from './dom.js';
import { t } from '../i18n/i18n.js';
import { ring, stopRing, stop as stopVoice } from '../audio/audio.js';
import { hm, dateLabel } from './clock.js';

export function setupLock(onUnlock) {
  $('lt').textContent = hm();
  $('ld').textContent = dateLabel();
  $('lh').textContent = t('lock.hint');
  $('lock').onclick = onUnlock;
}
export const hideLock = () => $('lock').classList.remove('on');

export function showHangup(h, next) {
  const ov = $('hangup'), name = t(h.name);
  $('hav').textContent = name.slice(0, 1);
  $('hname').textContent = name;
  $('hl').textContent = t('hangup.label');
  $('hd').textContent = h.dur;
  $('hh').textContent = t('hangup.hint');
  stopVoice();
  ov.classList.add('on');
  ov.onclick = () => { ov.classList.remove('on'); next(); };
}

export const hideRing = () => $('incoming').classList.remove('on');

// n.ring 의 a(받기)·d(거절)·m(무음)은 선택지 번호다. onPick 에 그 번호를 넘긴다.
export function showRing(n, choices, onPick) {
  const r = n.ring;
  const pick = i => { if (!choices.some(c => c.i === i)) return; hideRing(); stopRing(); onPick(i); };
  const caption = (n.lines || []).filter(l => l.kind === 'sys' || l.kind === 'narr');
  $('rcap').replaceChildren(...caption.map(l => el('div', '', t(l.k))));
  $('rname').textContent = t(r.name);
  $('rstat').textContent = t('ring.incoming');
  $('ral').textContent = t('ring.answer');
  $('rdl').textContent = t('ring.decline');
  $('rans').onclick = () => pick(r.a);
  $('rdec').parentElement.style.display = r.d == null ? 'none' : '';
  $('rdec').onclick = () => pick(r.d);
  const mute = $('rmute');
  mute.textContent = r.m == null ? '' : t('ring.silence');
  mute.onclick = () => pick(r.m);
  $('incoming').classList.add('on');
  ring();
}
