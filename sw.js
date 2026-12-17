/* 實拿 service worker：第一次打開就把整個網站存起來，之後沒網路也能用。 */
const CACHE = 'shina-1ac93d83ca';
const BASE = new URL('./', self.location).href;
const FILES = ["./", "upload-51568fdc5ddca25f.png", "upload-3ec71a499bf6f482.png", "upload-b5748f2b1b4bd474.png", "upload-574b3cc8ef75b0a5.png", "upload-6132c683d3fd6c94.png", "index.html", "manifest.webmanifest", "privacy.html", "upload-a1f84c572bb1bb70.png", "upload-b606b97204a4d0e4.png", "upload-e6e673200ca78f5d.woff2", "upload-07f9f4b8ab2b9ec8.woff2"].map(f => new URL(f, BASE).href);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('shina-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(BASE)) return;
  if (req.mode === 'navigate') {
    // 先拿最新的頁面，失敗（沒網路）就用存起來的。
    e.respondWith(fetch(req).then(res => {
      if (res.ok && url.pathname === new URL(BASE).pathname) caches.open(CACHE).then(c => c.put(BASE, res.clone()));
      return res;
    }).catch(() => caches.match(url.pathname.endsWith('/privacy.html') ? BASE + 'privacy.html' : BASE, {ignoreSearch: true})));
    return;
  }
  e.respondWith(caches.match(req, {ignoreSearch: true}).then(hit => hit || fetch(req)));
});
