import { animalPhoto, animalPortrait, catalog, icon, shapeSvg } from '../../packages/core-assets/index.js'
import { bindActivation, forgivingHitbox, nudge } from '../../packages/core-input/index.js'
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

const countOptions = ['2', '4'].map((value) => [value, `${value} choices`, countIcon(value)])

// Each picker shows only its current value and opens a short menu. Picker controls
// stay out of switch scanning so a scan pass reaches the choices quickly.
const picker = (name, label, options, align) => `<div class="find-picker" data-name="${name}" data-align="${align}">
  <button class="find-toggle" type="button" data-switch data-no-scan aria-haspopup="true" aria-expanded="false" aria-label="${label}"><span class="find-current"></span><span class="find-caret" aria-hidden="true">▾</span></button>
  <div class="find-menu" role="menu" hidden>${options.map(([value, text, art]) => `<button class="find-option" type="button" role="menuitemradio" data-switch data-no-scan data-value="${value}" aria-checked="false">${art}<span>${text}</span></button>`).join('')}</div>
</div>`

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
    <div class="find-top">
      ${picker('findCategory', 'What to find', categoryOptions, 'start')}
      <button class="find-prompt" data-switch type="button"><span class="find-speaker" aria-hidden="true">${icon('speaker')}</span><span class="find-text" aria-live="polite"></span></button>
      ${picker('findChoices', 'Choices shown', countOptions, 'end')}
    </div>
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
    if (found) {
      // With "next on tap", a tap on any picture or the prompt after a find moves on.
      if (preset.findPace === 'tap' && !pending) {
        ctx.input(event)
        next()
      }
      return
    }
    ctx.input(event)
    if (item.id === round.target.id) {
      found = true
      button.classList.remove('is-hint')
      button.classList.add('is-found')
      board.classList.add('is-done')
      ctx.audio.tone(523.25)
      ctx.audio.speakOnce(catalog.phrases.found)
      pending = preset.findPace === 'tap' ? undefined : ctx.later(next, Number(preset.findPace))
      return
    }
    misses++
    nudge(button)
    say()
    if (misses >= 2) board.children[round.choices.indexOf(round.target)].classList.add('is-hint')
  }

  function next() {
    clearTimeout(pending)
    round = makeRound({ category: preset.findCategory, count: Number(preset.findChoices), previous: round?.target.id })
    const reset = () => {
      misses = 0
      found = false
      draw()
    }
    if (!introduced) {
      introduced = true
      reset()
      // Let the game title finish before the first prompt.
      pending = ctx.later(say, 1400)
      return
    }
    // Fade the old pictures out before the new ones appear.
    // Taps on the fading pictures are ignored until the new ones are drawn.
    found = true
    board.classList.add('is-leaving')
    pending = ctx.later(() => {
      pending = undefined
      reset()
      board.classList.remove('is-leaving')
      say()
    }, 300)
  }

  const pickers = [...stage.querySelectorAll('.find-picker')]
  function setOpen(target) {
    for (const item of pickers) {
      const open = item === target
      item.querySelector('.find-menu').hidden = !open
      item.querySelector('.find-toggle').setAttribute('aria-expanded', open)
    }
  }
  for (const item of pickers) {
    const toggle = item.querySelector('.find-toggle')
    bindActivation(toggle, (event) => {
      ctx.input(event)
      const opening = toggle.getAttribute('aria-expanded') !== 'true'
      setOpen(opening ? item : undefined)
      if (opening) item.querySelector('[aria-checked="true"]')?.focus({ preventScroll: true })
    }, { signal: ctx.signal })
    for (const button of item.querySelectorAll('.find-option')) {
      bindActivation(button, (event) => {
        ctx.input(event)
        setOpen()
        toggle.focus({ preventScroll: true })
        if (preset[item.dataset.name] !== button.dataset.value) ctx.update({ [item.dataset.name]: button.dataset.value })
      }, { signal: ctx.signal })
    }
  }
  document.addEventListener('pointerdown', (event) => {
    if (!event.target.closest?.('.find-picker')) setOpen()
  }, { capture: true, signal: ctx.signal })
  stage.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !pickers.some((item) => !item.querySelector('.find-menu').hidden)) return
    event.preventDefault()
    setOpen()
  }, { signal: ctx.signal })

  bindActivation(promptButton, (event) => {
    if (found) return choose(undefined, promptButton, event)
    ctx.input(event)
    say()
  }, { signal: ctx.signal })

  return { preset(value) {
    const changed = !preset || ['findCategory', 'findChoices', 'animalArt'].some((key) => value[key] !== preset[key])
    preset = value
    for (const item of pickers) item.hidden = !value.findPickers
    if (!value.findPickers) setOpen()
    for (const item of pickers) {
      for (const button of item.querySelectorAll('.find-option')) {
        const selected = value[item.dataset.name] === button.dataset.value
        button.setAttribute('aria-checked', selected)
        if (selected) item.querySelector('.find-current').innerHTML = button.innerHTML
      }
    }
    if (changed) next()
    // Switching away from "next on tap" after a find starts the new timer.
    else if (found && !pending && value.findPace !== 'tap') pending = ctx.later(next, Number(value.findPace))
  } }
})
