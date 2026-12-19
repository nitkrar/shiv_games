import { catalog } from '../../packages/core-assets/index.js'

export const categories = ['animals', 'colors', 'shapes', 'colored_shapes']

const pick = (list, random) => list[Math.floor(random() * list.length)]

function shuffle(list, random) {
  const items = [...list]
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]]
  }
  return items
}

function itemsFor(category) {
  if (category === 'animals') return catalog.animals.map((animal) => ({ id: animal.id, animal }))
  if (category === 'colors') return catalog.colors.map((color) => ({ id: color.id, color }))
  if (category === 'shapes') return catalog.shapes.map((shape) => ({ id: shape.id, shape }))
  return catalog.colors.flatMap((color) => catalog.shapes.map((shape) => ({ id: `${color.id}-${shape.id}`, color, shape })))
}

export function label(item) {
  return [item.color?.label, item.shape?.label, item.animal?.label].filter(Boolean).join(' ').toLowerCase()
}

export function promptFor(category, item) {
  return catalog.phrases.find[category]
    .replace('{animal}', item.animal?.label.toLowerCase())
    .replace('{color}', item.color?.label.toLowerCase())
    .replace('{shape}', item.shape?.label.toLowerCase())
}

export function makeRound({ category, count, previous, random = Math.random }) {
  const items = itemsFor(category)
  const target = pick(items.filter((item) => item.id !== previous), random)
  let others = shuffle(items.filter((item) => item.id !== target.id), random)
  if (category === 'colored_shapes') {
    // Put one item that differs only by color and one that differs only by shape first.
    const sameShape = others.find((item) => item.shape.id === target.shape.id)
    const sameColor = others.find((item) => item.color.id === target.color.id)
    const near = shuffle([sameShape, sameColor], random)
    others = [...near, ...others.filter((item) => !near.includes(item))]
  }
  const choices = shuffle([target, ...others.slice(0, count - 1)], random)
  return { category, target, choices, prompt: promptFor(category, target) }
}
