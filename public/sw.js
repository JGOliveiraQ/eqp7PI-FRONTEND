const CACHE_NAME = 'saude-recife-v4';
const APP_SHELL = ['/', '/index.html', '/manifest.webmanifest', '/logocompacta.png', '/logo-saude-recife.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: 'Saúde Recife', body: event.data ? event.data.text() : '' };
  }

  const title = data.title || 'Saúde Recife';
  const options = {
    body: data.body || '',
    icon: '/logocompacta.png',
    badge: '/logocompacta.png',
    tag: data.tag,
    data: data.data || {},
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url || '/notificacoes';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          client.navigate(url);
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});
const deveIgnorarCache = (request) => {
  const url = new URL(request.url);
  return url.origin !== self.location.origin || url.pathname.startsWith('/api/');
};

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Nunca guarda respostas da API: são dados privados e precisam vir sempre da rede.
  if (request.method !== 'GET' || deveIgnorarCache(request)) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match('/index.html').then((cached) => cached || Response.error()))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      const networkResponse = fetch(request)
        .then((response) => {
          if (response.ok) {
            const responseClone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
          }
          return response;
        })
        .catch(() => cachedResponse || Response.error());

      return cachedResponse || networkResponse;
    })
  );
});
