// 문자 앱: 대화 목록과 대화창. 답장 선택지가 아래에 붙는다. 보내기 안내는 첫 번째는 ui.js 의 띠, 그 뒤로는 대화창의 작은 글.
import { $, el, backButton } from '../phone/dom.js';
import { avatar } from '../phone/avatar.js';
import { t } from '../i18n/i18n.js';
import { day, hm } from '../phone/clock.js';
import { sendable, attachment } from '../phone/share.js';
import { keys } from './homeeye.js';
import { dialButton } from './calls.js';
import { buzz } from '../audio/sfx.js';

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
    const back = backButton(t('sms.back'));
    back.onclick = () => { if (leaving()) { ctx.leave('sms'); return; } state.thread = null; render(); };
    const head = el('div', 'thead');
    head.append(back, el('p', 'threadname', t(th.name)));
    if (game.canDial()) head.append(dialButton(ctx, th.dial || th.id, th.name));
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
      const b = el('button', c.silent ? 'reply silent' : 'reply', t(c.k));   // silent: 보내는 글이 아니라 행동
      b.onclick = () => ctx.reply(c.i);
      w.append(b);
    });
    if (game.hasSent() && game.asking()?.thread === th.id) w.append(el('p', 'sharehint', t('sms.share')));
    codePad(w, n, th);
    linger(w, n, th);
  }

  // 이 대화창에서 번호를 입력해야 하는 장면(선택지 code + thread). 목록에 없는 번호는 그냥 틀린 입력이다.
  function codePad(w, n, th) {
    const codes = game.visibleChoices(n).filter(c => c.code && c.thread === th.id);
    if (!codes.length) return;
    const len = codes[0].code.length;
    let typed = '';
    const dots = el('div', 'pin'), msg = el('p', 'pinmsg');
    const draw = () => { dots.textContent = '●'.repeat(typed.length) + '○'.repeat(len - typed.length); };
    const press = k => {
      msg.textContent = '';
      dots.classList.remove('wrong');
      typed = k === '⌫' ? typed.slice(0, -1) : typed + k;
      if (typed.length === len) {
        const c = codes.find(x => x.code === typed);
        if (c) { const next = game.choose(c.i); ctx.go(next, { quiet: game.waitsAtHome(next) }); return; }
        typed = '';
        msg.textContent = t('sms.code.none');
        dots.classList.add('wrong');
        buzz(120);
      }
      draw();
    };
    draw();
    w.append(el('p', 'sharehint', t('sms.code.enter')), dots, msg, keys(press));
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
