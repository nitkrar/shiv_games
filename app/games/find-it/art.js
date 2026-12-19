import { catalog } from '../../packages/core-assets/index.js'

export const blobPath = '<path d="M52 6c13 0 20 8 30 12 11 5 15 15 13 27-1 9 5 17 1 27-5 12-18 17-31 20-12 3-25 2-35-6C20 79 7 71 6 57 5 46 12 39 12 28 13 15 25 6 39 7q7 0 13-1Z"/>'

const tile = (x, y, art, glow = false) => `<g transform="translate(${x} ${y})">
  ${glow ? '<rect x="-7" y="-7" width="94" height="94" rx="24" fill="#ffe08a" opacity=".75"/>' : ''}
  <rect width="80" height="80" rx="18" fill="#fffafb" stroke="#e2b3c0" stroke-width="2.5"/>
  <g transform="translate(14 12) scale(.52)">${art}</g></g>`

const fill = (id, path) => {
  const { fill: color, side } = catalog.colors.find((item) => item.id === id)
  return `<g fill="${side}" transform="translate(0 6)">${path}</g><g fill="${color}">${path}</g>`
}
const shape = (id) => catalog.shapes.find((item) => item.id === id).path

export const card = `<path d="M0 150q90-30 190-6t150-4q70-16 120 8v52H0Z" fill="#f2cdd6"/>
${tile(142, 14, fill('red', shape('circle')))}
${tile(238, 14, fill('blue', shape('square')), true)}
${tile(142, 106, fill('yellow', shape('star')))}
${tile(238, 106, fill('green', blobPath))}
<path d="M88 52v14m-7-7h14m282-24v16m-8-8h16m-40 120v12m-6-6h12" stroke="#c98a9c" stroke-width="2.5" stroke-linecap="round"/>
<circle cx="104" cy="150" r="3.5" fill="#d9a3b2"/><circle cx="372" cy="94" r="3.5" fill="#d9a3b2"/>`
