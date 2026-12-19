import { catalog, scene } from '../../packages/core-assets/index.js'
import { bindActivation, forgivingHitbox } from '../../packages/core-input/index.js'
import { defineActivity } from '../../packages/core-shell/activity.js'
import { createRoundDealer } from '../../packages/core-shell/round.js'
import { card, instrumentArt } from './art.js'

export { card }
const gardenInstruments = Object.fromEntries(catalog.instruments.map(({ id, label }) => [id, label]))

const dealInstruments = createRoundDealer(Object.keys(gardenInstruments))

export const game = defineActivity((stage, ctx) => {
  stage.innerHTML = `<div class="stage-scenery garden-scenery">${scene(card)}</div><div class="garden-instruments"></div>`
  const tray = stage.querySelector('.garden-instruments')
  const round = dealInstruments(ctx.preset.keepItems)
  let preset
  let events
  let invite = []
  ctx.signal.addEventListener('abort', () => events?.abort(), { once: true })

  function clearInvite() {
    invite.forEach(clearTimeout)
    invite = []
    tray.querySelectorAll('.is-inviting').forEach((button) => button.classList.remove('is-inviting'))
  }

  // After a play, gently light the next instrument to invite someone else's turn.
  function inviteTurn(index) {
    clearInvite()
    if (!preset.gardenGlow) return
    const next = tray.children[(index + 1) % tray.children.length]
    invite = [
      ctx.later(() => next.classList.add('is-inviting'), 900),
      ctx.later(() => next.classList.remove('is-inviting'), 7000),
    ]
  }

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
        inviteTurn(index)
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
    if (!value.gardenGlow) clearInvite()
    if (changed) displayInstruments(value.gardenInstrument === 'all' ? round : [value.gardenInstrument])
    if (!value.gardenPulse) tray.querySelectorAll('.playing').forEach((button) => button.classList.remove('playing'))
  } }
})
