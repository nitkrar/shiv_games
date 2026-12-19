import { icon, logo, scene } from '../core-assets/index.js'
import { AudioEngine } from '../core-audio/index.js'
import { bindActivation, configureInput, forgivingHitbox, ScanCycle, SwitchAdapter } from '../core-input/index.js'
import { ProfileStore } from '../core-profile/index.js'
import { TelemetryRecorder } from '../core-telemetry/index.js'
import { applyTheme, IdleBreathingSurface } from '../core-theme/index.js'
import { settingsDialog } from './settings.js'
import { registerGames } from './registry.js'

const launchDwell = { dwell_300ms: 300, dwell_600ms: 600, dwell_1000ms: 1000 }

export class HubShell {
  constructor(root, entries, { about, updates } = {}) {
    this.root = root
    this.about = about
    this.updates = updates
    this.entries = registerGames(entries).sort((a, b) => a.manifest.hubSlot.index - b.manifest.hubSlot.index)
    this.profile = new ProfileStore()
    configureInput(this.profile.value)
    this.telemetry = new TelemetryRecorder()
    this.audio = new AudioEngine(() => this.profile.value)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.telemetry.pause()
      else if (this.current && !this.dialog && this.stage?.dataset.idle !== 'true') this.telemetry.resume()
    })
    window.addEventListener('pagehide', () => this.telemetry.finish())
    window.addEventListener('pageshow', (event) => {
      if (event.persisted && this.current) this.telemetry.start(this.current.manifest.id, this.preset())
    })
    this.render()
  }

  preset() {
    const profile = this.profile.value
    const fallback = this.current?.manifest.defaultSensoryPreset
    return { ...profile, art: this.current?.manifest.art, palette: profile.palette === 'game_default' ? fallback?.palette ?? 'daylight' : profile.palette }
  }

  launch(entry) {
    this.current = entry
    const { tts_on_select: speak } = this.profile.value
    this.audio.prepare()
    if (speak) this.audio.speakOnce(entry.manifest.title)
    this.render({ focus: true })
  }

  exit() {
    const returning = this.current.manifest.id
    this.audio.stop()
    this.telemetry.finish()
    this.current.game.unmount()
    this.current = undefined
    this.render()
    this.updates?.idle()
    const tile = this.root.querySelector(`[data-game="${returning}"]`)
    const focusTarget = tile ?? this.root.querySelector('.controls-button')
    focusTarget.focus()
  }

  restart() {
    this.audio.stop()
    this.current.game.unmount()
    this.render({ resumeSession: true })
    this.root.querySelector('[data-action="restart"]').focus({ preventScroll: true })
  }

  render({ focus = false, resumeSession = false } = {}) {
    this.view?.abort()
    this.view = new AbortController()
    const { signal } = this.view
    const profile = this.profile.value
    const game = this.current?.manifest
    const theme = this.preset()
    applyTheme(this.root, theme)
    this.root.classList.toggle('in-game', Boolean(game))
    this.root.innerHTML = `<header class="site-header"><div class="header-inner">
      <div class="brand">${logo()}<span>Little Playroom</span></div>
      <button class="controls-button" data-switch type="button">${icon('settings')} Controls</button></div></header>
      ${game ? this.gameMarkup(game) : this.hubMarkup()}
      <footer class="site-footer"><div class="footer-inner"><span>${icon('heart')} Ages 2–3</span>
        <span>${icon('shield')} Play data stays on this device</span></div></footer>`
    const exitHold = () => this.profile.value.exitHold
    bindActivation(this.root.querySelector('.controls-button'), () => this.openSettings(), { dwell: exitHold, signal })
    new SwitchAdapter(this.root, signal)
    this.scan = new ScanCycle(this.root.querySelector(game ? '.game-stage' : '.game-grid'), signal)
    if (game) {
      bindActivation(this.root.querySelector('[data-action="back"]'), () => this.exit(), { dwell: exitHold, signal })
      bindActivation(this.root.querySelector('[data-action="restart"]'), () => this.restart(), { dwell: exitHold, signal })
      this.mountGame(theme, signal, { focus, resumeSession })
    } else {
      for (const tile of this.root.querySelectorAll('.game-card')) {
        const entry = this.entries.find(({ manifest }) => manifest.id === tile.dataset.game)
        bindActivation(forgivingHitbox(tile), () => this.launch(entry), {
          dwell: launchDwell[profile.launch_mode] ?? 0,
          signal,
        })
      }
    }
  }

  hubMarkup() {
    const cards = this.entries.map(({ manifest, card }) => {
      const { id, title, description, art, hubSlot } = manifest
      return `<button class="game-card ${art}" data-game="${id}" data-switch data-slot="${hubSlot.index}" aria-label="${title}">
        <span class="card-art">${scene(card)}</span>
        <span class="card-caption"><span class="card-copy"><span class="card-title">${title}</span><span class="card-description">${description}</span></span>
        <span class="play-icon">${icon('play')}</span></span>
      </button>`
    }).join('')
    const prompt = launchDwell[this.profile.value.launch_mode] ? 'Press and hold a game to begin.' : 'Choose a game to begin.'
    return `<main class="hub">
      <div class="hub-intro"><h1><span class="heading-mark mark-left" aria-hidden="true">✦</span>What shall we play?<span class="heading-mark mark-right" aria-hidden="true">✧</span></h1><p>${prompt}</p></div>
      <div class="game-grid" aria-label="Games">${cards}</div>
    </main>`
  }

  gameMarkup({ title, art, prompt }) {
    return `<main class="activity ${art}"><div class="activity-top">
      <div class="activity-intro"><h1 tabindex="-1">${title}</h1><p>${prompt}</p></div>
      <button class="activity-action" data-action="back" data-switch type="button">${icon('back')} Back</button>
      <button class="activity-action" data-action="restart" data-switch type="button">${icon('restart')} Restart</button>
    </div><div class="game-stage"></div></main>`
  }

  mountGame(preset, signal, { focus, resumeSession }) {
    const { manifest, game } = this.current
    const wasIdle = this.stage?.dataset.idle === 'true'
    this.stage = this.root.querySelector('.game-stage')
    this.stage.dataset.art = manifest.art
    if (resumeSession) {
      if (!document.hidden && wasIdle) this.telemetry.resume()
    } else {
      this.telemetry.start(manifest.id, preset)
    }
    const idle = new IdleBreathingSurface(this.stage, (level) => {
      game.onIdle(level)
      if (level) this.telemetry.pause()
      else if (!document.hidden && !this.dialog) this.telemetry.resume()
    }, signal)
    game.mount(this.stage, { audio: this.audio, preset, update: (change) => this.updateProfile(change), restart: () => this.restart(), input: (event) => {
      idle.activity()
      this.telemetry.record(event, this.stage.getBoundingClientRect())
    } })
    game.setSensoryPreset(preset)
    if (focus) {
      const heading = this.root.querySelector('h1')
      heading.focus({ preventScroll: true })
    }
  }

  isIdle() {
    return !this.current && !this.dialog
  }

  updateProfile(change) {
    const next = this.profile.update(change)
    configureInput(next)
    if ('scanning' in change) this.scan?.schedule()
    const preset = this.preset()
    if (preset.muted || !preset.volume || 'soundStyle' in change || 'voiceStyle' in change) this.audio.stop()
    applyTheme(this.root, preset)
    this.current?.game.setSensoryPreset(preset)
    this.telemetry.update(preset)
    return next
  }

  openSettings() {
    if (this.dialog) return
    const controls = this.root.querySelector('.controls-button')
    this.telemetry.pause()
    const dialog = settingsDialog({
      entries: this.entries,
      profile: this.profile,
      telemetry: this.telemetry,
      update: (change) => this.updateProfile(change),
      exit: this.current ? () => this.exit() : undefined,
      about: this.about,
      updates: this.updates,
    })
    this.root.append(dialog)
    this.dialog = dialog
    dialog.addEventListener('close', () => {
      this.dialog = undefined
      dialog.remove()
      if (dialog.returnValue === 'exit') return
      if (this.current) {
        if (!document.hidden && this.stage.dataset.idle !== 'true') this.telemetry.resume()
        controls.focus()
      } else {
        this.render()
        this.root.querySelector('.controls-button').focus()
        this.updates?.idle()
      }
    }, { once: true })
    dialog.showModal()
  }
}
