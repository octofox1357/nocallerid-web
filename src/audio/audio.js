// 음성 재생: assets/voice/<lang>/<ID>.mp3 가 있으면 재생, 없으면 조용히 건너뛴다(자막만).
// 장면의 음성 줄을 순서대로 재생하고, 새 장면이나 새 선택이 오면 멈춘다.
let cur = null, token = 0;
let watcher = null;                      // 재생 상태를 화면(음성사서함 진행 막대)에 알린다
export const watch = fn => { watcher = fn; };
const tell = (id, a, playing) => watcher?.({ id, at: a.currentTime, length: a.duration, playing });
export function stop() { token++; if (cur) { cur.pause(); tell(cur.dataset.id, cur, false); cur = null; } }
export function playQueue(ids, lang = 'ko') {
  stop();
  const my = token;
  const next = i => {
    if (my !== token || i >= ids.length) return;
    const a = new Audio(`assets/voice/${lang}/${ids[i]}.mp3`);
    cur = a;
    a.dataset.id = ids[i];
    a.ontimeupdate = () => tell(ids[i], a, true);
    a.onended = () => { tell(ids[i], a, false); next(i + 1); };
    a.onerror = () => next(i + 1);
    a.play().catch(() => {});
  };
  next(0);
}
export const playVoice = (id, lang = 'ko') => playQueue([id], lang);

// 수신 벨소리: assets/sfx/ringtone.mp3 를 반복 재생(진동 포함). 파일이 없으면 합성음. 사용자 클릭 이후에만 소리가 난다.
let ringA = null, ringT = null;
export function ring() {
  stopRing();
  ringA = new Audio('assets/sfx/ringtone.mp3'); ringA.loop = true; ringA.volume = 0.8;
  ringA.play().catch(() => {});
  if (navigator.vibrate) { const v = () => navigator.vibrate([500, 300, 500]); v(); ringT = setInterval(v, 4000); }
}
export function stopRing() { if (ringA) { ringA.pause(); ringA = null; } if (ringT) { clearInterval(ringT); ringT = null; } if (navigator.vibrate) navigator.vibrate(0); }
