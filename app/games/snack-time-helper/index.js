import { animalPortrait } from '../../packages/core-assets/index.js'
import { bindActivation, forgivingHitbox, nudge } from '../../packages/core-input/index.js'
import { defineActivity } from '../../packages/core-shell/activity.js'
import { foodArt } from './art.js'
export { card } from './art.js'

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
  tray.addEventListener('animationend', (event) => {
    if (event.target.matches('.food')) tray.classList.remove('is-inviting')
  }, { signal: ctx.signal })
  // A friend tapped before a snack waves, and the snacks glow once to show where to start.
  function showSnacks(friend, event) {
    ctx.input(event)
    nudge(friend)
    tray.classList.remove('is-inviting')
    void tray.offsetWidth
    tray.classList.add('is-inviting')
  }

  function showFriends(ready) {
    for (const friend of friends) friend.classList.toggle('is-ready', ready)
  }

  function feed(friend, event) {
    if (feeding) return
    if (!selected) return showSnacks(friend, event)
    ctx.input(event)
    showFriends(false)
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
  }
  friends.forEach((friend) => bindActivation(friend, (event) => feed(friend, event), { travel: 32, signal: ctx.signal }))
  ctx.signal.addEventListener('abort', () => trayEvents?.abort(), { once: true })
  return { preset(value) {
    preset = value
    friends[1].hidden = value.snackCharacters === 'one'
    if (!value.snackFoods.includes(selected)) selected = undefined
    showFriends(Boolean(selected) && !feeding && !friends[1].hidden)
    trayEvents?.abort()
    trayEvents = new AbortController()
    tray.style.setProperty('--food-count', value.snackFoods.length)
    tray.innerHTML = value.snackFoods.map((name) => `<button class="food" aria-pressed="${name === selected}" data-switch><span aria-hidden="true">${foodArt(name)}</span>${name}</button>`).join('')
    if (!feeding) feedback.textContent = selected ? 'Choose a friend' : 'Pick a snack'
    for (const [index, button] of [...tray.children].entries()) {
      bindActivation(forgivingHitbox(button), (event) => {
        if (feeding) return
        ctx.input(event)
        selected = value.snackFoods[index]
        for (const item of tray.children) item.setAttribute('aria-pressed', item === button)
        // With one friend there is nothing to choose, so the snack goes straight to them.
        if (friends[1].hidden) feed(friends[0])
        else {
          feedback.textContent = 'Choose a friend'
          showFriends(true)
        }
      }, { travel: 32, signal: trayEvents.signal })
    }
  } }
})
