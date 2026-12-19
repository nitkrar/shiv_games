import { animalPhoto, animalPortrait, catalog, icon, shapeSvg } from '../../packages/core-assets/index.js'
import { bindActivation, forgivingHitbox } from '../../packages/core-input/index.js'
import { defineActivity } from '../../packages/core-shell/activity.js'
import { blobPath, card } from './art.js'
import { label, makeRound } from './round.js'

export { card }

const color = (id) => catalog.colors.find((item) => item.id === id)
const shape = (id) => catalog.shapes.find((item) => item.id === id)
const tinted = (path, { fill, side }) => shapeSvg({ path }, { fill, side })

const categoryOptions = [
  ['animals', 'Animals', animalPortrait('cow')],
  ['colors', 'Colors', tinted(blobPath, color('red'))],
  ['shapes', 'Shapes', tinted(shape('triangle').path, color('blue'))],
  ['colored_shapes', 'Colors + shapes', tinted(shape('star').path, color('yellow'))],
]
const countIcon = (count) => `<svg viewBox="0 0 24 24" aria-hidden="true">${(count === '2' ? [[3, 7], [13, 7]] : [[3, 3], [13, 3], [3, 13], [13, 13]])
  .map(([x, y]) => `<rect x="${x}" y="${y}" width="8" height="${count === '2' ? 10 : 8}" rx="2" fill="currentColor"/>`).join('')}</svg>`

// Picker buttons stay out of switch scanning so a scan pass reaches the choices quickly.
const option = (name, value, text, art) => `<button class="find-option" type="button" data-switch data-no-scan data-name="${name}" data-value="${value}" aria-pressed="false">${art}<span class="find-option-label">${text}</span></button>`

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
    <div class="find-options">
      <div class="find-group" role="group" aria-label="What to find">${categoryOptions.map(([value, text, art]) => option('findCategory', value, text, art)).join('')}</div>
      <div class="find-group" role="group" aria-label="Choices shown">${['2', '4'].map((value) => option('findChoices', value, `${value} choices`, countIcon(value))).join('')}</div>
    </div>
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

  for (const button of stage.querySelectorAll('.find-option')) {
    bindActivation(button, (event) => {
      ctx.input(event)
      if (preset[button.dataset.name] !== button.dataset.value) ctx.update({ [button.dataset.name]: button.dataset.value })
    }, { signal: ctx.signal })
  }

  bindActivation(promptButton, (event) => {
    ctx.input(event)
    say()
  }, { signal: ctx.signal })

  return { preset(value) {
    const changed = !preset || ['findCategory', 'findChoices', 'animalArt'].some((key) => value[key] !== preset[key])
    preset = value
    for (const button of stage.querySelectorAll('.find-option')) button.setAttribute('aria-pressed', value[button.dataset.name] === button.dataset.value)
    if (changed) next()
  } }
})
