import { entries } from './games.js'
import { HubShell } from './packages/core-shell/index.js'

new HubShell(document.querySelector('#app'), entries)
