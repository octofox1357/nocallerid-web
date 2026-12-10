// 연락처 앱: 인물 메모.
import { $, el } from '../phone/dom.js';
import { t } from '../i18n/i18n.js';
import { avatar } from '../phone/avatar.js';
import { icon } from '../phone/icons.js';
import { phoneTabs, dialButton } from './calls.js';

export function contactsApp(ctx) {
  const { game, store, state } = ctx;

  function card(id) {
    const d = el('div', 'ct');
    d.id = 'ct_' + id;
    const calls = [...game.list('calls'), ...(game.phone === 'temp' ? Object.values(game.recs) : [])]
      .filter(r => r.contact === id && r.head).map(r => t(r.head)).join(' / ');
    const h = el('h4');
    const text = el('span', 'grow');
    text.append(document.createTextNode(t('contact.' + id)), ...(game.s.notes[id] ? [icon('memo', 'note-i')] : []), el('br'), el('small', '', calls || t('contacts.nocalls')));
    h.className = 'row';
    h.append(avatar(t('contact.' + id)), text);
    if (game.canDial()) h.append(dialButton(ctx, id, 'contact.' + id));
    const body = el('div');
    const sync = () => { body.style.display = state.openContact === id ? 'block' : 'none'; };
    const memo = el('textarea');
    memo.placeholder = t('contacts.placeholder');
    memo.value = game.s.notes[id] || '';
    memo.oninput = () => { game.note(id, memo.value); store.save(game.s); };
    body.append(memo);
    h.onclick = () => { state.openContact = state.openContact === id ? null : id; sync(); };
    sync();
    d.append(h, body);
    return d;
  }
  function render() {
    $('ctT').textContent = t('app.contacts');
    const w = $('ctBody'), ids = Object.keys(game.contacts);
    w.innerHTML = '';
    phoneTabs(ctx, 'contacts');
    w.append(el('p', 'hint', t('contacts.hint')));
    if (!ids.length) { w.append(el('p', 'hint', t('contacts.empty'))); return; }
    ids.forEach(id => w.append(card(id)));
    $('ct_' + state.openContact)?.scrollIntoView();
  }
  return { render };
}
