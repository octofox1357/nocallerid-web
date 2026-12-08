// 전체 화면 덮개: 잠금, 전화 수신, 통화 종료.
import { $, el } from './dom.js';
import { t } from '../i18n/i18n.js';
import { ring, stopRing, stop as stopVoice } from '../audio/audio.js';
import { hm, dateLabel } from './clock.js';
import { icon } from './icons.js';
import { card, unread } from './notify.js';
import { swipe } from './gestures.js';
import { sfx, buzz } from '../audio/sfx.js';

export function setupLock(game, n, onUnlock) {
  $('lt').textContent = hm(n.time);
  $('ld').textContent = dateLabel(n.time);
  $('lh').textContent = t('lock.hint');
  const u = unread(game), cards = [];
  if (u.missed) cards.push(card('calls', t('lock.missed', { n: u.missed }), ''));
  if (u.vmail) cards.push(card('vmail', t('lock.vmail', { n: u.vmail }), ''));
  $('ln').replaceChildren(...cards);
  $('lq').replaceChildren(icon('calls'), icon('camera'));
  $('rans').replaceChildren(icon('calls'));
  $('rdec').replaceChildren(icon('calls'));
  $('lock').onclick = onUnlock;
  swipe($('lock'), { up: true, distance: 90, onDone: onUnlock });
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
  sfx('callEnd');
  buzz(30);
  ov.classList.add('on');
  ov.onclick = () => { ov.classList.remove('on'); next(); };
}

export const hideRing = () => { $('incoming').classList.remove('on'); $('side').onclick = null; $('device').classList.remove('ringing'); };

// n.ring 의 a(받기)·d(거절)·m(무음)은 선택지 번호다. onPick 에 그 번호를 넘긴다.
export function showRing(n, choices, onPick) {
  const r = n.ring;
  const pick = i => { if (!choices.some(c => c.i === i)) return; hideRing(); stopRing(); onPick(i); };
  const caption = (n.lines || []).filter(l => l.kind === 'sys' || l.kind === 'narr');
  $('rcap').replaceChildren(...caption.map(l => el('div', '', t(l.k))));
  $('rname').textContent = t(r.name);
  // 번호를 알 수 없는 발신은 '?', 이름이 뜨는 발신은 첫 글자
  $('rav').textContent = ['ring.blocked', 'ring.stranger'].includes(r.name) ? '?' : [...t(r.name)][0];
  $('rstat').textContent = t('ring.incoming');
  $('ral').textContent = t('ring.answer');
  $('rdl').textContent = t('ring.decline');
  $('rans').onclick = () => pick(r.a);
  $('rdec').parentElement.style.display = r.d == null ? 'none' : '';
  $('rdec').onclick = () => pick(r.d);
  swipe($('rans'), { up: true, side: true, onDone: () => pick(r.a) });
  swipe($('rdec'), { up: true, side: true, onDone: () => pick(r.d) });
  const mute = $('rmute');
  mute.textContent = r.m == null ? '' : t('ring.silence');
  mute.onclick = () => pick(r.m);
  // 폰 틀의 측면 버튼(넓은 화면)도 무음과 같다
  $('side').onclick = r.m == null ? null : () => pick(r.m);
  $('device').classList.toggle('ringing', r.m != null);
  $('incoming').classList.add('on');
  ring();
}
