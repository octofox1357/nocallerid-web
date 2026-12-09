// 문자 앱: 대화 목록과 대화창. 답장 선택지가 아래에 붙는다. 보내기 안내는 첫 번째는 ui.js 의 띠, 그 뒤로는 대화창의 작은 글.
import { $, el } from '../phone/dom.js';
import { avatar } from '../phone/avatar.js';
import { t } from '../i18n/i18n.js';
import { day, hm } from '../phone/clock.js';
import { sendable, attachment } from '../phone/share.js';

export function messagesApp(ctx) {
  const { game, state, store } = ctx;
  const leaving = () => state.node?.app?.id === 'sms' && game.visibleChoices(state.node).some(c => c.leave);
  const preview = m => (m.item ? attachment(game, m.item).textContent : t(m.k));

  function rows(w) {
    const list = game.threads();
    if (!list.length) { w.append(el('p', 'hint', t('sms.empty'))); return; }
    list.forEach(th => {
      const row = el('button', 'rc row');
      const text = el('span', 'grow');
      const name = t(th.name), last = th.msgs.at(-1);
      text.append(el('h4', '', name), el('small', 'preview', preview(last)));
      row.append(avatar(name), text, el('time', '', day(last.at)));
      const unread = game.unreadIn(th);
      if (unread) row.append(el('span', 'dot', unread));
      row.onclick = () => { state.thread = th.id; render(); };
      w.append(row);
    });
  }

  function conversation(w, th) {
    const back = el('button', 'back', t('sms.back'));
    back.onclick = () => { if (leaving()) { ctx.leave('sms'); return; } state.thread = null; render(); };
    const head = el('div', 'thead');
    head.append(back, el('p', 'threadname', t(th.name)));
    w.append(head);
    let date = '';
    th.msgs.forEach(m => {
      if (day(m.at) !== date) { date = day(m.at); w.append(el('p', 'daysep', date)); }
      const row = el('div', m.me ? 'msg me' : 'msg');
      const bubble = m.item ? attachment(game, m.item) : el('span', 'rl' + (m.me ? ' me' : ''), t(m.k));
      row.append(bubble, el('time', '', hm(m.at)));
      if (m.id) sendable(ctx, row, m.id);
      w.append(row);
    });
    const n = state.node;
    game.visibleChoices(n).filter(c => c.reply === th.id).forEach(c => {
      const b = el('button', 'reply', t(c.k));
      b.onclick = () => ctx.reply(c.i);
      w.append(b);
    });
    if (game.hasSent() && game.asking()?.thread === th.id) w.append(el('p', 'sharehint', t('sms.share')));
    linger(w, n, th);
  }

  // 읽기만 하면 되는 장면: 대화를 보고 있으면 다음 일이 알아서 온다. 화면을 만지면 처음부터 다시 잰다.
  function linger(w, n, th) {
    w.onpointerdown = w.onwheel = null;
    if (n.app?.thread !== th.id || !game.visibleChoices(n).some(c => c.linger)) return;
    const wait = () => {
      const b = el('i', 'beat');
      b.style.setProperty('--d', '5s');
      b.addEventListener('animationend', () => { if (state.node === n && ctx.view() === 'sms') ctx.leave('sms'); });
      w.querySelector('.beat')?.remove();
      w.append(b);
    };
    wait();
    w.onpointerdown = w.onwheel = wait;
  }

  function render() {
    $('sms').querySelector('.bar b').textContent = t('app.sms');
    const w = $('sms').querySelector('.body');
    w.replaceChildren();
    const th = state.thread && game.thread(state.thread);
    if (!th) { state.thread = null; rows(w); return; }
    conversation(w, th);
    game.markRead(th.id);
    store.save(game.s);
    w.scrollTop = w.scrollHeight;
    ctx.opened(th.id);
  }
  return {
    render,
    // 대화창을 닫는 것이 이야기 진행인 장면에서는 라우터에 맡긴다
    back() {
      if (!state.thread || leaving()) return false;
      state.thread = null;
      render();
      return true;
    },
  };
}
