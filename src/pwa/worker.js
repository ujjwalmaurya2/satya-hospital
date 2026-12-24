/* global self, caches */
const shell = '__SATYA_CACHE__';
const assets = shell + '-images';
const precache = /* SATYA_PRECACHE */ [];
const publicPages = new Set(/* SATYA_PUBLIC_PATHS */ []);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(shell);
    for (let offset = 0; offset < precache.length; offset += 6) {
      const batch = precache.slice(offset, offset + 6).map(url =>
        new Request(url, { cache: url.startsWith('/assets/') ? 'default' : 'reload' }));
      await cache.addAll(batch);
    }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    const previous = names.filter(name => name.startsWith('satya-shell-') && !name.endsWith('-images') && name !== shell).at(-1);
    await Promise.all(names.filter(name =>
      name.startsWith('satya-static-') ||
      (name.startsWith('satya-shell-') && ![shell, assets, previous].includes(name)),
    ).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'SATYA_APPLY_UPDATE') event.waitUntil(self.skipWaiting());
});

async function navigation(request, url) {
  try {
    return await fetch(request);
  } catch {
    const cache = await caches.open(shell);
    const path = url.pathname.replace(/\/$/, '') || '/';
    const page = !url.search && publicPages.has(path) ? '/index.html' : '/offline.html';
    return (await cache.match(page)) ?? Response.error();
  }
}

async function publicImage(request) {
  const cache = await caches.open(assets);
  try {
    const response = await fetch(request);
    if (response.ok && !response.redirected && response.headers.get('content-type')?.startsWith('image/')) {
      try {
        await cache.put(request, response.clone());
        const keys = await cache.keys();
        if (keys.length > 80) await cache.delete(keys[0]);
      } catch { /* Quota must not hide an image that was fetched successfully. */ }
    }
    return response;
  } catch {
    return (await cache.match(request)) ?? Response.error();
  }
}

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(navigation(request, url));
    return;
  }
  if (url.search || request.headers.has('Authorization') || request.headers.has('Range')) return;
  // Only build-generated paths and explicitly public photographs enter Cache Storage.
  if (precache.includes(url.pathname) || /^\/assets\/[\w.-]+-[\w-]{8,}\.(?:js|css|woff2)$/.test(url.pathname)) {
    event.respondWith((async () => {
      const current = await caches.open(shell);
      // Vite's response can vary by Origin. These build paths always serve the
      // same public bytes, including in module requests with crossorigin.
      const cached = await current.match(url.pathname, { ignoreVary: true });
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok) return response;
      } catch { /* An open tab may still reference the previous build. */ }
      const old = (await caches.keys()).filter(key => key.startsWith('satya-shell-') && key !== shell && !key.endsWith('-images'));
      for (const key of old) {
        const found = await (await caches.open(key)).match(url.pathname, { ignoreVary: true });
        if (found) return found;
      }
      return Response.error();
    })());
  } else if (request.destination === 'image' && /^\/images\/[\w./-]+\.(?:webp|png|jpe?g|avif)$/i.test(url.pathname)) {
    event.respondWith(publicImage(request));
  }
});

function safePath(input) {
  if (typeof input !== 'string') return '/patient/notifications';
  const trimmed = input.trim();
  if (!/^\/(?!\/)[^\r\n]*$/.test(trimmed)) return '/patient/notifications';
  return trimmed;
}

self.addEventListener('push', event => {
  let data;
  try { data = event.data?.json(); } catch { return; }
  if (!data || typeof data.id !== 'string') return;
  // Sensitive personal clinical notices stay masked on lock screens; public hospital announcements show their title & body.
  const sensitive = data.sensitive === true;
  const customTitle = !sensitive && typeof data.title === 'string' ? data.title.trim().slice(0, 80) : '';
  const customBody = !sensitive && typeof data.body === 'string' ? data.body.trim().slice(0, 300) : '';
  const title = customTitle || 'Satya Hospital';
  const body = customBody || 'A new update is available in your patient portal.';
  const path = safePath(data.path);
  event.waitUntil(self.registration.showNotification(title, {
    body,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag: 'satya-' + data.id,
    data: { path },
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const path = safePath(event.notification.data?.path);
    const url = new URL(path, self.location.origin).href;
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const existing = clients.find(client => client.url === url);
    if (existing) { await existing.focus(); return; }
    // Reuse a patient window without interrupting public bookings or staff work.
    if (path.startsWith('/patient/')) {
      const patient = clients.find(client => {
        const current = new URL(client.url);
        return current.origin === self.location.origin && current.pathname.startsWith('/patient/') &&
          current.pathname !== '/patient/login';
      });
      if (patient) {
        const opened = await patient.navigate(url).catch(() => null);
        if (opened) { await opened.focus(); return; }
      }
    }
    await self.clients.openWindow(url);
  })());
});
