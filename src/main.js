import { loadLocale, addText, applyStatic } from './i18n/i18n.js';
import { addScript } from './story/ink.js';
import { Game } from './engine/engine.js';
import * as store from './engine/store.js';
import { mountUI } from './phone/ui.js';

const EPS = ['ep1', 'ep2', 'ep3', 'ep4', 'ep5', 'ep6'];
const json = path => fetch(path).then(r => r.json());
const script = ep => fetch(`story/ko/${ep}.ink`).then(r => r.text());
const [, phones, dialing, scripts, ...eps] = await Promise.all([
  loadLocale('ko', ['ui', 'names', 'phone', ...EPS]),
  json('data/phone.json'),
  json('data/dial.json'),                      // 먼저 거는 전화
  Promise.all([...EPS, 'dial'].map(script)),
  ...EPS.map(e => json(`data/${e}.json`)),
]);
// 대본(ink)을 장면에 끼워 넣는다. 대본이 틀리면 어디가 틀렸는지 화면에 보여 준다.
try {
  [...eps, dialing].forEach((e, i) => addText(addScript(e, scripts[i])));
} catch (error) {
  document.body.textContent = error.message;
  document.body.style.cssText = 'white-space:pre-wrap;padding:24px';
  throw error;
}
applyStatic();
const episodes = Object.fromEntries(eps.map(e => [e.id, e]));
const saved = store.load();
const game = new Game(episodes, phones, saved && episodes[saved.ep]?.nodes[saved.node] ? saved : null, 'ep1', dialing);
window.__game = game; // 검증·디버그용
mountUI(game, store);
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
