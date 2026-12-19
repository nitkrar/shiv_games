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

async function buildInto(dir) {
  const { execFile } = await import('node:child_process')
  const { ENABLED_GAMES, ...env } = process.env
  const script = new URL('../scripts/build.mjs', import.meta.url).pathname
  await new Promise((resolve, reject) => execFile(process.execPath, [script], { env: { ...env, BUILD_DIR: dir } }, (error) => error ? reject(error) : resolve()))
  const worker = await readFile(`${dir}/sw.js`, 'utf8')
  return {
    worker,
    cacheVersion: JSON.parse(worker.match(/const VERSION = (.+)/)[1]),
    files: JSON.parse(worker.slice(worker.indexOf('const FILES = ') + 14, worker.indexOf('\nconst PREFIX'))),
    versionModule: await readFile(`${dir}/app/version.js`, 'utf8'),
  }
}

async function tempDir(t) {
  const { mkdtemp, rm } = await import('node:fs/promises')
  const { tmpdir } = await import('node:os')
  const dir = await mkdtemp(`${tmpdir()}/playroom-build-`)
  t.after(() => rm(dir, { recursive: true, force: true }))
  return dir
}

const sha16 = async (bytes) => (await import('node:crypto')).createHash('sha256').update(bytes).digest('hex').slice(0, 16)

test('build fingerprints every built file under a content-derived version', async (t) => {
  const { join } = await import('node:path')
  const temp = await tempDir(t)
  const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
  const first = await buildInto(join(temp, 'a'))
  const second = await buildInto(join(temp, 'b'))
  const build = first.versionModule.match(/build = "(.+)"/)[1]
  assert.equal(first.cacheVersion, `${version}-${build}`)
  assert.match(first.versionModule, new RegExp(`version = "${version.replaceAll('.', '\\.')}"`))
  assert.equal(second.cacheVersion, first.cacheVersion)
  const root = join(temp, 'a')
  const onDisk = (await readdir(root, { recursive: true, withFileTypes: true }))
    .filter((item) => item.isFile() && !item.name.endsWith('.txt') && item.name !== 'sw.js')
    .map((item) => './' + join(item.parentPath, item.name).slice(root.length + 1).split('\\').join('/'))
  assert.deepEqual(Object.keys(first.files).filter((file) => file !== './').sort(), onDisk.sort())
  for (const file of onDisk) assert.equal(first.files[file], await sha16(await readFile(join(root, file))), file)
  assert.equal(first.files['./'], first.files['./index.html'])
})

// Runs a built sw.js against an in-memory Cache Storage and a fake server.
async function runWorker(source, { caches, serve }) {
  const vm = await import('node:vm')
  const base = 'https://app.test/'
  const listeners = {}
  const fetched = []
  const context = {
    self: { addEventListener: (type, listener) => { listeners[type] = listener }, skipWaiting() {}, clients: { claim: async () => {} } },
    location: new URL(base),
    caches,
    crypto: globalThis.crypto,
    Response,
    Request: class extends Request { constructor(url, init) { super(new URL(url, base), init) } },
    fetch: async (request) => {
      const path = new URL(request.url).pathname
      fetched.push(path)
      const body = await serve(path)
      return body ? new Response(body, { headers: { 'Content-Type': 'application/octet-stream' } }) : new Response('missing', { status: 404 })
    },
    URL,
  }
  vm.runInNewContext(source, context)
  let pending
  listeners.install({ waitUntil: (promise) => { pending = promise } })
  await pending
  return fetched
}

function memoryCaches() {
  const base = 'https://app.test/'
  const store = new Map()
  const key = (request) => new URL(typeof request === 'string' ? request : request.url, base).href
  return {
    store,
    async open(name) {
      if (!store.has(name)) store.set(name, new Map())
      const entries = store.get(name)
      return {
        match: async (request) => entries.get(key(request))?.clone(),
        put: async (request, response) => { entries.set(key(request), response.clone()) },
      }
    },
    keys: async () => [...store.keys()],
    delete: async (name) => store.delete(name),
  }
}

test('an update downloads only changed files and copies the rest', async (t) => {
  const { join } = await import('node:path')
  const temp = await tempDir(t)
  const dir = join(temp, 'site')
  const built = await buildInto(dir)
  const caches = memoryCaches()
  const serveFrom = (overrides = {}) => async (path) => overrides[path] ?? readFile(join(dir, path === '/' ? 'index.html' : path.slice(1))).catch(() => null)

  const first = await runWorker(built.worker, { caches, serve: serveFrom() })
  assert.equal(first.length, Object.keys(built.files).length, 'first install downloads every file')

  const changed = './app/games/find-it/round.js'
  const newBytes = Buffer.from('export const changed = true\n')
  const files = { ...built.files, [changed]: await sha16(newBytes) }
  const nextWorker = built.worker
    .replace(/const VERSION = .+/, 'const VERSION = "next-build"')
    .replace(/const FILES = [\s\S]+?\nconst PREFIX/, `const FILES = ${JSON.stringify(files)}\nconst PREFIX`)
  const second = await runWorker(nextWorker, { caches, serve: serveFrom({ '/app/games/find-it/round.js': newBytes }) })
  assert.deepEqual(second, ['/app/games/find-it/round.js'])
  const next = caches.store.get('little-playroom-next-build')
  assert.equal(next.size, Object.keys(files).length + 1, 'every file plus the listing')
  assert.equal(await next.get('https://app.test/app/games/find-it/round.js').text(), newBytes.toString())
})

test('an update whose download does not match the build is dropped', async (t) => {
  const { join } = await import('node:path')
  const temp = await tempDir(t)
  const dir = join(temp, 'site')
  const built = await buildInto(dir)
  const caches = memoryCaches()
  const serve = async (path) => readFile(join(dir, path === '/' ? 'index.html' : path.slice(1))).catch(() => null)
  await runWorker(built.worker, { caches, serve })
  const current = [...caches.store.keys()]

  const files = { ...built.files, './app/main.js': '0000000000000000' }
  const nextWorker = built.worker
    .replace(/const VERSION = .+/, 'const VERSION = "next-build"')
    .replace(/const FILES = [\s\S]+?\nconst PREFIX/, `const FILES = ${JSON.stringify(files)}\nconst PREFIX`)
  await assert.rejects(runWorker(nextWorker, { caches, serve }), /does not match/)
  assert.deepEqual([...caches.store.keys()], current, 'the current build stays and the partial cache is removed')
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

test('update checks are skipped while offline and never reload', async () => {
  const { AppUpdates } = await import('../app/packages/core-shell/updates.js')
  let calls = 0
  const { container } = fakeServiceWorker({ controller: {}, update: async () => { calls++ } })
  const updates = new AppUpdates({ isIdle: () => true, serviceWorker: container, reload: () => assert.fail('reloaded'), online: () => false })
  await updates.start()
  await updates.check()
  assert.equal(await updates.checkNow(), 'offline')
  assert.equal(calls, 0)
})

test('force refresh clears cached files only when the server answers', async () => {
  const { AppUpdates } = await import('../app/packages/core-shell/updates.js')
  const setup = ({ online = true, update } = {}) => {
    const { container, registration } = fakeServiceWorker({ controller: {}, update })
    registration.unregistered = 0
    registration.unregister = async () => { registration.unregistered++ }
    container.getRegistrations = async () => [registration]
    const names = new Set(['little-playroom-1.1.0-aaa', 'little-playroom-1.0.0-bbb', 'other-app'])
    const cacheStorage = { keys: async () => [...names], delete: async (key) => names.delete(key) }
    const state = { reloads: 0, names, registration }
    const updates = new AppUpdates({ isIdle: () => true, serviceWorker: container, cacheStorage, online: () => online, reload: () => state.reloads++ })
    return { updates, state }
  }
  const untouched = (state) => {
    assert.equal(state.names.size, 3)
    assert.equal(state.registration.unregistered, 0)
    assert.equal(state.reloads, 0)
  }

  const offline = setup({ online: false })
  await offline.updates.start()
  assert.equal(await offline.updates.forceRefresh(), 'offline')
  untouched(offline.state)

  const unreachable = setup({ update: async () => { throw new Error('unreachable') } })
  await unreachable.updates.start()
  assert.equal(await unreachable.updates.forceRefresh(), 'offline')
  untouched(unreachable.state)

  const reachable = setup()
  await reachable.updates.start()
  assert.equal(await reachable.updates.forceRefresh(), 'refreshing')
  assert.deepEqual([...reachable.state.names], ['other-app'])
  assert.equal(reachable.state.registration.unregistered, 1)
  assert.equal(reachable.state.reloads, 1)
})

async function readClip(url) {
  const bytes = await readFile(url)
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let offset = 12
  while (bytes.toString('latin1', offset, offset + 4) !== 'data') offset += 8 + view.getUint32(offset + 4, true)
  const length = view.getUint32(offset + 4, true) / 2
  return { rate: view.getUint32(24, true), samples: Float64Array.from({ length }, (_, i) => view.getInt16(offset + 8 + i * 2, true) / 32767) }
}

// Mean power over 50 ms windows within 30 dB of the loudest window, in dBFS.
function loudness({ rate, samples }) {
  const size = Math.round(rate * 0.05)
  const power = []
  for (let i = 0; i + size < samples.length; i += size) power.push(samples.slice(i, i + size).reduce((sum, x) => sum + x * x, 0) / size)
  const loud = power.filter((value) => value > Math.max(...power) / 1000)
  return 10 * Math.log10(loud.reduce((sum, x) => sum + x, 0) / loud.length)
}

test('instrument clips are matched in loudness, gentle clips are quieter and start softly', async () => {
  const { catalog } = await import('../app/packages/core-assets/index.js')
  const levels = { gentle: {}, upbeat: {} }
  for (const { id } of catalog.instruments) {
    for (const style of Object.keys(levels)) {
      const clip = await readClip(new URL(`${id}-${style}.wav`, new URL('sound-garden/assets/', path)))
      levels[style][id] = loudness(clip)
      const peak = Math.max(...clip.samples.map(Math.abs))
      const opening = Math.max(...clip.samples.slice(0, Math.round(clip.rate * 0.002)).map(Math.abs))
      assert.ok(opening <= peak * 0.21, `${id}-${style} starts at full level`)
    }
  }
  for (const [style, values] of Object.entries(levels)) {
    const spread = Math.max(...Object.values(values)) - Math.min(...Object.values(values))
    assert.ok(spread <= 1, `${style} clips differ by ${spread.toFixed(1)} dB`)
  }
  for (const { id } of catalog.instruments) {
    assert.ok(levels.upbeat[id] - levels.gentle[id] >= 5, `${id} gentle is not clearly quieter than upbeat`)
  }
})

test('profile keeps hold, pace, voice volume and sound-off choices and clamps voice volume', (t) => {
  mockLocalStorage(t)
  localStorage.setItem('little-playroom.profile.v1', JSON.stringify({ voiceVolume: 0.3, exitHold: 2000, findPace: 'tap', soundStyle: 'off', findPickers: false }))
  const value = new ProfileStore().value
  assert.equal(value.voiceVolume, 0.3)
  assert.equal(value.exitHold, 2000)
  assert.equal(value.findPace, 'tap')
  assert.equal(value.soundStyle, 'off')
  assert.equal(value.findPickers, false)
  assert.equal(new ProfileStore().update({ voiceVolume: -1 }).voiceVolume, 0)
})
