// Immer zuerst das Neueste aus dem Netz. Ohne Internet gilt der letzte Stand.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const k = u.origin + u.pathname;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open('justcart').then(s => s.put(k, c))); } return r; }).catch(async () => (await caches.match(k)) || Response.error()));
});
