export function applyTheme(root, preset) {
  root.dataset.palette = preset.palette
  root.dataset.contrast = preset.highContrast ? 'high' : 'standard'
  const amount = motionAmount(preset)
  root.dataset.motion = amount ? 'allowed' : 'none'
  // The motion setting shrinks how far things move; it never makes them faster.
  root.style.setProperty('--motion-amount', amount)
  root.style.setProperty('--motion-on', amount ? 1 : 0)
  root.style.setProperty('--effect-duration', `${amount ? 730 : 0}ms`)
}

export function motionAmount(preset) {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : preset.animationScale
}

export const idleDelay = 25000

export class IdleBreathingSurface {
  constructor(element, onIdle, signal) {
    this.activity = () => {
      clearTimeout(this.timer)
      if (element.dataset.idle === 'true') onIdle(0)
      element.dataset.idle = 'false'
      this.timer = setTimeout(() => {
        element.dataset.idle = 'true'
        onIdle(1)
      }, idleDelay)
    }
    for (const type of ['pointerdown', 'pointermove', 'keydown', 'focusin']) {
      element.addEventListener(type, this.activity, { signal })
    }
    signal.addEventListener('abort', () => clearTimeout(this.timer), { once: true })
    this.activity()
  }
}
