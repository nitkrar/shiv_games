// The build replaces these with the app version and build id, and a map of every file to
// the first 16 hex digits of its SHA-256.
const VERSION = '__VERSION__'
const FILES = __FILES__
const PREFIX = 'little-playroom-'
const CACHE = `${PREFIX}${VERSION}`
const LISTING = './__files.json'

async function fingerprint(bytes) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  return [...digest].map((byte) => byte.toString(16).padStart(2, '0')).join('').slice(0, 16)
}

// Files from earlier builds, keyed by URL and fingerprint, so unchanged files are copied
// instead of downloaded again.
async function earlierCopies() {
  const copies = new Map()
  for (const key of await caches.keys()) {
    if (!key.startsWith(PREFIX) || key === CACHE) continue
    const cache = await caches.open(key)
    const listing = await cache.match(LISTING)
    if (!listing) continue
    for (const [url, hash] of Object.entries(await listing.json())) copies.set(`${url} ${hash}`, cache)
  }
  return copies
}

// Every downloaded file must match this build's fingerprint, so a stale or half-deployed
// server can't leave a mixed copy. Any failure drops the new cache and keeps the current build.
async function install() {
  const cache = await caches.open(CACHE)
  try {
    const copies = await earlierCopies()
    const queue = Object.entries(FILES)
    const work = async () => {
      for (let entry = queue.shift(); entry; entry = queue.shift()) {
        const [url, hash] = entry
        const kept = await copies.get(`${url} ${hash}`)?.match(url)
        if (kept) {
          await cache.put(url, kept)
          continue
        }
        const response = await fetch(new Request(url, { cache: 'reload' }))
        if (!response.ok) throw new Error(`${url}: ${response.status}`)
        const bytes = await response.arrayBuffer()
        if (await fingerprint(bytes) !== hash) throw new Error(`${url} does not match build ${VERSION}`)
        await cache.put(url, new Response(bytes, { headers: { 'Content-Type': response.headers.get('Content-Type') ?? '' } }))
      }
    }
    await Promise.all(Array.from({ length: 6 }, work))
    await cache.put(LISTING, new Response(JSON.stringify(FILES), { headers: { 'Content-Type': 'application/json' } }))
  } catch (error) {
    await caches.delete(CACHE)
    throw error
  }
}

self.addEventListener('install', (event) => event.waitUntil(install()))

// A new build waits until the page says play is at a safe point.
self.addEventListener('message', (event) => {
  if (event.data === 'activate') self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE).map((key) => caches.delete(key))))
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
