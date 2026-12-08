// 시계·날짜·통화 시간 표시. setInterval 을 쓸 수 있는 화면 코드는 여기뿐이다 (validate.mjs 검사).
import { t } from '../i18n/i18n.js';

const pad = n => String(n).padStart(2, '0');
export const hm = (d = new Date()) => `${d.getHours()}:${pad(d.getMinutes())}`;
export const dateLabel = (d = new Date()) => t('fmt.date', { m: d.getMonth() + 1, d: d.getDate() });
const duration = ms => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${pad(s % 60)}`; };

export function startStatusClock(onTick) { onTick(); setInterval(onTick, 30000); }

export function createCallTimer(onSecond) {
  let t0 = 0, id = 0;
  return {
    start() { if (!t0) { t0 = Date.now(); id = setInterval(onSecond, 1000); } },
    reset() { clearInterval(id); t0 = 0; id = 0; },
    running: () => t0 > 0,
    text: () => duration(t0 ? Date.now() - t0 : 0),
  };
}
