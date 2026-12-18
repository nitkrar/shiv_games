# Toddler  Game Suite (Ages 2–3)

Calm, predictable, caregiver-governed digital play designed for 24–36-month-old children with diverse motor, sensory, language, and attention profiles.

## Core UX Research Principles & Guardrails

- **Low-floor, forgiving, reversible:** No timers, no "game over" screens, and no red-X or negative error states.
- **Spatial consistency:** Fixed layouts and screen coordinates across sessions to support predictability.
- **Forgiving input:** Extend touch hitboxes **20–30%** past visible edges; ignore resting palm or edge contact.
- **Exit without shame:** If interaction stops, dim gently into a breathing idle state rather than flashing prompts.
- **Local-first caregiver telemetry:** Track *time-on-task*, *most-used input zone*, and *preferred sensory preset* so parents and therapists can spot triggers—never gamify streaks or leaderboards.

## Game Selection Screen (Hub) Specification

- **Fixed 2x2 or 1x4 Tile Grid (No Scroll):** Keep 3–4 games visible at once with generous spacing and zero parallax or bouncing badges. Every game occupies the same coordinates every session.
- **Dual-Mode Visual Cards:** Pair each high-contrast icon with a short, calm 1-frame animation on focus; never loop auto-play audio across tiles at once.
- **Single-Tap vs. Hold-to-Launch:** Provide a **Caregiver Profile** toggle between *Instant Tap* (for motor-delayed or switch-access users) and *300ms Dwell/Press* (to reduce accidental launches).
- **Gated Controls:** Keep settings, volume, timers, and exit buttons behind a press-and-hold (2–3 seconds) or two-finger corner gate so the child stays inside the chosen activity.
- **Audio Restraint:** Speak only the selected game's name once on tap; mute background music on the hub by default.

## Game Concepts (Ages 2–3)

| Game Concept | Primary Domain | Core Mechanic | Accessibility & Sensory Controls |
| :--- | :--- | :--- | :--- |
| **Rain & Puddles** | Cause-and-effect & sensory regulation | Tap or drag anywhere to drop rain, ripple water, or open umbrellas; supports multi-touch clusters. | Toggle rain density, pitch-mapped chimes vs. muted haptics, dark/twilight palette. |
| **Peek-a-Boo Barn** | Object permanence & anticipation | Hold or tap a barn door to nudge it open; animals appear with slow, predictable motion. | Option for *auto-open on dwell*, adjustable audio volume, real photos vs. flat vectors. |
| **Big Shape Nest** | Motor planning & spatial matching | Drag a large shape toward a matching outline; magnetic snap pulls it in from generous distance. | Disable rotation, allow *tap-to-place* fallback, high-contrast outlines. |
| **Sound Garden** | Auditory discrimination & turn-taking | Touching flowers or drums triggers distinct instruments; a gentle glow invites a second tap (adult or peer). | Voice-over labels, visual pulse cues for deaf/hard-of-hearing players, single-instrument lock. |
| **Snack Time Helper** | Imitation & routine sequencing | Feed 1–2 characters one item at a time (apple, cup, spoon) with clear chewing/sipping feedback. | Slowed animation speed, no hunger countdowns, customizable food sets for ARFID/dietary familiarity. |


Here is your updated specification with a modular architecture, repository folder layout, reusable core module contracts, and build/registration rules so games stay thin and easy to maintain.

# Toddler Game Hub & Concepts Specification (Ages 2–3)

## 1. Game Selection Screen (Hub)

Design the launcher as a calm, spatial, caregiver-governed hub that minimizes cognitive overload and accidental taps.

### Layout & Visual Design
* **Fixed Grid (No Scroll):** Present 3–4 games in a fixed **2x2** or **1x4** tile grid with generous spacing. Avoid scrolling carousels, parallax effects, and bouncing badges.
* **Spatial Consistency:** Keep every game at the same coordinates across sessions to support predictability.
* **Dual-Mode Visual Cards:** Pair each tile with a high-contrast icon and a calm, single-cycle focus animation. Avoid looping auto-play audio across multiple tiles simultaneously.

### Input & Caregiver Controls
* **Single-Tap vs. Hold-to-Launch:** Provide a **Caregiver Profile** toggle to switch between:
  * *Instant Tap* (supports motor-delayed or switch-access users)
  * *300ms Dwell/Press* (reduces accidental launches)
* **Gated Controls:** Gate settings, volume, timers, and exit controls behind a **2–3 second press-and-hold** or **two-finger corner gesture** so the child remains in the active experience.
* **Audio Restraint:** Speak only the selected game's name once on tap. Mute background music on the hub by default.

---

## 2. Game Concepts (Ages 2–3)

Design mechanics to be low-floor, forgiving, and reversible—with no timers, no "game over" screens, and no negative error states.

| Game Concept | Primary Domain | Core Mechanic | Sensory & Accessibility Controls |
| :--- | :--- | :--- | :--- |
| **Rain & Puddles** | Cause-and-effect & sensory regulation | Tap or drag anywhere to drop rain, ripple water, or open umbrellas; support multi-touch clusters. | Toggle rain density, pitch-mapped chimes vs. muted haptics, dark/twilight palette. |
| **Peek-a-Boo Barn** | Object permanence & anticipation | Hold or tap a barn door to nudge it open; animals appear with slow, predictable motion. | Option for *auto-open on dwell*, adjustable audio volume, real photos vs. flat vectors. |
| **Big Shape Nest** | Motor planning & spatial matching | Drag a large shape toward a matching outline; magnetic snap pulls it in from a generous distance. | Disable rotation, allow *tap-to-place* fallback, high-contrast outlines. |
| **Sound Garden** | Auditory discrimination & turn-taking | Touching flowers or drums triggers distinct instruments; a gentle glow invites a second tap (adult or peer). | Voice-over labels, visual pulse cues for deaf/hard-of-hearing players, single-instrument lock. |
| **Snack Time Helper** | Imitation & routine sequencing | Feed 1–2 characters one item at a time (apple, cup, spoon) with clear chewing/sipping feedback. | Slowed animation speed, no hunger countdowns, customizable food sets for dietary familiarity. |

---

## 3. Research & UX Guardrails

* **Forgiving Hit Targets:** Extend touch hitboxes **20–30%** beyond visible edges and ignore palm/edge resting contact.
* **Exit Without Shame:** If interaction stops, dim gently into a breathing idle state rather than flashing prompts.
* **Local-First Caregiver Telemetry:** Track *time-on-task*, *most-used input zone*, and *preferred sensory preset* to help parents/caregivers spot triggers. Avoid gamified streaks.

---

## 4. Modular Architecture & Folder Layout

Keep builds predictable by isolating **shared core modules** from **thin game modules**. A game should supply assets, config, and mechanics—not reimplement input filtering, audio restraint, gating, or local telemetry.

```text
app/
├── docs/
│   ├── spec.md                         # This specification
│   └── game-module-checklist.md        # PR/build verification for new games
├── packages/
│   ├── core-input/                     # Hitbox padding, palm rejection, dwell, switch adapter
│   ├── core-gate/                      # 2.5s hold & two-finger corner caregiver gate
│   ├── core-audio/                     # TTS queue, single-shot naming, haptics, mute policy
│   ├── core-theme/                     # Calm palettes, twilight mode, breathing idle states
│   ├── core-telemetry/                 # Local-first session summaries & zone heatmaps
│   ├── core-profile/                   # Caregiver profile schema, storage, migrations
│   └── core-shell/                     # Fixed 2x2 / 1x4 hub grid, game registry, lifecycle host
└── games/
    ├── rain-and-puddles/               # Manifest, assets, mechanics, game-specific presets
    ├── peek-a-boo-barn/
    ├── big-shape-nest/
    ├── sound-garden/
    └── snack-time-helper/



5. Reusable Core Modules
Module
Owns
Must NOT Own
Key Exports / Contracts
core-input
+20–30% hitbox expansion, palm/edge rejection, instant_tap vs dwell_300ms, external switch mapping.
Game-specific drag/snap physics or win conditions.
InputSurface, useForgivingHitbox(), SwitchAdapter
core-gate
Caregiver exit/settings lock (hold_2500ms or two_finger_corner), visual lock progress ring.
Hub tile launching or game audio.
CaregiverGate, GateConfig
core-audio
Hub default mute, one-shot TTS on select, polyphony caps, haptic fallback.
Game-specific music loops or narrative scripts.
AudioEngine, speakOnce(), triggerHaptic()
core-theme
High-contrast tokens, twilight/dark overrides, motion-reduced breathing idle wrapper.
Game art assets or level layouts.
ThemeProvider, IdleBreathingSurface
core-telemetry
Local append/aggregate storage for time_on_task_ms, input_heatmap_zones, active_sensory_preset.
Cloud sync, accounts, streak counters.
TelemetryRecorder, SessionSummary
core-profile
Validation, defaults, and persistence for CaregiverProfile.
UI layout of settings modals.
ProfileStore, CaregiverProfile
core-shell
Coordinate-locked 2x2 / 1x4 launcher, manifest validation, mount/unmount & idle hooks.
Individual game rules.
HubShell, GameManifest, registerGames()

6. Game Module Contract & Build Workflow
Game Manifest (games/<id>/manifest.json)
Every game registers a static slot so coordinates stay fixed across releases:
{
  "id": "rain-and-puddles",
  "title": "Rain & Puddles",
  "hubSlot": { "grid": "2x2", "index": 0 },
  "supportedInput": ["tap", "drag", "multi_touch"],
  "defaultSensoryPreset": {
    "palette": "twilight",
    "audioMode": "chimes_or_haptics",
    "animationScale": 1.0
  }
}


Build & Release Rules
Core-First Changes: Fix input, gating, audio, or storage bugs in packages/core-* once rather than patching inside games/*.
Slot Stability: Never reuse a retired hubSlot.index for a different game without an explicit caregiver migration notice.
Feature Flags / Partial Builds: Ship with a build-time game allowlist (e.g., ENABLED_GAMES=rain-and-puddles,sound-garden) so QA or therapy pilots can build subsets without editing core-shell.
Contract Checks: Every game must implement mount(container, ctx), setSensoryPreset(preset), onIdle(level), and unmount().
7. Technical & Design Specifications
Caregiver Profile Schema (Local):
launch_mode: "instant_tap" | "dwell_300ms"
gate_gesture: "hold_2500ms" | "two_finger_corner"
hub_music_enabled: false (default)
tts_on_select: true
Input Handling:
Hitbox padding: +20% to +30% on interactive tiles and targets.
Palm/edge rejection filter for resting contacts.
Optional external switch-access / dwell adapter layer.
State & Telemetry:
Persist session summaries locally (time_on_task_ms, input_heatmap_zones, active_sensory_preset).

No mandatory cloud sync or streak counters.