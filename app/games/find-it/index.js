import { animalPhoto, animalPortrait, catalog, icon, shapeSvg } from '../../packages/core-assets/index.js'
import { bindActivation, forgivingHitbox } from '../../packages/core-input/index.js'
import { defineActivity } from '../../packages/core-shell/activity.js'
import { blobPath, card } from './art.js'
import { label, makeRound } from './round.js'

export { card }

function choiceArt(item, preset, shapeColor) {
  if (item.animal) return preset.animalArt === 'photos' ? `<img alt="" src="${animalPhoto(item.animal.id)}">` : animalPortrait(item.animal.id)
  if (item.shape) {
    const color = item.color ?? shapeColor
    return shapeSvg(item.shape, { fill: color.fill, side: color.side })
  }
  return shapeSvg({ path: blobPath }, { fill: item.color.fill, side: item.color.side })
}

export const game = defineActivity((stage, ctx) => {
  stage.innerHTML = `<div class="find-play">
    <button class="find-prompt" data-switch type="button"><span class="find-speaker" aria-hidden="true">${icon('speaker')}</span><span class="find-text" aria-live="polite"></span></button>
    <div class="find-choices"></div></div>`
  const promptButton = forgivingHitbox(stage.querySelector('.find-prompt'))
  const text = stage.querySelector('.find-text')
  const board = stage.querySelector('.find-choices')
  let preset
  let round
  let misses = 0
  let found = false
  let events
  let introduced = false
  let pending
  ctx.signal.addEventListener('abort', () => events?.abort(), { once: true })

  const say = () => ctx.audio.speakOnce(round.prompt)

  function draw() {
    events?.abort()
    events = new AbortController()
    const shapeColor = catalog.colors[Math.floor(Math.random() * catalog.colors.length)]
    text.textContent = round.prompt
    board.dataset.count = round.choices.length
    board.classList.remove('is-done')
    board.innerHTML = round.choices.map((item) => `<button class="find-choice" data-switch type="button" aria-label="${label(item)}">${choiceArt(item, preset, shapeColor)}</button>`).join('')
    for (const [index, button] of [...board.children].entries()) {
      bindActivation(forgivingHitbox(button), (event) => choose(round.choices[index], button, event), { travel: 32, signal: events.signal })
    }
  }

  function choose(item, button, event) {
    if (found) return
    ctx.input(event)
    if (item.id === round.target.id) {
      found = true
      button.classList.remove('is-hint')
      button.classList.add('is-found')
      board.classList.add('is-done')
      ctx.audio.tone(523.25)
      ctx.audio.speakOnce(catalog.phrases.found)
      pending = ctx.later(next, 2400)
      return
    }
    misses++
    say()
    if (misses >= 2) board.children[round.choices.indexOf(round.target)].classList.add('is-hint')
  }

  function next() {
    clearTimeout(pending)
    round = makeRound({ category: preset.findCategory, count: Number(preset.findChoices), previous: round?.target.id })
    misses = 0
    found = false
    draw()
    if (introduced) say()
    else {
      introduced = true
      // Let the game title finish before the first prompt.
      pending = ctx.later(say, 1400)
    }
  }

  bindActivation(promptButton, (event) => {
    ctx.input(event)
    say()
  }, { signal: ctx.signal })

  return { preset(value) {
    const changed = !preset || ['findCategory', 'findChoices', 'animalArt'].some((key) => value[key] !== preset[key])
    preset = value
    if (changed) next()
  } }
})
