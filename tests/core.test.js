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

function seeded(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

test('find-it rounds show one named target among distinct choices', async () => {
  const { catalog } = await import('../app/packages/core-assets/index.js')
  const { categories, makeRound } = await import('../app/games/find-it/round.js')
  for (const category of categories) {
    for (const count of [2, 4]) {
      let previous
      for (let seed = 1; seed <= 40; seed++) {
        const round = makeRound({ category, count, previous, random: seeded(seed) })
        const ids = round.choices.map((item) => item.id)
        assert.equal(round.choices.length, count)
        assert.equal(new Set(ids).size, count)
        assert.equal(ids.filter((id) => id === round.target.id).length, 1)
        assert.notEqual(round.target.id, previous)
        for (const part of ['animal', 'color', 'shape']) {
          if (round.target[part]) assert.match(round.prompt, new RegExp(`\\b${round.target[part].label.toLowerCase()}\\b`))
        }
        const named = [...catalog.animals, ...catalog.colors, ...catalog.shapes].filter(({ label }) => new RegExp(`\\b${label.toLowerCase()}\\b`).test(round.prompt))
        const matching = round.choices.filter((item) => named.every((entry) => [item.animal, item.color, item.shape].includes(entry)))
        assert.deepEqual(matching, [round.target], `${category}: only the target matches "${round.prompt}"`)
        previous = round.target.id
      }
    }
  }
})

test('profile keeps an earlier barn picture choice and rejects unsupported touch settings', (t) => {
  mockLocalStorage(t)
  localStorage.setItem('little-playroom.profile.v1', JSON.stringify({ barnArt: 'photos', repeatGuard: 750, launch_mode: 'dwell_1000ms', scanning: 'fast' }))
  const value = new ProfileStore().value
  assert.equal(value.animalArt, 'photos')
  assert.equal(value.repeatGuard, 0)
  assert.equal(value.launch_mode, 'dwell_1000ms')
  assert.equal(value.scanning, 'off')
})

test('round dealer repeats the last set only when asked', async () => {
  const { createRoundDealer } = await import('../app/packages/core-shell/round.js')
  const deal = createRoundDealer(['a', 'b', 'c', 'd', 'e'])
  const first = deal()
  assert.deepEqual(deal(true), first)
  for (let i = 0; i < 20; i++) {
    const previous = deal(true)
    const next = deal()
    assert.ok(next.some((item) => !previous.includes(item)))
  }
})

test('every spoken line has a bundled Playful clip', async () => {
  const { access } = await import('node:fs/promises')
  const { catalog, voiceClip } = await import('../app/packages/core-assets/index.js')
  const { categories, makeRound, promptFor } = await import('../app/games/find-it/round.js')
  const lines = [
    ...games.map(({ manifest }) => manifest.title),
    ...catalog.animals.map(({ label }) => `Hello, ${label.toLowerCase()}!`),
    ...catalog.instruments.map(({ label }) => label),
    catalog.phrases.found,
  ]
  for (const category of categories) {
    const seen = new Set()
    for (let seed = 1; seen.size < 200 && seed < 4000; seed++) {
      for (const item of makeRound({ category, count: 4, random: seeded(seed) }).choices) seen.add(promptFor(category, item))
    }
    lines.push(...seen)
  }
  for (const line of lines) {
    const clip = voiceClip(line)
    assert.ok(clip, `no clip for "${line}"`)
    await access(new URL(clip))
  }
})

test('build lists every built file for offline caching under a content-derived version', async (t) => {
  const { execFile } = await import('node:child_process')
  const { mkdtemp, rm } = await import('node:fs/promises')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')
  const { ENABLED_GAMES, ...env } = process.env
  const script = new URL('../scripts/build.mjs', import.meta.url).pathname
  const run = (dir) => new Promise((resolve, reject) => execFile(process.execPath, [script], { env: { ...env, BUILD_DIR: dir } }, (error) => error ? reject(error) : resolve()))
  const temp = await mkdtemp(join(tmpdir(), 'playroom-build-'))
  t.after(() => rm(temp, { recursive: true, force: true }))
  const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
  const read = async (dir) => {
    const worker = await readFile(join(dir, 'sw.js'), 'utf8')
    return {
      cacheVersion: JSON.parse(worker.match(/const VERSION = (.+)/)[1]),
      files: JSON.parse(worker.match(/const FILES = (.+)/)[1]),
      versionModule: await readFile(join(dir, 'app/version.js'), 'utf8'),
    }
  }
  await run(join(temp, 'a'))
  await run(join(temp, 'b'))
  const first = await read(join(temp, 'a'))
  const second = await read(join(temp, 'b'))
  const build = first.versionModule.match(/build = "(.+)"/)[1]
  assert.equal(first.cacheVersion, `${version}-${build}`)
  assert.match(first.versionModule, new RegExp(`version = "${version.replaceAll('.', '\\.')}"`))
  assert.equal(second.cacheVersion, first.cacheVersion)
  const onDisk = (await readdir(join(temp, 'a'), { recursive: true, withFileTypes: true }))
    .filter((item) => item.isFile() && !item.name.endsWith('.txt') && item.name !== 'sw.js')
    .map((item) => './' + join(item.parentPath, item.name).slice(join(temp, 'a').length + 1).split('\\').join('/'))
  assert.deepEqual([...first.files].filter((file) => file !== './').sort(), onDisk.sort())
})

function fakeServiceWorker({ controller = null, waiting = null, installing = null, update } = {}) {
  const container = new EventTarget()
  const registration = new EventTarget()
  Object.assign(registration, { waiting, installing, update: update ?? (async () => {}) })
  Object.assign(container, { controller, register: async () => registration })
  return { container, registration }
}

function fakeWorker(state) {
  const worker = new EventTarget()
  worker.state = state
  worker.messages = []
  worker.postMessage = (message) => worker.messages.push(message)
  worker.become = (next) => { worker.state = next; worker.dispatchEvent(new Event('statechange')) }
  return worker
}

test('a downloaded build waits for an idle moment, then reloads once', async () => {
  const { AppUpdates } = await import('../app/packages/core-shell/updates.js')
  const waiting = fakeWorker('installed')
  const { container } = fakeServiceWorker({ controller: {}, waiting })
  let idle = false
  let reloads = 0
  const updates = new AppUpdates({ isIdle: () => idle, serviceWorker: container, reload: () => reloads++ })
  await updates.start()
  assert.deepEqual(waiting.messages, [], 'never switches builds mid-game')
  idle = true
  updates.idle()
  assert.deepEqual(waiting.messages, ['activate'])
  container.dispatchEvent(new Event('controllerchange'))
  container.dispatchEvent(new Event('controllerchange'))
  assert.equal(reloads, 1)
})

test('the first install does not reload the page', async () => {
  const { AppUpdates } = await import('../app/packages/core-shell/updates.js')
  const installing = fakeWorker('installing')
  const { container, registration } = fakeServiceWorker({ installing })
  let reloads = 0
  const updates = new AppUpdates({ isIdle: () => true, serviceWorker: container, reload: () => reloads++ })
  await updates.start()
  registration.waiting = null
  installing.become('activated')
  container.controller = installing
  container.dispatchEvent(new Event('controllerchange'))
  assert.equal(reloads, 0)
  assert.deepEqual(installing.messages, [])
})

test('checking for updates reports offline, current, or applies a new build', async () => {
  const { AppUpdates } = await import('../app/packages/core-shell/updates.js')
  const offline = fakeServiceWorker({ controller: {}, update: async () => { throw new Error('offline') } })
  const a = new AppUpdates({ isIdle: () => false, serviceWorker: offline.container, reload() {} })
  await a.start()
  assert.equal(await a.checkNow(), 'offline')

  const current = fakeServiceWorker({ controller: {} })
  const b = new AppUpdates({ isIdle: () => false, serviceWorker: current.container, reload() {} })
  await b.start()
  assert.equal(await b.checkNow(), 'current')

  const next = fakeWorker('installing')
  const fresh = fakeServiceWorker({ controller: {} })
  fresh.registration.update = async () => { fresh.registration.installing = next }
  const c = new AppUpdates({ isIdle: () => false, serviceWorker: fresh.container, reload() {} })
  await c.start()
  const result = c.checkNow()
  await new Promise((resolve) => setTimeout(resolve))
  fresh.registration.installing = null
  fresh.registration.waiting = next
  next.become('installed')
  assert.equal(await result, 'updating')
  assert.deepEqual(next.messages, ['activate'])
})
