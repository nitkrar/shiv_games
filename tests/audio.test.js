import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'

// Browser fakes. Every node records what the engine does to it; `rec` is
// replaced before each test so nothing leaks between tests, even if the engine
// keeps a context around.
let rec
let cancelFires = 'end'

const FADE_METHODS = ['linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime']

function param(value = 1) {
  const p = { value, calls: [] }
  for (const name of ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime', 'cancelScheduledValues', 'cancelAndHoldAtTime']) {
    p[name] = (...args) => { p.calls.push({ name, args }); return p }
  }
  return p
}

function node(kind, extra = {}) {
  const n = {
    kind, connections: [], starts: [], stops: [], disconnects: 0, onended: null,
    connect(next) { n.connections.push(next); return next },
    disconnect() { n.disconnects++ },
    ...extra,
  }
  rec.nodes.push(n)
  return n
}

function scheduledNode(kind) {
  const n = node(kind, {
    type: '', buffer: null, loop: false,
    frequency: param(440), detune: param(0), playbackRate: param(1),
    start(t = 0) { n.starts.push(t) },
    stop(t = 0) { n.stops.push(t) },
    addEventListener(type, fn) { if (type === 'ended') n.endedListeners.push(fn) },
    removeEventListener() {},
    endedListeners: [],
  })
  return n
}

class FakeAudioContext {
  constructor() {
    this.currentTime = 0
    this.state = 'running'
    this.sampleRate = 44100
    this.destination = { kind: 'destination', connections: [] }
    rec.contexts.push(this)
  }
  async resume() { this.state = 'running' }
  async suspend() { this.state = 'suspended' }
  async close() { this.state = 'closed' }
  createOscillator() { return scheduledNode('oscillator') }
  createBufferSource() { return scheduledNode('source') }
  createGain() { return node('gain', { gain: param(1) }) }
  createBuffer(channels = 1, length = 1, sampleRate = 44100) {
    return { duration: length / sampleRate, length, sampleRate, numberOfChannels: channels, getChannelData: () => new Float32Array(length) }
  }
  decodeAudioData(bytes, onSuccess) {
    rec.decoded.push(bytes)
    const buffer = { duration: 1.5, length: 66150, sampleRate: 44100, numberOfChannels: 1 }
    if (typeof onSuccess === 'function') onSuccess(buffer)
    return Promise.resolve(buffer)
  }
}

class FakeUtterance {
  constructor(text = '') {
    this.text = text
    this.volume = 1
    this.rate = 1
    this.pitch = 1
    this.onend = null
    this.onerror = null
    this.onstart = null
  }
}

function fire(utterance, kind) {
  if (kind === 'error') utterance.onerror?.({ type: 'error', error: 'interrupted', utterance })
  else utterance.onend?.({ type: 'end', utterance })
}

function installFakes() {
  rec = { nodes: [], contexts: [], decoded: [], fetches: [], spoken: [], cancels: 0, current: null, listeners: [] }
  cancelFires = 'end'
  globalThis.window = globalThis
  globalThis.AudioContext = FakeAudioContext
  globalThis.webkitAudioContext = FakeAudioContext
  Object.defineProperty(globalThis, 'navigator', { configurable: true, writable: true, value: {} })
  globalThis.SpeechSynthesisUtterance = FakeUtterance
  globalThis.speechSynthesis = {
    get speaking() { return rec.current !== null },
    get pending() { return false },
    paused: false,
    speak(utterance) { rec.spoken.push(utterance); rec.current = utterance },
    cancel() {
      rec.cancels++
      const current = rec.current
      rec.current = null
      // A real browser reports the interrupted utterance as ended or errored, asynchronously.
      if (current) queueMicrotask(() => fire(current, cancelFires))
    },
    pause() {},
    resume() {},
    getVoices: () => [],
    addEventListener() {},
    removeEventListener() {},
  }
  globalThis.fetch = async (url) => {
    rec.fetches.push(url)
    return { ok: true, status: 200, arrayBuffer: async () => new ArrayBuffer(8) }
  }
  globalThis.addEventListener = (type, fn) => rec.listeners.push({ type, fn })
  globalThis.removeEventListener = () => {}
}

installFakes()
const { AudioEngine } = await import('../app/packages/core-audio/index.js')

beforeEach(installFakes)

const settle = async () => {
  for (let i = 0; i < 10; i++) await new Promise((resolve) => setImmediate(resolve))
}

function makeEngine(t, overrides = {}) {
  const profile = { muted: false, volume: 1, voiceVolume: 1, soundStyle: 'gentle', voiceStyle: 'device', ...overrides }
  const engine = new AudioEngine(() => profile)
  t.after(() => { try { engine.stop() } catch {} })
  return { engine, profile }
}

const started = (kind) => rec.nodes.filter((n) => n.kind === kind && n.starts.length > 0)
const sampleUrl = (name) => new URL(`https://example.test/sfx/${name}.mp3`)

// Plays one sample and returns the source it started plus the gain node the
// source feeds, so a test can watch that one sound.
async function playTracked(engine, name) {
  const before = rec.nodes.length
  await engine.playSample(sampleUrl(name))
  await settle()
  const sources = rec.nodes.slice(before).filter((n) => n.kind === 'source' && n.starts.length > 0)
  assert.equal(sources.length, 1, `sample "${name}" should start exactly one buffer source`)
  const [source] = sources
  const gain = source.connections.find((next) => next?.kind === 'gain')
  assert.ok(gain, `sample "${name}" source should feed a gain node`)
  return { name, source, gain }
}

const fadeCount = (sound) => sound.gain.gain.calls.filter(({ name }) => FADE_METHODS.includes(name)).length
const snapshot = (sounds) => sounds.map((s) => ({ stops: s.source.stops.length, fades: fadeCount(s) }))

function assertReleased(sound, before, why) {
  assert.ok(sound.source.stops.length > before.stops, `${why}: "${sound.name}" source should get a stop call`)
  assert.ok(fadeCount(sound) > before.fades, `${why}: "${sound.name}" gain should be faded out, not cut`)
}

function assertUntouched(sound, before, why) {
  assert.equal(sound.source.stops.length, before.stops, `${why}: "${sound.name}" should keep playing`)
}

function finishCurrentUtterance() {
  const current = rec.current
  assert.ok(current, 'an utterance should be speaking')
  rec.current = null
  fire(current, 'end')
}

const spokenTexts = () => rec.spoken.map((u) => u.text)

// 1. Sound effects off

test('sound style off plays no tones or samples but still speaks', async (t) => {
  const { engine } = makeEngine(t, { soundStyle: 'off' })
  for (const instrument of ['bell', 'pluck', 'drum']) engine.tone(440, instrument)
  await engine.playSample(sampleUrl('pop'))
  await settle()
  assert.equal(rec.nodes.filter((n) => n.kind === 'oscillator').length, 0, 'no oscillators created')
  assert.equal(started('source').length, 0, 'no sample source started')
  engine.speakOnce('Hi')
  await settle()
  assert.deepEqual(spokenTexts(), ['Hi'])
})

test('sound style on does play tones and samples', async (t) => {
  // Control for the test above: the fakes do register effects when they are allowed.
  const { engine } = makeEngine(t)
  engine.tone(440, 'bell')
  await engine.playSample(sampleUrl('pop'))
  await settle()
  assert.ok(started('oscillator').length > 0, 'tone starts an oscillator')
  assert.equal(started('source').length, 1, 'sample starts a source')
})

// 2. At most 3 effects at once, newest wins

test('a fourth effect starts and releases only the oldest, fading it out', async (t) => {
  const { engine } = makeEngine(t)
  const sounds = []
  for (const name of ['one', 'two', 'three']) sounds.push(await playTracked(engine, name))
  let before = snapshot(sounds)
  sounds.push(await playTracked(engine, 'four'))
  assertReleased(sounds[0], before[0], 'fourth sound')
  assertUntouched(sounds[1], before[1], 'fourth sound')
  assertUntouched(sounds[2], before[2], 'fourth sound')

  before = snapshot(sounds)
  sounds.push(await playTracked(engine, 'five'))
  assertReleased(sounds[1], before[1], 'fifth sound')
  assertUntouched(sounds[2], before[2], 'fifth sound')
  assertUntouched(sounds[3], before[3], 'fifth sound')
  assert.equal(sounds[4].source.stops.length, 0, 'the newest sound is not stopped')
})

test('a released sound reporting its end later does not free an extra slot', async (t) => {
  // In a browser a stopped source fires onended afterwards. That must not let a
  // fourth sound play alongside three others.
  const { engine } = makeEngine(t)
  const sounds = []
  for (const name of ['one', 'two', 'three', 'four']) sounds.push(await playTracked(engine, name))
  sounds[0].source.onended?.({ target: sounds[0].source })
  await settle()
  const before = snapshot(sounds)
  sounds.push(await playTracked(engine, 'five'))
  assertReleased(sounds[1], before[1], 'fifth sound')
  assertUntouched(sounds[2], before[2], 'fifth sound')
  assertUntouched(sounds[3], before[3], 'fifth sound')
})

// 3. Finished sounds free their slot

test('a finished sound frees its slot so the next one stops nothing', async (t) => {
  const { engine } = makeEngine(t)
  const sounds = []
  for (const name of ['one', 'two', 'three']) sounds.push(await playTracked(engine, name))
  const { source } = sounds[1]
  assert.equal(typeof source.onended, 'function', 'engine should listen for the sample ending')
  source.onended({ target: source })
  await settle()
  const before = snapshot(sounds)
  const next = await playTracked(engine, 'four')
  assertUntouched(sounds[0], before[0], 'after a sound finished')
  assertUntouched(sounds[2], before[2], 'after a sound finished')
  assert.equal(next.source.stops.length, 0, 'the new sound is not stopped')
})

// 4. Speaking the same line again doesn't cut it off

test('repeating the line being spoken queues one repeat without cutting it off', async (t) => {
  const { engine } = makeEngine(t)
  engine.speakOnce('Find the cow!')
  await settle()
  assert.deepEqual(spokenTexts(), ['Find the cow!'])
  const cancelsBefore = rec.cancels
  for (let i = 0; i < 3; i++) engine.speakOnce('Find the cow!')
  await settle()
  assert.equal(rec.cancels, cancelsBefore, 'the current line is not cancelled')
  assert.equal(rec.spoken.length, 1, 'no second speak while the first is still playing')

  finishCurrentUtterance()
  await settle()
  assert.deepEqual(spokenTexts(), ['Find the cow!', 'Find the cow!'], 'spoken exactly once more')

  finishCurrentUtterance()
  await settle()
  assert.equal(rec.spoken.length, 2, 'nothing else after the repeat finishes')
})

// 5. A different line replaces the current one

for (const kind of ['end', 'error']) {
  test(`a different line replaces the current one (cancel fires ${kind})`, async (t) => {
    cancelFires = kind
    const { engine } = makeEngine(t)
    engine.speakOnce('Find the cow!')
    await settle()
    const cancelsBefore = rec.cancels
    engine.speakOnce('You found it!')
    assert.ok(rec.cancels > cancelsBefore, 'current speech is cancelled')
    await settle()
    assert.deepEqual(spokenTexts(), ['Find the cow!', 'You found it!'], 'new line spoken right away, old line not repeated')

    finishCurrentUtterance()
    await settle()
    assert.deepEqual(spokenTexts(), ['Find the cow!', 'You found it!'], 'nothing more after the new line finishes')
  })

  test(`a cancelled line's end does not trigger its queued repeat (cancel fires ${kind})`, async (t) => {
    cancelFires = kind
    const { engine } = makeEngine(t)
    engine.speakOnce('Find the cow!')
    await settle()
    engine.speakOnce('Find the cow!')
    engine.speakOnce('You found it!')
    await settle()
    assert.deepEqual(spokenTexts(), ['Find the cow!', 'You found it!'])
  })
}

// 6. After a line finishes, the same line plays normally

test('a line that already finished is spoken again immediately', async (t) => {
  const { engine } = makeEngine(t)
  engine.speakOnce('Hello')
  await settle()
  finishCurrentUtterance()
  await settle()
  assert.equal(rec.spoken.length, 1)
  engine.speakOnce('Hello')
  await settle()
  assert.deepEqual(spokenTexts(), ['Hello', 'Hello'])
})

// 7. Voice volume

test('device speech volume combines master and voice volume', async (t) => {
  const { engine } = makeEngine(t, { volume: 0.5, voiceVolume: 0.5 })
  engine.speakOnce('Hi')
  await settle()
  assert.equal(rec.spoken.length, 1)
  assert.ok(Math.abs(rec.spoken[0].volume - 0.25) < 1e-9, `utterance volume ${rec.spoken[0].volume} should be 0.25`)
})

test('voice volume zero speaks nothing', async (t) => {
  const { engine } = makeEngine(t, { voiceVolume: 0 })
  engine.speakOnce('Hi')
  await settle()
  assert.equal(rec.spoken.length, 0)
})

test('muted silences speech, tones and samples', async (t) => {
  const { engine } = makeEngine(t, { muted: true })
  engine.speakOnce('Hi')
  engine.tone(440, 'bell')
  await engine.playSample(sampleUrl('pop'))
  await settle()
  assert.equal(rec.spoken.length, 0, 'nothing spoken')
  assert.equal(started('oscillator').length, 0, 'no tone started')
  assert.equal(started('source').length, 0, 'no sample started')
})

// 8. stop()

test('stop halts playing sounds, cancels speech and drops a queued repeat', async (t) => {
  const { engine } = makeEngine(t)
  const sounds = [await playTracked(engine, 'one'), await playTracked(engine, 'two')]
  engine.speakOnce('Find the cow!')
  await settle()
  engine.speakOnce('Find the cow!')
  await settle()
  const before = snapshot(sounds)
  const cancelsBefore = rec.cancels
  engine.stop()
  await settle()
  for (const [i, sound] of sounds.entries()) {
    assert.ok(sound.source.stops.length > before[i].stops, `"${sound.name}" is stopped`)
  }
  assert.ok(rec.cancels > cancelsBefore, 'speech is cancelled')
  assert.deepEqual(spokenTexts(), ['Find the cow!'], 'the queued repeat does not play')
})

test('a line whose end event never arrives can be asked for again after its expected length', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const { engine } = makeEngine(t)
  engine.speakOnce('Find the cow!')
  await settle()
  engine.speakOnce('Find the cow!')
  await settle()
  assert.equal(rec.spoken.length, 1, 'still treated as playing')
  t.mock.timers.tick(10000)
  await settle()
  assert.equal(rec.spoken.length, 2, 'the queued repeat plays once the watchdog ends the first play')
  t.mock.timers.tick(10000)
  await settle()
  engine.speakOnce('Find the cow!')
  await settle()
  assert.equal(rec.spoken.length, 3, 'a lost end no longer blocks the line')
})
