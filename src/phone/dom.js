import { icon } from './icons.js';

export const $ = id => document.getElementById(id);
export const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt !== undefined) e.textContent = txt;
  return e;
};
// 목록으로 돌아가는 버튼: 화살표는 글자가 아니라 아이콘이다
export const backButton = text => {
  const b = el('button', 'back');
  b.append(icon('back'), text);
  return b;
};
