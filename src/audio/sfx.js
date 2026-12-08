// 효과음(assets/sfx/<이름>.wav)과 짧은 진동. 설정 앱에서 끌 수 있다. 파일이 없으면 조용히 넘어간다.
const KEY = 'ncid.webproto.sound';
export const soundOn = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } };
export const setSound = on => { try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch {} };

const load = name => new Audio(`assets/sfx/${name}.wav`);
export function sfx(name) { if (soundOn()) load(name).play().catch(() => {}); }
export const buzz = pattern => { if (soundOn()) navigator.vibrate?.(pattern); };
