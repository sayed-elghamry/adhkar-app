// نسخة الآيفون/المتصفح: يحفظ ملفات التطبيق عشان يشتغل من غير إنترنت
const CACHE = 'adhkar-v19';
const CORE = ['./', './index.html', './i18n.js', './capacitor.js', './adhan.umd.min.js', './muezzin.js', './prayer.js', './ramadan.js', './extras.js', './quran.js',
  './quran/quran-text.js', './quran/data/hafs.json', './quran/data/UthmanicHafs-v-3.0.ttf',
  './salawat.mp3', './talbiyah.mp3', './istighfar.mp3', './hawqala.mp3', './morning.mp3', './evening.mp3',
  './fonts/amiri-arabic-400-normal.woff2', './fonts/amiri-arabic-700-normal.woff2', './fonts/amiri-latin-400-normal.woff2',
  './fonts/tajawal-arabic-400-normal.woff2', './fonts/tajawal-arabic-500-normal.woff2', './fonts/tajawal-arabic-700-normal.woff2',
  './fonts/tajawal-latin-400-normal.woff2', './fonts/tajawal-latin-700-normal.woff2',
  './manifest.webmanifest', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
// من الكاش فورًا، وتحديث في الخلفية لما يكون فيه نت
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || r.headers.has('range')) return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(r, { ignoreSearch: true }).then((hit) => {
    const net = fetch(r).then((res) => { if (res.ok && res.status === 200) c.put(r, res.clone()); return res; }).catch(() => hit);
    if (hit) { e.waitUntil(net.then(() => {}, () => {})); return hit; }
    return net;
  })));
});
