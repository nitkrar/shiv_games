import { voiceClip } from '../core-assets/index.js'

const gentle = {
  bell: [{ duration: 0.46 }],
  pluck: [{ type: 'triangle', duration: 0.27 }],
  drum: [{ duration: 0.23, fall: 0.44 }],
}

const upbeat = {
  bell: [
    { duration: 0.23, level: 0.65 },
    { duration: 0.14, pitch: 2, level: 0.16 },
    { offset: 0.115, duration: 0.29, pitch: 1.5, level: 0.53 },
    { offset: 0.115, duration: 0.17, pitch: 3, level: 0.12 },
  ],
  pluck: [
    { type: 'triangle', duration: 0.15, level: 0.62 },
    { type: 'triangle', offset: 0.095, duration: 0.16, pitch: 1.25, level: 0.47 },
    { offset: 0.19, duration: 0.23, pitch: 1.5, level: 0.52 },
  ],
  drum: [
    { duration: 0.17, fall: 0.46, level: 0.82 },
    { type: 'triangle', duration: 0.062, pitch: 2.4, fall: 0.64, level: 0.27 },
    { offset: 0.105, duration: 0.16, pitch: 1.16, fall: 0.52, level: 0.68 },
  ],
}

export class AudioEngine {
  constructor(getProfile) {
    this.getProfile = getProfile
    this.voices = new Set()
    this.clips = new Map()
    this.effects = new AbortController()
  }

  prepare() {
    if (this.getProfile().muted || !window.AudioContext) return
    this.context ??= new AudioContext()
    if (this.context.state === 'suspended') this.context.resume().catch(() => {})
  }

  speakOnce(text, options) {
    const { muted, volume, voiceStyle, voiceVolume } = this.getProfile()
    if (muted || !volume || !voiceVolume || voiceStyle === 'off') return
    // Asking for the line that is already playing lets it finish, then says it once more.
    if (this.speech && !this.speech.done && this.speech.text === text) {
      this.speech.repeat = true
      return
    }
    this.stopSpeech()
    const request = new AbortController()
    const speech = { text, options, signal: request.signal, repeat: false, done: false }
    this.pendingSpeech = request
    this.speech = speech
    const speak = () => this.playSpeech(speech)
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) {
      window.addEventListener('pointerup', speak, { once: true, signal: request.signal })
    } else {
      speak()
    }
  }

  // Browsers sometimes drop an utterance's end event. A watchdog sized to the line ends the
  // play anyway, so the same line can be asked for again.
  watchSpeech(speech, ms) {
    const play = {}
    speech.play = play
    const timer = setTimeout(() => end(), ms)
    const end = () => {
      if (speech.play !== play) return
      clearTimeout(timer)
      speech.play = undefined
      this.finishSpeech(speech)
    }
    speech.signal.addEventListener('abort', () => clearTimeout(timer), { once: true })
    return end
  }

  finishSpeech(speech) {
    if (speech.signal.aborted) return
    if (speech.repeat) {
      speech.repeat = false
      this.playSpeech(speech)
    } else {
      speech.done = true
    }
  }

  async playSpeech(speech) {
    const { text, options: { rate = 0.8, pitch = 1 } = {}, signal } = speech
    const { voiceStyle } = this.getProfile()
    const clip = voiceStyle === 'playful' && voiceClip(text)
    if (clip) {
      this.prepare()
      if (this.context) {
        try {
          const buffer = await this.loadClip(new URL(clip))
          const { muted, volume, voiceVolume } = this.getProfile()
          if (signal.aborted || muted || !volume || !voiceVolume) {
            speech.done = true
            return
          }
          const source = this.context.createBufferSource()
          const gain = this.context.createGain()
          source.buffer = buffer
          gain.gain.value = volume * voiceVolume * 0.85
          source.connect(gain).connect(this.context.destination)
          const end = this.watchSpeech(speech, buffer.duration * 1000 + 1500)
          source.onended = () => {
            if (this.speechSource === source) this.speechSource = undefined
            source.disconnect()
            gain.disconnect()
            end()
          }
          source.start()
          this.speechSource = source
          return
        } catch {
          // Serve the same line through device speech if a bundled clip cannot play.
        }
      }
    }
    const { muted, volume, voiceVolume } = this.getProfile()
    if (signal.aborted || muted || !volume || !voiceVolume || !window.speechSynthesis) {
      speech.done = true
      return
    }
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.volume = volume * voiceVolume
    utterance.rate = rate
    utterance.pitch = pitch
    const end = this.watchSpeech(speech, Math.max(1500, text.length * 110 / rate) + 1500)
    // Holding the utterance keeps it from being collected before it ends.
    speech.utterance = utterance
    utterance.onend = end
    utterance.onerror = () => {
      speech.play = undefined
      speech.done = true
    }
    speechSynthesis.speak(utterance)
  }

  loadClip(url) {
    if (!this.clips.has(url.href)) {
      this.clips.set(url.href, fetch(url)
        .then((response) => {
          if (!response.ok) throw new Error(`Audio clip unavailable: ${url.pathname}`)
          return response.arrayBuffer()
        })
        .then((bytes) => this.context.decodeAudioData(bytes))
        .catch((error) => {
          this.clips.delete(url.href)
          throw error
        }))
    }
    return this.clips.get(url.href)
  }

  async playSample(url) {
    const { muted, volume, soundStyle } = this.getProfile()
    if (muted || !volume || soundStyle === 'off') return
    this.prepare()
    if (!this.context) return
    const { signal } = this.effects
    const buffer = await this.loadClip(url).catch(() => null)
    const profile = this.getProfile()
    if (!buffer || signal.aborted || profile.muted || !profile.volume || profile.soundStyle === 'off') return
    const source = this.context.createBufferSource()
    const gain = this.context.createGain()
    gain.gain.value = profile.volume * 0.68
    source.buffer = buffer
    source.connect(gain).connect(this.context.destination)
    const voice = this.addVoice([[source, gain]])
    source.onended = () => {
      this.voices.delete(voice)
      source.disconnect()
      gain.disconnect()
    }
    source.start()
  }

  // At most three effects sound at once. A new one always plays and the oldest fades out,
  // so every tap is heard.
  addVoice(nodes) {
    if (this.voices.size >= 3) this.release(this.voices.values().next().value)
    const voice = { nodes }
    this.voices.add(voice)
    return voice
  }

  release(voice) {
    this.voices.delete(voice)
    const now = this.context.currentTime
    for (const [source, gain] of voice.nodes) {
      gain.gain.cancelScheduledValues(now)
      gain.gain.setValueAtTime(gain.gain.value, now)
      gain.gain.linearRampToValueAtTime(0, now + 0.04)
      try {
        source.stop(now + 0.05)
      } catch {
        // Already stopped.
      }
    }
  }

  stopSpeech() {
    this.pendingSpeech?.abort()
    this.speech = undefined
    this.speechSource?.stop()
    this.speechSource = undefined
    window.speechSynthesis?.cancel()
  }

  tone(frequency, instrument = 'bell') {
    const { muted, volume, soundStyle } = this.getProfile()
    if (muted || !volume || soundStyle === 'off') return
    this.prepare()
    const context = this.context
    if (!context) return
    const notes = (soundStyle === 'upbeat' ? upbeat : gentle)[instrument]
    const now = context.currentTime
    const voice = this.addVoice([])
    for (const { type = 'sine', offset = 0, duration, pitch = 1, fall, level = 1 } of notes) {
      const start = now + offset
      const end = start + duration
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = type
      oscillator.frequency.setValueAtTime(frequency * pitch, start)
      if (fall) oscillator.frequency.exponentialRampToValueAtTime(frequency * pitch * fall, end)
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(volume * level * 0.21, start + Math.min(0.035, duration / 4))
      gain.gain.exponentialRampToValueAtTime(0.0001, end)
      oscillator.connect(gain).connect(context.destination)
      oscillator.start(start)
      oscillator.stop(end)
      const node = [oscillator, gain]
      voice.nodes.push(node)
      oscillator.onended = () => {
        voice.nodes.splice(voice.nodes.indexOf(node), 1)
        if (!voice.nodes.length) this.voices.delete(voice)
        oscillator.disconnect()
        gain.disconnect()
      }
    }
  }

  triggerHaptic() {
    navigator.vibrate?.(24)
  }

  stop() {
    this.stopSpeech()
    this.effects.abort()
    this.effects = new AbortController()
    for (const voice of this.voices) {
      for (const [source] of voice.nodes) source.stop()
    }
    this.voices.clear()
  }
}
