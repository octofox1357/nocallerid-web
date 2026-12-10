// 정답 경로 자동 재생 + 모든 갈래가 막히지 않는지 검사: node tools/walkthrough.mjs
// winning_paths.json 의 한 걸음: "선택지 문구" | {"open":"항목"} | {"send":"항목"} | {"watch":"영상"} | {"code":"번호"} | {"leave":"앱"} | {"vibrate":true} | {"switch":"폰"}
// 두 번 걷는다. 첫 번째는 전화를 한 통도 걸지 않고(안 걸어도 끝난다) 걸음마다 곁길을 시험한 뒤 되돌리고,
// 두 번째는 걸 수 있을 때마다 정말로 다 걸면서 걷는다.
import fs from 'node:fs';
import path from 'node:path';
import { Game, nextOf } from '../src/engine/engine.js';
import { root, readJSON, loadEp, loadDict } from './lib.mjs';
const dict = loadDict();
const WIN = readJSON('tools/winning_paths.json');
const phones = readJSON('data/phone.json');
const dialing = loadEp('dial');
let bad = 0;
const reported = new Set();
const fail = m => { if (!reported.has(m)) { reported.add(m); console.log('ERROR ' + m); bad++; } };

// 화마다 따로 세우지 않고 한 폰으로 이어 간다 (2화는 1화의 기록 위에서 시작한다)
const EPS = Object.fromEntries(Object.keys(WIN).map(id => [id, loadEp(id)]));

const snapshot = g => ({ s: JSON.stringify(g.s), phone: g.phone });
const restore = (g, x) => { g.s = JSON.parse(x.s); g.phone = x.phone; g.resumed = false; };

// 지금 장면에서 걸 수 있는 모든 전화를 모든 갈래로 걸어 본다. 끊고 나면 장면은 그대로여야 한다.
const heard = new Set();
const WHAT_IF = ['knows_team_msg', 'warned', 'cop_called'];     // 무엇을 알아냈어야 열리는 말도 걸어 본다
function everyCall(g) {
  const scene = g.s.node, base = snapshot(g);
  for (const phone of ['temp', 'doyun']) for (const who of Object.keys(dialing.book)) {
    restore(g, base);
    WHAT_IF.forEach(f => { g.s.flags[f] = true; });
    g.pickUp(phone);
    if (!g.dial(who, 'contact.' + who)?.node) continue;
    const reloaded = new Game(EPS, phones, JSON.parse(JSON.stringify(g.s)), undefined, dialing);
    if (!reloaded.here().peer) fail(`${scene}: 통화 중 저장을 불러오면 통화가 사라짐 (${who})`);
    branches(g, scene);
  }
  restore(g, base);
}
function branches(g, scene) {
  heard.add(g.s.dial.id);
  if (g.leaveApp('game') || g.openApp('sms')) fail(`${scene}: 통화 중에 폰을 만졌더니 이야기가 넘어감`);
  const here = snapshot(g), choices = g.visibleChoices(g.here());
  if (!choices.length) fail(`통화 ${g.s.dial.id} 에서 고를 것이 없다`);
  for (const c of choices) {
    restore(g, here);
    g.choose(c.i);
    if (g.s.dial) branches(g, scene);
    else if (g.s.node !== scene) fail(`${scene}: 전화를 끊었더니 장면이 바뀜 (${g.s.node})`);
  }
}
// 다른 폰을 아무리 만져도 이야기는 넘어가지 않는다 (장면이 읽기를 기다리는 그 항목은 빼고)
function otherPhone(g) {
  if (!g.canSwitch() || (g.node().until?.hold && !g.waitsOn())) return;   // 기다리던 것을 이미 읽었으면 나올 때 넘어가는 것이 맞다
  const scene = g.s.node, n = g.node(), base = snapshot(g);
  g.pickUp((n.phone || 'temp') === 'temp' ? 'doyun' : 'temp');
  const held = g.phone;
  Object.values(g.index).filter(x => x.phone === held && x.id !== n.until?.item).forEach(x => g.open(x.id));
  g.list('apps').forEach(app => { g.openApp(app); g.leaveApp(app); });
  if (g.s.node !== scene) fail(`${scene}: 다른 폰을 만지는 것만으로 ${g.s.node} 로 넘어감`);
  restore(g, base);
}
// 영상은 틀기만 하고 나가도 넘어간다
function leaveMidVideo(g) {
  const n = g.node();
  if (!g.visibleChoices(n).some(c => c.watch)) return;
  const scene = g.s.node, base = snapshot(g);
  n.clips.forEach(c => g.markClip(c.id));
  if (!g.leaveApp('homeeye')) fail(`${scene}: 영상을 다 틀고 나가도 넘어가지 않음`);
  restore(g, base);
}
function callEveryone(g) {
  const held = g.phone;
  for (const phone of ['temp', 'doyun']) for (const who of Object.keys(dialing.book)) {
    g.pickUp(phone);
    if (!g.dial(who, 'contact.' + who)?.node) continue;
    while (g.s.dial) g.choose(g.visibleChoices(g.here())[0].i);
    g.resumed = false;
  }
  g.phone = held;
}

function walk(calling) {
  const g = new Game(EPS, phones, null, Object.keys(WIN)[0], dialing);
  const out = [];
  let n;
  for (const [epId, steps] of Object.entries(WIN)) {
    n = n ? g.beginEpisode(epId) : g.start();
    g.phoneOf(n);
    out.push(`# ${epId} 정답 경로`, '');
    for (const step of steps) {
      if (calling) callEveryone(g);
      else { everyCall(g); otherPhone(g); leaveMidVideo(g); }
      const at = g.s.node, before = n.time;
      if (typeof step === 'string') {
        const cs = g.visibleChoices(n);
        const c = cs.find(x => dict[x.k] === step);
        if (!c) { fail(`${epId}: 선택지 "${step}" 없음 (장면 ${at}: ${cs.map(x => dict[x.k]).join(' | ')})`); break; }
        n = c.reply ? g.reply(c.i) : g.choose(c.i);
        out.push(`- ${at}: **${step}**`);
      } else if (step.vibrate !== undefined) {
        g.setVibrate(step.vibrate);
        out.push(`- ${at}: 진동 모드로 바꾸기`);
      } else if (step.switch) {
        if (!g.canSwitch()) { fail(`${epId}: ${at} 에서 폰을 바꿔 들 수 없음`); break; }
        g.pickUp(step.switch);
        out.push(`- ${at}: ${dict['home.switch.' + step.switch]}`);
      } else if (step.leave) {
        const next = g.leaveApp(step.leave);
        if (!next) { fail(`${epId}: ${at} 에서 ${step.leave} 를 나가도 넘어가지 않음`); break; }
        n = next;
        out.push(`- ${at}: ${step.leave} 에서 홈으로`);
      } else if (step.watch) {
        if (!(n.clips || []).some(c => c.id === step.watch)) { fail(`${epId}: ${at} 에 없는 영상 ${step.watch}`); break; }
        n = g.watchClip(step.watch) || n;
        out.push(`- ${at}: ${step.watch} 보기`);
      } else if (step.code) {
        const c = g.visibleChoices(n).find(x => x.code === step.code);
        if (!c) { fail(`${epId}: ${at} 에 번호 ${step.code} 가 없음`); break; }
        n = g.choose(c.i);
        out.push(`- ${at}: 번호 ${step.code} 입력`);
      } else if (step.open) {
        if (!g.item(step.open)) { fail(`${epId}: 없는 항목 ${step.open}`); break; }
        n = g.open(step.open) || n;
        out.push(`- ${at}: ${step.open} 열기`);
      } else {
        if (!g.item(step.send) || !g.canSend(step.send)) { fail(`${epId}: ${at} 에서 보낼 수 없음: ${step.send}`); break; }
        const next = g.send(step.send);
        n = next || n;
        out.push(`- ${at}: ${step.send} 보내기 → ${next ? '통과' : '아님'}`);
      }
      if (g.s.node !== at) g.phoneOf(n);       // 장면이 바뀔 때만 그 장면의 폰을 든다
      if (n.time < before) fail(`${epId}: 시간이 거꾸로 감 (${g.s.node}: ${before} → ${n.time})`);
    }
    if (n.type !== 'episodeEnd' && n.type !== 'end') fail(`${epId}: 정답 경로가 끝나지 않음 (${g.s.node}${calling ? ', 전화를 다 걸었을 때' : ''})`);
    else if (!calling) console.log(`OK ${epId}: 정답 경로 ${steps.length}걸음으로 종료`);
    out.push('');
  }
  return out;
}

const out = walk(false);
const missed = Object.keys(dialing.nodes).filter(id => dialing.nodes[id].type !== 'return' && !heard.has(id));
if (missed.length) fail('어느 장면에서도 걸리지 않는 통화: ' + missed.join(', '));
else console.log(`OK 전화: 통화 장면 ${heard.size}개를 모든 갈래로 걸어 봄`);
const before = bad;
walk(true);
if (bad === before) console.log('OK 걸 수 있을 때마다 다 걸어도 끝까지 간다');

// 모든 갈래를 따라가 막히는 장면이 없는지 + 실패 디브리프에서 복귀 가능한지
for (const epId of Object.keys(WIN)) {
  const ep = EPS[epId], seen = new Set(), q = [ep.start];
  while (q.length) {
    const id = q.shift(); if (seen.has(id)) continue; seen.add(id);
    const nd = ep.nodes[id];
    if (nd.type === 'fail') { if (!ep.nodes[nd.back] || ep.nodes[nd.back].type === 'fail') fail(`${id} 복귀 불가`); q.push(nd.back); continue; }
    const next = nextOf(nd);
    if (!next.length && nd.type !== 'episodeEnd' && nd.type !== 'end') fail(`${id} 막다른 장면`);
    q.push(...next);
  }
  console.log(`OK ${epId}: 장면 ${seen.size}개 확인`);
}
fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs/WALKTHROUGH.md'), out.join('\n') + '\n');
process.exit(bad ? 1 : 0);
