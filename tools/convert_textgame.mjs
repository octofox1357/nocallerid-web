// (출력의 rec.lines 는 옛 문자열 형식이다. 지금 형식은 docs/STRUCTURE.md 참고)
// 일회용 변환기: 기존 textgame(story/textgame/index.html)의 장면 데이터를
// webproto 형식(data/epN.json + locales/ko/epN.json)으로 옮긴다.
// 사용: node tools/convert_textgame.mjs <textgame index.html> <출력 webproto 폴더> <ep id> <시작 노드> <끝 노드(포함 안 함)>
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const [src, outDir, ep, start, stop] = process.argv.slice(2);
const html = fs.readFileSync(src, 'utf8');
const a = html.indexOf('const N={};');
const b = html.indexOf('let cur=');
const N = vm.runInNewContext(html.slice(a, b) + ';N');

const SPEAKERS = { '나': 'me', '남자': 'man', '여자': 'woman', '인터폰': 'intercom', '하린': 'harin', '재석': 'jaeseok', '하린 어머니': 'mom' };
const names = {};
let otherN = 0;
function whoId(name) {
  if (SPEAKERS[name]) { names['who.' + SPEAKERS[name]] = name; return SPEAKERS[name]; }
  const id = 'x' + (++otherN);
  SPEAKERS[name] = id; names['who.' + id] = name; return id;
}

const text = {};
const nodes = {};
const contacts = {};
const recs = {};

function addText(k, s) { text[k] = s; return k; }

function convLines(id, arr) {
  return arr.map((l, i) => {
    const k = `${ep}.${id}.${i}`;
    if (l[0] === '*') { addText(k, l.slice(1)); return { k, kind: 'sys' }; }
    const m = l.match(/^(나|남자\(문 앞, 낮게\)|남자|여자\(속삭임\)|여자\(숨소리\)|여자|인터폰|하린 어머니|하린|재석)[:：]\s*(.*)$/);
    if (m) { addText(k, m[2]); return { k, kind: 'say', who: whoId(m[1]), v: `${ep}_${id}_${i}` }; }
    addText(k, l); return { k, kind: 'narr' };
  });
}

// 도달 가능한 노드만 변환
const seen = new Set(); const q = [start];
while (q.length) {
  const id = q.shift();
  if (id === stop || seen.has(id) || !N[id]) continue;
  seen.add(id);
  (N[id].c || []).forEach(c => q.push(c[1]));
  if (N[id].back) q.push(N[id].back);
}

for (const id of seen) {
  const n = N[id];
  const o = {};
  if (n.fail) {
    o.type = 'fail';
    o.how = addText(`${ep}.${id}.how`, n.t[0].replace(/^어떻게 실패했나:\s*/, ''));
    o.why = addText(`${ep}.${id}.why`, (n.t[1] || '').replace(/^왜:\s*/, ''));
    o.back = n.back;
  } else {
    o.type = n.c && n.c.length ? 'scene' : 'end';
    o.lines = convLines(id, n.t);
    o.choices = (n.c || []).map((c, i) => {
      const k = addText(`${ep}.${id}.c${i}`, c[0]);
      const ch = { k, to: c[1] };
      if (c[2]) Object.assign(ch, c[2]);
      return ch;
    });
  }
  if (n.cts) o.contacts = n.cts.map(([cid, nm]) => { contacts[cid] = addText(`contact.${cid}`, nm); return cid; });
  if (n.r) {
    const r = n.r;
    if (r.ct) contacts[r.ct[0]] = addText(`contact.${r.ct[0]}`, r.ct[1]);
    o.rec = { id: r.id, lines: r.l.map((s, i) => addText(`${ep}.${id}.r${i}`, s)) };
    if (r.ct) o.rec.contact = r.ct[0];
    if (r.h) o.rec.head = addText(`rec.${r.id}.head`, r.h);
    if (r.miss) o.rec.missed = true;
  }
  nodes[id] = o;
}

if (stop) { nodes[stop] = { type: 'episodeEnd', title: addText(`${ep}.end.title`, '1화 끝'), body: addText(`${ep}.end.body`, '여기까지가 1화입니다. 2화는 다음 단계에서 만듭니다.') }; }
fs.mkdirSync(path.join(outDir, 'data'), { recursive: true });
fs.mkdirSync(path.join(outDir, 'locales/ko'), { recursive: true });
fs.writeFileSync(path.join(outDir, `data/${ep}.json`), JSON.stringify({ id: ep, start, nodes }, null, 1));
fs.writeFileSync(path.join(outDir, `locales/ko/${ep}.json`), JSON.stringify(text, null, 1));
const namesFile = path.join(outDir, 'locales/ko/names.json');
const prev = fs.existsSync(namesFile) ? JSON.parse(fs.readFileSync(namesFile, 'utf8')) : {};
fs.writeFileSync(namesFile, JSON.stringify({ ...prev, ...names }, null, 1));
console.log(ep, 'nodes', Object.keys(nodes).length, 'texts', Object.keys(text).length);
