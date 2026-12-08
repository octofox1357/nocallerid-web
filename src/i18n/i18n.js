// 문구 조회. 모든 화면 문구는 locales/<lang>/*.json 에만 있다.
let dict = {};
export let lang = 'ko';
export async function loadLocale(l, files) {
  lang = l;
  dict = {};
  for (const f of files) {
    const r = await fetch(`locales/${l}/${f}.json`);
    if (r.ok) Object.assign(dict, await r.json());
  }
}
export function t(key, vars) {
  let s = dict[key];
  if (s === undefined) return `⟦${key}⟧`;
  if (vars) for (const k in vars) s = s.replaceAll(`{${k}}`, vars[k]);
  return s;
}
export const has = k => dict[k] !== undefined;
