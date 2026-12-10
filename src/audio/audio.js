// 장면 소리 재생: 음성(assets/voice/<lang>/<ID>.mp3)과 효과음({ sfx })을 대사 줄 순서대로 잇는다.
// 파일이 없으면 조용히 건너뛰고(자막만), 새 장면이나 새 선택이 오면 멈춘다.
import { soundOn } from './sfx.js';
let cur = null, token = 0;
let watcher = null;                      // 재생 상태를 화면(음성사서함 진행 막대)에 알린다
export const watch = fn => { watcher = fn; };
const tell = (id, a, playing) => watcher?.({ id, at: a.currentTime, length: a.duration, playing });
export function stop() { token++; if (cur) { cur.pause(); tell(cur.dataset.id, cur, false); cur = null; } }
export const playing = () => !!cur && !cur.paused && !cur.ended;
// onDone 은 끝까지 재생됐을 때만 부른다(중간에 멈추면 부르지 않는다).
export function playQueue(items, lang = 'ko', onDone, onBlocked) {
  stop();
  const my = token;
  const next = i => {
    if (my !== token) return;
    if (i >= items.length) { onDone?.(); return; }
    const effect = items[i].sfx, id = effect ? undefined : items[i];
    if (effect && !soundOn()) { next(i + 1); return; }
    const a = new Audio(effect ? `assets/sfx/${effect}.wav` : `assets/voice/${lang}/${id}.mp3`);
    cur = a;
    if (id) { a.dataset.id = id; a.ontimeupdate = () => { if (cur === a) tell(id, a, true); }; }
    a.onended = () => { if (id) tell(id, a, false); next(i + 1); };
    a.onerror = () => next(i + 1);
    a.play().catch(e => { if (my === token && e.name === 'NotAllowedError') onBlocked?.(); });
  };
  next(0);
}
export const playVoice = (id, lang = 'ko') => playQueue([id], lang);

// 수신 벨소리: assets/sfx/ringtone.mp3 를 반복 재생(진동 포함). 진동 모드면 웅 하는 소리만. 사용자 클릭 이후에만 소리가 난다.
let ringA = null, ringT = null;
export function ring(vibrate = false) {
  stopRing();
  if (!soundOn()) return;
  ringA = new Audio(vibrate ? 'assets/sfx/vibrate.wav' : 'assets/sfx/ringtone.mp3'); ringA.loop = true; ringA.volume = vibrate ? 0.5 : 0.8;
  ringA.play().catch(() => {});
  if (navigator.vibrate) { const v = () => navigator.vibrate([500, 300, 500]); v(); ringT = setInterval(v, 4000); }
}
export function stopRing() { if (ringA) { ringA.pause(); ringA = null; } if (ringT) { clearInterval(ringT); ringT = null; } if (navigator.vibrate) navigator.vibrate(0); }

// 심장 소리: 장면의 heart(1~3)가 높을수록 빠르다. 대사·효과음과 겹쳐 돈다. 0 이면 멎는다.
let heartA = null, heartAt = 0;
export function heartbeat(level = 0) {
  if (level === heartAt) return;
  heartA?.pause();
  heartA = null;
  heartAt = level;
  if (!level || !soundOn()) return;
  heartA = new Audio(`assets/sfx/heart${level}.wav`);
  heartA.loop = true;
  heartA.play().catch(() => {});
}
