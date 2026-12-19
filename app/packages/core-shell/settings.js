import { icon } from '../core-assets/index.js'
import { foods, gardenInstruments } from '../core-profile/index.js'
import { zones } from '../core-telemetry/index.js'

const toggle = (name, label) => `<label class="setting"><span>${label}</span><input type="checkbox" name="${name}"></label>`
const select = (name, label, values) => `<div class="setting"><label for="setting-${name}">${label}</label><select id="setting-${name}" name="${name}">${values.map(([value, text]) => `<option value="${value}">${text}</option>`).join('')}</select></div>`

const gameSettings = {
  'rain-and-puddles': [
    select('rainDensity', 'Rain density', [['gentle', 'Gentle'], ['steady', 'Steady']]),
    select('rainAudio', 'Rain feedback', [['chimes', 'Soft chimes'], ['haptics', 'Haptics where supported']]),
  ],
  'peek-a-boo-barn': [
    toggle('barnDwell', 'Holding also opens the door'),
  ],
  'big-shape-nest': [
    toggle('nestOneTap', 'Tap a shape to send it home'),
    toggle('allowRotation', 'Allow shape rotation'),
  ],
  'sound-garden': [
    toggle('gardenLabels', 'Speak instrument names'),
    toggle('gardenPulse', 'Visual pulse cues'),
    toggle('gardenGlow', 'Glow to invite a turn'),
    select('gardenInstrument', 'Instruments', [['all', 'Random mix'], ...Object.entries(gardenInstruments).map(([id, label]) => [id, `${label} only`])]),
  ],
  'snack-time-helper': [
    select('snackSpeed', 'Feeding pace', [['gentle', 'Gentle'], ['slow', 'Slow']]),
    select('snackCharacters', 'Friends', [['one', 'One'], ['two', 'Two']]),
    `<fieldset class="food-options"><legend>Foods</legend>${foods.map((food) => `<label><input type="checkbox" name="snackFoods" value="${food}"> ${food}</label>`).join('')}</fieldset>`,
  ],
  'find-it': [
    select('findCategory', 'What to find', [['animals', 'Animals'], ['colors', 'Colors'], ['shapes', 'Shapes'], ['colored_shapes', 'Colors + shapes']]),
    select('findChoices', 'Choices shown', [['2', '2'], ['4', '4']]),
    select('findPace', 'Next picture', [['2000', 'After 2 seconds'], ['4000', 'After 4 seconds'], ['tap', 'On the next tap']]),
    toggle('findPickers', 'Show these pickers in the game'),
  ],
}

function summarize(summaries) {
  if (!summaries.length) return '<p class="empty-summary">Play summaries appear here after a game session.</p>'
  const elapsed = summaries.reduce((total, item) => total + item.time_on_task_ms, 0)
  const zoneTotals = [0, 0, 0, 0]
  const presetTotals = new Map()
  for (const item of summaries) {
    item.input_heatmap_zones.forEach((count, index) => { zoneTotals[index] += count })
    const { palette, sound, animationScale, highContrast } = item.active_sensory_preset
    const summary = [
      palette === 'twilight' ? 'Twilight' : 'Daylight',
      sound === 'haptics' ? 'Haptics' : sound === 'muted' ? 'Muted' : 'Sound',
      animationScale === 0 ? 'Still' : animationScale === 0.5 ? 'Less motion' : 'Gentle motion',
      ...(highContrast ? ['High contrast'] : []),
    ].join(' · ')
    presetTotals.set(summary, (presetTotals.get(summary) ?? 0) + item.time_on_task_ms)
  }
  const seconds = Math.round(elapsed / 1000)
  const peakZone = zoneTotals.indexOf(Math.max(...zoneTotals))
  const preferred = [...presetTotals].sort((a, b) => b[1] - a[1])[0]?.[0]
  return `<dl class="summary-grid">
    <div><dt>Time on task</dt><dd>${Math.floor(seconds / 60)}m ${seconds % 60}s</dd></div>
    <div><dt>Most-used input zone</dt><dd>${zoneTotals[peakZone] ? zones[peakZone] : '—'}</dd></div>
    <div><dt>Most-used sensory preset</dt><dd>${preferred ?? '—'}</dd></div>
    </dl><div class="summary-actions"><button class="quiet-button" data-clear>Clear play history</button></div>`
}

const updateMessages = {
  current: 'This is the latest version.',
  offline: 'Can’t reach the server. Try again when online.',
  unavailable: 'Updates apply when the app is installed from an HTTPS address.',
  failed: 'The update didn’t download. The current version stays in use.',
  updating: 'Updating…',
  refreshing: 'Downloading everything again…',
}

export function settingsDialog({ entries, profile, telemetry, update, exit, about, updates }) {
  const dialog = document.createElement('dialog')
  dialog.className = 'settings-dialog'
  dialog.setAttribute('aria-labelledby', 'settings-title')
  dialog.innerHTML = `<header class="dialog-header"><div><h2 id="settings-title">Controls</h2>
    <p>Adjust play for your child.</p></div><button class="close-dialog" aria-label="Close controls" autofocus>${icon('close')}</button></header>
    <div class="settings-nav" role="tablist" aria-label="Controls">
      <button id="tab-play" role="tab" aria-selected="true" aria-controls="panel-play">Play</button>
      <button id="tab-touch" role="tab" aria-selected="false" aria-controls="panel-touch" tabindex="-1">Touch</button>
      <button id="tab-game" role="tab" aria-selected="false" aria-controls="panel-game" tabindex="-1">Games</button>
      <button id="tab-summary" role="tab" aria-selected="false" aria-controls="panel-summary" tabindex="-1">Summary</button>
    </div>
    <section id="panel-play" role="tabpanel" aria-labelledby="tab-play" class="settings-panel">
      ${select('palette', 'Color palette', [['game_default', 'Game default'], ['daylight', 'Daylight'], ['twilight', 'Twilight']])}
      ${select('animationScale', 'Motion', [[1, 'Gentle'], [0.5, 'Less motion'], [0, 'Still']])}
      ${toggle('highContrast', 'High-contrast outlines')}
      ${select('animalArt', 'Animal pictures', [['illustrations', 'Drawings'], ['photos', 'Photos']])}
      ${select('soundStyle', 'Sound effects', [['gentle', 'Gentle'], ['upbeat', 'Upbeat'], ['off', 'Off']])}
      ${select('voiceStyle', 'Voice-over', [['playful', 'Playful'], ['device', 'Device voice'], ['off', 'Off']])}
      ${toggle('keepItems', 'Same shapes and instruments on restart')}
      ${toggle('tts_on_select', 'Speak game names')}
      ${toggle('muted', 'Mute sound')}
      <label class="setting"><span>Volume</span><input type="range" min="0" max="1" step="0.05" name="volume"></label>
      <label class="setting"><span>Voice volume</span><input type="range" min="0" max="1" step="0.05" name="voiceVolume"></label>
    </section>
    <section id="panel-touch" role="tabpanel" aria-labelledby="tab-touch" class="settings-panel" hidden>
      ${select('launch_mode', 'Launch a game', [['instant_tap', 'Instant tap'], ['dwell_300ms', 'Hold ⅓ second'], ['dwell_600ms', 'Hold ⅔ second'], ['dwell_1000ms', 'Hold 1 second']])}
      ${toggle('largeTouches', 'Accept whole-hand presses')}
      ${select('touchTolerance', 'Finger movement during a tap', [['standard', 'Standard'], ['relaxed', 'Generous']])}
      ${select('repeatGuard', 'Ignore repeat taps', [[0, 'Off'], [500, 'Within ½ second'], [1000, 'Within 1 second'], [2000, 'Within 2 seconds']])}
      ${select('exitHold', 'Hold to open Controls, go Back or Restart', [[0, 'Off'], [1000, 'Hold 1 second'], [2000, 'Hold 2 seconds']])}
      ${select('scanning', 'Switch scanning', [['off', 'Off'], ['slow', 'Slow'], ['steady', 'Steady']])}
    </section>
    <section id="panel-game" role="tabpanel" aria-labelledby="tab-game" class="settings-panel" hidden>
      ${entries.filter(({ manifest }) => gameSettings[manifest.id]).map(({ manifest }) => `<details${entries.length === 1 ? ' open' : ''}><summary>${manifest.title}</summary>${gameSettings[manifest.id]?.join('') ?? ''}</details>`).join('')}
    </section>
    <section id="panel-summary" role="tabpanel" aria-labelledby="tab-summary" class="settings-panel" hidden></section>
    <div class="about-row"><span>Version ${about?.version ?? 'dev'}${about?.build ? ` · build ${about.build}` : ''}</span>
      <button class="quiet-button" data-check-updates type="button">Check for updates</button>
      <button class="quiet-button" data-force-refresh type="button">Force refresh</button><span class="update-status" role="status"></span></div>
    <footer class="dialog-footer">${exit ? `<button class="quiet-button" data-exit>${icon('home')} Return to games</button>` : ''}
      <button class="done-button">Done</button>
    </footer>`
  const refreshProfile = (value) => {
    for (const field of dialog.querySelectorAll('[name]')) {
      const data = value[field.name]
      if (field.name === 'snackFoods') field.checked = data.includes(field.value)
      else if (field.type === 'checkbox') field.checked = data
      else field.value = data
    }
    const checked = [...dialog.querySelectorAll('[name="snackFoods"]:checked')]
    for (const field of dialog.querySelectorAll('[name="snackFoods"]')) field.disabled = field.checked && checked.length === 1
  }
  refreshProfile(profile.value)
  dialog.addEventListener('change', ({ target }) => {
    if (!target.name) return
    const value = target.name === 'snackFoods' ? [...dialog.querySelectorAll('[name="snackFoods"]:checked')].map((field) => field.value)
      : target.type === 'checkbox' ? target.checked
      : target.matches('[name="volume"], [name="voiceVolume"], [name="animationScale"], [name="repeatGuard"], [name="exitHold"]') ? Number(target.value) : target.value
    refreshProfile(update({ [target.name]: value }))
  })
  const summary = dialog.querySelector('#panel-summary')
  summary.innerHTML = summarize(telemetry.summaries)
  summary.addEventListener('click', ({ target }) => {
    if (!target.closest('[data-clear]')) return
    if (!window.confirm('Clear the play history on this device?')) return
    telemetry.clear()
    summary.innerHTML = summarize(telemetry.summaries)
    dialog.querySelector('#tab-summary').focus()
  })
  const tabs = [...dialog.querySelectorAll('[role="tab"]')]
  function activate(tab) {
    for (const item of tabs) {
      const active = item === tab
      item.setAttribute('aria-selected', active)
      item.tabIndex = active ? 0 : -1
      dialog.querySelector('#' + item.getAttribute('aria-controls')).hidden = !active
    }
    tab.focus()
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(tab))
    tab.addEventListener('keydown', (event) => {
      const next = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key]
      if (next === undefined) return
      event.preventDefault()
      activate(tabs[next])
    })
  })
  const updateButtons = [...dialog.querySelectorAll('[data-check-updates], [data-force-refresh]')]
  const runUpdate = async (pending, action) => {
    const status = dialog.querySelector('.update-status')
    for (const button of updateButtons) button.disabled = true
    status.textContent = pending
    const result = updates ? await action() : 'unavailable'
    status.textContent = updateMessages[result]
    if (!['updating', 'refreshing'].includes(result)) for (const button of updateButtons) button.disabled = false
  }
  dialog.querySelector('[data-check-updates]').addEventListener('click', () => runUpdate('Checking…', () => updates.checkNow()))
  dialog.querySelector('[data-force-refresh]').addEventListener('click', () => {
    if (!window.confirm('Download the whole app again from the server? Any game in progress will restart.')) return
    runUpdate('Contacting the server…', () => updates.forceRefresh())
  })
  for (const button of dialog.querySelectorAll('.close-dialog, .done-button')) button.addEventListener('click', () => dialog.close())
  dialog.querySelector('[data-exit]')?.addEventListener('click', () => {
    dialog.close('exit')
    exit()
  })
  return dialog
}
