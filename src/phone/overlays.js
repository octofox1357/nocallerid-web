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
  if (u.sms) cards.push(card('sms', t('lock.sms', { n: u.sms }), ''));
  $('ln').replaceChildren(...cards);
  $('lq').replaceChildren(icon('calls'), icon('camera'));
  $('rans').replaceChildren(icon('calls'));
  $('rdec').replaceChildren(icon('calls'));
  $('lock').onclick = onUnlock;
  swipe($('lock'), { up: true, distance: 90, onDone: onUnlock });
}
export const hideLock = () => $('lock').classList.remove('on');

// 번호를 알 수 없는 발신은 '?', 이름이 뜨는 발신은 첫 글자
const initial = key => (['ring.blocked', 'ring.stranger', 'ring.cop'].includes(key) ? '?' : [...t(key)][0]);

export function showHangup(h, next) {
  const ov = $('hangup'), name = t(h.name);
  $('hav').textContent = initial(h.name);
  $('hname').textContent = name;
  $('hl').textContent = t(h.label || 'hangup.label');
  $('hd').textContent = h.dur || '';
  $('hh').textContent = t('hangup.hint');
  stopVoice();
  sfx('callEnd');
  buzz(30);
  ov.classList.add('on');
  // then: 이어서 보여 줄 화면 (예: 다시 걸었지만 연결 안 됨)
  ov.onclick = () => { ov.classList.remove('on'); if (h.then) showHangup(h.then, next); else next(); };
}

export const hideRing = () => { $('incoming').classList.remove('on'); $('side').onclick = null; $('device').classList.remove('ringing'); };

// n.ring 의 a(받기)·d(거절)·m(무음)은 선택지 번호다. onPick 에 그 번호를 넘긴다.
export function showRing(n, choices, onPick, lines = n.lines || []) {
  const r = n.ring;
  const pick = i => { if (!choices.some(c => c.i === i)) return; hideRing(); stopRing(); onPick(i); };
  const above = lines.filter(l => l.kind !== 'say');
  $('rcap').replaceChildren(...above.map(l => el('div', l.kind, t(l.k))));
  $('rname').textContent = t(r.name);
  $('rav').textContent = initial(r.name);
  $('rstat').textContent = t('ring.incoming');
  $('ral').textContent = t('ring.answer');
  $('rdl').textContent = t('ring.decline');
  $('rans').parentElement.style.display = r.a == null ? 'none' : '';
  $('rans').onclick = () => pick(r.a);
  $('rdec').parentElement.style.display = r.d == null ? 'none' : '';
  $('rdec').onclick = () => pick(r.d);
  swipe($('rans'), { up: true, side: true, onDone: () => pick(r.a) });
  swipe($('rdec'), { up: true, side: true, onDone: () => pick(r.d) });
  const mute = $('rmute');
  mute.textContent = r.m == null ? '' : t(r.ml || 'ring.silence');
  mute.onclick = () => pick(r.m);
  // 폰 틀의 측면 버튼(넓은 화면)도 무음과 같다
  $('side').onclick = r.m == null ? null : () => pick(r.m);
  $('device').classList.toggle('ringing', r.m != null);
  $('incoming').classList.add('on');
  ring();
}
