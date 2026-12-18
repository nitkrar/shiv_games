import { bindActivation, forgivingHitbox, InputSurface } from '../../packages/core-input/index.js'
import { defineActivity } from '../../packages/core-shell/activity.js'
import { createRoundDealer } from '../../packages/core-shell/round.js'

const shapeCatalog = [
  { name: 'Circle', color: '#6baad3', side: '#497ea3', path: '<circle cx="50" cy="47" r="43"/>' },
  { name: 'Square', color: '#f0ba59', side: '#a87233', path: '<rect x="7" y="4" width="86" height="86" rx="10"/>' },
  { name: 'Triangle', color: '#de8297', side: '#a65770', path: '<path d="M44 8q6-10 12 0l37 69q7 12-7 12H14Q0 89 7 77Z"/>' },
  { name: 'Rectangle', color: '#7cbd9a', side: '#487e63', path: '<rect x="4" y="17" width="92" height="60" rx="10"/>' },
  { name: 'Oval', color: '#a996db', side: '#7465a1', path: '<ellipse cx="50" cy="47" rx="46" ry="30"/>' },
  { name: 'Star', color: '#efcd64', side: '#a78439', path: '<path d="M50 3 64 31 96 36 73 59 78 91 50 76 22 91 27 59 4 36 36 31Z" stroke-linejoin="round"/>' },
  { name: 'Heart', color: '#e98e7e', side: '#ad6156', path: '<path d="M50 90C44 87 4 58 4 34 4 8 36 2 50 24 64 2 96 8 96 34 96 58 56 87 50 90Z"/>' },
  { name: 'Diamond', color: '#78bbc1', side: '#45818b', path: '<path d="M50 3 95 47 50 91 5 47Z" stroke-linejoin="round"/>' },
  { name: 'Moon', color: '#b0c76d', side: '#738841', path: '<path d="M64 5C42 16 35 38 48 59c9 14 25 21 43 17C71 96 37 98 18 77-7 50 14 4 49 4q8 0 15 1Z"/>' },
]

const dealShapes = createRoundDealer(shapeCatalog)

function shapeIcon(shape, outline = false) {
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    ${outline ? `<g class="shape-outline">${shape.path}</g>` : `<g fill="${shape.side}" transform="translate(0 6)">${shape.path}</g><g fill="${shape.color}">${shape.path}</g>`}
  </svg>`
}

export const game = defineActivity((stage, ctx) => {
  const shapes = dealShapes()
  stage.innerHTML = `<div class="nest-board">
    <div class="shape-targets">${shapes.map((shape) => `<button class="shape-target" aria-label="${shape.name} nest" data-switch>${shapeIcon(shape, true)}</button>`).join('')}</div>
    <div class="shape-pieces">${shapes.map((shape) => `<button class="shape-piece" aria-label="Pick up ${shape.name.toLowerCase()}" aria-pressed="false" data-switch>${shapeIcon(shape)}</button>`).join('')}</div></div>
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
    targets[index].innerHTML = shapeIcon(shapes[index])
    targets[index].setAttribute('aria-label', `Take out ${shapes[index].name.toLowerCase()}`)
    targets[index].classList.add('is-placed')
    status.textContent = `${shapes[index].name} fits!`
    ctx.audio.tone([330, 392, 440][index])
  }
  targets.forEach((target, index) => bindActivation(target, (event) => {
    ctx.input(event)
    if (placed.delete(index)) {
      pieces[index].style.visibility = ''
      target.innerHTML = shapeIcon(shapes[index], true)
      target.setAttribute('aria-label', `${shapes[index].name} nest`)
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
