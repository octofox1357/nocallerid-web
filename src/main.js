import { loadLocale, applyStatic } from './i18n/i18n.js';
import { Game } from './engine/engine.js';
import * as store from './engine/store.js';
import { mountUI } from './phone/ui.js';

const EPS = ['ep1', 'ep2', 'ep3', 'ep4', 'ep5', 'ep6'];
const json = path => fetch(path).then(r => r.json());
const [, phones, ...eps] = await Promise.all([
  loadLocale('ko', ['ui', 'names', 'phone', ...EPS]),
  json('data/phone.json'),
  ...EPS.map(e => json(`data/${e}.json`)),
]);
applyStatic();
const episodes = Object.fromEntries(eps.map(e => [e.id, e]));
const saved = store.load();
const game = new Game(episodes, phones, saved && episodes[saved.ep]?.nodes[saved.node] ? saved : null);
window.__game = game; // 검증·디버그용
mountUI(game, store);
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
