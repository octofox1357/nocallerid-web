// 전화 앱: 최근 기록과 녹취.
import { $, el, backButton } from '../phone/dom.js';
import { icon } from '../phone/icons.js';
import { avatar } from '../phone/avatar.js';
import { t } from '../i18n/i18n.js';
import { hm, dateLabel } from '../phone/clock.js';
import { sendable, callName } from '../phone/share.js';

// 전화·연락처 화면 아래의 탭
export function phoneTabs(ctx, current) {
  const nav = el('div', 'tabs');
  [['calls', 'tab.recents'], ['contacts', 'tab.contacts']].forEach(([id, label]) => {
    const b = el('button', id === current ? 'on' : '', t(label));
    b.onclick = () => ctx.show(id);
    nav.append(b);
  });
  const view = $(current);
  view.querySelector('.tabs')?.remove();
  view.append(nav);
}

export function callsApp(ctx) {
  const { game, state } = ctx;
  const close = () => { state.openCall = null; render(); };
  // 원래 있던 기록 + 이번에 한 통화(녹취). 최근 것이 위.
  const all = () => [
    ...game.list('calls').filter(c => !c.after || game.s.seen[c.after]),
    ...(game.phone === 'temp' ? Object.keys(game.recs).map(id => ({ id: 'rec_' + id, ...game.recs[id] })) : []),
  ].sort((a, b) => b.at.localeCompare(a.at));

  function entry(c) {
    const d = el('button', 'rc row' + (c.missed ? ' miss' : ''));
    const text = el('span', 'grow');
    const sub = el('small');
    sub.append(icon(c.missed ? 'missed' : c.out ? 'outgoing' : 'incoming', 'dir'), document.createTextNode(c.number || (c.head ? t(c.head) : '')));
    text.append(el('h4', '', callName(c)), sub);
    d.append(avatar(callName(c)), text, el('time', '', hm(c.at)));
    d.onclick = () => { state.openCall = c.id; render(); ctx.opened(c.id); };
    return sendable(ctx, d, c.id);
  }

  function render() {
    $('callsT').textContent = t('app.calls');
    const w = $('callsBody');
    w.innerHTML = '';
    phoneTabs(ctx, 'calls');
    const list = all(), open = list.find(c => c.id === state.openCall);
    if (open) { $('calls').querySelector('.tabs')?.remove(); detail(w, open); return; }
    state.openCall = null;
    if (!list.length) w.append(el('p', 'hint', t('calls.empty')));
    let date = '';
    list.forEach(c => {
      const label = dateLabel(c.at);
      if (label !== date) { date = label; w.append(el('p', 'sgroup-t', date)); }
      w.append(entry(c));
    });
  }
  function detail(w, c) {
    const back = backButton(t('calls.back'));
    back.onclick = close;
    const head = el('div', 'who-head');
    const info = el('div', 'grow');
    info.append(el('h4', '', callName(c)),
      el('p', 'hint', [c.number, `${dateLabel(c.at)} ${hm(c.at)}`].filter(Boolean).join(' · ')),
      el('p', 'hint', c.head ? t(c.head) : ''));
    head.append(avatar(callName(c)), info);
    w.append(back, sendable(ctx, head, c.id));
    (c.lines || []).forEach(({ k, who }) => {
      const e = el('span', 'rl');
      if (who) {
        if (who === 'me') e.classList.add('me');
        e.append(el('b', '', who === 'me' ? t('calls.me') : callName(c)), document.createTextNode(t(k)));
      } else { e.classList.add('nv'); e.textContent = t(k); }
      w.append(e);
    });
    if (game.contacts[c.contact]) {
      const memo = el('button', 'mb', `${t('calls.memo')} ${callName(c)}`);
      memo.onclick = () => { state.openContact = c.contact; ctx.show('contacts'); };
      w.append(memo);
    }
  }
  return {
    render,
    back: () => { if (!state.openCall) return false; close(); return true; },
  };
}
