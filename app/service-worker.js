// The build replaces these with the app version, a hash of the build's files, and the file list.
const VERSION = '__VERSION__'
const FILES = __FILES__
const CACHE = `little-playroom-${VERSION}`

// Each build caches into its own cache. Requests use cache: 'reload' so files come from the
// server, not the HTTP cache. If any file fails, the install fails and the current build stays.
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' })))))
})

// A new build waits until the page says play is at a safe point.
self.addEventListener('message', (event) => {
  if (event.data === 'activate') self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key.startsWith('little-playroom-') && key !== CACHE).map((key) => caches.delete(key))))
    .then(() => self.clients.claim()))
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return
  event.respondWith(caches.open(CACHE).then(async (cache) => {
    const cached = await cache.match(request, { ignoreSearch: true }) ?? (request.mode === 'navigate' ? await cache.match('./') : undefined)
    return cached ?? fetch(request)
  }))
})
