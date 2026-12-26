self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // product photos never change under the same name: cache first
  if (url.pathname.includes('/storage/v1/object/public/products/')) {
    return e.respondWith(caches.open('fm-img').then(async (c) => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      const r = await fetch(e.request);
      if (r.ok || r.type === 'opaque') c.put(e.request, r.clone());
      return r;
    }));
  }
  if (url.origin !== location.origin) return;
  e.respondWith(caches.open('fm').then((c) =>
    fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => c.match(e.request))
  ));
});
