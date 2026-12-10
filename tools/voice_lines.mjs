// 음성이 있는 모든 대사 { 음성 ID: 글 }. 대사는 ink 대본에 있어서 gen_voice.py 가 이걸로 읽는다.
import fs from 'node:fs';
import path from 'node:path';
import { root, readJSON, loadEp, loadDict } from './lib.mjs';
const dict = loadDict(), out = {};
const add = list => (list || []).forEach(x => { if (x.v) out[x.v] = dict[x.k]; });
Object.values(readJSON('data/phone.json')).forEach(p => add(p.vmail));    // 음성사서함은 폰 데이터에 있다
fs.readdirSync(path.join(root, 'data')).filter(f => /^ep\d+\.json$/.test(f)).sort()
  .forEach(f => Object.values(loadEp(f.slice(0, -5)).nodes).forEach(n => add(n.lines)));
console.log(JSON.stringify(out));
