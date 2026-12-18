import { scene } from '../../graphics.js'
import { bindActivation, forgivingHitbox } from '../../packages/core-input/index.js'
import { gardenInstruments } from '../../packages/core-profile/index.js'
import { defineActivity } from '../../packages/core-shell/activity.js'
import { createRoundDealer } from '../../packages/core-shell/round.js'
import { instrumentArt } from './art.js'

const dealInstruments = createRoundDealer(Object.keys(gardenInstruments))

export const game = defineActivity((stage, ctx) => {
  stage.innerHTML = `<div class="stage-scenery garden-scenery">${scene('garden')}</div><div class="garden-instruments"></div>`
  const tray = stage.querySelector('.garden-instruments')
  const round = dealInstruments()
  let preset
  let events
  ctx.signal.addEventListener('abort', () => events?.abort(), { once: true })

  function displayInstruments(instruments) {
    events?.abort()
    events = new AbortController()
    tray.innerHTML = instruments.map((id) => `<button class="instrument" data-switch>${instrumentArt(id)}<span>${gardenInstruments[id]}</span></button>`).join('')
    for (const [index, button] of Array.from(tray.children).entries()) {
      const id = instruments[index]
      const label = gardenInstruments[id]
      let removal
      bindActivation(forgivingHitbox(button), (event) => {
        ctx.input(event)
        if (preset.gardenLabels) ctx.audio.speakOnce(label)
        ctx.audio.playSample(new URL(`./assets/${id}-${preset.soundStyle}.wav`, import.meta.url))
        if (!preset.gardenPulse) return
        clearTimeout(removal)
        button.classList.remove('playing')
        void button.offsetWidth
        button.classList.add('playing')
        removal = ctx.later(() => button.classList.remove('playing'), 1050)
      }, { travel: 32, signal: events.signal })
    }
  }

  return { preset(value) {
    const changed = value.gardenInstrument !== preset?.gardenInstrument
    preset = value
    if (changed) displayInstruments(value.gardenInstrument === 'all' ? round : [value.gardenInstrument])
    if (!value.gardenPulse) tray.querySelectorAll('.playing').forEach((button) => button.classList.remove('playing'))
  } }
})
