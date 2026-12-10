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
export const addText = more => Object.assign(dict, more);   // 대본(ink)에서 온 문구
export function t(key, vars) {
  let s = dict[key];
  if (s === undefined) return `⟦${key}⟧`;
  if (vars) for (const k in vars) s = s.replaceAll(`{${k}}`, vars[k]);
  return s;
}
export const has = k => dict[k] !== undefined;
// index.html 의 고정 문구를 채운다.
export function applyStatic(doc = document) {
  doc.documentElement.lang = lang;
  doc.title = t('app.title');
  doc.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n); });
  doc.querySelectorAll('[data-i18n-aria]').forEach(e => { e.setAttribute('aria-label', t(e.dataset.i18nAria)); });
}
