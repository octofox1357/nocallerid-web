// 검증 도구가 함께 쓰는 파일 읽기.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { addScript } from '../src/story/ink.js';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const readJSON = rel => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));

// 장면 = data/<ep>.json(폰 연출) + story/<lang>/<ep>.ink(대본)
const cache = new Map();
function story(id, lang = 'ko') {
  const at = `${lang}/${id}`;
  if (!cache.has(at)) {
    const episode = readJSON(`data/${id}.json`);
    const text = addScript(episode, fs.readFileSync(path.join(root, 'story', lang, `${id}.ink`), 'utf8'));
    cache.set(at, { episode, text });
  }
  return cache.get(at);
}
export const loadEp = id => story(id).episode;
export const loadDict = (lang = 'ko') => Object.assign({},
  ...fs.readdirSync(path.join(root, 'locales', lang)).filter(f => f.endsWith('.json')).map(f => readJSON(`locales/${lang}/${f}`)),
  ...fs.readdirSync(path.join(root, 'story', lang)).filter(f => f.endsWith('.ink')).map(f => story(f.slice(0, -4), lang).text));
