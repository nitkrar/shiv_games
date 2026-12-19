# Little Playroom

Little Playroom is a browser-based game suite for ages 2–3. It runs on Node.js 20 or newer and has no package dependencies.

```sh
npm run dev
```

Open http://127.0.0.1:5173. Restart the command to rebuild after editing the source. To play from another device on your network, run `HOST=0.0.0.0 npm run dev` and open the computer’s LAN address on port 5173.

The home page shows all six games together in a fixed 3 × 2 grid (2 × 3 on narrow portrait screens). Tap **Controls** to open settings. Keyboard and switch users can focus game tiles with Tab or the arrow keys and activate them with Space or Enter. With **Touch → Switch scanning** on, a highlight steps through the game tiles, or through the play targets inside a game, and Space or Enter chooses the highlighted one. Scanning pauses after three passes with no press and restarts on any key or touch.

Game tiles and play targets also respond to presses just outside their edges, up to a quarter of their size. A press always goes to the target it touches, or else to the nearest one.

Tap **Back** to return to the hub from any game. Tap **Restart** to start the game over with the same settings. **Controls → Touch → Hold to open Controls, go Back or Restart** makes those three buttons need a 1 or 2 second hold, with a bar that fills during the hold.

Big Shape Nest deals three different shapes from a set of nine each time the game starts or restarts, unless **Play → Same shapes and instruments on restart** is on (it is on by default). Tap a piece and then its nest, and the piece glides in; the matching nest glows while a piece is picked up. With **Tap a shape to send it home**, one tap is enough. Pieces can also be dragged: drop one partly over its nest and it snaps in, or anywhere else and it slides back. Placed pieces stay put, and tapping one replays its chime. When all three are home, a chime plays and a large button starts the game again.

Peek-a-Boo Barn cycles through 12 animals. The door also opens from presses around it, up to the door's own width or height away. **Play → Animal pictures** switches between drawings and photos in every game that shows animals. The caption and spoken greeting appear 1½ seconds after the doors finish opening.

Sound Garden deals three instruments from a set of seven the same way. The instrument pictures match the sampled sounds. Choose a single instrument in **Games** to show one large play button. With **Glow to invite a turn** on (off by default), the next instrument glows softly after each play to invite another player's turn.

Find It names one item and shows 2 or 4 large pictures. The child taps the one they hear. Two small pickers sit on either side of the prompt. Each shows only its current setting; tap one to open a short menu. The left picker chooses what to find (animals, colors, shapes, or colors + shapes) and the right one chooses 2 or 4 choices. The same settings are in **Controls → Games → Find It**, which can also hide the pickers and set when the next pictures appear (after 2 seconds, after 4 seconds, or on the next tap). A wrong pick wiggles and repeats the prompt with no error signal; after two wrong picks, the right picture glows. Tap the prompt to hear it again. A correct pick plays a chime, then the next pictures fade in.

In Snack Time Helper, tap a large snack card and then a friend. With one friend (the default), tapping a snack feeds them straight away. Tapping a friend first makes them wave and the snacks glow once. The tray can show up to six foods and wraps to two rows on narrow screens with room for both rows.

**Controls** has four tabs:

- **Play:** palette, motion, contrast, animal pictures, sound effects, voice, volume, and voice volume.
- **Touch:** launching a game with a tap or a ⅓, ⅔ or 1 second hold; holding to open Controls, go Back or Restart; accepting whole-hand presses (on by default; when off, presses wider than 44 px count as a resting palm and are ignored); how far a finger can move during a tap; ignoring repeat taps on the same target within ½, 1 or 2 seconds; and switch scanning speed.
- **Games:** settings for each game.
- **Summary:** play summaries. The summary uses the last 100 completed local sessions. Clearing the summary removes the saved play history from this browser. Haptics depend on browser and device support.

Under **Controls → Play**, choose **Gentle** (the default), **Upbeat** or **Off** for sound effects. **Off** silences chimes and instruments but keeps the voice. **Playful** uses bundled synthetic speech clips for game names, barn greetings, instrument labels, and Find It prompts. Lines without a bundled clip use the device voice. Choose **Device voice** to use your browser’s speech or **Off** to hear only sound effects. Volume and mute apply to both speech and sound effects; **Voice volume** sets the voice relative to the effects. **Motion** changes how far things move, not how fast.

## Build and verify

```sh
npm test
npm run build
npm run preview
```

Serve `dist/` from any static host. The app, artwork, photos, and fonts are served locally with the build. All paths are relative, so the app also works from a subfolder such as `https://example.com/kids_games/`.

### GitHub Pages

`.github/workflows/pages.yml` runs `npm test` and `npm run build` on every push to `main` and publishes `dist/` to GitHub Pages. To turn it on, set **Settings → Pages → Source** to **GitHub Actions** in the repository. The site is then served at `https://<user>.github.io/<repository>/`. On a free GitHub plan, Pages needs a public repository.

## Home screen and offline play

The app installs as a full-screen home-screen app on Android and iOS tablets and phones, and works fully offline once installed from an HTTPS address.

- **iPad / iPhone:** open the app in Safari, tap Share, then **Add to Home Screen**.
- **Android:** open the app in Chrome, then tap **Install app** (or **Add to Home screen**) in the menu.

The installed app opens full screen with its own icon and no address bar.

### Versions and updates

The app version is `version` in `package.json`. Each build also gets a build id: a hash of the version and every built file, so any change to any file produces a new build id. Controls shows both, for example *Version 1.1.0 · build af24e6cba8*.

The build writes `dist/sw.js`, a service worker that lists every file in the build with its SHA-256 fingerprint and caches them under a cache named for that version and build. On the first visit over HTTPS it downloads the whole build (about 10 MB), so every game, sound, voice clip and photo works offline from then on.

- **Automatic updates:** the app checks the server for a new `sw.js` when it opens, when it comes back to the foreground, when the network comes back, and every 30 minutes. No check runs while the device is offline, and a failed check changes nothing; the installed build keeps working. A new build installs in the background into its own cache. Files whose fingerprint matches the installed build are copied from it; only changed files are downloaded, bypassing the browser's HTTP cache. Each downloaded file must match its fingerprint. If any file fails to download or doesn't match (for example, a stale or half-finished deploy), the new cache is deleted and the current build stays in use. A finished download switches over only when the home screen is showing with Controls closed, never during a game; the page then reloads once and old caches are deleted.
- **Check for updates:** the button in Controls checks now and, if a new build downloads, switches to it right away.
- **Force refresh:** the button in Controls (after a confirmation) first fetches `sw.js` to make sure the server can be reached. If it can't, nothing changes and Controls says so. If it can, the service worker and every `little-playroom-` cache are removed and the page reloads from the server. Use it if an installed copy ever seems stuck.

Update checks fetch `sw.js` with `updateViaCache: 'none'`, so hosts need no special cache headers. Hosts must serve files byte-for-byte as built; a host that rewrites files (for example, automatic minification) makes every update fail its fingerprint check. The preview server sends `Cache-Control: no-cache` for every file.

The service worker is not registered over plain HTTP (for example, a LAN address) or on `localhost` and `127.0.0.1`, so local rebuilds show up on a normal reload.

The layout needs iOS or iPadOS 16 or newer, or a similarly recent Chrome, Edge, Firefox or Samsung Internet. On iPhones, the ring/silent switch can mute the app's sounds in Safari.

```sh
ENABLED_GAMES=rain-and-puddles,sound-garden npm run build
```

Partial builds package the selected game modules and leave their tiles in the same slots. See the [original brief](app/docs/spec.md) and [game module checklist](app/docs/game-module-checklist.md).

## Assets

Assets used by more than one game live in `app/packages/core-assets/`: the catalog of animals, shapes, instruments and foods (`catalog.js`), animal drawings and photos, shape drawings, interface icons, and the Playful voice clips. Assets used by only one game, such as scene art and instrument sounds, stay in that game's folder.

`catalog.js` must stay valid JSON after `export const catalog =`, because the generator scripts read it. `npm test` checks this.

See the [animal photo credits](app/packages/core-assets/photos/credits.txt) for sources and licenses.

The **Playful** clips were synthesized with Kokoro v1.0. Run `python scripts/generate-voices.py <model> <voices>` with `kokoro-onnx` installed to regenerate them and `voice-lines.js`. The script takes game titles from the manifests and other lines from the catalog. See the [voice credits](app/packages/core-assets/voices/credits.txt) for sources.

Sound Garden uses instrument clips rendered from GeneralUser GS. Run `python scripts/generate-instrument-sounds.py <soundfont>` with TinySoundFont and NumPy installed to regenerate them. [SoundFont license](app/games/sound-garden/assets/generaluser-gs-license.txt)

The home-screen icons are rendered from `public/icons/icon.svg`. Run `python scripts/render-icons.py` with `resvg-py` installed to regenerate the PNGs.

Font licenses are included alongside the font assets. [Nunito](public/fonts/nunito-OFL.txt) · [Quicksand](public/fonts/quicksand-OFL.txt)
