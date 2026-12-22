const CACHE_NAME = 'misi-antariksa-pwa-v13';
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
  './js/init.js',
  './styles.css',
  './fonts/fredoka-latin.woff2',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon.svg',
  './audio/syl/a.mp3',
  './audio/syl/ba.mp3',
  './audio/syl/be.mp3',
  './audio/syl/bi.mp3',
  './audio/syl/bo.mp3',
  './audio/syl/bu.mp3',
  './audio/syl/da.mp3',
  './audio/syl/du.mp3',
  './audio/syl/ju.mp3',
  './audio/syl/ka.mp3',
  './audio/syl/ki.mp3',
  './audio/syl/ku.mp3',
  './audio/syl/la.mp3',
  './audio/syl/li.mp3',
  './audio/syl/lu.mp3',
  './audio/syl/ma.mp3',
  './audio/syl/mi.mp3',
  './audio/syl/mu.mp3',
  './audio/syl/pa.mp3',
  './audio/syl/pi.mp3',
  './audio/syl/pu.mp3',
  './audio/syl/ra.mp3',
  './audio/syl/ri.mp3',
  './audio/syl/ro.mp3',
  './audio/syl/ru.mp3',
  './audio/syl/sa.mp3',
  './audio/syl/si.mp3',
  './audio/syl/su.mp3',
  './audio/syl/ta.mp3',
  './audio/syl/te.mp3',
  './audio/syl/ti.mp3',
  './audio/syl/to.mp3',
  './audio/syl/tu.mp3'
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
  event.respondWith(
    caches.match(event.request).then(cached => {
      const networkFetch = fetch(event.request)
        .then(res => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
