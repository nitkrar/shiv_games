# Little Playroom

Little Playroom is a browser-based game suite for ages 2–3. It runs on Node.js 20 or newer and has no package dependencies.

```sh
npm run dev
```

Open http://127.0.0.1:5173. Restart the command to rebuild after editing the source. To play from another device on your network, run `HOST=0.0.0.0 npm run dev` and open the computer’s LAN address on port 5173.

The home page shows all six games together in a fixed 3 × 2 grid (2 × 3 on narrow portrait screens). Tap **Controls** to open settings. Keyboard and switch users can focus game tiles with Tab or the arrow keys and activate them with Space or Enter. With **Touch → Switch scanning** on, a highlight steps through the game tiles, or through the play targets inside a game, and Space or Enter chooses the highlighted one. Scanning pauses after three passes with no press and restarts on any key or touch.

Game tiles and play targets also respond to presses just outside their edges, up to a quarter of their size. A press always goes to the target it touches, or else to the nearest one.

Tap **Back** to return to the hub from any game. Tap **Restart** to start the game over with the same settings.

Big Shape Nest deals three different shapes from a set of nine each time the game starts or restarts, unless **Play → Same shapes and instruments on restart** is on. Tap a piece and then its nest, and the piece glides in. Pieces can also be dragged: drop one partly over its nest and it snaps in, or anywhere else and it slides back.

Peek-a-Boo Barn cycles through 12 animals. The door also opens from presses around it, up to the door's own width or height away. **Play → Animal pictures** switches between drawings and photos in every game that shows animals. The caption and spoken greeting appear 1½ seconds after the doors finish opening.

Sound Garden deals three instruments from a set of seven the same way. The instrument pictures match the sampled sounds. Choose a single instrument in **Games** to show one large play button. After each play, the next instrument glows softly for a few seconds to invite another player's turn; turn this off with **Glow to invite a turn**.

Find It names one item and shows 2 or 4 large pictures. The child taps the one they hear. Two small pickers sit on either side of the prompt. Each shows only its current setting; tap one to open a short menu. The left picker chooses what to find (animals, colors, shapes, or colors + shapes) and the right one chooses 2 or 4 choices. The choice is remembered. A wrong pick repeats the prompt with no error signal; after two wrong picks, the right picture glows. Tap the prompt to hear it again. A correct pick plays a chime and moves to a new item.

In Snack Time Helper, tap a large snack card and then a friend. With one friend, tapping a snack feeds them straight away. The tray can show up to six foods and wraps to two rows on narrow screens with room for both rows.

**Controls** has four tabs:

- **Play:** palette, motion, contrast, animal pictures, sound, voice, and volume.
- **Touch:** launching a game with a tap or a ⅓, ⅔ or 1 second hold; accepting whole-hand presses (otherwise presses wider than 44 px count as a resting palm and are ignored); how far a finger can move during a tap; ignoring repeat taps on the same target within ½, 1 or 2 seconds; and switch scanning speed.
- **Games:** settings for each game.
- **Summary:** play summaries. The summary uses the last 100 completed local sessions. Clearing the summary removes the saved play history from this browser. Haptics depend on browser and device support.

Under **Controls → Play**, choose **Upbeat** or **Gentle** sound effects. **Playful** uses bundled synthetic speech clips for game names, barn greetings, instrument labels, and Find It prompts. Lines without a bundled clip use the device voice. Choose **Device voice** to use your browser’s speech or **Off** to hear only sound effects. Volume and mute apply to both speech and sound effects.

## Build and verify

```sh
npm test
npm run build
npm run preview
```

Serve `dist/` from any static host. The app, artwork, photos, and fonts are served locally with the build.

## Home screen and offline play

On an iPad or iPhone, open the app in Safari, tap Share, then **Add to Home Screen**. On Android, use the browser's **Install app** or **Add to Home screen** option. The app then opens full screen with its own icon and no browser address bar.

When the app is served over HTTPS, the build's service worker (`dist/sw.js`) caches every file on the first visit, so the app works offline after that. The build regenerates the file list and a content hash on every run; a new build replaces the cache the next time the app is opened while online. The service worker is not registered over plain HTTP (for example, a LAN address) or on `localhost` and `127.0.0.1`, so local rebuilds show up on a normal reload.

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
