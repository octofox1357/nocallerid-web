const KEY = 'ncid.webproto.v3';   // v3: 대본이 ink 로 옮겨 가며 문구 key 가 바뀌었다
export const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };
export const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
export const clear = () => { try { localStorage.removeItem(KEY); } catch {} };
