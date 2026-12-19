import { animalPhoto, animalPortrait, catalog, scene } from '../../packages/core-assets/index.js'
import { bindActivation, forgivingHitbox } from '../../packages/core-input/index.js'
import { defineActivity } from '../../packages/core-shell/activity.js'
import { card } from './art.js'

export { card }
const animals = catalog.animals

export const game = defineActivity((stage, ctx) => {
  stage.innerHTML = `<div class="stage-scenery">${scene(card)}</div>
    <button class="barn-door" aria-label="Open the barn door" aria-expanded="false" data-switch>
      <span class="barn-animal" aria-hidden="true"></span>
      <span class="door-panel left" aria-hidden="true"></span><span class="door-panel right" aria-hidden="true"></span>
    </button><p class="animal-label" role="status"></p>`
  // The door is the only target in the scene, so presses well around it open it too.
  const door = forgivingHitbox(stage.querySelector('button'), { reach: 1 })
  const face = stage.querySelector('.barn-animal')
  const panels = [...door.querySelectorAll('.door-panel')]
  const label = stage.querySelector('.animal-label')
  let open = false
  let index = 0
  let art
  let activation
  let pendingReveal
  let greetingTimer
  function drawAnimal() {
    const { id } = animals[index]
    face.innerHTML = art === 'photos' ? `<img alt="" src="${animalPhoto(id)}">` : animalPortrait(id)
  }
  async function greetAfterOpening(animal) {
    const reveal = Symbol()
    pendingReveal = reveal
    const opening = panels.flatMap((panel) => panel.getAnimations().map((animation) => animation.finished))
    await Promise.allSettled(opening)
    if (ctx.signal.aborted || pendingReveal !== reveal) return
    greetingTimer = setTimeout(() => {
      const greeting = `Hello, ${animal.label.toLowerCase()}!`
      label.textContent = greeting
      ctx.audio.speakOnce(greeting, { rate: 1.05, pitch: 1.22 })
    }, 1500)
  }
  function toggle() {
    open = !open
    if (open) drawAnimal()
    door.setAttribute('aria-expanded', open)
    door.setAttribute('aria-label', open ? 'Close the barn door' : 'Open the barn door')
    if (open) {
      greetAfterOpening(animals[index])
    } else {
      pendingReveal = undefined
      clearTimeout(greetingTimer)
      label.textContent = ''
      index = (index + 1) % animals.length
    }
    bindDoor()
  }
  ctx.signal.addEventListener('abort', () => {
    activation?.abort()
    clearTimeout(greetingTimer)
  }, { once: true })
  let dwell
  function bindDoor() {
    activation?.abort()
    activation = new AbortController()
    bindActivation(door, (event) => {
      ctx.input(event)
      toggle()
    }, {
      dwell: dwell && !open ? 450 : 0,
      tapDuringDwell: true,
      signal: activation.signal,
    })
  }
  return { preset(value) {
    art = value.animalArt
    dwell = value.barnDwell
    drawAnimal()
    bindDoor()
  } }
})
