// 정답 경로 자동 재생 + 모든 갈래가 막히지 않는지 검사: node tools/walkthrough.mjs
// winning_paths.json 의 한 걸음: "선택지 문구" | {"open":"항목"} | {"send":"항목"} | {"watch":"영상"}
import fs from 'node:fs';
import path from 'node:path';
import { Game } from '../src/engine/engine.js';
import { root, readJSON, loadEp, loadDict } from './lib.mjs';
const dict = loadDict();
const WIN = readJSON('tools/winning_paths.json');
let bad = 0;
const fail = m => { console.log('ERROR ' + m); bad++; };

for (const [epId, steps] of Object.entries(WIN)) {
  const ep = loadEp(epId);
  const g = new Game({ [epId]: ep }, readJSON('data/phone.json'), null, epId);
  let n = g.start();
  g.phoneOf(n);
  const out = [`# ${epId} 정답 경로`, ''];
  for (const step of steps) {
    const at = g.s.node, before = n.time;
    if (typeof step === 'string') {
      const cs = g.visibleChoices(n);
      const c = cs.find(x => dict[x.k] === step);
      if (!c) { fail(`${epId}: 선택지 "${step}" 없음 (장면 ${at}: ${cs.map(x => dict[x.k]).join(' | ')})`); break; }
      n = c.reply ? g.reply(c.i) : g.choose(c.i);
      out.push(`- ${at}: **${step}**`);
    } else if (step.watch) {
      if (!(n.clips || []).some(c => c.id === step.watch)) { fail(`${epId}: ${at} 에 없는 영상 ${step.watch}`); break; }
      n = g.watchClip(step.watch) || n;
      out.push(`- ${at}: ${step.watch} 보기`);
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
    g.phoneOf(n);
    if (n.time < before) fail(`${epId}: 시간이 거꾸로 감 (${g.s.node}: ${before} → ${n.time})`);
  }
  if (n.type !== 'episodeEnd' && n.type !== 'end') fail(`${epId}: 정답 경로가 끝나지 않음 (${g.s.node})`);
  else console.log(`OK ${epId}: 정답 경로 ${steps.length}걸음으로 종료`);
  fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(root, 'docs/WALKTHROUGH.md'), out.join('\n') + '\n');

  // 모든 갈래를 따라가 막히는 장면이 없는지 + 실패 디브리프에서 복귀 가능한지
  const seen = new Set(), q = [ep.start];
  while (q.length) {
    const id = q.shift(); if (seen.has(id)) continue; seen.add(id);
    const nd = ep.nodes[id];
    if (nd.type === 'fail') { if (!ep.nodes[nd.back] || ep.nodes[nd.back].type === 'fail') fail(`${id} 복귀 불가`); q.push(nd.back); continue; }
    const next = [...(nd.choices || []).map(c => c.to), nd.to, nd.ask?.to].filter(Boolean);
    if (!next.length && nd.type !== 'episodeEnd' && nd.type !== 'end') fail(`${id} 막다른 장면`);
    q.push(...next);
  }
  console.log(`OK ${epId}: 장면 ${seen.size}개 확인`);
}
process.exit(bad ? 1 : 0);
