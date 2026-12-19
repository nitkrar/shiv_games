import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { test } from 'node:test'
import { ProfileStore } from '../app/packages/core-profile/index.js'
import { registerGames } from '../app/packages/core-shell/registry.js'
import { TelemetryRecorder } from '../app/packages/core-telemetry/index.js'

const path = new URL('../app/games/', import.meta.url)
const dirs = (await readdir(path, { withFileTypes: true })).filter((entry) => entry.isDirectory())
const games = await Promise.all(dirs.map(async ({ name }) => {
  const manifest = JSON.parse(await readFile(new URL(`${name}/manifest.json`, path), 'utf8'))
  const { game, card } = await import(new URL(`${name}/index.js`, path))
  return { manifest, game, card }
}))

test('registered activities fill unique slots and expose their full lifecycle', () => {
  const registered = registerGames(games)
  assert.equal(registered.length, dirs.length)
  assert.throws(() => registerGames([...games, {
    ...games[0], manifest: { ...games[0].manifest, id: 'duplicate-slot' },
  }]), /duplicate slot/)
  assert.throws(() => registerGames([{ ...games[0], game: { mount() {} } }]), /incomplete lifecycle/)
})

function mockLocalStorage(t) {
  const store = new Map()
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
  } })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  })
}

test('profile validation keeps supported preferences after reloading', (t) => {
  mockLocalStorage(t)
  const first = new ProfileStore()
  first.update({ launch_mode: 'dwell_300ms', volume: 2, palette: 'unrecognized', snackFoods: ['Banana', 'Banana', 'Other'] })
  const next = new ProfileStore().value
  assert.equal(next.launch_mode, 'dwell_300ms')
  assert.equal(next.volume, 1)
  assert.equal(next.palette, 'game_default')
  assert.deepEqual(next.snackFoods, ['Banana'])
})

test('telemetry records accepted input zones and excludes paused time', (t) => {
  mockLocalStorage(t)
  let now = 0
  t.mock.method(performance, 'now', () => now)
  const recorder = new TelemetryRecorder()
  recorder.save = () => {}
  recorder.start('test-game', { palette: 'daylight' })
  const bounds = { left: 50, top: 50, width: 100, height: 100 }
  now = 1000
  recorder.record({ clientX: 130, clientY: 120 }, bounds)
  now = 2000
  recorder.pause()
  now = 10000
  recorder.record({ clientX: 70, clientY: 60 }, bounds)
  recorder.resume()
  now = 11000
  recorder.finish()
  const item = recorder.summaries.at(-1)
  assert.equal(item.time_on_task_ms, 3000)
  assert.deepEqual(item.input_heatmap_zones, [0, 0, 0, 1])
  assert.equal(item.active_sensory_preset.palette, 'daylight')
})

test('asset catalog stays readable by the generator scripts', async () => {
  const source = await readFile(new URL('../app/packages/core-assets/catalog.js', import.meta.url), 'utf8')
  const { catalog } = await import('../app/packages/core-assets/catalog.js')
  assert.deepEqual(JSON.parse(source.split('=').slice(1).join('=')), catalog)
})
