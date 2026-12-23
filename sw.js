// Garde le site dans le téléphone : la version en ligne d'abord, la copie si le réseau manque ou traîne.
const NOM = 'repertoire-v1', FICHIERS = ['./', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NOM).then(c => c.addAll(FICHIERS))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('repertoire-') && n !== NOM).map(n => caches.delete(n)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const cle = e.request.mode === 'navigate' ? './' : e.request;
  const reseau = fetch(e.request).then(async r => { if (r.ok) (await caches.open(NOM)).put(cle, r.clone()); return r; });
  e.waitUntil(reseau.catch(() => {}));
  const delai = new Promise(r => setTimeout(r, 3000)).then(() => caches.match(cle)).then(r => r || reseau);
  e.respondWith(Promise.race([reseau, delai]).catch(() => caches.match(cle)).then(r => r || Response.error()));
});
