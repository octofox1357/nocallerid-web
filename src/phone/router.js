// 화면 전환과 하단 내비게이션. 화면(view)은 index.html 의 <section id> 와 이름이 같다.
import { $ } from './dom.js';
import { stop as stopVoice } from '../audio/audio.js';

// sceneView: 지금 장면이 있는 화면 (통화·이야기 화면 또는 앱)
export function createRouter(sceneView) {
  const views = {};                    // id → { render?, back? }. back 이 true 면 화면 안에서 처리한 것.
  let current = 'game';
  const show = id => {
    current = id;
    if (id !== 'game') stopVoice();
    Object.keys(views).forEach(x => $(x).classList.toggle('on', x === id));
    views[id].render?.();
  };
  $('nh').onclick = () => show('home');
  $('nr').onclick = () => show(sceneView());
  $('nb').onclick = () => { if (!views[current].back?.()) show(current === 'home' ? sceneView() : 'home'); };
  return {
    add: (id, view = {}) => { views[id] = view; },
    has: id => Object.hasOwn(views, id),
    current: () => current,
    show,
  };
}
