# Game module checklist

- Give the game a folder and a matching ID in `manifest.json`. Include a title, short description, prompt, artwork key, supported inputs, default sensory preset, and hub slot index.
- Reserve a new slot. Keep empty slots after disabling or retiring a game. Reusing a retired slot requires an explicit migration notice.
- Export a `game` with `mount(container, ctx)`, `setSensoryPreset(preset)`, `onIdle(level)`, and `unmount()`. Use `defineActivity` to remove listeners and pending effects on exit.
- Export the hub card scene as `card` from `index.js`, and add a `prompt` line to the manifest.
- Take animals, shapes, colors, icons and voice clips from `core-assets`. Keep art and sounds that only this game uses in its own folder.
- Use the shared input and audio modules. Send accepted interactions to `ctx.input` for the local play summary. Keep interactions forgiving with large, padded targets and an accessible keyboard path.
- Scale movement with `var(--motion-amount)` and gate transitions with `var(--motion-on)`; keep durations fixed. Use `nudge(element)` from `core-input` for a gentle "heard you" wiggle.
- Check reduced motion, mute, idle and resume, Back and Restart, and portrait and landscape layouts. Keep the game open-ended and recoverable after a missed touch.
- Run `npm test` and `npm run build`. Run a partial build with `ENABLED_GAMES` and verify the game still occupies its original slot.
