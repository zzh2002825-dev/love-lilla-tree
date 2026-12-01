const CACHE = 'love-lilla-v3';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './assets/icon.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('love-lilla-') && key !== CACHE).map(key => caches.delete(key)))));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  // 音频和 Range 请求交给浏览器 HTTP 缓存，避免 Service Worker 处理分段响应
  if (event.request.headers.has('range') || /\.(mp3|m4a|aac|ogg|wav)$/i.test(url.pathname)) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.match('./index.html')));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response.ok && response.status === 200) caches.open(CACHE).then(cache => cache.put(event.request, response.clone()));
    return response;
  })));
});
