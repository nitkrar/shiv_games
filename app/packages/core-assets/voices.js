import { voiceLines } from './voice-lines.js'

export function voiceClip(text) {
  const clip = voiceLines.get(text)
  return clip && new URL(`./voices/${clip}.wav`, import.meta.url).href
}
