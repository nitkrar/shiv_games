export function defineActivity(setup) {
  let controller
  let stage
  let hooks
  return {
    mount(container, ctx) {
      controller = new AbortController()
      const { signal } = controller
      stage = container
      const timeouts = new Set()
      signal.addEventListener('abort', () => {
        for (const id of timeouts) clearTimeout(id)
      }, { once: true })
      hooks = setup(stage, {
        ...ctx,
        signal,
        later(callback, delay) {
          const id = setTimeout(() => {
            timeouts.delete(id)
            callback()
          }, delay)
          timeouts.add(id)
          return id
        },
      })
    },
    setSensoryPreset(preset) {
      hooks?.preset?.(preset)
    },
    onIdle(level) {
      hooks?.idle?.(level)
    },
    unmount() {
      controller?.abort()
      stage?.replaceChildren()
      hooks = undefined
      stage = undefined
    },
  }
}
