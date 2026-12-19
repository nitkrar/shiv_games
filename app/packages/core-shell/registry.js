const artwork = ['rain', 'barn', 'shapes', 'garden', 'snack', 'find']
const inputs = ['tap', 'drag', 'multi_touch', 'dwell']
const contract = ['mount', 'setSensoryPreset', 'onIdle', 'unmount']

export function registerGames(entries) {
  const ids = new Set()
  const slots = new Set()
  return entries.map(({ manifest, game, card }) => {
    const { id, title, description, prompt, art, hubSlot, supportedInput, defaultSensoryPreset } = manifest
    const index = hubSlot?.index
    if (!/^[a-z]+(?:-[a-z]+)+$/.test(id) || ids.has(id) || typeof title !== 'string' || !title.trim() ||
        typeof description !== 'string' || typeof prompt !== 'string' || typeof card !== 'string' || !artwork.includes(art) ||
        !Number.isInteger(index) || index < 0 || index > 5 || slots.has(index) ||
        !Array.isArray(supportedInput) || !supportedInput.length || supportedInput.some((input) => !inputs.includes(input)) ||
        !defaultSensoryPreset || typeof defaultSensoryPreset !== 'object' || Array.isArray(defaultSensoryPreset) ||
        contract.some((method) => typeof game?.[method] !== 'function')) {
      throw new Error(`Invalid game manifest, duplicate slot, or incomplete lifecycle for ${id}`)
    }
    ids.add(id)
    slots.add(index)
    return { manifest, game, card }
  })
}
