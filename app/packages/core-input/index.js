const options = { largeTouches: false, relaxed: false, repeatGuard: 0, scanning: 'off' }
const scanSpeeds = { off: 0, slow: 2500, steady: 1500 }

// Kept per element so the guard survives a game rebinding the same button.
const lastActivation = new WeakMap()

export const tapSlop = (base) => options.relaxed ? Math.max(base, 56) : base

export function configureInput(profile) {
  options.largeTouches = profile.largeTouches
  options.relaxed = profile.touchTolerance === 'relaxed'
  options.repeatGuard = profile.repeatGuard
  options.scanning = profile.scanning
}

function acceptsPointer(event) {
  if (event.button > 0 || event.pointerType !== 'touch') return event.button <= 0
  if (!options.largeTouches && Math.max(event.width, event.height) > 44) return false
  const edge = 10
  return event.clientX > edge && event.clientX < innerWidth - edge &&
    event.clientY > edge && event.clientY < innerHeight - edge
}

const hitboxes = new Map()
const direct = 'button, a, input, select, textarea, dialog'

function hitDistance(element, reach, x, y) {
  if (!element.isConnected) {
    hitboxes.delete(element)
    return Infinity
  }
  if (element.disabled || !element.getClientRects().length || getComputedStyle(element).visibility === 'hidden') return Infinity
  const { left, right, top, bottom, width, height } = element.getBoundingClientRect()
  const dx = Math.max(left - x, 0, x - right)
  const dy = Math.max(top - y, 0, y - bottom)
  return dx <= width * reach && dy <= height * reach ? Math.hypot(dx, dy) : Infinity
}

// A press that misses every control goes to the nearest registered target within
// its reach (25% of its size by default), so padded areas never take presses from a neighbor's visible area.
function redirectNearMisses(event) {
  if (!event.isTrusted || !acceptsPointer(event) || event.target.closest?.(direct)) return
  let nearest
  let best = Infinity
  for (const [element, reach] of [...hitboxes]) {
    const distance = hitDistance(element, reach, event.clientX, event.clientY)
    if (distance < best) {
      best = distance
      nearest = element
    }
  }
  if (!nearest) return
  event.stopPropagation()
  nearest.dispatchEvent(new PointerEvent('pointerdown', event))
  try {
    nearest.setPointerCapture(event.pointerId)
  } catch {
    // The pointer may already have been released.
  }
}

// reach is the extra press area on each side, as a fraction of the element's size.
export function forgivingHitbox(element, { reach = 0.25 } = {}) {
  if (!hitboxes.size) document.addEventListener('pointerdown', redirectNearMisses, { capture: true })
  hitboxes.set(element, reach)
  return element
}

export class InputSurface {
  constructor(element, handlers, signal) {
    const points = new Set()
    const finish = (event, callback) => {
      if (points.delete(event.pointerId)) callback?.(event)
    }
    element.addEventListener('pointerdown', (event) => {
      if (!acceptsPointer(event)) return
      if (handlers.start?.(event) === false) return
      points.add(event.pointerId)
      if (handlers.capture) element.setPointerCapture(event.pointerId)
    }, { signal })
    element.addEventListener('pointermove', (event) => {
      if (points.has(event.pointerId)) handlers.move?.(event)
    }, { signal })
    element.addEventListener('pointerup', (event) => finish(event, handlers.end), { signal })
    element.addEventListener('pointercancel', (event) => finish(event, handlers.cancel), { signal })
    element.addEventListener('lostpointercapture', (event) => finish(event, handlers.cancel), { signal })
  }
}

// dwell may be a function so a setting change applies to the next press without rebinding.
export function bindActivation(button, onActivate, { dwell = 0, tapDuringDwell = false, travel = 18, signal } = {}) {
  let timer
  let start
  let hold = 0
  const dwellFor = typeof dwell === 'function' ? dwell : () => dwell
  // Hold-only controls show a bar filling for the length of the hold, and nudge when let go early.
  const prepare = () => {
    hold = dwellFor()
    const holdOnly = hold > 0 && !tapDuringDwell
    button.classList.toggle('has-hold', holdOnly)
    if (holdOnly) button.style.setProperty('--hold-time', `${hold}ms`)
    return holdOnly
  }
  prepare()
  const activate = (event) => {
    const now = performance.now()
    if (now - (lastActivation.get(button) ?? -Infinity) < options.repeatGuard) return
    lastActivation.set(button, now)
    onActivate(event)
  }
  const clear = () => {
    clearTimeout(timer)
    start = undefined
    button.classList.remove('is-pressing')
  }
  const begin = (event) => {
    if (start) return false
    prepare()
    start = [event.clientX, event.clientY]
    button.classList.add('is-pressing')
    if (options.relaxed) {
      try {
        button.setPointerCapture(event.pointerId)
      } catch {
        // Synthetic or already released pointers cannot be captured.
      }
    }
    if (hold) timer = setTimeout(() => {
      clear()
      activate(event)
    }, hold)
  }
  new InputSurface(button, {
    start: begin,
    move(event) {
      if (start && Math.hypot(event.clientX - start[0], event.clientY - start[1]) > tapSlop(travel)) clear()
    },
    end(event) {
      const tap = start && (!hold || tapDuringDwell)
      const early = start && hold && !tapDuringDwell
      clear()
      if (tap) activate(event)
      if (early) nudge(button)
    },
    cancel: clear,
  }, signal)
  button.addEventListener('pointerleave', () => {
    if (!options.relaxed) clear()
  }, { signal })
  button.addEventListener('click', (event) => {
    if (event.detail === 0) activate()
  }, { signal })
  signal?.addEventListener('abort', clear, { once: true })
}

export function nudge(element) {
  element.classList.remove('is-nudged')
  void element.offsetWidth
  element.classList.add('is-nudged')
  const done = (event) => {
    if (event.target !== element) return
    element.classList.remove('is-nudged')
    element.removeEventListener('animationend', done)
  }
  element.addEventListener('animationend', done)
}

function nextGameTile(focused, targets, direction) {
  const horizontal = Math.abs(direction) === 1
  const center = (element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return [x + width / 2, y + height / 2]
  }
  const [x, y] = center(focused)
  let nearest
  let best = Infinity
  for (const target of targets) {
    if (!target.matches('[data-slot]')) continue
    const [targetX, targetY] = center(target)
    const forward = (horizontal ? targetX - x : targetY - y) * Math.sign(direction)
    const side = Math.abs(horizontal ? targetY - y : targetX - x)
    if (forward <= 1 || forward < side / 2) continue
    const distance = Math.hypot(forward, side * 2)
    if (distance < best) {
      best = distance
      nearest = target
    }
  }
  return nearest
}

export class SwitchAdapter {
  constructor(root, signal) {
    root.addEventListener('keydown', (event) => {
      if (event.defaultPrevented || event.target.closest('dialog')) return
      const direction = { ArrowRight: 1, ArrowDown: 2, ArrowLeft: -1, ArrowUp: -2 }[event.key]
      if (!direction) return
      const focused = document.activeElement
      if (focused?.matches('input, select, textarea')) return
      const targets = [...root.querySelectorAll('[data-switch]')].filter((target) => !target.disabled && target.getClientRects().length)
      const index = targets.indexOf(focused)
      if (!targets.length) return
      event.preventDefault()
      if (focused?.matches('[data-slot]')) {
        nextGameTile(focused, targets, direction)?.focus()
        return
      }
      targets[index < 0 ? 0 : (index + direction % targets.length + targets.length) % targets.length].focus()
    }, { signal })
  }
}

// Moves a highlight through the scope's switch targets so one switch press (Space or
// Enter) can choose. Stops after three quiet passes; any key or press restarts it.
export class ScanCycle {
  constructor(scope, signal) {
    this.scope = scope
    this.signal = signal
    this.quiet = 0
    const wake = () => {
      this.quiet = 0
      this.schedule()
    }
    document.addEventListener('keydown', wake, { capture: true, signal })
    document.addEventListener('pointerdown', wake, { capture: true, signal })
    signal.addEventListener('abort', () => {
      clearTimeout(this.timer)
      this.current?.classList.remove('is-scanned')
    }, { once: true })
    this.schedule()
  }

  schedule() {
    clearTimeout(this.timer)
    const interval = scanSpeeds[options.scanning]
    if (!interval || this.signal.aborted) {
      this.current?.classList.remove('is-scanned')
      return
    }
    this.timer = setTimeout(() => this.step(), interval)
  }

  step() {
    if (document.querySelector('dialog[open]')) return this.schedule()
    const targets = [...(this.scope.matches('[data-switch]') ? [this.scope] : []), ...this.scope.querySelectorAll('[data-switch]')]
      .filter((target) => !target.disabled && !target.hasAttribute('data-no-scan') && target.getClientRects().length && getComputedStyle(target).visibility !== 'hidden')
    if (!targets.length) return this.schedule()
    this.current?.classList.remove('is-scanned')
    if (++this.quiet > targets.length * 3) return
    this.current = targets[(targets.indexOf(this.current) + 1) % targets.length]
    this.current.classList.add('is-scanned')
    this.current.focus({ preventScroll: true })
    this.schedule()
  }
}
