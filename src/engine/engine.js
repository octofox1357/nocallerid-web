// 장면 그래프 엔진 (DOM 없음). 시간제한·타이머 기능은 의도적으로 없다.
export class Game {
  constructor(episodes, saved, startEp = 'ep1') {
    this.eps = episodes;                 // { ep1: {start, nodes}, ... }
    this.startEp = startEp;
    this.s = saved || this.fresh();
    this.phone = 'temp';                 // 지금 손에 든 폰. 저장하지 않는다.
  }
  fresh() {
    return { ep: this.startEp, node: null, flags: {}, notes: {}, seen: {} };
  }
  reset() { this.s = this.fresh(); }
  node(id = this.s.node) { return this.eps[this.s.ep].nodes[id]; }

  enter(id) {
    const n = this.node(id);
    if (!n) throw new Error('no node ' + id);
    this.s.node = id;
    this.s.seen[id] = true;
    return n;
  }
  start() { return this.enter(this.eps[this.s.ep].start); }

  visibleChoices(n = this.node()) {
    return (n.choices || []).map((c, i) => ({ ...c, i }))
      .filter(c => !(c.once && this.s.flags[c.once]) && !(c.need && !c.need.every(k => this.s.flags[k])));
  }
  choose(i) {
    const n = this.node(), c = n.choices[i];
    if (c.f) this.s.flags[c.f] = true;
    return this.enter(c.to);
  }
  goBack() { return this.enter(this.node().back); }   // 실패 디브리프 → 이전 장면
  note(cid, text) { this.s.notes[cid] = text; }

  // 장면이 홈 화면의 앱을 열기를 기다리는 중이면 다음 장면으로 넘어간다. 아니면 null.
  openApp(appId) {
    return this.s.node && this.node().await?.app === appId ? this.choose(0) : null;
  }
  // 장면에서 보여 줄 폰. 시선(pov) 장면은 직전 폰을 그대로 둔다.
  phoneOf(n) {
    if (!n.pov) this.phone = n.phone || 'temp';
    return this.phone;
  }
  voiceIds(n) { return (n.lines || []).filter(l => l.v).map(l => l.v); }

  // 통화 녹취와 연락처는 저장하지 않고, 방문한 장면(seen: 첫 방문 순서)에서 계산한다.
  // 장면 ID 는 에피소드끼리 겹치지 않아야 한다 (validate.mjs 검사).
  get recs() { return this.derived().recs; }
  get contacts() { return this.derived().contacts; }
  derived() {
    const seen = this.s.seen, ids = Object.keys(seen);
    if (this.memo?.seen === seen && this.memo.size === ids.length) return this.memo;
    const recs = {}, contacts = {};
    for (const id of ids) {
      const n = Object.values(this.eps).find(e => e.nodes[id])?.nodes[id];
      if (!n) continue;                  // 데이터에서 사라진 장면은 건너뛴다
      (n.contacts || []).forEach(c => { contacts[c] = true; });
      const r = n.rec;
      if (!r) continue;
      const o = recs[r.id] ||= { lines: [], contact: null, head: null, missed: false };
      if (r.contact) { o.contact = r.contact; contacts[r.contact] = true; }
      if (r.head) o.head = r.head;
      if (r.missed) o.missed = true;
      o.lines.push(...r.lines);
    }
    return this.memo = { seen, size: ids.length, recs, contacts };
  }
}
