// 정답 경로 자동 재생 + 모든 실패 연쇄 복귀 검사: node tools/walkthrough.mjs
import fs from 'node:fs';
import path from 'node:path';
import { Game } from '../src/engine/engine.js';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dict = {};
for (const f of fs.readdirSync(path.join(root, 'locales/ko'))) Object.assign(dict, JSON.parse(fs.readFileSync(path.join(root, 'locales/ko', f), 'utf8')));
const load = id => JSON.parse(fs.readFileSync(path.join(root, 'data', id + '.json'), 'utf8'));
const WIN = JSON.parse(fs.readFileSync(path.join(root, 'tools/winning_paths.json'), 'utf8'));
let bad = 0;

for (const [epId, labels] of Object.entries(WIN)) {
  const ep = load(epId);
  const g = new Game({ [epId]: ep });
  g.s.ep = epId;
  let n = g.start();
  const out = [`# ${epId} 정답 경로`, ''];
  for (const lab of labels) {
    const cs = g.visibleChoices(n);
    const c = cs.find(x => dict[x.k] === lab);
    if (!c) { console.log(`ERROR ${epId}: 선택지 "${lab}" 없음 (장면 ${g.s.node}: ${cs.map(x => dict[x.k]).join(' | ')})`); bad++; break; }
    out.push(`- ${g.s.node}: **${lab}**`);
    n = g.choose(c.i);
  }
  if (n.type !== 'episodeEnd' && n.type !== 'end') { console.log(`ERROR ${epId}: 정답 경로가 끝나지 않음 (${g.s.node})`); bad++; }
  else console.log(`OK ${epId}: 정답 경로 ${labels.length}번 선택으로 종료`);
  fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(root, 'docs/WALKTHROUGH.md'), out.join('\n') + '\n');

  // 실패 경로: 어떤 선택지든 그래프를 끝까지 탐색해 막히는 곳이 없는지 + 실패 디브리프에서 복귀 가능한지
  const seen = new Set(), q = [ep.start];
  while (q.length) {
    const id = q.shift(); if (seen.has(id)) continue; seen.add(id);
    const nd = ep.nodes[id];
    if (nd.type === 'fail') { if (!ep.nodes[nd.back] || ep.nodes[nd.back].type === 'fail') { console.log(`ERROR ${id} 복귀 불가`); bad++; } q.push(nd.back); }
    else if (nd.type === 'scene') nd.choices.forEach(c => q.push(c.to));
  }
  const dead = [...seen].filter(i => ep.nodes[i].type === 'scene' && !ep.nodes[i].choices.length);
  if (dead.length) { console.log('ERROR 막다른 장면', dead); bad++; }
  console.log(`OK ${epId}: 장면 ${seen.size}개 모두 진행 가능`);
}
process.exit(bad ? 1 : 0);
