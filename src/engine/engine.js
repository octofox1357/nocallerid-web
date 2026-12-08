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

  // 홈에서 앱을 눌렀을 때, 그 앱을 여는 선택지(open)가 있으면 고른다. 없으면 null.
  openApp(appId) {
    const c = this.s.node && this.visibleChoices().find(x => x.open === appId);
    return c ? this.choose(c.i) : null;
  }
  // 장면의 앱에서 홈·뒤로로 나갈 때, 나가기 선택지(leave)가 있으면 고른다.
  leaveApp() {
    const c = this.s.node && this.visibleChoices().find(x => x.leave);
    return c ? this.choose(c.i) : null;
  }
  // 장면이 기다리는 앱들.
  openTargets(n) { return [...new Set(this.visibleChoices(n).filter(c => c.open).map(c => c.open))]; }
  // 지문 없이 앱만 기다리는 장면은 이야기 화면 없이 홈 화면에서 진행한다.
  waitsAtHome(n) {
    return !!n && !n.app && !n.call && !n.ring && !(n.lines || []).length && this.openTargets(n).length > 0;
  }
  // 장면에서 보여 줄 폰. 폰을 쓰지 않는 이야기 장면은 직전 폰을 그대로 둔다.
  phoneOf(n) {
    const usesPhone = n.call || n.app || n.ring || (n.choices || []).some(c => c.open);
    if (n.phone || usesPhone) this.phone = n.phone || 'temp';
    return this.phone;
  }
  // 장면에서 차례로 낼 소리: 줄에 sfx 가 있으면 그 자리에서 효과음, v 가 있으면 음성.
  cues(n) { return (n.lines || []).flatMap(l => [...(l.sfx ? [{ sfx: l.sfx }] : []), ...(l.v ? [l.v] : [])]); }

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
      const o = recs[r.id] ||= { lines: [], contact: null, head: null, missed: false, time: n.time };
      if (r.contact) { o.contact = r.contact; contacts[r.contact] = true; }
      if (r.head) o.head = r.head;
      if (r.missed) o.missed = true;
      o.lines.push(...r.lines);
    }
    return this.memo = { seen, size: ids.length, recs, contacts };
  }
}
