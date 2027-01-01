// MPA PWA: cache the app shell, prefer a fresh HTML response online.
const CACHE = 'mpa-quiz-demo-v5';
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-192.png?v=4', './icon-512.png?v=4', './icon-192.png?v=5', './icon-512.png?v=5', './icon-maskable-512.png?v=5'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE && /^mpa-quiz(?:-|$)/i.test(key)).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if(event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  const isPage = event.request.mode === 'navigate' || new URL(event.request.url).pathname.endsWith('/index.html');
  if(new URL(event.request.url).pathname.endsWith('/manifest.json')){
    event.respondWith(fetch(event.request, {cache: 'no-cache'}).then(response => {
      if(response.ok){const copy = response.clone();event.waitUntil(caches.open(CACHE).then(cache => cache.put(event.request,copy)));}
      return response;
    }).catch(() => caches.match(event.request)));
    return;
  }
  if(isPage){
    event.respondWith(fetch(event.request).then(response => {
      if(response.ok){const copy = response.clone();event.waitUntil(caches.open(CACHE).then(cache => cache.put('./index.html',copy)));}
      return response;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
});
