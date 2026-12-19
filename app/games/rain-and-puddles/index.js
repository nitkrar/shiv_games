import { scene } from '../../packages/core-assets/index.js'
import { bindActivation, forgivingHitbox, InputSurface } from '../../packages/core-input/index.js'
import { defineActivity } from '../../packages/core-shell/activity.js'
import { card, umbrellaIcon } from './art.js'

export { card }

export const game = defineActivity((stage, ctx) => {
  stage.innerHTML = `<div class="stage-scenery">${scene(card)}</div><div class="rain-effects" aria-hidden="true"></div>
    <button class="umbrella-control" data-switch aria-pressed="true" aria-label="Close umbrella">${umbrellaIcon}</button>`
  const effects = stage.querySelector('.rain-effects')
  const umbrella = forgivingHitbox(stage.querySelector('button'))
  let preset
  const lastDrops = new Map()
  // Dragging keeps drawing ripples, but chimes at most every 300 ms so it never becomes a drone.
  const lastChimes = new Map()
  const pitch = [261.63, 293.66, 329.63, 392, 440]
  function splash(event, quiet = false) {
    if (!preset) return
    const bounds = stage.getBoundingClientRect()
    const x = event ? Math.min(98, Math.max(2, (event.clientX - bounds.left) / bounds.width * 100)) : 50
    const y = event ? Math.min(97, Math.max(8, (event.clientY - bounds.top) / bounds.height * 100)) : 72
    const cluster = preset.rainDensity === 'steady' ? 3 : 1
    for (let i = 0; i < cluster; i++) {
      if (effects.childElementCount >= 30) effects.firstElementChild.remove()
      const ripple = document.createElement('span')
      ripple.className = 'ripple'
      ripple.style.left = `${x + (i === 0 ? 0 : i === 1 ? -3 : 3)}%`
      ripple.style.top = `${y + (i === 0 ? 0 : i === 1 ? 3 : -2)}%`
      effects.append(ripple)
      ctx.later(() => ripple.remove(), 800)
    }
    ctx.input(event)
    if (quiet) return
    if (preset.rainAudio === 'haptics') ctx.audio.triggerHaptic()
    else ctx.audio.tone(pitch[Math.min(pitch.length - 1, Math.floor(x / 20))])
  }
  new InputSurface(stage, {
    capture: true,
    start(event) {
      if (event.target.closest('button')) return false
      lastDrops.set(event.pointerId, performance.now())
      lastChimes.set(event.pointerId, performance.now())
      splash(event)
    },
    move(event) {
      const now = performance.now()
      if (now - lastDrops.get(event.pointerId) < 115) return
      lastDrops.set(event.pointerId, now)
      const quiet = now - lastChimes.get(event.pointerId) < 300
      if (!quiet) lastChimes.set(event.pointerId, now)
      splash(event, quiet)
    },
    end: (event) => { lastDrops.delete(event.pointerId); lastChimes.delete(event.pointerId) },
    cancel: (event) => { lastDrops.delete(event.pointerId); lastChimes.delete(event.pointerId) },
  }, ctx.signal)
  bindActivation(umbrella, () => {
    const open = umbrella.getAttribute('aria-pressed') !== 'true'
    umbrella.setAttribute('aria-pressed', open)
    umbrella.setAttribute('aria-label', open ? 'Close umbrella' : 'Open umbrella')
    stage.dataset.umbrella = open ? 'open' : 'closed'
    splash()
  }, { signal: ctx.signal })
  stage.tabIndex = 0
  stage.dataset.switch = ''
  stage.setAttribute('aria-label', 'Rain play area. Press Space or Enter to make a splash.')
  stage.addEventListener('keydown', (event) => {
    if (event.target !== stage || ![' ', 'Enter'].includes(event.key) || event.repeat) return
    event.preventDefault()
    splash()
  }, { signal: ctx.signal })
  return { preset(value) { preset = value }, idle(level) { if (level) effects.replaceChildren() } }
})
