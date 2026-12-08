// 장면 그래프 엔진 (DOM 없음). 시간제한·타이머 기능은 의도적으로 없다.
export class Game {
  constructor(episodes, saved) {
    this.eps = episodes;                 // { ep1: {start, nodes}, ... }
    this.s = saved || this.fresh();
  }
  fresh() {
    return { ep: 'ep1', node: null, flags: {}, recs: {}, contacts: {}, notes: {}, seen: {}, history: [] };
  }
  reset() { this.s = this.fresh(); }
  node(id = this.s.node) { return this.eps[this.s.ep].nodes[id]; }

  // 장면에 들어간다. 부수 효과(통화 녹취, 연락처 자동 등록)를 상태에 반영하고 장면을 돌려준다.
  enter(id) {
    const s = this.s, n = this.node(id);
    if (!n) throw new Error('no node ' + id);
    s.node = id;
    (n.contacts || []).forEach(c => { if (!s.contacts[c]) s.contacts[c] = true; });
    if (n.rec && !s.seen[id]) {
      const r = n.rec;
      const o = s.recs[r.id] = s.recs[r.id] || { lines: [], contact: null, head: null, missed: false };
      if (r.contact) { o.contact = r.contact; s.contacts[r.contact] = true; }
      if (r.head) o.head = r.head;
      if (r.missed) o.missed = true;
      o.lines.push(...r.lines);
    }
    s.seen[id] = true;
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
}
