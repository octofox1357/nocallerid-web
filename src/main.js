import { loadLocale, applyStatic } from './i18n/i18n.js';
import { Game } from './engine/engine.js';
import * as store from './engine/store.js';
import { mountUI } from './phone/ui.js';

const EPS = ['ep1'];
const [, ...eps] = await Promise.all([
  loadLocale('ko', ['ui', 'names', ...EPS]),
  ...EPS.map(e => fetch(`data/${e}.json`).then(r => r.json())),
]);
applyStatic();
const episodes = Object.fromEntries(eps.map(e => [e.id, e]));
const saved = store.load();
const game = new Game(episodes, saved && episodes[saved.ep]?.nodes[saved.node] ? saved : null);
window.__game = game; // 검증·디버그용
mountUI(game, store);
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
