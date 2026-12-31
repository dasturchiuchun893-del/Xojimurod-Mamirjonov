"""sw.js ni qayta yaratadi (offline kesh ro'yxati). Ishlatish: python3 tools/mksw.py 2.4"""
import glob, os, sys
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
ver = sys.argv[1] if len(sys.argv) > 1 else '1'
files = ['./', 'index.html', 'manifest.json'] + sorted(glob.glob('styles/*') + glob.glob('src/*.js') + glob.glob('assets/*.js') + glob.glob('assets/icons/*.png') + glob.glob('assets/sounds/*') + glob.glob('assets/textures/*'))
files = [f for f in files if os.path.isfile(f) or f == './']
open('sw.js', 'w').write(f"""/* CRIME CITY service worker — offline o'ynash uchun. tools/mksw.py yaratadi */
const CACHE = 'crime-city-v{ver}';
const FILES = {files!r};
self.addEventListener('install', e => {{ e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(new Request(f, {{ cache: 'reload' }})).catch(() => 0)))).then(() => self.skipWaiting())); }});
self.addEventListener('activate', e => {{ e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); }});
self.addEventListener('fetch', e => {{
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, {{ ignoreSearch: true }}).then(hit => hit || fetch(e.request).then(r => {{ if (r.ok && new URL(e.request.url).origin === location.origin) {{ const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }} return r; }}).catch(() => caches.match('index.html'))));
}});
""")
print(len(files), 'fayl')
