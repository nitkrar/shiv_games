export function applyTheme(root, preset) {
  root.dataset.palette = preset.palette
  root.dataset.contrast = preset.highContrast ? 'high' : 'standard'
  root.dataset.motion = preset.animationScale === 0 ? 'none' : 'allowed'
  root.style.setProperty('--motion-scale', preset.animationScale)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  root.style.setProperty('--effect-duration', `${reduced || !preset.animationScale ? 0 : 730 * preset.animationScale}ms`)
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
