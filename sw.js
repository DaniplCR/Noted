/* NOTED · funciona sin internet.
   La página y sus íconos: primero la red (para tener siempre la última versión) y, si no hay conexión, la copia guardada.
   Tipografías: primero la copia guardada. Portadas y fotos de internet: se guardan las que ya viste, hasta 200.
   Cuando hay versión nueva, la app lo avisa con un botón «Actualizar». 
   Tus datos no pasan por acá: viven en el navegador (IndexedDB). */
const V = 'noted-v46010';
const SHELL = ['./', './NOTED_4_0_2.html', './manifest.webmanifest', './icons/icon-192-v4.png', './icons/icon-512-v4.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('noted-') && k !== V && k !== V + '-img').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function trim(cache, max) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  /* la app misma */
  if (url.origin === location.origin) {
    e.respondWith(
      /* siempre pregunta al servidor si hay algo nuevo (sin esto, el celular podía seguir mostrando la versión vieja un rato) */
      fetch(req.url, { cache: req.mode === 'navigate' || /\.(html|json|webmanifest)$/.test(url.pathname) ? 'no-store' : 'no-cache', credentials: 'same-origin' }).then(res => {
        if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(req, cp)); }
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('./NOTED_4_0_2.html') : Response.error())))
    );
    return;
  }

  /* tipografías */
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => {
      const cp = res.clone(); caches.open(V).then(c => c.put(req, cp)); return res;
    })));
    return;
  }

  /* portadas y fotos ya vistas */
  if (req.destination === 'image') {
    e.respondWith(caches.open(V + '-img').then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        /* las respuestas "opacas" ocupan mucho espacio contable y le quitarían lugar a tus datos: no se guardan */
        if (res.ok && res.type !== 'opaque') { c.put(req, res.clone()); trim(c, 200); }
        return res;
      } catch (err) { return hit || Response.error(); }
    }));
  }
});
