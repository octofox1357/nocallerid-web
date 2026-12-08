// 검증 도구가 함께 쓰는 파일 읽기.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const readJSON = rel => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
export const loadEp = id => readJSON(`data/${id}.json`);
export const loadDict = (lang = 'ko') => Object.assign({},
  ...fs.readdirSync(path.join(root, 'locales', lang)).filter(f => f.endsWith('.json')).map(f => readJSON(`locales/${lang}/${f}`)));
