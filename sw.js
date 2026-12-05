var CACHE_NAME = 'mmcc-atelier-offline-v1';
var ASSETS = new Array(
  './',
  './index.html',
  './manifest.json',
  './chat-widget.js',
  './estate-hub.js',
  './whatsapp-e2ee.js',
  './emblem.png',
  './estate-wallpaper.jpg',
  './atelier-icon.png',
  './fleet-icon.png',
  './mascot-icon.png',
  './master-icon.png',
  './icon-192.png',
  './icon-512.png'
);

self.addEventListener('install', function(e) {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return Promise.all(ASSETS.map(function(url) {
        return cache.add(url).catch(function() {});
      }));
    })
  );
});

self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(keys.map(function(k) {
        if (k !== CACHE_NAME) return caches.delete(k);
      }));
    }).then(function() { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e) {
  if (e.request.method !== 'GET') return;
  if (e.request.url.indexOf('firebase') !== -1) return;
  e.respondWith(
    caches.match(e.request).then(function(cached) {
      var netFetch = fetch(e.request).then(function(res) {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function(cache) { cache.put(e.request, copy); });
        }
        return res;
      }).catch(function() { return cached; });
      return cached || netFetch;
    })
  );
});
