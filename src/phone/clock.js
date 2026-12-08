// 시각 표시. 폰의 시각은 장면의 time(이야기 속 시각)이고 스스로 흐르지 않는다.
// 통화 시간만 실제로 흐른다. setInterval 을 쓸 수 있는 화면 코드는 여기뿐이다 (validate.mjs 검사).
import { t } from '../i18n/i18n.js';

const pad = n => String(n).padStart(2, '0');
export const hm = iso => { const d = new Date(iso); return `${d.getHours()}:${pad(d.getMinutes())}`; };
export const dateLabel = iso => {
  const d = new Date(iso);
  return t('fmt.date', { m: d.getMonth() + 1, d: d.getDate(), w: t('fmt.weekdays').split(',')[d.getDay()] });
};
const duration = ms => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${pad(s % 60)}`; };

export function createCallTimer(onSecond) {
  let t0 = 0, id = 0;
  return {
    start() { if (!t0) { t0 = Date.now(); id = setInterval(onSecond, 1000); } },
    reset() { clearInterval(id); t0 = 0; id = 0; },
    running: () => t0 > 0,
    text: () => duration(t0 ? Date.now() - t0 : 0),
  };
}

// "10/12 03:05" 처럼 목록에 쓰는 짧은 날짜
export const day = iso => { const d = new Date(iso); return `${d.getMonth() + 1}/${d.getDate()}`; };
export const dayTime = iso => `${day(iso)} ${hm(iso)}`;
