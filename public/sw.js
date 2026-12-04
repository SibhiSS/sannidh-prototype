// Sannidh service worker: keeps the app opening when the phone has no signal.
// Pages: network first, cached copy if offline, /offline as the last resort.
// Static files and images: served from cache, refreshed in the background.
// Bump VERSION to drop old caches after a deploy that changes this file.
const VERSION = 'v9'
const PAGES = `sannidh-pages-${VERSION}`
const ASSETS = `sannidh-assets-${VERSION}`
const PRECACHE = ['/', '/offline', '/groceries', '/ride', '/orders', '/profile', '/confirm', '/done', '/book/cleaning', '/book/laundry', '/book/ac', '/book/pest', '/book/health', '/icons/icon-192.png', '/images/brand/wordmark.webp', '/images/brand/wordmark-mark.webp', '/images/brand/wordmark-text.webp', '/images/brand/mark.webp']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(PAGES).then((cache) =>
      // One failed page must not stop the worker from installing.
      Promise.all(PRECACHE.map((url) => cache.add(url).catch(() => undefined))),
    ),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('sannidh-') && k !== PAGES && k !== ASSETS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

const isAsset = (url) =>
  url.pathname.startsWith('/_next/static/') ||
  url.pathname.startsWith('/_next/image') ||
  url.pathname.startsWith('/images/') ||
  url.pathname.startsWith('/assets/') ||
  url.pathname.startsWith('/icons/')

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone()
            caches.open(PAGES).then((c) => c.put(url.pathname, copy))
          }
          return res
        })
        .catch(async () => (await caches.match(url.pathname, { cacheName: PAGES })) || (await caches.match('/offline')) || Response.error()),
    )
    return
  }

  if (isAsset(url)) {
    event.respondWith(
      caches.open(ASSETS).then(async (cache) => {
        const hit = await cache.match(req)
        const fresh = fetch(req)
          .then((res) => {
            if (res.ok) cache.put(req, res.clone())
            return res
          })
          .catch(() => hit || Response.error())
        return hit || fresh
      }),
    )
  }
  // Everything else (router data requests) goes to the network as normal.
})
