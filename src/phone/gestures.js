// 밀기 동작. 손가락을 따라 움직이다가 충분히 밀면 onDone. 그냥 누르기(click)는 그대로 동작한다.
// 같은 요소에 다시 걸면 설정만 바뀐다.
const states = new WeakMap();

export function swipe(node, options) {
  let s = states.get(node);
  if (!s) states.set(node, s = attach(node));
  s.options = options;
}

function attach(node) {
  const s = { options: null, start: null, moved: false };
  const offset = e => {
    const { up, side } = s.options;
    return [side ? e.clientX - s.start.x : 0, up ? Math.min(0, e.clientY - s.start.y) : 0];
  };
  const reset = () => { s.start = null; node.style.translate = ''; };
  node.addEventListener('pointerdown', e => {
    s.start = { x: e.clientX, y: e.clientY };
    s.moved = false;
    node.setPointerCapture?.(e.pointerId);
  });
  node.addEventListener('pointermove', e => {
    if (!s.start) return;
    const [dx, dy] = offset(e);
    if (Math.hypot(dx, dy) > 8) s.moved = true;
    node.style.translate = `${dx}px ${dy}px`;
  });
  node.addEventListener('pointerup', e => {
    if (!s.start) return;
    const [dx, dy] = offset(e);
    reset();
    if (Math.hypot(dx, dy) >= (s.options.distance ?? 70)) s.options.onDone();
  });
  node.addEventListener('pointercancel', reset);
  // 밀다가 놓은 것은 누르기로 치지 않는다 (키보드 click 은 pointerdown 이 없으므로 통과)
  node.addEventListener('click', e => { if (s.moved) { s.moved = false; e.stopImmediatePropagation(); } }, true);
  return s;
}

// 길게 누르기. 타이머 없이 CSS 애니메이션(.holding)이 끝나는 것을 시간으로 쓴다. 오른쪽 클릭도 같다.
export function longpress(node, onHold) {
  let start = null, fired = false;
  const cancel = () => { start = null; node.classList.remove('holding'); };
  const fire = () => { if (fired) return; cancel(); fired = true; onHold(); };
  node.classList.add('holdable');
  node.addEventListener('pointerdown', e => {
    fired = false;
    start = { x: e.clientX, y: e.clientY };
    node.classList.add('holding');
  });
  node.addEventListener('pointermove', e => { if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) cancel(); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(type => node.addEventListener(type, cancel));
  node.addEventListener('animationend', e => { if (e.target === node && e.animationName === 'hold' && start) fire(); });
  node.addEventListener('contextmenu', e => { e.preventDefault(); fire(); });
  // 길게 눌렀다 떼는 것은 누르기로 치지 않는다
  node.addEventListener('click', e => { if (fired) { fired = false; e.stopImmediatePropagation(); } }, true);
}
