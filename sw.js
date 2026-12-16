const CACHE = 'central-adm-v2';
const ARQUIVOS = ['painel.html', 'manifest.webmanifest'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((chaves) => Promise.all(chaves.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then((resp) => {
      const copia = resp.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copia));
      return resp;
    }).catch(() => caches.match(e.request))
  );
});

// Push: chamado novo apita mesmo com o painel fechado.
self.addEventListener('push', (e) => {
  let dados = {};
  try { dados = e.data.json(); } catch (err) {}
  e.waitUntil(self.registration.showNotification(
    dados.titulo || '🚨 Novo pedido na Central do Socorro', {
      body: dados.corpo || 'Abra o painel e escolha a distribuidora.',
      icon: 'https://gestao-comercial-production-703cc80e.up.railway.app/api/central/icone/192.png',
      badge: 'https://gestao-comercial-production-703cc80e.up.railway.app/api/central/icone/192.png',
      vibrate: [300, 120, 300, 120, 500],
      requireInteraction: true,
      tag: 'novo-pedido'
    }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then((janelas) => {
    for (const janela of janelas) {
      if (janela.url.includes('painel') && 'focus' in janela) return janela.focus();
    }
    return clients.openWindow('painel.html');
  }));
});
