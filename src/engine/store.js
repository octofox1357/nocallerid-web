const KEY = 'ncid.webproto.v1';
export const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };
export const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
export const clear = () => { try { localStorage.removeItem(KEY); } catch {} };
