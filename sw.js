/* CRIME CITY service worker — offline o'ynash uchun. tools/mksw.py yaratadi */
const CACHE = 'crime-city-v2.4';
const FILES = ['./', 'index.html', 'manifest.json', 'assets/icons/icon-180.png', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png', 'assets/models.js', 'assets/models2.js', 'assets/models3.js', 'assets/sounds/README.txt', 'assets/textures/README.txt', 'src/audio.js', 'src/birds.js', 'src/chars.js', 'src/coast.js', 'src/craft.js', 'src/data.js', 'src/economy.js', 'src/interiors.js', 'src/jobs.js', 'src/life.js', 'src/main.js', 'src/missions.js', 'src/net.js', 'src/npc.js', 'src/pay.js', 'src/pc.js', 'src/people.js', 'src/player.js', 'src/police.js', 'src/rules.js', 'src/save.js', 'src/social.js', 'src/touch.js', 'src/ui.js', 'src/vehicle.js', 'src/wild.js', 'src/world.js', 'styles/style.css'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(new Request(f, { cache: 'reload' })).catch(() => 0)))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => { if (r.ok && new URL(e.request.url).origin === location.origin) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; }).catch(() => caches.match('index.html'))));
});
