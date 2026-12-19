# Little Playroom Specification (Ages 2–3)

Calm, predictable digital play for 24–36-month-old children.

## 1. Guardrails

- **Low-floor, forgiving, reversible:** No timers, no "game over" screens, and no red-X or negative error states.
- **Spatial consistency:** Fixed layouts and screen coordinates across sessions.
- **Forgiving input:** Targets accept presses up to 25% of their size beyond their visible edges. A press always goes to the target it touches, or else to the nearest target in reach. Resting palms and edge contact are ignored unless whole-hand presses are allowed.
- **Exit without shame:** If interaction stops, dim gently into a breathing idle state rather than flashing prompts.
- **Motion:** The motion setting changes how far things move, never how fast. *Less motion* halves the movement at the same speed. *Still* removes movement; fades remain. Glows that invite a tap pulse three times, then stay lit.
- **Sound:** Instrument clips are matched in loudness, with Gentle clips 6 dB quieter than Upbeat and starting more softly (`scripts/generate-instrument-sounds.py` sets the levels). At most three effects play at once; a new one fades out the oldest, so every tap is heard. Asking for a line that is already being spoken lets it finish, then says it once more.
- **Installable and offline:** The app installs to the home screen on Android and iOS and opens full screen. Over HTTPS, a service worker caches the whole build for offline play. A new build downloads only changed files, verifies each against its fingerprint, and takes over only at the hub, never mid-game. Offline devices keep running the installed build.
- **Device edges:** Content stays clear of notches and home indicators. Long-press menus on images are suppressed, and hover styles apply only to devices that hover.
- **Local-first play summaries:** Track *time on task*, *most-used input zone*, and *preferred sensory preset* so parents can spot triggers. No streaks, leaderboards, accounts, or cloud sync.

## 2. Hub

- **Fixed grid, no scroll:** All six games are visible at once in a 3 × 2 grid (2 × 3 on narrow portrait screens). Every game keeps the same cell in every session and build.
- **Cards:** Each tile pairs a scene illustration with a title. Focus plays one short, calm animation. Tiles never auto-play audio.
- **Launch mode:** *Instant tap*, or a ⅓, ⅔ or 1 second hold to reduce accidental launches. During a hold a bar fills along the bottom of the card; letting go early gives the card a small wiggle.
- **Leaving and Controls:** *Hold to open Controls, go Back or Restart* (off, 1 or 2 seconds) applies the same hold, bar and wiggle to those buttons.
- **Audio restraint:** Speak only the selected game's name once on launch. No hub music.

## 3. Games

| Game | Domain | Core mechanic | Settings |
| :--- | :--- | :--- | :--- |
| **Rain & Puddles** | Cause and effect, sensory regulation | Tap or drag anywhere to make ripples; supports several fingers at once. The umbrella button opens and closes the umbrella. | Rain density; chimes or haptics; twilight palette by default. |
| **Peek-a-Boo Barn** | Object permanence, anticipation | Tap the barn door, or anywhere within one door-width of it, to open it; animals appear with slow, predictable motion and a spoken greeting. | Holding also opens the door. |
| **Big Shape Nest** | Hand–eye coordination, spatial matching | Tap a shape, then its nest, and the shape glides in; the matching nest glows while a shape is picked up. Dragging also works: a shape dropped partly over its nest snaps in. Placed shapes stay; tapping one replays its chime. When all three are home, one chime plays and a large button starts again. | One-tap play (tapping a shape sends it home); shape rotation. Both off by default. |
| **Sound Garden** | Auditory discrimination, turn-taking | Tap an instrument to hear it. Optionally, the next instrument then glows softly to invite another player's turn. | Spoken names, visual pulse, turn glow (off by default), single instrument. |
| **Snack Time Helper** | Imitation, routine sequencing | Feed one or two friends one item at a time (apple, cup, spoon, …) with chewing or sipping feedback. With one friend (the default), a snack tap feeds directly. With two, the friends glow once a snack is picked. Tapping a friend before picking a snack makes the friend wave and the snacks glow once. | Pace, number of friends, food set. |
| **Find It** | Receptive vocabulary | The game names one item ("Find the cow!") and shows 2 or 4 large pictures. A correct tap chimes; the next pictures fade in after 2 seconds, 4 seconds, or on the next tap. A wrong tap gives the picture a small wiggle and repeats the prompt; after two misses the answer glows. | What to find (animals, colors, shapes, or colors + shapes), 2 or 4 choices, and pace, all in Controls → Games. What to find and the number of choices also appear as two compact pickers beside the prompt, showing only the current value; Controls can hide them. Switch scanning skips them. |

Shared play settings: palette (game default, daylight, twilight), motion (gentle, less, still), high-contrast outlines (cards, nests and game pieces), animal pictures (drawings or photos), sound effects (gentle, upbeat or off), voice style, volume, voice volume, and keeping the same shapes and instruments on restart.

## 4. Input

- **Near-miss routing:** `core-input` sends a press that misses every control to the nearest registered target within 25% of its size.
- **Palm and edge rejection:** Touches wider than 44 px, or within 10 px of the screen edge, are ignored. *Accept whole-hand presses* turns off the width check.
- **Tap movement:** A tap is cancelled if the finger travels past a per-target limit. *Generous* raises the limit to at least 56 px and keeps the press when the finger slides off the target.
- **Repeat-tap guard:** Optionally ignore a second activation of the same target within ½, 1 or 2 seconds.
- **Keyboard and switches:** Tab, arrow keys, Space and Enter reach every target. *Switch scanning* steps a highlight through the current hub or game targets (except those marked `data-no-scan`) (slow 2.5 s, steady 1.5 s); Space or Enter chooses. Scanning pauses after three quiet passes and restarts on any key or press.

## 5. Modules

Shared core modules own cross-cutting behavior; game modules supply assets, config, and mechanics.

| Module | Owns | Must not own |
| :--- | :--- | :--- |
| `core-input` | Near-miss routing, palm/edge rejection, dwell, repeat guard, keyboard and switch scanning | Game drag physics or win conditions |
| `core-audio` | One-shot speech, Playful clips with device-voice fallback, three-effect cap (newest wins), haptics, mute | Game music or scripts |
| `core-theme` | Palettes, motion amount, breathing idle state | Game art |
| `core-telemetry` | Local session summaries | Cloud sync, streaks |
| `core-profile` | Profile defaults, validation, persistence, migrations | Settings layout |
| `core-shell` | Hub grid, game registry, lifecycle host, settings dialog | Individual game rules |
| `core-assets` | Assets used by more than one game: the catalog (animals, colors, shapes, instruments, foods, spoken phrases), animal drawings and photos, shape drawings, icons, voice clips | Assets used by only one game |

Assets used by only one game (scene art, instrument sounds, food drawings) stay in that game's folder.

## 6. Game Module Contract

Each game folder has a `manifest.json` and an `index.js`.

```json
{
  "id": "rain-and-puddles",
  "title": "Rain & Puddles",
  "art": "rain",
  "description": "Make little splashes",
  "prompt": "Tap or drag to make ripples.",
  "hubSlot": { "index": 0 },
  "supportedInput": ["tap", "drag", "multi_touch"],
  "defaultSensoryPreset": { "palette": "twilight" }
}
```

- `index.js` exports `game` with `mount(container, ctx)`, `setSensoryPreset(preset)`, `onIdle(level)`, and `unmount()`, and exports the hub scene markup as `card`.
- `ctx` provides `audio`, `input(event)` for play summaries, the starting `preset`, `update(change)` to save profile fields from inside a game, `restart()` to start the game again, `signal`, and `later(callback, delay)`.
- The registry rejects invalid manifests, duplicate IDs or slots, and incomplete lifecycles.

## 7. Build and Release Rules

- **Core-first changes:** Fix input, audio, or storage bugs in `packages/core-*` once rather than patching inside games.
- **Slot stability:** Never reuse a retired `hubSlot.index` for a different game without an explicit migration notice.
- **Partial builds:** `ENABLED_GAMES=rain-and-puddles,sound-garden npm run build` packages a subset; enabled games keep their cells.

## 8. Profile (Local)

| Field | Values (default first) |
| :--- | :--- |
| `launch_mode` | `instant_tap`, `dwell_300ms`, `dwell_600ms`, `dwell_1000ms` |
| `largeTouches` | `true`, `false` |
| `touchTolerance` | `standard`, `relaxed` |
| `repeatGuard` | `0`, `500`, `1000`, `2000` (ms) |
| `exitHold` | `0`, `1000`, `2000` (ms) |
| `scanning` | `off`, `slow`, `steady` |
| `keepItems` | `true`, `false` |
| `soundStyle` | `gentle`, `upbeat`, `off` |
| `volume`, `voiceVolume` | `0.45`, `1` (0 to 1) |
| `tts_on_select` | `true`, `false` |
| `hub_music_enabled` | `false` |
| `animalArt` | `illustrations`, `photos` |

Game-specific fields and their defaults are defined in `app/packages/core-profile/index.js`. Session summaries persist `time_on_task_ms`, `input_heatmap_zones`, and `active_sensory_preset` for the last 100 sessions.
