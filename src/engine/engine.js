// 장면 그래프 + 폰 내용 엔진 (DOM 없음). 시간제한·타이머 기능은 의도적으로 없다.
const LISTS = ['vmail', 'photos', 'web', 'memo', 'calls'];
const FREE_EPS = new Set(['ep1', 'ep2']);   // 두 폰을 바꿔 들고, 먼저 전화를 걸 수 있는 화

export class Game {
  constructor(episodes, phones, saved, startEp = 'ep1', dialing = null) {
    this.eps = episodes;                 // { ep1: {start, nodes}, ... }
    this.dialing = dialing;              // 먼저 거는 전화: { book: {누구: [갈래]}, nodes }
    this.phones = phones;                // { temp: {...}, doyun: {...} } 폰에 늘 들어 있는 것
    this.startEp = startEp;
    this.s = saved || this.fresh();
    this.phone = 'temp';                 // 지금 손에 든 폰. 저장하지 않는다.
    this.index = indexItems(phones);
    this.revisit = !!saved?.node;        // 지금 장면을 본 적이 있는가 (이어 하기·되돌아가기)
    this.resumed = false;                // 방금 전화를 끊고 장면으로 돌아왔다
    if (this.s.dial && !dialing?.nodes[this.s.dial.id]) delete this.s.dial;   // 대본에서 사라진 통화
  }
  fresh() {
    // opened: 열어 본 항목 → 앱, log: 대화별 새로 생긴 말, read: 대화별 읽은 수, misses: 장면별 틀린 보내기
    return { ep: this.startEp, node: null, flags: {}, notes: {}, seen: {}, opened: {}, log: {}, read: {}, misses: {}, watched: {} };
  }
  reset() { this.s = this.fresh(); }
  node(id = this.s.node) { return this.eps[this.s.ep].nodes[id]; }

  enter(id) {
    const n = this.node(id);
    if (!n) throw new Error('no node ' + id);
    this.revisit = !!this.s.seen[id];
    if (!this.s.seen[id]) {
      (n.post || []).filter(p => this.shows(p)).forEach(p => this.say(p.thread, { k: p.k, from: id }, n.time));
      if (n.until?.item) delete this.s.opened[n.until.item];   // 앞 화에서 열어 본 항목이라도, 이 장면에서는 새로 열어야 넘어간다
    }
    if (n.until?.more) this.s.since = [];                      // more: 이 장면에 들어온 뒤에 열어 본 것만 센다
    this.s.node = id;
    this.s.seen[id] = true;
    delete this.s.dial;
    return n;
  }
  start() { return this.enter(this.eps[this.s.ep].start); }
  // 다음 화로: 폰의 기록(문자·방문·플래그·본 영상)은 그대로 이어 간다. 화면 상태(틀린 보내기)만 비운다.
  beginEpisode(ep) { this.s.ep = ep; this.s.misses = {}; return this.enter(this.eps[ep].start); }
  // 장면 ID 는 에피소드끼리 겹치지 않으므로 ID 만으로 장면과 그 화를 찾는다 (#n:<장면> 바로가기용)
  enterAny(id) {
    const ep = Object.keys(this.eps).find(e => this.eps[e].nodes[id]);
    if (ep) this.s.ep = ep;
    return this.enter(id);
  }

  // 장면의 줄. need 의 플래그가 다 있고 not 의 플래그가 하나도 없을 때만 보인다(앞서 한 일이 메아리친다).
  shows(l) { return !(l.need && !l.need.every(k => this.s.flags[k])) && !(l.not && l.not.some(k => this.s.flags[k])); }
  linesOf(n = this.node()) { return (n?.lines || []).filter(l => this.shows(l)); }
  // 1화 끝의 눈썰미: 장면(seen)을 겪었거나 영상(watch)을 다 봤으면 잡아낸 것
  tallyOf(n) { return (n.tally || []).map(c => ({ k: c.k, done: c.seen ? !!this.s.seen[c.seen] : c.flag ? !!this.s.flags[c.flag] : c.watch.every(id => this.s.watched?.[id]) })); }
  visibleChoices(n = this.node()) {
    return (n.choices || []).map((c, i) => ({ ...c, i }))
      .filter(c => !(c.once && this.s.flags[c.once]) && this.shows(c));
  }
  choose(i) {
    if (this.s.dial) return this.talk(i);
    const n = this.node(), c = n.choices[i];
    [].concat(c.f || []).forEach(f => { this.s.flags[f] = true; });   // f: 플래그 하나 또는 여러 개
    return this.enter(c.to);
  }
  goBack() {                           // 실패 디브리프 → 이전 장면
    const back = this.node().back;
    this.forgetAfter(back);
    return this.enter(back);
  }
  // 돌아갈 장면 뒤에 겪은 일(방문, 그때 온 문자)을 지운다
  forgetAfter(id) {
    const after = new Set(), queue = [id];
    while (queue.length) {
      for (const to of nextOf(this.node(queue.shift()))) {
        if (to !== id && !after.has(to)) { after.add(to); queue.push(to); }
      }
    }
    after.forEach(x => delete this.s.seen[x]);
    // 지워진 구간으로 들어가는 선택지가 세운 플래그도 함께 되돌린다 (자기 자신으로 돌아오는 선택지는 그대로)
    [id, ...after].forEach(x => (this.node(x).choices || []).forEach(c => { if (c.f && after.has(c.to)) [].concat(c.f).forEach(f => delete this.s.flags[f]); }));
    Object.entries(this.s.log).forEach(([thread, msgs]) => {
      this.s.log[thread] = msgs.filter(m => !after.has(m.from));
      if (this.s.log[thread].length < msgs.length) delete this.s.read[thread];
    });
    // 지워진 구간에서 건 전화와 그 통화가 남긴 것도 없던 일이 된다
    const undone = (this.s.dialed || []).filter(d => after.has(d.at));
    if (!undone.length) return;
    undone.forEach(d => d.flags.forEach(f => delete this.s.flags[f]));
    this.s.dialed = this.s.dialed.filter(d => !after.has(d.at));
    if (!this.s.dialed.some(d => d.phone === 'temp')) delete this.s.flags.called_temp;
  }
  note(cid, text) { this.s.notes[cid] = text; }

  // 홈에서 앱을 눌렀을 때, 그 앱을 여는 선택지(open)가 있으면 고른다. '*' 는 except 를 뺀 그 밖의 모든 앱. 없으면 null.
  openApp(appId) {
    if (!this.s.node || this.s.dial || !this.onStage()) return null;
    const cs = this.visibleChoices();
    const c = cs.find(x => x.open === appId) || cs.find(x => x.open === '*' && !x.except?.includes(appId));
    return c ? this.choose(c.i) : null;
  }
  // 앱에서 홈·뒤로로 나갈 때. 둘러보기 조건(until.more·leave)이 찼으면 다음 일이 오고,
  // 장면의 앱에서 나가는 것이면 나가기 선택지(leave)를 고른다. 해당 없으면 null.
  leaveApp(appId) {
    if (!this.s.node || this.s.dial) return null;       // 통화 중에 폰을 만지는 것으로는 넘어가지 않는다
    const n = this.node(), u = n.until;
    if (u?.hold) return this.s.opened[u.item] ? this.advance(n) : null;   // 읽고 나오면. 읽은 폰이 어느 쪽이든
    if (!this.onStage()) return null;
    if (u && ((u.leave && u.leave === appId) || (u.more && (this.s.since || []).length >= u.more))) return this.advance(n);
    if (appId !== n.app?.id) return null;
    const c = this.visibleChoices(n).find(x => x.leave);
    return c ? this.choose(c.i) : this.watchDone();   // 영상을 다 틀어 두고 나가도 넘어간다
  }
  advance(n) {
    const alt = (n.alt || []).find(a => this.shows(a));        // alt: 조건이 맞으면 to 대신 가는 곳
    return this.enter(alt ? alt.to : n.to);
  }
  // 저장 영상을 틀었다. 끝까지 보지 않아도 본 것으로 친다 (예전 저장에는 watched 가 없다).
  markClip(id) { (this.s.watched ||= {})[id] = true; }
  // 장면의 영상을 다 틀었으면 watch 선택지로 넘어간다. 아니면 null.
  watchDone() {
    const n = this.node(), c = this.visibleChoices(n).find(x => x.watch);
    return c && n.clips.every(x => this.s.watched?.[x.id]) ? this.choose(c.i) : null;
  }
  watchClip(id) { this.markClip(id); return this.watchDone(); }
  // 폰에서 헤매고 있을 때 눈짓할 앱. 없으면 null.
  stuckTarget(n) {
    if (n.until?.item) return this.item(n.until.item)?.app || 'sms';
    if (n.until?.more) return n.until.leave ? null : 'photos';     // leave 가 있는 틈은 무엇을 할지 눈짓하지 않는다
    if (n.until) {
      const heard = Object.values(this.s.opened).filter(a => a === 'vmail').length;
      return heard < n.until.vmail ? 'vmail' : 'sms';
    }
    const cs = this.visibleChoices(n);
    if (n.ask || (cs.some(c => c.reply) && !this.openTargets(n).length)) return 'sms';
    const code = cs.find(c => c.code);
    return code ? (code.thread ? 'sms' : 'homeeye') : null;      // thread 가 있는 번호 입력은 그 대화창에서
  }
  // 장면이 기다리는 앱들.
  openTargets(n) { return [...new Set(this.visibleChoices(n).filter(c => c.open && c.open !== '*').map(c => c.open))]; }
  // 조사 장면(explore)과 앱만 기다리는 장면은 이야기 화면 없이 폰에서 진행한다.
  waitsAtHome(n) {
    return !!n && !n.app && !n.call && !n.ring && (n.type === 'explore' || (!this.linesOf(n).length && this.openTargets(n).length > 0));
  }
  // ───── 폰 두 대 ─────
  // 둘러보는 장면에서는 두 폰을 마음대로 바꿔 든다. busy 장면은 손이 묶여 있다.
  free() {
    const n = this.s.node && this.node();
    return !!n && FREE_EPS.has(this.s.ep) && n.type === 'explore' && !n.busy;
  }
  canSwitch() { return this.free() && !this.s.dial; }
  pickUp(phone) { if (this.canSwitch()) this.phone = phone; }
  // 장면이 벌어지는 폰을 들고 있는가. 다른 폰을 만지는 것으로는 이야기가 넘어가지 않는다.
  onStage() {
    const n = this.s.node && this.node();
    return !n || !FREE_EPS.has(this.s.ep) || n.type !== 'explore' || this.phone === (n.phone || 'temp');
  }
  // 상태바·설정에 보일 값. 장면의 값(배터리·비행기 모드)은 장면이 벌어지는 폰의 것이다.
  statusOf(n) {
    return this.onStage() ? n : { ...n, air: false, wifi: false, noloc: false, charging: false, ...this.phones[this.phone].status };
  }
  // 장면이 읽기를 기다리는 것이 어느 폰에 있는가. 없으면 null.
  waitsOn() {
    const id = this.s.node && this.node().until?.item;
    return id && !this.s.opened[id] ? this.index[id]?.phone || 'temp' : null;
  }
  // 그 폰에 와 있는 안 읽은 문자 수
  unreadOn(phone) {
    const held = this.phone;
    this.phone = phone;
    const count = this.threads().reduce((sum, th) => sum + this.unreadIn(th), 0);
    this.phone = held;
    return count;
  }
  // ───── 먼저 거는 전화 ─────
  // 통화는 장면 위에 겹쳐 놓는다: s.node 는 그대로 두고 s.dial 에만 적는다. 끊으면 장면은 있던 그대로다.
  canDial() { return !!this.dialing && this.free() && !this.s.dial; }
  // 화면에 올 장면: 거는 중이면 그 통화, 아니면 이야기 장면. 시각·배터리는 장면의 것.
  here() {
    if (!this.s.dial) return this.node();
    const { time, batt, air, wifi, noloc, charging } = this.node();
    return { ...this.dialing.nodes[this.s.dial.id], time, batt, air, wifi, noloc, charging, phone: this.s.dial.phone };
  }
  // who 에게 건다. 받으면 { node }, 아니면 { fail: 문구 key }. name 은 통화 기록에 남을 이름의 문구 key.
  dial(who, name) {
    if (!this.canDial()) return null;
    const scene = this.node();
    if (this.phone === 'temp' && scene.air) return { fail: 'dial.air' };
    const entry = (this.dialing.book[who] || []).find(e => this.answers(e));
    (this.s.dialed ||= []).push({ name, phone: this.phone, at: this.s.node, time: scene.time, flags: [] });
    if (this.phone === 'temp') this.s.flags.called_temp = true;     // 이 폰으로 건 전화는 지켜보는 사람이 알 수 있다
    if (!entry?.to) return { fail: entry?.fail || 'dial.noanswer' };
    this.s.dial = { id: entry.to, phone: this.phone };
    this.revisit = false;
    return { node: this.here() };
  }
  answers(e) {
    return !(e.phone && e.phone !== this.phone) && !(e.after && !this.s.seen[e.after]) && !(e.before && this.s.seen[e.before]) && this.shows(e);
  }
  // 통화 속의 선택
  talk(i) {
    const c = this.here().choices[i], made = this.s.dialed.at(-1);
    [].concat(c.f || []).forEach(f => { if (!this.s.flags[f]) made.flags.push(f); this.s.flags[f] = true; });
    if (this.dialing.nodes[c.to].type === 'return') return this.hangUp();
    this.s.dial.id = c.to;
    this.revisit = false;
    return this.here();
  }
  // 끊는다. 장면에 새로 들어가는 것이 아니다.
  hangUp() {
    delete this.s.dial;
    this.resumed = true;
    return this.node();
  }
  // 장면에 들어설 때 띄울 알림. need 의 플래그가 다 있을 때만.
  noticeOf(n) { return n.notify && !this.shows(n.notify) ? null : n.notify; }
  // 장면에서 보여 줄 폰. 폰을 쓰지 않는 이야기 장면은 직전 폰을 그대로 둔다.
  phoneOf(n) {
    const usesPhone = n.call || n.app || n.ring || n.type === 'explore' || (n.choices || []).some(c => c.open);
    if (n.phone || usesPhone) this.phone = n.phone || 'temp';
    return this.phone;
  }
  // 장면에서 차례로 낼 소리: 줄에 sfx 가 있으면 그 자리에서 효과음, v 가 있으면 음성.
  cues(n) { return this.linesOf(n).flatMap(l => [...(l.sfx ? [{ sfx: l.sfx }] : []), ...(l.v ? [l.v] : [])]); }

  // ───── 폰 내용 ─────
  // 항목은 after(그 장면을 본 뒤)·need(플래그)가 맞아야 보이고, gone(그 장면을 본 뒤)이면 사라진다
  // gone: 그 장면을 본 뒤 사라진다. keep 의 플래그가 있으면 (폰 밖에 남겨 둔 것이라) 사라지지 않는다.
  vanished(x) { return !!(x.gone && [].concat(x.gone).some(g => this.s.seen[g]) && !(x.keep && this.s.flags[x.keep])); }
  // trashed: 그 장면을 본 뒤에는 '최근 삭제'로 옮겨 간 것으로 보인다 (누가 지웠다는 것을 눈으로 알 수 있게)
  list(app) {
    const seen = this.s.seen;
    return (this.phones[this.phone]?.[app] || []).filter(x => !(x.after && !seen[x.after]) && !this.vanished(x) && this.shows(x))
      .map(x => (x.trashed && seen[x.trashed] ? { ...x, deleted: true } : x));
  }
  item(id) {
    if (id.startsWith('rec_')) {
      const rec = this.recs[id.slice(4)];
      return rec ? { id, app: 'calls', ...rec } : null;
    }
    return this.index[id] || null;
  }
  // 대화: 원래 있던 말 + 진행하며 생긴 말. 말이 하나도 없는 대화는 목록에 없다.
  threads() {
    return this.list('threads').map(th => this.thread(th.id)).filter(th => th.msgs.length)
      .sort((a, b) => b.msgs.at(-1).at.localeCompare(a.msgs.at(-1).at));
  }
  thread(id) {
    const def = this.list('threads').find(th => th.id === id);
    if (!def) return null;
    const stored = def.msgs.filter(m => (!m.after || this.s.seen[m.after]) && !this.vanished(m));
    const added = (this.s.log[id] || []).filter(m => !m.item || this.item(m.item));   // 데이터에서 지운 항목은 건너뛴다
    return { ...def, msgs: [...stored, ...added] };
  }
  say(thread, msg, at) { (this.s.log[thread] ||= []).push({ ...msg, at }); }
  unreadIn(th) {
    // 읽은 적 없는 대화: unread 면 전부, 아니면 진행하며 새로 온 것만
    const old = this.list('threads').find(x => x.id === th.id).msgs.filter(m => !m.after).length;
    return th.msgs.slice(this.s.read[th.id] ?? (th.unread ? 0 : old)).filter(m => !m.me).length;
  }
  markRead(id) { this.s.read[id] = this.thread(id).msgs.length; }

  // 항목을 열어 봤다. 조사 장면의 조건이 차면 다음 장면으로 넘어가 그 장면을 돌려준다.
  open(id) {
    const it = this.item(id);
    const n = this.s.node && this.node();
    const awaited = !!n && n.until?.item === id;
    if (it && (this.phone === 'temp' || awaited)) this.s.opened[id] = it.app;   // 도윤의 폰에서는 장면이 기다리는 항목만 센다
    if (it?.sets) this.s.flags[it.sets] = true;                     // sets: 열어 본 것이 뒤의 말에 남는다
    if (!n?.until || n.until.hold || this.s.dial) return null;      // hold: 읽는 동안에는 두고, 나올 때 넘어간다
    if (n.until.more) {                                             // 여기서는 세기만 하고, 홈으로 나올 때 넘어간다
      if (it && this.onStage() && !this.s.since.includes(id)) this.s.since.push(id);
      return null;
    }
    return (awaited || this.onStage()) && this.enough(n.until) ? this.enter(n.to) : null;
  }
  // 소리 모드: 진동이면 벨소리가 밖으로 새지 않는다
  setVibrate(on) { this.s.flags.vibrate = !!on; }
  enough(until) {
    if (until.item) return !!this.s.opened[until.item];            // item: 그 항목 하나를 열어 보면
    if (until.read && !this.s.opened[until.read]) return false;   // read: 꼭 열어 봐야 하는 대화
    const apps = Object.values(this.s.opened);
    const vm = apps.filter(a => a === 'vmail').length;
    return (vm >= until.vmail && apps.length - vm >= until.other) || apps.length >= until.any;   // any: 사서함을 건너뛰어도 막히지 않게
  }

  // ───── 보내기(추리) ─────
  asking() { return this.phone === 'temp' && this.s.node && !this.s.dial ? this.node().ask || null : null; }
  canSend(id) { const a = this.asking(); return !!a && this.item(id)?.thread !== a.thread; }
  // 맞든 틀리든 조작은 같고 상대의 답만 다르다. 맞으면 다음 장면을 돌려준다.
  send(id) {
    const a = this.asking(), time = this.node().time;
    this.say(a.thread, { item: id, me: true }, time);
    // routes: 무엇을 보냈느냐에 따라 갈래가 갈린다 (ids 또는 any). 상대의 답은 가는 장면의 post 가 쌓는다.
    const route = (a.routes || []).find(r => this.shows(r) && (r.any || r.ids?.includes(id)));
    if (route) {
      if (route.f) this.s.flags[route.f] = true;
      return this.enter(route.to);
    }
    if (a.accept?.includes(id)) {
      if (a.yes) this.say(a.thread, { k: a.yes }, time);
      if (a.f) this.s.flags[a.f] = true;
      return this.enter(a.to);
    }
    const app = this.item(id).app;
    const no = (a.no || []).find(r => r.ids?.includes(id) || r.app === app);
    this.say(a.thread, { k: no ? no.k : a.other }, time);
    const miss = this.s.misses[this.s.node] = (this.s.misses[this.s.node] || 0) + 1;
    const hint = a.hints?.[miss - 2];    // 두 번째로 틀린 때부터 점점 좁혀 준다
    if (hint) this.say(a.thread, { k: hint }, time);
    return null;
  }
  hasSent() { return Object.values(this.s.log).some(list => list.some(m => m.item)); }
  // 대화창의 답장 선택지.
  reply(i) {
    const n = this.node(), c = n.choices[i];
    if (!c.silent) this.say(c.reply, { k: c.k, me: true }, n.time);   // silent: 아무것도 보내지 않고 넘어간다
    return this.choose(i);
  }

  // 통화 녹취는 저장하지 않고, 방문한 장면(seen: 첫 방문 순서)에서 계산한다.
  // 장면 ID 는 에피소드끼리 겹치지 않아야 한다 (validate.mjs 검사).
  get recs() { return this.derived().recs; }
  get contacts() { return Object.fromEntries(this.list('contacts').map(c => [c.id || c, true])); }   // 조건이 있는 연락처는 { id, after, need }
  derived() {
    const seen = this.s.seen, ids = Object.keys(seen);
    if (this.memo?.seen === seen && this.memo.size === ids.length) return this.memo;
    const recs = {};
    for (const id of ids) {
      const n = Object.values(this.eps).find(e => e.nodes[id])?.nodes[id];
      const r = n?.rec;                  // 데이터에서 사라진 장면은 건너뛴다
      if (!r) continue;
      const o = recs[r.id] ||= { lines: [], contact: null, head: null, number: null, missed: false, at: n.time };
      if (r.contact) o.contact = r.contact;     // 발신 표시 이름. 연락처에 저장되지는 않는다
      if (r.head) o.head = r.head;
      if (r.name) o.name = r.name;
      if (r.number) o.number = r.number;
      if (r.missed) o.missed = true;
      o.lines.push(...r.lines.filter(l => this.shows(l)));
    }
    return this.memo = { seen, size: ids.length, recs };
  }
}

// 장면에서 갈 수 있는 모든 곳
export const nextOf = n => [...(n.choices || []).map(c => c.to), n.to, ...(n.alt || []).map(a => a.to), n.ask?.to, ...(n.ask?.routes || []).map(r => r.to)].filter(Boolean);

// 모든 항목을 id 로 찾을 수 있게: 목록 항목, 대화, 대화 속 문자.
function indexItems(phones) {
  const index = {};
  for (const [phone, data] of Object.entries(phones)) {
    LISTS.forEach(app => (data[app] || []).forEach(x => { index[x.id] = { ...x, app, phone }; }));
    (data.threads || []).forEach(th => {
      index[th.id] = { id: th.id, app: 'sms', phone, sets: th.sets };
      th.msgs.forEach(m => { index[m.id] = { ...m, app: 'sms', thread: th.id, phone }; });
    });
  }
  return index;
}
