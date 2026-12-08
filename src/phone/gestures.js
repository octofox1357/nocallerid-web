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
