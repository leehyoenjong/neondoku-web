const cacheName = "DefaultCompany-Neondoku-0.1.0";
const contentToCache = [
    "Build/WebStore.loader.js",
    "Build/WebStore.framework.js.unityweb",
    "Build/WebStore.data.unityweb",
    "Build/WebStore.wasm.unityweb",
    "TemplateData/style.css"

];

self.addEventListener('install', function (e) {
    console.log('[Service Worker] Install');
    self.skipWaiting(); // 새 버전이 기다리지 않고 바로 이어받는다
    
    e.waitUntil((async function () {
      const cache = await caches.open(cacheName);
      console.log('[Service Worker] Caching all: app shell and content');
      await cache.addAll(contentToCache);
    })());
});

self.addEventListener('activate', function (e) {
    e.waitUntil(self.clients.claim());
});

// 네트워크 우선: 새 빌드가 올라가면 바로 받고, 오프라인일 때만 캐시를 쓴다
self.addEventListener('fetch', function (e) {
    e.respondWith((async function () {
      try {
        const response = await fetch(e.request);
        if (response.ok) {
          if (e.request.method === 'GET') {
            const cache = await caches.open(cacheName);
            cache.put(e.request, response.clone());
          }
          return response;
        }
        // 서버 오류(503 등)면 캐시에 있는 정상 파일을 대신 준다
        const cached = await caches.match(e.request);
        return cached || response;
      } catch (err) {
        const cached = await caches.match(e.request);
        if (cached) { return cached; }
        throw err;
      }
    })());
});
