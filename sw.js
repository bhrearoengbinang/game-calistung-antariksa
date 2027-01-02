const CACHE_NAME = 'misi-antariksa-pwa-v116';
const ASSETS = [
  './',
  './index.html',
  './js/core.js',
  './js/peta.js',
  './js/tulis.js',
  './js/warnai.js',
  './js/meteor.js',
  './js/hitung.js',
  './js/galaksi.js',
  './js/garasi.js',
  './js/mini.js',
  './js/jelajah.js',
  './js/init.js',
  './js/auth-sync.js',
  './styles.css',
  './fonts/fredoka-latin.woff2',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon.svg',
  './audio/num/1.mp3',
  './audio/num/2.mp3',
  './audio/num/3.mp3',
  './audio/num/4.mp3',
  './audio/num/5.mp3',
  './audio/num/6.mp3',
  './audio/num/7.mp3',
  './audio/num/8.mp3',
  './audio/num/9.mp3',
  './audio/num/10.mp3',
  './audio/sfx/pop.mp3',
  './audio/sfx/paint.mp3',
  './audio/sfx/strokeDone.mp3',
  './audio/sfx/softNo.mp3',
  './audio/sfx/laser.mp3',
  './audio/sfx/chest.mp3',
  './audio/sfx/launch.mp3',
  './audio/sfx/success.mp3',
  './audio/sfx/sparkle.mp3',
  './audio/fx/waktu_habis.mp3',
  './audio/fx/jelajah_temu.mp3',
  './audio/fx/jelajah_rahasia.mp3',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const isCode = event.request.mode === 'navigate' || /\.(html|js|css)(\?|$)/.test(event.request.url);
  if (isCode) {
    event.respondWith(
      fetch(event.request)
        .then(res => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => caches.match(event.request).then(cached => cached || new Response('Offline', { status: 503 })))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request).then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
      }
      return res;
    }).catch(() => new Response('', { status: 503 })))
  );
});
