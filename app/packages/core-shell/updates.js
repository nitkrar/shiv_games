const checkEvery = 30 * 60 * 1000

// Keeps the installed app on the latest build. A new build downloads in the background
// and only takes over when isIdle() says no game is in progress.
export class AppUpdates {
  constructor({ isIdle, serviceWorker = globalThis.navigator?.serviceWorker, cacheStorage = globalThis.caches, reload = () => location.reload(), online = () => globalThis.navigator?.onLine !== false }) {
    this.isIdle = isIdle
    this.serviceWorker = serviceWorker
    this.cacheStorage = cacheStorage
    this.reload = reload
    this.online = online
  }

  async start({ url = './sw.js', enabled = true } = {}) {
    if (!enabled || !this.serviceWorker) return
    // updateViaCache: 'none' makes every update check fetch sw.js from the server, never the HTTP cache.
    this.registration = await this.serviceWorker.register(url, { updateViaCache: 'none' })
    this.serviceWorker.addEventListener('controllerchange', () => {
      // The first install also changes controller; only reload when a new build was activated on purpose.
      if (this.applying && !this.reloaded) {
        this.reloaded = true
        this.reload()
      }
    })
    this.registration.addEventListener('updatefound', () => this.track(this.registration.installing))
    if (this.registration.installing) this.track(this.registration.installing)
    if (this.ready) this.applyWhenIdle()
  }

  track(worker) {
    worker?.addEventListener('statechange', () => {
      if (worker.state === 'installed' && this.ready) this.applyWhenIdle()
    })
  }

  get ready() {
    return Boolean(this.registration?.waiting && this.serviceWorker?.controller)
  }

  // Offline or unreachable servers are ignored; the installed build keeps running.
  check() {
    if (!this.online()) return Promise.resolve()
    return this.registration?.update().catch(() => {})
  }

  watch({ signal, document: doc = globalThis.document, window: win = globalThis.window } = {}) {
    doc?.addEventListener('visibilitychange', () => {
      if (!doc.hidden) this.check()
    }, { signal })
    win?.addEventListener('online', () => this.check(), { signal })
    const timer = setInterval(() => this.check(), checkEvery)
    signal?.addEventListener('abort', () => clearInterval(timer), { once: true })
  }

  applyWhenIdle() {
    this.pending = true
    this.idle()
  }

  // Called by the shell whenever play reaches a safe point (the hub with no dialog open).
  idle() {
    if (this.pending && this.ready && this.isIdle()) this.apply()
  }

  apply() {
    this.pending = false
    this.applying = true
    this.registration.waiting.postMessage('activate')
  }

  // Explicit check from Controls: download now and switch over as soon as it is installed.
  async checkNow() {
    if (!this.registration) return 'unavailable'
    if (!this.online()) return 'offline'
    try {
      await this.registration.update()
    } catch {
      return 'offline'
    }
    const worker = this.registration.installing ?? this.registration.waiting
    if (!worker) return 'current'
    if (worker.state !== 'installed') {
      await new Promise((resolve) => worker.addEventListener('statechange', () => {
        if (['installed', 'redundant'].includes(worker.state)) resolve()
      }))
    }
    if (!this.ready) return 'failed'
    this.apply()
    return 'updating'
  }

  // Force refresh from Controls: drop every cached file and reload from the server.
  // Fetching sw.js first proves the server is reachable, so an offline tablet never loses its copy.
  async forceRefresh() {
    if (!this.online()) return 'offline'
    if (this.registration) {
      try {
        await this.registration.update()
      } catch {
        return 'offline'
      }
    }
    for (const registration of await this.serviceWorker?.getRegistrations() ?? []) await registration.unregister()
    for (const key of await this.cacheStorage?.keys() ?? []) if (key.startsWith('little-playroom-')) await this.cacheStorage.delete(key)
    this.reload()
    return 'refreshing'
  }
}
