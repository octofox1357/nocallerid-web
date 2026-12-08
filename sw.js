// 단순 오프라인 캐시 (M4에서 정리)
const C = 'ncid-v1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
