// Erst das Netz (damit Änderungen ankommen), offline aus dem Speicher.
// Die Aufnahmen sind groß und tragen eine Versionsnummer: die kommen immer zuerst aus dem Speicher.
const SPEICHER = 'hose-1';
const GROSS = Array.from({ length: 10 }, (_, i) => `stimme/${i + 1}.js?v=1`);
const DATEIEN = ['./', 'index.html', 'stil.css', 'schnitt.js', 'werkbank.js', 'hose3d.js', 'inhalte.js', 'szenen.js', 'szenen2.js', 'klang.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png', ...GROSS];
self.addEventListener('install', (e) => e.waitUntil(caches.open(SPEICHER).then((c) => c.addAll(DATEIEN.map((d) => new Request(d, { cache: GROSS.includes(d) ? 'default' : 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('hose-') && k !== SPEICHER).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(SPEICHER); if (GROSS.some((d) => e.request.url.endsWith('/' + d))) { const da = await c.match(e.request); if (da) return da; }
    const stopp = new AbortController(), uhr = setTimeout(() => stopp.abort(), 4000);
    try { const antwort = await fetch(e.request, { signal: stopp.signal }); clearTimeout(uhr); if (antwort.ok) e.waitUntil(c.put(e.request, antwort.clone()).catch(() => {})); return antwort; }
    catch { return (await c.match(e.request)) || (await c.match(e.request, { ignoreSearch: true })) || Response.error(); }
  })());
});
