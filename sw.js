// Mindspace hors ligne : la page et ses icônes sont gardées ; chaque ouverture va aussi chercher la dernière version, pour la fois suivante.
const CACHE = 'mindspace-1', COQUILLE = ['./', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png', 'icone-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(COQUILLE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin && !/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return;
  const cle = e.request.mode === 'navigate' ? './' : e.request; // la page, quelle que soit l'adresse exacte
  const frais = fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') caches.open(CACHE).then(c => c.put(cle, r.clone())); return r; });
  e.waitUntil(frais.then(() => {}, () => {}));
  e.respondWith(caches.match(cle, { ignoreSearch: true }).then(garde => garde || frais));
});
