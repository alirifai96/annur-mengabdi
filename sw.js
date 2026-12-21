
/* AN-NUR MENGABDI — service worker: aset statis cache-dulu + segarkan di latar.
 * Permintaan ke Google Apps Script TIDAK pernah di-cache. Naikkan VERSI setiap rilis. */

var VERSI = 'an-nur-v1.0.2';

var ASET = [
  './',
  './index.html',
  './css/style.css',
  './js/config.js',
  './js/inti.js',
  './js/hal-umum.js',
  './js/hal-santri.js',
  './js/hal-staf.js',
  './js/hal-admin.js',
  './js/app.js',
  './manifest.json',
  './img/logo.png',
  './img/logo-lengkap.jpg',
  './img/icon-192.png',
  './img/icon-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VERSI).then(function (c) {
      return c.addAll(ASET);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (ks) {
      return Promise.all(
        ks.filter(function (k) {
          return k !== VERSI;
        }).map(function (k) {
          return caches.delete(k);
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);

  if (e.request.method !== 'GET' || u.origin !== location.origin) return;

  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then(function (r) {
          var c = r.clone();
          caches.open(VERSI).then(function (x) {
            x.put('./index.html', c);
          });
          return r;
        })
        .catch(function () {
          return caches.match('./index.html');
        })
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then(function (hit) {
      var jar = fetch(e.request)
        .then(function (r) {
          if (r.ok) {
            var c = r.clone();
            caches.open(VERSI).then(function (x) {
              x.put(e.request, c);
            });
          }
          return r;
        })
        .catch(function () {
          return hit;
        });

      return hit || jar;
    })
  );
});
