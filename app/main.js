import { entries } from './games.js'
import { HubShell } from './packages/core-shell/index.js'
import { AppUpdates, resetAppCache } from './packages/core-shell/updates.js'
import { build, version } from './version.js'

const params = new URLSearchParams(location.search)
if (params.has('reset-cache')) {
  await resetAppCache().catch(() => {})
  location.replace(location.pathname)
} else {
  let shell
  const updates = new AppUpdates({ isIdle: () => shell?.isIdle() ?? true })
  shell = new HubShell(document.querySelector('#app'), entries, { about: { version, build }, updates })
  // Offline caching needs HTTPS. It is skipped on this machine's own dev server so rebuilds show up on reload.
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
  updates.start({ enabled: window.isSecureContext && !local }).then(() => updates.watch(), () => {})
}
