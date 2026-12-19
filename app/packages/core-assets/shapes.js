export function shapeSvg(shape, { outline = false, fill = shape.color, side = shape.side } = {}) {
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    ${outline ? `<g class="shape-outline">${shape.path}</g>` : `<g fill="${side}" transform="translate(0 6)">${shape.path}</g><g fill="${fill}">${shape.path}</g>`}
  </svg>`
}
