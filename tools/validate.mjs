// 스크립트 규칙 검증: node tools/validate.mjs
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const eps = fs.readdirSync(path.join(root, 'data')).filter(f => /^ep\d+\.json$|^epilogue\.json$/.test(f)).sort();
const dict = {};
for (const f of fs.readdirSync(path.join(root, 'locales/ko'))) Object.assign(dict, JSON.parse(fs.readFileSync(path.join(root, 'locales/ko', f), 'utf8')));
let errors = 0, warns = 0;
const err = m => { errors++; console.log('ERROR', m); };
const warn = m => { warns++; console.log('warn ', m); };
const BANNED = /\((정답|실패|기본)|정답|오답|함정|실패하는|\[기본/;   // 선택지에 쓰면 안 되는 표시

for (const f of eps) {
  const d = JSON.parse(fs.readFileSync(path.join(root, 'data', f), 'utf8'));
  const N = d.nodes;
  const keys = [];
  const need = k => { keys.push(k); if (dict[k] === undefined) err(`${d.id} 문구 키 없음: ${k}`); };
  if (!N[d.start]) err(`${d.id} 시작 장면 없음`);
  // 링크·도달성
  const reach = new Set(); const q = [d.start];
  while (q.length) {
    const id = q.shift(); if (reach.has(id)) continue; reach.add(id);
    const n = N[id]; if (!n) { err(`${d.id} 없는 장면 참조: ${id}`); continue; }
    (n.choices || []).forEach(c => q.push(c.to));
    if (n.back) q.push(n.back);
  }
  Object.keys(N).forEach(id => { if (!reach.has(id)) warn(`${d.id} 도달 불가 장면: ${id}`); });
  // 장면별 검사
  for (const [id, n] of Object.entries(N)) {
    if (n.type === 'scene' && !(n.choices || []).length) err(`${d.id}.${id} 선택지 없는 scene`);
    (n.lines || []).forEach(l => need(l.k));
    (n.choices || []).forEach(c => { need(c.k); if (BANNED.test(dict[c.k] || '')) err(`${d.id}.${id} 선택지에 정답·실패 암시 문구: ${dict[c.k]}`); });
    if (n.type === 'fail') { need(n.how); need(n.why); if (!N[n.back]) err(`${d.id}.${id} 복귀 장면 없음`); }
    if (n.rec) n.rec.lines.forEach(need);
  }
  // 실패 연쇄: 실패 장면으로 가는 선택지는 2~3단계 뒤에 디브리프 + 각 단계 선택지 2개, 모두 다음 단계로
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
            const cn = N[cur]; if (!cn || cn.choices?.length !== 2) { ok = false; break; }
            const nx = new Set(cn.choices.map(x => x.to)); if (nx.size !== 1) { ok = false; break; }
            const nxt = [...nx][0]; if (N[nxt]?.type === 'fail') break; steps++; cur = nxt;
          }
          if (!ok) err(`${d.id} 연쇄 ${c.to}: 단계마다 선택지 2개가 모두 같은 다음 단계로 가야 함`);
          if (steps < 2 || steps > 3) err(`${d.id} 연쇄 ${c.to}: ${steps}단계 (2~3단계여야 함)`);
        }
      }
    }
  }
}
// 코드에 타이머·카운트다운 금지 (시계 표시 setInterval 한 곳만 허용)
const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
for (const f of walk(path.join(root, 'src')).filter(x => x.endsWith('.js'))) {
  const s = fs.readFileSync(f, 'utf8');
  (s.match(/setTimeout\s*\(|setInterval\s*\(/g) || []).forEach(() => { if (!/clk|tick|ringT/.test(s)) err(`${f} 타이머 사용`); });
  if (/setTimeout\s*\(/.test(s)) err(`${f} setTimeout 사용 (시간제한 금지)`);
}
// 음성 ID 목록 → docs/LINES.md 갱신
const rows = [];
for (const f of eps) {
  const d = JSON.parse(fs.readFileSync(path.join(root, 'data', f), 'utf8'));
  for (const [id, n] of Object.entries(d.nodes)) (n.lines || []).forEach(l => { if (l.kind === 'say' && l.v) rows.push(`| ${l.v} | ${dict['who.' + l.who]} | ${dict[l.k]} | ${fs.existsSync(path.join(root, 'assets/voice/ko', l.v + '.mp3')) ? '있음' : '없음'} |`); });
}
fs.writeFileSync(path.join(root, 'docs/LINES.md'), `# 음성 대사 목록 (${rows.length}줄)\n\n| ID | 화자 | 대사 | mp3 |\n|---|---|---|---|\n${rows.join('\n')}\n`);
const dir = JSON.parse(fs.readFileSync(path.join(root, 'data/voice_direction.json'), 'utf8'));
for (const r of rows) { const id = r.split(' | ')[0].slice(2); if (!dir[id]) { console.log('warn  감정 지시 없음: ' + id); } }
console.log(`\n음성 대사 ${rows.length}줄 · 오류 ${errors} · 경고 ${warns}`);
process.exit(errors ? 1 : 0);
