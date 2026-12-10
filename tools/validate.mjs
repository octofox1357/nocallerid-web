// 스크립트 규칙 검증: node tools/validate.mjs
import fs from 'node:fs';
import path from 'node:path';
import { root, readJSON, loadEp, loadDict } from './lib.mjs';
const eps = fs.readdirSync(path.join(root, 'data')).filter(f => /^ep\d+\.json$|^epilogue\.json$/.test(f)).sort();
const dict = loadDict();
let errors = 0, warns = 0;
const err = m => { errors++; console.log('ERROR', m); };
const warn = m => { warns++; console.log('warn ', m); };
const BANNED = /\((정답|실패|기본)|정답|오답|함정|실패하는|\[기본/;   // 선택지에 쓰면 안 되는 표시
const KINDS = new Set(['caption', 'sound', 'narr', 'say']);
const VOICE_PREFIX = /^[^"“.]{0,12}목소리\s*[:：]/;                    // 말을 지문으로 적은 모양

const APP_IDS = new Set(['vmail', 'calls', 'contacts', 'sms', 'settings', 'photos', 'web', 'memo', 'homeeye']);
// ───── 폰 데이터 ─────
const phones = readJSON('data/phone.json');
const items = {}, threadIds = new Set(), phoneKeys = new Set();
const pneed = k => { phoneKeys.add(k); if (dict[k] === undefined) err(`phone 문구 키 없음: ${k}`); };
const addItem = (id, app) => { if (items[id]) err(`phone 항목 ID 중복: ${id}`); items[id] = app; };
// vibrate 는 설정 앱의 소리 모드가, called_temp 는 하린의 폰으로 먼저 거는 것이 세운다
const allFlags = new Set(['vibrate', 'called_temp']), flagUses = [];
for (const [name, p] of Object.entries(phones)) {
  p.apps.forEach(a => { if (!APP_IDS.has(a)) err(`phone.${name} 없는 앱: ${a}`); });
  p.contacts.forEach(c => pneed('contact.' + (c.id || c)));
  (p.vmail || []).forEach(m => {
    addItem(m.id, 'vmail'); pneed(m.k); pneed(m.from); if (m.bg) pneed(m.bg);
    if (!dict['who.' + m.who]) err(`phone ${m.id} 화자 이름 없음: ${m.who}`);
    if (m.who === 'me' && m.v && m.id !== 'vm_me') err(`phone ${m.id} '나'(도윤) 음성은 vm_me 사서함에만 허용`);
  });
  (p.photos || []).forEach(x => {
    addItem(x.id, 'photos'); pneed(x.k); if (x.note) pneed(x.note);
    if (!fs.existsSync(path.join(root, 'assets/img/photos', x.img + '.jpg'))) err(`phone ${x.id} 사진 파일 없음: ${x.img}`);
  });
  (p.web || []).forEach(x => { addItem(x.id, 'web'); pneed(x.k); });
  (p.memo || []).forEach(x => { addItem(x.id, 'memo'); pneed(x.k); pneed(x.body); });
  (p.calls || []).forEach(x => { addItem(x.id, 'calls'); pneed(x.head); pneed(x.contact ? 'contact.' + x.contact : x.name); });
  (p.conn || []).forEach(x => { addItem(x.id, 'conn'); pneed(x.k); });
  (p.threads || []).forEach(th => {
    addItem(th.id, 'sms'); threadIds.add(th.id); pneed(th.name); if (th.sets) allFlags.add(th.sets);
    th.msgs.forEach(m => { addItem(m.id, 'sms'); pneed(m.k); });
  });
}

const allIds = new Set(eps.flatMap(f => Object.keys(loadEp(f.replace('.json', '')).nodes)));   // 결산은 앞 화의 장면도 가리킨다
const owner = {};
for (const f of eps) {
  const d = loadEp(f.replace('.json', ''));
  const N = d.nodes;
  Object.keys(N).forEach(id => { if (owner[id]) err(`장면 ID 중복: ${id} (${owner[id]}, ${d.id})`); owner[id] = d.id; });
  const used = new Set();
  const need = k => { used.add(k); if (dict[k] === undefined) err(`${d.id} 문구 키 없음: ${k}`); };
  if (!N[d.start]) err(`${d.id} 시작 장면 없음`);
  // 링크·도달성
  const reach = new Set(); const q = [d.start];
  while (q.length) {
    const id = q.shift(); if (reach.has(id)) continue; reach.add(id);
    const n = N[id]; if (!n) { err(`${d.id} 없는 장면 참조: ${id}`); continue; }
    (n.choices || []).forEach(c => q.push(c.to));
    [n.back, n.to, ...(n.alt || []).map(a => a.to), n.ask?.to, ...(n.ask?.routes || []).map(r => r.to)].filter(Boolean).forEach(x => q.push(x));
  }
  Object.keys(N).forEach(id => { if (!reach.has(id)) warn(`${d.id} 도달 불가 장면: ${id}`); });
  // 장면별 검사
  for (const [id, n] of Object.entries(N)) {
    if (n.type === 'scene' && !(n.choices || []).length) err(`${d.id}.${id} 선택지 없는 scene`);
    (n.lines || []).forEach(l => need(l.k));
    (n.choices || []).forEach(c => { need(c.k); if (BANNED.test(dict[c.k] || '')) err(`${d.id}.${id} 선택지에 정답·실패 암시 문구: ${dict[c.k]}`); });
    if (n.type === 'fail') { if (!N[n.back]) err(`${d.id}.${id} 복귀 장면 없음`); if (!n.lost) err(`${d.id}.${id} 실패 장면에는 lost(무엇을 잃었나) 문구가 필요하다`); else need(n.lost); }
    (n.alt || []).forEach(a => { if (!N[a.to]) err(`${d.id}.${id} alt 의 없는 장면: ${a.to}`); (a.need || []).forEach(f => flagUses.push([`${d.id}.${id} alt`, f])); });
    if (n.heart !== undefined && ![1, 2, 3].includes(n.heart)) err(`${d.id}.${id} heart 는 1~3`);
    if (n.type === 'episodeEnd') { need(n.title); need(n.body); }
    const at = `${d.id}.${id}`;
    (n.clips || []).forEach(c => {
      need(c.name);
      for (const ext of ['mp4', 'jpg']) if (!fs.existsSync(path.join(root, 'assets/video', `${c.id}.${ext}`))) err(`${at} 영상 파일 없음: ${c.id}.${ext}`);
    });
    const watching = (n.choices || []).some(c => c.watch);
    if (watching !== !!(n.clips && n.wifi)) err(`${at} 연결된(wifi) clips 장면에는 watch 선택지를 두고, 그 밖에는 두지 않는다`);
    if (n.app && !APP_IDS.has(n.app.id)) err(`${at} 없는 앱: ${n.app.id}`);
    // 대화에 말이 쌓이는 곳, 조사 장면, 보내기
    [n.app?.thread, n.notify?.thread, n.ask?.thread, ...(n.post || []).map(x => x.thread), ...(n.choices || []).map(c => c.reply)]
      .filter(Boolean).forEach(th => { if (!threadIds.has(th)) err(`${at} 없는 대화: ${th}`); });
    (n.post || []).forEach(x => need(x.k));
    if (n.type === 'explore') {
      if ((n.lines || []).length) err(`${at} 조사 장면에는 줄을 두지 않는다 (글은 폰 안에만)`);
      if (!n.until && !n.ask && !(n.choices || []).some(c => c.reply || c.code || c.open)) err(`${at} 조사 장면에서 나갈 방법이 없다`);
      if (n.until) {
        const have = Object.values(items).filter(a => a === 'vmail').length;
        if (n.until.item ? !items[n.until.item] : n.until.vmail > have) err(`${at} until 을 채울 수 없다`);
        if (n.until.leave && !APP_IDS.has(n.until.leave)) err(`${at} 없는 앱: ${n.until.leave}`);
        if (!N[n.to] || (n.until.read && !threadIds.has(n.until.read))) err(`${at} until 을 채울 수 없다`);
      }
    }
    if (n.ask) {
      const a = n.ask;
      const isItem = x => items[x] || (x.startsWith('rec_') && Object.values(N).some(m => 'rec_' + m.rec?.id === x));
      const routes = a.routes || [];
      [...(a.accept || []), ...(a.no || []).flatMap(r => r.ids || []), ...routes.flatMap(r => r.ids || [])].forEach(x => { if (!isItem(x)) err(`${at} 없는 항목: ${x}`); });
      if (routes.length) {
        // routes: 무엇을 보내느냐로 갈린다. 마지막은 any 여야 무엇을 보내도 막히지 않는다
        routes.forEach(r => { if (!N[r.to]) err(`${at} routes 의 없는 장면: ${r.to}`); if (r.f) allFlags.add(r.f); [...(r.need || []), ...(r.not || [])].forEach(f => flagUses.push([`${at} routes`, f])); });
        // any 로 끝나거나, 못 받아들이는 것을 되묻는 other 가 있어야 무엇을 보내도 막히지 않는다
        if (!routes.at(-1).any && !a.other) err(`${at} routes 는 any 로 끝나거나 ask.other 가 있어야 한다`);
      } else {
        if (!a.accept?.length || !N[a.to]) err(`${at} ask 에는 accept 와 to 가 필요하다`);
        if (!a.other) err(`${at} ask.other(그 밖의 답)가 필요하다`);
      }
      [a.yes, a.other, ...(a.no || []).map(r => r.k), ...(a.hints || [])].filter(Boolean).forEach(need);
    }
    if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(n.time || '') || !(n.batt >= 0 && n.batt <= 100)) err(`${d.id}.${id} time(YYYY-MM-DDTHH:MM)·batt(0~100) 필요`);
    (n.lines || []).map(l => l.sfx).filter(Boolean).forEach(s => { if (!fs.existsSync(path.join(root, 'assets/sfx', s + '.wav'))) err(`${d.id}.${id} 효과음 파일 없음: ${s}`); });
    if (n.peer) need(n.peer);
    if (n.stopped) need(n.stopped);
    // 줄 종류마다 화면 모양이 하나다 (docs/STRUCTURE.md)
    (n.lines || []).forEach((l, i) => {
      const at = `${d.id}.${id} ${l.k}`;
      if (!KINDS.has(l.kind)) err(`${at} 없는 줄 종류: ${l.kind}`);
      if (l.kind === 'caption' && i !== 0) err(`${at} caption 은 장면의 첫 줄에만`);
      if (l.kind === 'say') { if (!dict['who.' + l.who]) err(`${at} say 에는 who 와 그 이름 문구가 필요하다`); }
      else if (VOICE_PREFIX.test(dict[l.k] || '')) err(`${at} 사람이 한 말은 say 로 적는다`);
    });
    // 버튼은 고를 것이 있거나 입으로 하는 말에만 둔다
    const cs = n.choices || [];
    cs.forEach(c => {
      if ((c.tap || c.auto || c.leave) && cs.length !== 1) err(`${d.id}.${id} tap/auto/leave 는 선택지가 하나일 때만`);
      if (c.hangup?.label) need(c.hangup.label);
      if (c.linger && !(c.leave && n.app?.thread)) err(`${d.id}.${id} linger 는 대화창 장면의 leave 선택지에만`);
    });
    if (n.type === 'scene' && !n.call && !n.app && !n.ring && cs.length === 1 && !cs[0].tap && !cs[0].open) err(`${d.id}.${id} 이야기 화면의 하나뿐인 선택지는 버튼으로 두지 않는다 (tap 또는 open)`);
    if (n.remoteEnd && !(cs.length === 1 && cs[0].hangup)) err(`${d.id}.${id} remoteEnd 는 hangup 이 있는 선택지 하나가 필요하다`);
    // 도윤(플레이어)의 목소리는 게임 어디에서도 나오지 않는다: 통화, 사서함, 녹취, 이야기 화면 모두
    if ((n.lines || []).some(l => l.who === 'me' && l.v)) err(`${d.id}.${id} '나'(도윤)의 대사에는 음성을 넣지 않는다`);
    if (n.notify) { [...(n.notify.need || []), ...(n.notify.not || [])].forEach(f => flagUses.push([`${d.id}.${id} notify`, f])); need(n.notify.text); if (!dict['app.' + n.notify.app]) err(`${d.id}.${id} 알림의 앱 이름 없음: ${n.notify.app}`); }
    // 플레이 방식 규칙
    if (n.pov !== undefined || n.await !== undefined) err(`${d.id}.${id} pov/await 는 쓰지 않는다 (call, app, 선택지 open)`);
    if (n.call && (n.app || n.ring)) err(`${d.id}.${id} 통화 장면은 app/ring 과 함께 쓸 수 없다`);
    (n.choices || []).forEach(c => {
      if (c.cont !== undefined) err(`${d.id}.${id} cont 는 쓰지 않는다 (버튼은 항상 문구를 보여 준다)`);
      [c.open, ...(c.except || [])].filter(a => a && a !== '*').forEach(a => { if (!APP_IDS.has(a)) err(`${d.id}.${id} 없는 앱: ${a}`); });
      if (n.call && !N[c.to]?.call && !c.hangup) err(`${d.id}.${id} → ${c.to}: 통화가 끝나는 선택지에는 hangup 이 필요하다`);
    });
    if (n.ring) need(n.ring.name);
    (n.choices || []).forEach(c => { if (c.hangup) need(c.hangup.name); });
    if (n.rec) {
      n.rec.lines.forEach(l => {
        need(l.k);
        if (l.who !== undefined && l.who !== 'me' && l.who !== 'peer') err(`${d.id}.${id} 녹취 화자는 me/peer 또는 생략: ${l.who}`);
        if (/^(상대|나)\s*[:：]/.test(dict[l.k] || '')) err(`${d.id}.${id} 녹취 문구에 화자 접두어 금지(who 로 지정): ${l.k}`);
      });
      if (n.rec.head) need(n.rec.head);
      if (n.rec.contact) need('contact.' + n.rec.contact);
    }
  }
  // 줄의 need/not 플래그는 어딘가에서 세워지는 것이어야 하고, 1화 끝 결산은 실제 장면·영상을 가리켜야 한다
  const setFlags = new Set([...allFlags, ...Object.values(N).flatMap(m => [...(m.choices || []).flatMap(c => [].concat(c.f || [])), m.ask?.f].filter(Boolean))]);
  Object.values(N).forEach(m => setFlags.forEach(f => allFlags.add(f)));
  const clipIds = new Set(Object.values(N).flatMap(m => (m.clips || []).map(c => c.id)));
  for (const [id, n] of Object.entries(N)) {
    [...(n.lines || []), ...(n.rec?.lines || []), ...(n.post || []), ...(n.choices || [])].forEach(l => [...(l.need || []), ...(l.not || [])].forEach(f => { flagUses.push([`${d.id}.${id} ${l.k}`, f]); }));
    (n.tally || []).forEach(c => {
      need(c.k);
      if (c.flag) flagUses.push([`${d.id}.${id} ${c.k}`, c.flag]);
      else if (c.seen ? !allIds.has(c.seen) : !(c.watch || []).length) err(`${d.id}.${id} 결산 항목 ${c.k}: seen 장면, flag 또는 watch 가 필요하다`);
      (c.watch || []).forEach(w => { if (!clipIds.has(w)) err(`${d.id}.${id} 결산의 없는 영상: ${w}`); });
    });
  }
  Object.keys(readJSON(`locales/ko/${d.id}.json`)).forEach(k => { if (!used.has(k)) warn(`${d.id} 안 쓰는 문구: ${k}`); });
  // 실패 연쇄: 실패 장면으로 가는 선택지는 2~3단계 뒤에 디브리프. 각 단계는 선택지 1개(고를 것이 없으면 버튼을 두지 않는다)
  const seenChain = new Set();
  for (const [id, n] of Object.entries(N)) {
    for (const c of n.choices || []) {
      const t = N[c.to]; if (!t) continue;
      if (t.type === 'fail' && !/_f$/.test(c.to)) { warn(`${d.id}.${id} → ${c.to}: 연쇄 없이 바로 실패 (규칙은 2~3단계)`); }
      else if (/^f\w*$/.test(c.to) && !seenChain.has(c.to)) {
        // 연쇄 후보: 같은 id 에서 _1, _2 로 이어지고 마지막이 _f 로 끝나는지 확인
        if (N[c.to + '_f']) {
          seenChain.add(c.to);
          let steps = 1, cur = c.to, ok = true;
          while (true) {
            const cn = N[cur];
            // 수신 화면은 거절 쪽을 따라간다(받기를 같이 둘 수 있다). 그 밖의 단계는 눌러 넘기는 선택지 하나.
            const step = cn?.ring ? cn.choices?.[cn.ring.d] : cn?.choices?.length === 1 && cn.choices[0].tap ? cn.choices[0] : null;
            if (!step) { ok = false; break; }
            const nxt = step.to; if (N[nxt]?.type === 'fail') break; steps++; cur = nxt;
          }
          if (!ok) err(`${d.id} 연쇄 ${c.to}: 단계마다 눌러 넘기는 선택지 하나만 둔다(수신 화면은 거절 선택지 필수)`);
          if (steps < 2 || steps > 3) err(`${d.id} 연쇄 ${c.to}: ${steps}단계 (2~3단계여야 함)`);
        }
      }
    }
  }
}
// ───── 먼저 거는 전화 (data/dial.json + story/ko/dial.ink) ─────
const dialing = loadEp('dial');
const dialed = new Set(), dq = Object.values(dialing.book).flat().map(e => e.to).filter(Boolean);
while (dq.length) {
  const id = dq.shift(); if (dialed.has(id)) continue; dialed.add(id);
  if (!dialing.nodes[id]) { err(`dial 없는 장면 참조: ${id}`); continue; }
  (dialing.nodes[id].choices || []).forEach(c => dq.push(c.to));
}
for (const [id, n] of Object.entries(dialing.nodes)) {
  const at = `dial.${id}`;
  if (!dialed.has(id)) err(`${at} 어떤 전화로도 닿지 않는 장면`);
  if (n.type === 'return') continue;
  if (!n.call || dict[n.peer] === undefined) err(`${at} 전화 장면에는 call 과 peer(문구 key)가 필요하다`);
  ['time', 'batt', 'app', 'ring', 'until', 'ask', 'rec', 'post'].forEach(k => { if (n[k] !== undefined) err(`${at} 전화 장면에는 ${k} 를 두지 않는다`); });
  const cs = n.choices || [];
  if (n.remoteEnd && !(cs.length === 1 && cs[0].hangup && cs[0].auto)) err(`${at} remoteEnd 는 auto·hangup 선택지 하나가 필요하다`);
  cs.forEach(c => {
    if (BANNED.test(dict[c.k] || '')) err(`${at} 선택지에 정답·실패 암시 문구: ${dict[c.k]}`);
    if (dialing.nodes[c.to]?.type === 'return' && !c.hangup) err(`${at} 끊는 선택지에는 hangup 이 필요하다`);
    if (c.hangup && dict[c.hangup.name] === undefined) err(`${at} 끊김 화면 이름 문구 없음: ${c.hangup.name}`);
    [].concat(c.f || []).forEach(f => allFlags.add(f));
    [...(c.need || []), ...(c.not || [])].forEach(f => flagUses.push([at, f]));
  });
  (n.lines || []).forEach(l => {
    if (!KINDS.has(l.kind)) err(`${at} 없는 줄 종류: ${l.kind}`);
    if (l.kind === 'say' && !dict['who.' + l.who]) err(`${at} 화자 이름 없음: ${l.who}`);
    if (l.who === 'me' && l.v) err(`${at} '나'(도윤)의 대사에는 음성을 넣지 않는다`);
    [...(l.need || []), ...(l.not || [])].forEach(f => flagUses.push([at, f]));
  });
}
// 어느 장면에서든 조건 없는 선택만 골라서 끊는 데까지 갈 수 있어야 한다
const canEnd = new Set(Object.keys(dialing.nodes).filter(id => dialing.nodes[id].type === 'return'));
for (let size = -1; size !== canEnd.size;) {
  size = canEnd.size;
  Object.entries(dialing.nodes).forEach(([id, n]) => { if ((n.choices || []).some(c => !c.need && !c.not && canEnd.has(c.to))) canEnd.add(id); });
}
Object.keys(dialing.nodes).forEach(id => { if (!canEnd.has(id)) err(`dial.${id} 에서 끊는 데까지 갈 수 없다`); });
for (const [who, entries] of Object.entries(dialing.book)) {
  if (dict['contact.' + who] === undefined && !threadIds.has(who)) err(`dial.book 없는 상대: ${who}`);
  entries.forEach(e => {
    if (e.to ? !dialing.nodes[e.to] : dict[e.fail] === undefined) err(`dial.book.${who} to(장면) 또는 fail(문구)이 필요하다`);
    [e.after, e.before].filter(Boolean).forEach(id => { if (!allIds.has(id)) err(`dial.book.${who} 없는 장면: ${id}`); });
    [...(e.need || []), ...(e.not || [])].forEach(f => flagUses.push([`dial.book.${who}`, f]));
  });
}
Object.values(phones).flatMap(p => p.threads || []).forEach(th => { if (th.dial && !dialing.book[th.dial]) err(`phone ${th.id} 없는 전화 상대: ${th.dial}`); });

Object.keys(readJSON('locales/ko/phone.json')).forEach(k => { if (!phoneKeys.has(k)) warn(`phone 안 쓰는 문구: ${k}`); });
// 플래그는 어느 화에서든 세워져야 읽을 수 있고, 폰 항목의 after/gone 은 있는 장면을 가리켜야 한다
flagUses.forEach(([at, f]) => { if (!allFlags.has(f)) err(`${at} 없는 플래그: ${f}`); });
for (const [name, p] of Object.entries(phones)) {
  const all = Object.values(p).filter(Array.isArray).flat().filter(x => x && typeof x === 'object');
  [...all, ...all.flatMap(x => x.msgs || [])].forEach(x => {     // 대화 속 문자도 after/gone/keep 을 가진다
    [x.after, x.trashed, ...[].concat(x.gone || [])].filter(Boolean).forEach(id => { if (!allIds.has(id)) err(`phone.${name} ${x.id} 없는 장면: ${id}`); });
    [...(x.need || []), ...(x.not || []), ...(x.keep ? [x.keep] : [])].forEach(f => { if (!allFlags.has(f)) err(`phone.${name} ${x.id} 없는 플래그: ${f}`); });
    if (x.keep && !x.gone) err(`phone.${name} ${x.id} keep 은 gone 과 함께`);
  });
}
// 코드에 타이머·카운트다운 금지. setInterval 은 시계 표시와 벨 진동 반복에만 허용한다.
const INTERVAL_OK = new Set(['src/phone/clock.js', 'src/audio/audio.js']);
const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
for (const f of walk(path.join(root, 'src')).filter(x => x.endsWith('.js'))) {
  const s = fs.readFileSync(f, 'utf8'), rel = path.relative(root, f);
  if (/setTimeout\s*\(/.test(s)) err(`${rel} setTimeout 사용 (시간제한 금지)`);
  if (/setInterval\s*\(/.test(s) && !INTERVAL_OK.has(rel)) err(`${rel} setInterval 사용 (시간제한 금지)`);
}
// 음성 ID 목록 → docs/LINES.md 갱신
const rows = [];
const voiceRow = (v, who, k) => `| ${v} | ${dict['who.' + who]} | ${dict[k]} | ${fs.existsSync(path.join(root, 'assets/voice/ko', v + '.mp3')) ? '있음' : '없음'} |`;
for (const p of Object.values(phones)) (p.vmail || []).filter(m => m.v).forEach(m => rows.push(voiceRow(m.v, m.who, m.k)));
for (const f of eps) {
  const d = loadEp(f.replace('.json', ''));
  for (const n of Object.values(d.nodes)) (n.lines || []).forEach(l => { if (l.kind === 'say' && l.v) rows.push(voiceRow(l.v, l.who, l.k)); });
}
fs.writeFileSync(path.join(root, 'docs/LINES.md'), `# 음성 대사 목록 (${rows.length}줄)\n\n| ID | 화자 | 대사 | mp3 |\n|---|---|---|---|\n${rows.join('\n')}\n`);
const dir = readJSON('data/voice_direction.json');
if (readJSON('data/voice_cast.json').voices.me || Object.values(dir).some(d => d.v === 'me')) err("도윤의 목소리를 voice_cast / voice_direction 에 두지 않는다");
for (const r of rows) { const id = r.split(' | ')[0].slice(2); if (!dir[id]) { console.log('warn  감정 지시 없음: ' + id); } }
console.log(`\n음성 대사 ${rows.length}줄 · 오류 ${errors} · 경고 ${warns}`);
process.exit(errors ? 1 : 0);
