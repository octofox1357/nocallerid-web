// 연락처 아바타: 이름 첫 글자 + 이름에서 정한 색.
import { el } from './dom.js';

const COLORS = ['#8e7cc3', '#d5768a', '#5f9ea0', '#c79148', '#6d8fc9', '#7aa66a'];
export function avatar(name, cls = '') {
  const first = [...name][0] || '?';
  const e = el('span', ('avatar ' + cls).trim(), first);
  e.style.background = COLORS[first.codePointAt(0) % COLORS.length];
  return e;
}
