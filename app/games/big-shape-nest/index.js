import { catalog, icon, shapeSvg } from '../../packages/core-assets/index.js'
import { bindActivation, forgivingHitbox, InputSurface, nudge, tapSlop } from '../../packages/core-input/index.js'
import { motionAmount } from '../../packages/core-theme/index.js'
import { defineActivity } from '../../packages/core-shell/activity.js'
import { createRoundDealer } from '../../packages/core-shell/round.js'
export { card } from './art.js'

const dealShapes = createRoundDealer(catalog.shapes)

function overlaps(a, b, reach = 0.25) {
  const padX = b.width * reach
  const padY = b.height * reach
  return a.left < b.right + padX && a.right > b.left - padX && a.top < b.bottom + padY && a.bottom > b.top - padY
}

export const game = defineActivity((stage, ctx) => {
  const shapes = dealShapes(ctx.preset.keepItems)
  stage.innerHTML = `<div class="nest-board">
    <div class="shape-targets">${shapes.map((shape) => `<button class="shape-target" aria-label="${shape.label} nest" data-switch>${shapeSvg(shape, { outline: true })}</button>`).join('')}</div>
    <div class="shape-pieces">${shapes.map((shape) => `<button class="shape-piece" aria-label="Pick up ${shape.label.toLowerCase()}" aria-pressed="false" data-switch>${shapeSvg(shape)}</button>`).join('')}</div></div>
    <button class="rotate-piece" data-switch hidden>Turn shape</button>
    <button class="nest-again" data-switch hidden aria-label="Play again">${icon('restart')}</button><span class="sr-only" role="status"></span>`
  const pieces = [...stage.querySelectorAll('.shape-piece')].map(forgivingHitbox)
  const targets = [...stage.querySelectorAll('.shape-target')].map(forgivingHitbox)
  const rotate = stage.querySelector('.rotate-piece')
  const again = forgivingHitbox(stage.querySelector('.nest-again'))
  const status = stage.querySelector('[role="status"]')
  const placed = new Set()
  const moving = new Set()
  const angles = shapes.map(() => 0)
  let choice
  let preset
  let drag

  const duration = (ms) => preset && motionAmount(preset) ? ms : 0

  function select(index) {
    choice = index
    pieces.forEach((piece, i) => piece.setAttribute('aria-pressed', i === index))
    // The matching nest glows while its piece is picked up.
    targets.forEach((target, i) => target.classList.toggle('is-wanted', i === index))
    rotate.disabled = index === undefined
  }

  function place(index) {
    placed.add(index)
    if (choice === index) select()
    pieces[index].style.visibility = 'hidden'
    targets[index].innerHTML = shapeSvg(shapes[index])
    targets[index].setAttribute('aria-label', `${shapes[index].label} fits`)
    targets[index].classList.add('is-placed')
    status.textContent = `${shapes[index].label} fits!`
    ctx.audio.tone([330, 392, 440][index])
    if (placed.size === shapes.length) ctx.later(finish, 900)
  }

  // Every shape is home: one calm chime, then a large button to play again.
  function finish() {
    ctx.audio.tone(523.25)
    status.textContent = 'All the shapes are home!'
    again.hidden = false
    stage.classList.add('is-complete')
    for (const target of targets) target.dataset.noScan = ''
    again.focus({ preventScroll: true })
  }

  function glide(index, from, to, done) {
    const piece = pieces[index]
    moving.add(index)
    piece.classList.add('is-dragging')
    piece.style.translate = ''
    const motion = piece.animate([{ translate: `${from[0]}px ${from[1]}px` }, { translate: `${to[0]}px ${to[1]}px` }], {
      duration: duration(380),
      easing: 'cubic-bezier(.3, .7, .4, 1)',
      fill: 'forwards',
    })
    motion.finished.then(() => {
      if (ctx.signal.aborted) return
      motion.cancel()
      piece.classList.remove('is-dragging')
      moving.delete(index)
      done?.()
    }, () => moving.delete(index))
  }

  // Pull a piece from its current offset into its nest.
  function snap(index, from = [0, 0]) {
    const piece = pieces[index].getBoundingClientRect()
    const target = targets[index].getBoundingClientRect()
    const to = [
      from[0] + target.left + target.width / 2 - piece.left - piece.width / 2,
      from[1] + target.top + target.height / 2 - piece.top - piece.height / 2,
    ]
    glide(index, from, to, () => place(index))
  }

  // Placed shapes stay put; tapping one plays its chime again.
  targets.forEach((target, index) => bindActivation(target, (event) => {
    ctx.input(event)
    if (placed.has(index)) {
      ctx.audio.tone([330, 392, 440][index])
      nudge(target)
    } else if (choice === index && !moving.has(index)) {
      snap(index)
    }
  }, { travel: 30, signal: ctx.signal }))

  // With one-tap play, tapping a piece sends it straight to its nest.
  function pick(index) {
    if (preset?.nestOneTap && !moving.has(index)) {
      select()
      snap(index)
    } else {
      select(index)
    }
  }

  pieces.forEach((piece, index) => {
    new InputSurface(piece, {
      capture: true,
      start(event) {
        if (drag || moving.has(index)) return false
        ctx.input(event)
        drag = { x: event.clientX, y: event.clientY, offset: [0, 0] }
      },
      move(event) {
        const dx = event.clientX - drag.x
        const dy = event.clientY - drag.y
        if (!drag.moved && Math.hypot(dx, dy) < tapSlop(event.pointerType === 'touch' ? 18 : 7)) return
        drag.moved = true
        drag.offset = [dx, dy]
        piece.classList.add('is-dragging')
        piece.style.translate = `${dx}px ${dy}px`
      },
      end(event) {
        const { moved, offset } = drag
        drag = undefined
        if (!moved) {
          pick(index)
          return
        }
        ctx.input(event)
        if (overlaps(piece.getBoundingClientRect(), targets[index].getBoundingClientRect())) snap(index, offset)
        else glide(index, offset, [0, 0])
      },
      cancel() {
        if (drag?.moved) glide(index, drag.offset, [0, 0])
        drag = undefined
      },
    }, ctx.signal)
    piece.addEventListener('click', (event) => {
      if (event.detail === 0) { pick(index); ctx.input() }
    }, { signal: ctx.signal })
  })

  bindActivation(rotate, () => {
    if (choice === undefined) return
    angles[choice] = (angles[choice] + 45) % 360
    pieces[choice].style.setProperty('--turn', `${angles[choice]}deg`)
  }, { signal: ctx.signal })
  bindActivation(again, (event) => {
    ctx.input(event)
    ctx.restart()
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
