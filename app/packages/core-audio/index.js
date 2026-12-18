import { voiceLines } from './voice-lines.js'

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
    const { muted, volume, voiceStyle } = this.getProfile()
    if (muted || !volume || voiceStyle === 'off') return
    this.stopSpeech()
    const request = new AbortController()
    this.pendingSpeech = request
    const speak = () => this.playSpeech(text, options, request.signal)
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) {
      window.addEventListener('pointerup', speak, { once: true, signal: request.signal })
    } else {
      speak()
    }
  }

  async playSpeech(text, { rate = 0.8, pitch = 1 } = {}, signal) {
    const { voiceStyle } = this.getProfile()
    const clip = voiceStyle === 'playful' && voiceLines.get(text)
    if (clip) {
      this.prepare()
      if (this.context) {
        try {
          const buffer = await this.loadClip(new URL(`./voices/${clip}.wav`, import.meta.url))
          const { muted, volume } = this.getProfile()
          if (signal.aborted || muted || !volume) return
          const source = this.context.createBufferSource()
          const gain = this.context.createGain()
          source.buffer = buffer
          gain.gain.value = volume * 0.85
          source.connect(gain).connect(this.context.destination)
          source.onended = () => {
            if (this.speechSource === source) this.speechSource = undefined
            source.disconnect()
            gain.disconnect()
          }
          source.start()
          this.speechSource = source
          return
        } catch {
          // Serve the same line through device speech if a bundled clip cannot play.
        }
      }
    }
    const { muted, volume } = this.getProfile()
    if (signal.aborted || muted || !volume || !window.speechSynthesis) return
    const speech = new SpeechSynthesisUtterance(text)
    speech.volume = volume
    speech.rate = rate
    speech.pitch = pitch
    speechSynthesis.speak(speech)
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
    const { muted, volume } = this.getProfile()
    if (muted || !volume || this.voices.size >= 3) return
    this.prepare()
    if (!this.context) return
    const { signal } = this.effects
    const buffer = await this.loadClip(url).catch(() => null)
    const profile = this.getProfile()
    if (!buffer || signal.aborted || profile.muted || !profile.volume || this.voices.size >= 3) return
    const source = this.context.createBufferSource()
    const gain = this.context.createGain()
    gain.gain.value = profile.volume * 0.68
    source.buffer = buffer
    source.connect(gain).connect(this.context.destination)
    const voice = new Set([source])
    this.voices.add(voice)
    source.onended = () => {
      this.voices.delete(voice)
      source.disconnect()
      gain.disconnect()
    }
    source.start()
  }

  stopSpeech() {
    this.pendingSpeech?.abort()
    this.speechSource?.stop()
    this.speechSource = undefined
    window.speechSynthesis?.cancel()
  }

  tone(frequency, instrument = 'bell') {
    const { muted, volume, soundStyle } = this.getProfile()
    if (muted || !volume || this.voices.size >= 3) return
    this.prepare()
    const context = this.context
    if (!context) return
    const notes = (soundStyle === 'upbeat' ? upbeat : gentle)[instrument]
    const now = context.currentTime
    const voice = new Set()
    this.voices.add(voice)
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
      voice.add(oscillator)
      oscillator.onended = () => {
        voice.delete(oscillator)
        if (!voice.size) this.voices.delete(voice)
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
      for (const source of voice) source.stop()
    }
    this.voices.clear()
  }
}
