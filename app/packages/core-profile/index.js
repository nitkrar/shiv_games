import { catalog } from '../core-assets/index.js'

const key = 'little-playroom.profile.v1'

export const gardenInstruments = Object.fromEntries(catalog.instruments.map(({ id, label }) => [id, label]))
export const foods = catalog.foods.map(({ label }) => label)

const defaults = {
  launch_mode: 'instant_tap',
  largeTouches: true,
  touchTolerance: 'standard',
  repeatGuard: 0,
  exitHold: 0,
  scanning: 'off',
  keepItems: true,
  hub_music_enabled: false,
  tts_on_select: true,
  muted: false,
  volume: 0.45,
  voiceVolume: 1,
  soundStyle: 'gentle',
  voiceStyle: 'playful',
  palette: 'game_default',
  animationScale: 1,
  highContrast: false,
  rainDensity: 'gentle',
  rainAudio: 'chimes',
  barnDwell: false,
  animalArt: 'illustrations',
  allowRotation: false,
  nestOneTap: false,
  gardenLabels: false,
  gardenPulse: true,
  gardenGlow: false,
  gardenInstrument: 'all',
  snackSpeed: 'gentle',
  snackCharacters: 'one',
  snackFoods: foods.slice(0, 3),
  findCategory: 'animals',
  findChoices: '2',
  findPace: '2000',
  findPickers: true,
}

const choices = {
  launch_mode: ['instant_tap', 'dwell_300ms', 'dwell_600ms', 'dwell_1000ms'],
  touchTolerance: ['standard', 'relaxed'],
  repeatGuard: [0, 500, 1000, 2000],
  exitHold: [0, 1000, 2000],
  scanning: ['off', 'slow', 'steady'],
  soundStyle: ['gentle', 'upbeat', 'off'],
  voiceStyle: ['playful', 'device', 'off'],
  palette: ['game_default', 'daylight', 'twilight'],
  rainDensity: ['gentle', 'steady'],
  rainAudio: ['chimes', 'haptics'],
  animalArt: ['illustrations', 'photos'],
  gardenInstrument: ['all', ...Object.keys(gardenInstruments)],
  snackSpeed: ['gentle', 'slow'],
  snackCharacters: ['one', 'two'],
  findCategory: ['animals', 'colors', 'shapes', 'colored_shapes'],
  findChoices: ['2', '4'],
  findPace: ['2000', '4000', 'tap'],
}

function validate(value = {}) {
  const profile = { ...defaults }
  for (const [name, fallback] of Object.entries(defaults)) {
    const next = value?.[name]
    if (choices[name]?.includes(next) || (typeof fallback === 'boolean' && typeof next === 'boolean')) profile[name] = next
  }
  if (value?.gardenInstrument === 'pluck') profile.gardenInstrument = 'guitar'
  if (value?.animalArt === undefined && choices.animalArt.includes(value?.barnArt)) profile.animalArt = value.barnArt
  for (const name of ['volume', 'voiceVolume']) {
    if (Number.isFinite(value?.[name])) profile[name] = Math.max(0, Math.min(1, value[name]))
  }
  if ([0, 0.5, 1].includes(value?.animationScale)) profile.animationScale = value.animationScale
  if (Array.isArray(value?.snackFoods)) {
    const selected = foods.filter((food) => value.snackFoods.includes(food))
    if (selected.length) profile.snackFoods = selected
  }
  return profile
}

export class ProfileStore {
  constructor() {
    try {
      this.value = validate(JSON.parse(localStorage.getItem(key)))
    } catch {
      this.value = validate()
    }
  }

  update(change) {
    this.value = validate({ ...this.value, ...change })
    try {
      localStorage.setItem(key, JSON.stringify(this.value))
    } catch {
      // Private or restricted sessions can still use the in-memory profile.
    }
    return this.value
  }
}
