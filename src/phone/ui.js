import { t } from '../i18n/i18n.js';
import { playVoice, playQueue, stop as stopVoice, ring, stopRing } from '../audio/audio.js';

const $ = id => document.getElementById(id);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
const VIEWS = ['home', 'game', 'calls', 'contacts', 'settings', 'vmail', 'stub'];

export function mountUI(game, store) {
  const log = $('log'), box = $('choices');
  let curPhone = 'temp', view = 'game', openC = null, openCall = null, curNode = null;

  function show(v) {
    view = v; if (v !== 'game') stopVoice();
    VIEWS.forEach(x => $(x).classList.toggle('on', x === v));
    if (v === 'home') renderHome(); if (v === 'calls') renderCalls(); if (v === 'stub') renderStub(); if (v === 'contacts') renderContacts(); if (v === 'settings') renderSettings();
  }

  // --- 홈 ---
  const APPS = {
    doyun: [
      { id: 'calls', ic: '✆', c: '#188038', label: 'app.calls' },
      { id: 'contacts', ic: '☻', c: '#1a73e8', label: 'app.contacts' },
      { id: 'settings', ic: '⚙', c: '#5f6368', label: 'app.settings' },
    ],
    temp: [
      { id: 'calls', ic: '✆', c: '#188038', label: 'app.calls', dock: 1 },
      { id: 'sms', ic: '✉', c: '#1a73e8', label: 'app.sms', stub: 1, dock: 1 },
      { id: 'web', ic: '◎', c: '#e37400', label: 'app.web', stub: 1, dock: 1 },
      { id: 'contacts', ic: '☻', c: '#1a73e8', label: 'app.contacts', dock: 1 },
      { id: 'photos', ic: '▦', c: '#d93025', label: 'app.photos', stub: 1 },
      { id: 'maps', ic: '⌖', c: '#188038', label: 'app.maps', stub: 1 },
      { id: 'vmail', ic: '☎', c: '#8e24aa', label: 'app.vmail', badge: 12 },
      { id: 'settings', ic: '⚙', c: '#5f6368', label: 'app.settings' },
    ],
  };
  let stubName = '';
  function openApp(a) {
    const aw = curNode && curNode.await;
    if (aw && aw.app === a.id) { show('game'); go(game.choose(0)); return; }
    if (a.id === 'vmail' && curNode && curNode.app && curNode.app.id === 'vmail') { show('vmail'); return; }
    if (a.stub || a.id === 'vmail') { stubName = t(a.label); show('stub'); return; }
    show(a.id);
  }
  function renderHome() {
    const d = new Date();
    $('wt').textContent = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
    $('wd').textContent = `${d.getMonth() + 1}월 ${d.getDate()}일 · ${t('phone.' + curPhone)}`;
    const c = $('ongoing'); c.textContent = t('home.ongoing'); c.onclick = () => show(curNode && curNode.app ? 'vmail' : 'game');
    $('grid').innerHTML = ''; $('dock').innerHTML = '';
    const mk = a => {
      const b = el('button', 'app-i'); b.append(Object.assign(el('span', 'ic', a.ic), { style: `background:${a.c}` }), el('span', '', t(a.label)));
      const n = a.id === 'calls' ? Object.keys(game.s.recs).length : (a.badge && !game.s.seen.vm ? a.badge : 0);
      if (n) b.append(el('span', 'badge', n));
      if (curNode && curNode.await && curNode.await.app === a.id) b.classList.add('hot');
      b.onclick = () => openApp(a);
      return b;
    };
    const list = APPS[curPhone] || APPS.temp;
    list.filter(a => !a.dock).forEach(a => $('grid').append(mk(a)));
    list.filter(a => a.dock).forEach(a => $('dock').append(mk(a)));
    if (!$('dock').children.length) { list.slice(0, 3).forEach(a => $('dock').append(mk(a))); $('grid').innerHTML = ''; }
  }
  function renderStub() { $('stubT').textContent = stubName; $('stubBody').innerHTML = ''; $('stubBody').append(el('p', 'hint', t('stub.body'))); }
  function renderVmail(n) {
    const w = $('vmBody'); w.innerHTML = ''; $('vmT').textContent = t('vmail.title');
    (n.lines || []).forEach(l => w.append(el('p', 'hint', t(l.k))));
    const cs = game.visibleChoices(n), a = n.app;
    cs.forEach((c, idx) => {
      const r = el('div', 'rc vrow'); r.append(el('h4', '', a.rows[c.i] ? t(a.rows[c.i]) : t(c.k)), el('small', '', a.sub[c.i] ? t(a.sub[c.i]) : ''));
      r.onclick = () => go(game.choose(c.i));
      w.append(r);
    });
  }

  // --- 통화 중 화면 ---
  let callT0 = 0, tickT = 0;
  const callClock = () => { const s = Math.floor((Date.now() - callT0) / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function header(n) {
    if (n.pov || n.ring) { callT0 = 0; clearInterval(tickT); tickT = 0; }
    else if (!callT0) { callT0 = Date.now(); tickT = setInterval(() => { const g = $('gstat'); if (callT0 && g && !$('game').classList.contains('pov')) g.textContent = 'HD Voice ' + callClock(); }, 1000); }
    const sp = [...(n.lines || [])].reverse().find(l => l.kind === 'say' && l.who !== 'me');
    $('game').classList.toggle('pov', !!n.pov);
    if (n.pov) { $('gstat').textContent = ''; $('gname').textContent = t('pov.label'); $('av').textContent = ''; $('gstat').textContent = ''; return; }
    const name = sp ? t('who.' + sp.who) : t('phone.' + (n.phone || 'temp'));
    $('gname').textContent = name; $('av').textContent = name.slice(0, 1);
    $('gstat').textContent = 'HD Voice ' + callClock();
  }
  function renderLines(n) {
    (n.lines || []).forEach(l => {
      const p = el('p', 'l');
      if (l.kind === 'sys') { p.classList.add('sys'); p.textContent = t(l.k); }
      else if (l.kind === 'say') {
        p.classList.add('say'); if (l.who === 'me') p.classList.add('me');
        p.append(el('span', 'who', t('who.' + l.who)), document.createTextNode(t(l.k)));
        p.onclick = () => playVoice(l.v);
        p.title = t('voice.replay');
      } else p.textContent = t(l.k);
      log.append(p);
    });
  }
  const pickBubble = label => { const p = el('p', 'l say me pick'); p.append(el('span', 'who', t('who.me')), document.createTextNode(label)); return p; };
  function choiceButtons(items, onPick) {
    box.innerHTML = '';
    items.forEach(c => {
      const b = el('button', 'ch', c.label);
      b.onclick = () => { box.innerHTML = ''; if (!c.cont) log.append(pickBubble(c.label)); onPick(c); };
      box.append(b);
    });
  }
  function render(n) {
    box.innerHTML = '';
    if (n.app) { renderVmail(n); show('vmail'); return; }
    if (view === 'vmail') show('game');
    if (n.type === 'fail') {
      const d = el('div', 'fail l');
      d.append(el('b', '', t('fail.label')), el('br'),
        document.createTextNode(`${t('fail.how')}: ${t(n.how)}`), el('br'),
        document.createTextNode(`${t('fail.why')}: ${t(n.why)}`));
      log.append(d);
      choiceButtons([{ label: t('fail.back') }], () => go(game.goBack()));
    } else if (n.type === 'episodeEnd') {
      log.append(el('p', 'l sys', t(n.title)), el('p', 'l', t(n.body)));
      choiceButtons([{ label: t('end.restart') }], restart);
    } else {
      renderLines(n);
      if (n.ring) { showRing(n); log.scrollTop = log.scrollHeight; return; }
      const vs = (n.lines || []).filter(l => l.v).map(l => l.v);
      if (vs.length && view === 'game') playQueue(vs);
      if (n.await) { log.append(el('p', 'l sys', t('hint.vmail'))); choiceButtons([{ label: t('hint.home') }], () => show('home')); return; }
      if (n.type !== 'end') choiceButtons(game.visibleChoices(n).map(c => ({ label: c.cont ? t('hint.cont') : t(c.k), i: c.i, hg: c.hangup, cont: c.cont })), c => (c.hg ? showHangup(c.hg, () => go(game.choose(c.i))) : go(game.choose(c.i))));
    }
    log.scrollTop = log.scrollHeight;
  }
  function showHangup(h, next) {
    const ov = $('hangup'), nm = t(h.name);
    $('hav').textContent = nm.slice(0, 1); $('hname').textContent = nm; $('hl').textContent = t('hangup.label'); $('hd').textContent = h.dur; $('hh').textContent = t('hangup.hint');
    stopVoice(); ov.classList.add('on');
    ov.onclick = () => { ov.classList.remove('on'); next(); };
  }
  function showRing(n) {
    const r = n.ring, ov = $('incoming'), cs = game.visibleChoices(n);
    const pick = i => { const c = cs.find(x => x.i === i); if (!c) return; ov.classList.remove('on'); stopRing(); go(game.choose(c.i)); };
    const first = (n.lines || []).find(l => l.kind === 'sys' || l.kind === 'narr');
    $('rcap').textContent = first ? t(first.k) : '';
    $('rname').textContent = t(r.name); $('rstat').textContent = t('ring.incoming');
    $('ral').textContent = t('ring.answer'); $('rdl').textContent = t('ring.decline');
    $('rans').onclick = () => pick(r.a);
    const dec = $('rdec').parentElement; dec.style.display = r.d == null ? 'none' : '';
    $('rdec').onclick = () => pick(r.d);
    const m = $('rmute'); m.textContent = r.m == null ? '' : t('ring.silence'); m.onclick = () => pick(r.m);
    ov.classList.add('on'); ring();
  }
  function go(n) { if (!n.pov) curPhone = n.phone || 'temp'; $('phone').dataset.phone = curPhone; stopVoice(); stopRing(); if (n.pov || (curNode && curNode.pov)) log.innerHTML = ''; $('incoming').classList.remove('on'); curNode = n; store.save(game.s); header(n); render(n); }
  function restart() { game.reset(); store.clear(); log.innerHTML = ''; show('game'); go(game.start()); }

  // --- 전화 앱: 통화 기록 ---
  const contactName = id => t('contact.' + id);
  function renderCalls() {
    $('callsT').textContent = t('app.calls');
    const w = $('callsBody'); w.innerHTML = ''; const ids = Object.keys(game.s.recs);
    if (openCall && game.s.recs[openCall]) return renderCallDetail(w, openCall);
    openCall = null;
    w.append(el('p', 'hint', t('calls.hint')));
    if (!ids.length) { w.append(el('p', 'hint', t('calls.empty'))); return; }
    [...ids].reverse().forEach(id => {
      const o = game.s.recs[id]; const d = el('div', 'rc' + (o.missed ? ' miss' : ''));
      d.append(el('h4', '', (o.contact ? contactName(o.contact) : t('calls.peer')) + (o.missed ? ' ↙' : '')), el('small', '', o.head ? t(o.head) : ''));
      d.onclick = () => { openCall = id; renderCalls(); };
      w.append(d);
    });
  }
  function renderCallDetail(w, id) {
    const o = game.s.recs[id];
    const back = el('button', 'back', t('calls.back')); back.onclick = () => { openCall = null; renderCalls(); };
    w.append(back, el('h4', '', (o.contact ? contactName(o.contact) : t('calls.peer'))), el('p', 'hint', o.head ? t(o.head) : ''));
    o.lines.forEach(k => {
      const s = t(k); const m = s.match(/^(상대|나):\s*(.*)$/); const e = el('span', 'rl');
      if (m) { const mine = m[1] === '나'; if (mine) e.classList.add('me'); e.append(el('b', '', mine ? t('calls.me') : (o.contact ? contactName(o.contact) : t('calls.peer'))), document.createTextNode(m[2])); }
      else { e.classList.add('nv'); e.textContent = s; }
      w.append(e);
    });
    if (o.contact) { const cb = el('button', 'mb', `${t('calls.memo')} ${contactName(o.contact)}`); cb.onclick = () => { openC = o.contact; show('contacts'); }; w.append(cb); }
  }
  // --- 연락처 앱 ---
  function renderContacts() {
    $('ctT').textContent = t('app.contacts');
    const w = $('ctBody'); const ids = Object.keys(game.s.contacts); w.innerHTML = '';
    w.append(el('p', 'hint', t('contacts.hint')));
    if (!ids.length) { w.append(el('p', 'hint', t('contacts.empty'))); return; }
    ids.forEach(id => {
      const d = el('div', 'ct'); d.id = 'ct_' + id;
      const calls = Object.values(game.s.recs).filter(r => r.contact === id && r.head).map(r => t(r.head)).join(' / ');
      const h = el('h4'); h.append(document.createTextNode(contactName(id) + (game.s.notes[id] ? ' 📝' : '')), el('br'), el('small', '', calls || t('contacts.nocalls')));
      const b = el('div'); b.style.display = openC === id ? 'block' : 'none';
      const ta = el('textarea'); ta.placeholder = t('contacts.placeholder'); ta.value = game.s.notes[id] || '';
      ta.oninput = () => { game.note(id, ta.value); store.save(game.s); };
      b.append(ta);
      h.onclick = () => { openC = openC === id ? null : id; b.style.display = openC === id ? 'block' : 'none'; };
      d.append(h, b); w.append(d);
    });
    $('ct_' + openC)?.scrollIntoView();
  }
  // --- 설정 앱 ---
  function renderSettings() {
    $('stT').textContent = t('app.settings');
    const w = $('stBody'); w.innerHTML = '';
    w.append(el('p', 'hint', t('settings.hint')));
    const b = el('button', 'btn', t('settings.restart')); b.onclick = restart; w.append(b);
  }

  // --- 내비게이션 ---
  $('nh').onclick = () => show('home');
  $('nb').onclick = () => { if (view === 'calls' && openCall) { openCall = null; renderCalls(); } else if (view === 'home') show('game'); else show('home'); };
  $('nr').onclick = () => show('game');
  const tick = () => { const d = new Date(); $('clk').textContent = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); if (view === 'home') renderHome(); };
  tick(); setInterval(tick, 30000);

  // 잠금 화면: 첫 터치로 소리를 허용한 뒤 시작한다
  const d0 = new Date(); $('lt').textContent = d0.getHours() + ':' + String(d0.getMinutes()).padStart(2, '0');
  $('ld').textContent = `${d0.getMonth() + 1}월 ${d0.getDate()}일`; $('lh').textContent = t('lock.hint');
  show('game');
  const begin = () => { $('lock').classList.remove('on'); go(game.s.node ? game.node() : game.start()); if (location.hash.startsWith('#n:')) go(game.enter(location.hash.slice(3))); else if (VIEWS.includes(location.hash.slice(1))) show(location.hash.slice(1)); };
  $('lock').onclick = begin;
  if (location.hash.length > 1) { begin(); return; }
}
