// 화면 전환과 하단 내비게이션. 화면(view)은 index.html 의 <section id> 와 이름이 같다.
import { $ } from './dom.js';
import { stop as stopVoice } from '../audio/audio.js';

// sceneView: 지금 장면이 있는 화면 (통화·이야기 화면 또는 앱)
// leave(화면): 그 화면에서 나가는 것이 이야기 진행이면 처리하고 true.
export function createRouter(sceneView, leave, onShow) {
  const views = {};                    // id → { render?, back? }. back 이 true 면 화면 안에서 처리한 것.
  let current = 'game';
  const show = id => {
    current = id;
    if (id !== 'game') stopVoice();
    $('sheet').classList.remove('on');
    if (id !== 'game' && id !== 'home') $('banner').replaceChildren();   // 앱을 열면 알림은 걷는다
    Object.keys(views).forEach(x => $(x).classList.toggle('on', x === id));
    onShow?.();            // 화면 높이를 바꾸는 것을 먼저 (대화창은 그린 뒤 맨 아래로 간다)
    views[id].render?.();
  };
  const goHome = () => { if (!leave(current)) show('home'); };
  $('nh').onclick = goHome;
  // 장면이 홈에서 벌어지면 '최근'도 홈으로 나가는 것이다 (읽고 나와야 넘어가는 장면이 멈추지 않게)
  $('nr').onclick = () => (sceneView() === 'home' ? goHome() : show(sceneView()));
  $('nb').onclick = () => {
    if (views[current].back?.()) return;
    if (current === 'home') show(sceneView());
    else goHome();
  };
  return {
    add: (id, view = {}) => { views[id] = view; },
    has: id => Object.hasOwn(views, id),
    current: () => current,
    show,
  };
}
