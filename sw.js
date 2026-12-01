// Каждая версия игры кэшируется целиком. Новый worker ждёт закрытия старых вкладок.
const CACHE = 'wof-cf7d49e9';
const FILES = ['./index.html', './art/runtime/house_art_data.js?v=cf7d49e9', './art/runtime/char_art_data.js?v=cf7d49e9', './art/runtime/environment_art_data.js?v=cf7d49e9', './art/bell/bridge.webp?v=cf7d49e9', './art/bell/burst.webp?v=cf7d49e9', './art/bell/courier.webp?v=cf7d49e9', './art/bell/engineer.webp?v=cf7d49e9', './art/bell/forge.webp?v=cf7d49e9', './art/bell/hook.webp?v=cf7d49e9', './art/bell/lunge.webp?v=cf7d49e9', './art/bell/parry.webp?v=cf7d49e9', './art/bell/ringer.webp?v=cf7d49e9', './art/bell/scout.webp?v=cf7d49e9', './art/bell/sentinel.webp?v=cf7d49e9', './art/bell/sluice.webp?v=cf7d49e9', './art/bell/tower.webp?v=cf7d49e9'];
const INDEX = new URL('./index.html', self.registration.scope).href;
const ROOT = self.registration.scope;
const ASSETS = new Set(FILES.slice(1).map((file) => new URL(file, ROOT).href));

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) =>
    cache.addAll(FILES.map((file) => new Request(new URL(file, ROOT), { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key.startsWith('wof-') && key !== CACHE)
      .map((key) => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const isGame = request.mode === 'navigate' && (url.origin + url.pathname === ROOT || url.origin + url.pathname === INDEX);
  if (!isGame && !ASSETS.has(url.href)) return;
  // Параметры адреса игры остаются доступны странице, в том числе в офлайне.
  event.respondWith(caches.open(CACHE).then(async (cache) =>
    (await cache.match(isGame ? INDEX : request)) || fetch(request)));
});
