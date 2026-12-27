// VietDisa Space — Safe App-Shell Service Worker
// STRICT SECURITY POLICY:
// - Cache ONLY static app shell assets (HTML shell, local CSS/JS/icons).
// - NEVER cache Supabase API (/rest/v1, /auth/v1, /functions/v1, /storage/v1),
//   private submissions, QR payloads, checkout/order endpoints, or video playback.

const CACHE_NAME = 'vietdisa-shell-v1';
const STATIC_SHELL = [
  '/',
  '/manifest.webmanifest',
  '/icons/icon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

const NEVER_CACHE_PATTERNS = [
  /\/rest\/v1/i,
  /\/auth\/v1/i,
  /\/functions\/v1/i,
  /\/storage\/v1/i,
  /\/thanh-toan/i,
  /\/hoc-vien/i,
  /\/quan-tri/i,
  /payos\.vn/i,
  /\.m3u8$/i,
  /\.mp4$/i,
  /\.m4a$/i,
  /\.mp3$/i,
  /\.wav$/i,
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

function shouldBypassCache(url, request) {
  if (request.method !== 'GET') return true;
  if (request.headers.get('authorization')) return true;
  if (url.origin !== self.location.origin) return true;
  return NEVER_CACHE_PATTERNS.some((pattern) => pattern.test(url.pathname + url.search));
}

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (shouldBypassCache(url, event.request)) {
    return;
  }

  // Only handle public static assets (scripts, styles, images, icons) and navigation fallback
  const isStaticAsset = /\.(js|css|svg|png|jpg|jpeg|webp|woff2?)$/i.test(url.pathname);
  if (isStaticAsset) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((response) => {
          if (response.ok && response.type === 'basic') {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        });
      })
    );
    return;
  }

  // Navigation requests for public pages: network-first, fallback to cached shell
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('/'))
    );
  }
});
