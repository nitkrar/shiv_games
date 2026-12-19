import { bindActivation, forgivingHitbox, InputSurface } from '../../packages/core-input/index.js'
import { defineActivity } from '../../packages/core-shell/activity.js'
import { createRoundDealer } from '../../packages/core-shell/round.js'
import { catalog, shapeSvg } from '../../packages/core-assets/index.js'
export { card } from './art.js'


const dealShapes = createRoundDealer(catalog.shapes)

export const game = defineActivity((stage, ctx) => {
  const shapes = dealShapes()
  stage.innerHTML = `<div class="nest-board">
    <div class="shape-targets">${shapes.map((shape) => `<button class="shape-target" aria-label="${shape.label} nest" data-switch>${shapeSvg(shape, { outline: true })}</button>`).join('')}</div>
    <div class="shape-pieces">${shapes.map((shape) => `<button class="shape-piece" aria-label="Pick up ${shape.label.toLowerCase()}" aria-pressed="false" data-switch>${shapeSvg(shape)}</button>`).join('')}</div></div>
    <button class="rotate-piece" data-switch hidden>Turn shape</button><span class="sr-only" role="status"></span>`
  const pieces = [...stage.querySelectorAll('.shape-piece')].map(forgivingHitbox)
  const targets = [...stage.querySelectorAll('.shape-target')].map(forgivingHitbox)
  const rotate = stage.querySelector('.rotate-piece')
  const status = stage.querySelector('[role="status"]')
  const placed = new Set()
  const angles = shapes.map(() => 0)
  let choice
  let preset
  let drag
  function select(index) {
    choice = index
    pieces.forEach((piece, i) => piece.setAttribute('aria-pressed', i === index))
    rotate.disabled = index === undefined
  }
  function place(index) {
    placed.add(index)
    if (choice === index) select()
    pieces[index].style.visibility = 'hidden'
    targets[index].innerHTML = shapeSvg(shapes[index])
    targets[index].setAttribute('aria-label', `Take out ${shapes[index].label.toLowerCase()}`)
    targets[index].classList.add('is-placed')
    status.textContent = `${shapes[index].label} fits!`
    ctx.audio.tone([330, 392, 440][index])
  }
  targets.forEach((target, index) => bindActivation(target, (event) => {
    ctx.input(event)
    if (placed.delete(index)) {
      pieces[index].style.visibility = ''
      target.innerHTML = shapeSvg(shapes[index], { outline: true })
      target.setAttribute('aria-label', `${shapes[index].label} nest`)
      target.classList.remove('is-placed')
    } else if (choice === index) {
      place(index)
    }
  }, { travel: 30, signal: ctx.signal }))
  pieces.forEach((piece, index) => {
    const resetDrag = () => {
      piece.classList.remove('is-dragging')
      piece.style.translate = ''
      drag = undefined
    }
    new InputSurface(piece, {
      capture: true,
      start(event) {
        if (drag) return false
        ctx.input(event)
        drag = { pointer: event.pointerId, x: event.clientX, y: event.clientY }
      },
      move(event) {
        const dx = event.clientX - drag.x
        const dy = event.clientY - drag.y
        if (!drag.moved && Math.hypot(dx, dy) < (event.pointerType === 'touch' ? 18 : 7)) return
        drag.moved = true
        piece.classList.add('is-dragging')
        piece.style.translate = `${dx}px ${dy}px`
      },
      end(event) {
        if (drag.moved) {
          const target = targets[index].getBoundingClientRect()
          const item = piece.getBoundingClientRect()
          const distance = Math.hypot(item.left + item.width / 2 - target.left - target.width / 2, item.top + item.height / 2 - target.top - target.height / 2)
          if (distance < target.width * 0.78) place(index)
          ctx.input(event)
        } else if (preset.tapToPlace || preset.allowRotation) {
          select(index)
        }
        resetDrag()
      },
      cancel: resetDrag,
    }, ctx.signal)
    piece.addEventListener('click', (event) => {
      if (event.detail === 0) { select(index); ctx.input() }
    }, { signal: ctx.signal })
  })
  bindActivation(rotate, () => {
    if (choice === undefined) return
    angles[choice] = (angles[choice] + 45) % 360
    pieces[choice].style.setProperty('--turn', `${angles[choice]}deg`)
  }, { signal: ctx.signal })
  select()
  return { preset(value) {
    preset = value
    rotate.hidden = !value.allowRotation
    if (!value.allowRotation) {
      angles.fill(0)
      pieces.forEach((piece) => piece.style.removeProperty('--turn'))
    }
  } }
})
