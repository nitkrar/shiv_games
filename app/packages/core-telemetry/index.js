import { idleDelay } from '../core-theme/index.js'

const key = 'little-playroom.play.v1'
export const zones = ['Top left', 'Top right', 'Bottom left', 'Bottom right']

function sensoryPreset(preset) {
  return {
    palette: preset.palette,
    sound: preset.rainAudio === 'haptics' && preset.art === 'rain' ? 'haptics' : preset.muted || preset.volume === 0 ? 'muted' : 'sound',
    animationScale: preset.animationScale ?? 1,
    highContrast: Boolean(preset.highContrast),
  }
}

function validSummary(item) {
  return item && typeof item.game === 'string' && Number.isFinite(item.time_on_task_ms) &&
    Array.isArray(item.input_heatmap_zones) && item.input_heatmap_zones.length === zones.length &&
    item.input_heatmap_zones.every((count) => Number.isInteger(count) && count >= 0) &&
    ['twilight', 'daylight'].includes(item.active_sensory_preset?.palette)
}

export class TelemetryRecorder {
  constructor() {
    try {
      const saved = JSON.parse(localStorage.getItem(key))
      this.summaries = Array.isArray(saved) ? saved.filter(validSummary).slice(-100) : []
    } catch {
      this.summaries = []
    }
  }

  start(game, preset) {
    this.active = { game, time_on_task_ms: 0, input_heatmap_zones: [0, 0, 0, 0], active_sensory_preset: sensoryPreset(preset) }
    this.presets = new Map()
    this.resume()
  }

  resume() {
    if (this.active) this.last = performance.now()
  }

  pause() {
    this.tick()
    this.last = undefined
  }

  tick() {
    if (!this.active || this.last === undefined) return
    const now = performance.now()
    const elapsed = Math.min(now - this.last, idleDelay)
    this.active.time_on_task_ms += elapsed
    const preset = JSON.stringify(this.active.active_sensory_preset)
    this.presets.set(preset, (this.presets.get(preset) ?? 0) + elapsed)
    this.last = now
  }

  record(event, bounds) {
    if (!this.active || this.last === undefined) return
    this.tick()
    if (!event) return
    const x = event.clientX - bounds.left
    const y = event.clientY - bounds.top
    if (x >= 0 && x <= bounds.width && y >= 0 && y <= bounds.height) {
      this.active.input_heatmap_zones[(x >= bounds.width / 2 ? 1 : 0) + (y >= bounds.height / 2 ? 2 : 0)]++
    }
  }

  update(preset) {
    if (this.active) this.active.active_sensory_preset = sensoryPreset(preset)
  }

  finish() {
    if (!this.active) return
    this.pause()
    this.active.time_on_task_ms = Math.round(this.active.time_on_task_ms)
    const preferred = [...this.presets].sort((a, b) => b[1] - a[1])[0]
    if (preferred) this.active.active_sensory_preset = JSON.parse(preferred[0])
    this.summaries = [...this.summaries.slice(-99), this.active]
    this.active = undefined
    this.save()
  }

  save() {
    try {
      localStorage.setItem(key, JSON.stringify(this.summaries))
    } catch {
      // Play remains available when storage is restricted.
    }
  }

  clear() {
    this.summaries = []
    this.save()
  }
}
