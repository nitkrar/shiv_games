import { entries } from './games.js'
import { HubShell } from './packages/core-shell/index.js'

new HubShell(document.querySelector('#app'), entries)

// Offline caching needs HTTPS. It is skipped on this machine's own dev server so rebuilds show up on reload.
const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
if ('serviceWorker' in navigator && window.isSecureContext && !local) navigator.serviceWorker.register('./sw.js').catch(() => {})
