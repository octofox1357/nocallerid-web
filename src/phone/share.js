// 보내기: 항목을 길게 누르면 아래에서 시트가 올라온다. 상대가 물어보는 동안에만 된다.
import { $, el } from './dom.js';
import { icon } from './icons.js';
import { t } from '../i18n/i18n.js';
import { longpress } from './gestures.js';
import { buzz } from '../audio/sfx.js';
import { dayTime } from './clock.js';

export const callName = c => (c.contact ? t('contact.' + c.contact) : t(c.name || 'calls.peer'));
export const photoImg = it => {
  const i = el('img');
  i.src = `assets/img/photos/${it.img}.jpg`;
  i.alt = t(it.k);
  i.draggable = false;
  return i;
};

// 대화창과 시트에 보이는 첨부 모양
export function attachment(game, id) {
  const it = game.item(id), box = el('div', 'att');
  const line = (name, title, sub) => {
    const text = el('span', 'grow');
    text.append(el('b', '', title), el('small', '', sub));
    box.append(icon(name), text);
  };
  if (it.app === 'photos') { box.classList.add('photo'); box.append(photoImg(it)); }
  else if (it.app === 'vmail') line('vmail', t('share.vmail'), `${t(it.from)} · ${dayTime(it.at)}`);
  else if (it.app === 'web') line('search', t(it.k), dayTime(it.at));
  else if (it.app === 'memo') line('memo', t(it.body), `${t('share.memo')} · ${dayTime(it.at)}`);
  else if (it.app === 'calls') line('calls', `${callName(it)} ${it.number || ''}`, dayTime(it.at));
  else line('sms', t(it.k), dayTime(it.at));
  return box;
}

export const hideSheet = () => $('sheet').classList.remove('on');

function openSheet(ctx, id) {
  const sheet = $('sheet'), card = el('div', 'card');
  const to = t('contact.' + ctx.game.asking().thread);
  const send = el('button', 'send', t('share.send'));
  const cancel = el('button', 'cancel', t('share.cancel'));
  send.onclick = () => { hideSheet(); ctx.send(id); };
  cancel.onclick = hideSheet;
  card.append(el('h4', '', t('share.title', { name: to })), attachment(ctx.game, id), send, cancel);
  sheet.replaceChildren(card);
  sheet.onclick = e => { if (e.target === sheet) hideSheet(); };
  sheet.classList.add('on');
}

export function sendable(ctx, node, id) {
  if (ctx.game.canSend(id)) longpress(node, () => { buzz(20); openSheet(ctx, id); });
  return node;
}
