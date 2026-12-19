import { animalPortrait } from '../../packages/core-assets/index.js'
import { bindActivation, forgivingHitbox } from '../../packages/core-input/index.js'
import { defineActivity } from '../../packages/core-shell/activity.js'
export { card } from './art.js'

const icons = { Apple: '🍎', Cup: '🥛', Spoon: '🥄', Banana: '🍌', Cracker: '🍘', Berries: '🫐' }

export const game = defineActivity((stage, ctx) => {
  stage.innerHTML = `<div class="snack-play"><div class="snack-characters">${['Bear', 'Rabbit'].map((name) => `<button class="snack-friend" data-switch aria-label="Feed ${name.toLowerCase()}">${animalPortrait(name.toLowerCase())}<span>${name}</span></button>`).join('')}</div>
    <p class="snack-feedback" role="status">Pick a snack</p><div class="snack-tray"></div></div>`
  const friends = [...stage.querySelectorAll('.snack-friend')].map(forgivingHitbox)
  const tray = stage.querySelector('.snack-tray')
  const feedback = stage.querySelector('.snack-feedback')
  let selected
  let feeding = false
  let trayEvents
  let preset
  friends.forEach((friend) => bindActivation(friend, (event) => {
    if (feeding || !selected) return
    ctx.input(event)
    const name = friend.textContent
    const duration = preset.snackSpeed === 'slow' ? 2200 : 1350
    feeding = true
    friend.dataset.feed = selected === 'Cup' ? 'sip' : 'chew'
    friend.style.setProperty('--feed-time', `${duration / 3}ms`)
    feedback.textContent = selected === 'Cup' ? `${name} takes a sip` : `${name} takes a bite`
    ctx.audio.tone(selected === 'Cup' ? 440 : 330, 'pluck')
    ctx.later(() => {
      feeding = false
      selected = undefined
      delete friend.dataset.feed
      tray.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false')
      feedback.textContent = 'Pick a snack'
    }, duration)
  }, { travel: 32, signal: ctx.signal }))
  ctx.signal.addEventListener('abort', () => trayEvents?.abort(), { once: true })
  return { preset(value) {
    preset = value
    friends[1].hidden = value.snackCharacters === 'one'
    if (!value.snackFoods.includes(selected)) selected = undefined
    trayEvents?.abort()
    trayEvents = new AbortController()
    tray.style.setProperty('--food-count', value.snackFoods.length)
    tray.innerHTML = value.snackFoods.map((name) => `<button class="food" aria-pressed="${name === selected}" data-switch><span aria-hidden="true">${icons[name]}</span>${name}</button>`).join('')
    if (!feeding) feedback.textContent = selected ? 'Choose a friend' : 'Pick a snack'
    for (const [index, button] of [...tray.children].entries()) {
      bindActivation(forgivingHitbox(button), (event) => {
        if (feeding) return
        ctx.input(event)
        selected = value.snackFoods[index]
        for (const item of tray.children) item.setAttribute('aria-pressed', item === button)
        feedback.textContent = 'Choose a friend'
      }, { travel: 32, signal: trayEvents.signal })
    }
  } }
})
