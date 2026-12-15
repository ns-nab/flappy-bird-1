# Neon Trust

A one-tap arcade game inspired by Flappy Bird. Fire your rocket's thrusters and slip through the gaps between glowing asteroid columns.

- **Controls:** tap anywhere, click, or press Space / ↑ / W to thrust. `M` toggles sound.
- **Rules:** fixed speed and gap size, classic snappy physics. Touch a column or the ground and you crash.
- **Extras:** synthesized sound effects with a mute toggle, and a best score saved on your device.
- **Installable PWA:** add it to your home screen or desktop and it runs full screen and offline.

## Project layout

| Path | What it is |
| --- | --- |
| `index.html` | Page shell, PWA meta tags and the game's overlay UI |
| `styles.css` | All styling |
| `game.js` | The game: physics, rendering (canvas), sound (Web Audio), input |
| `pwa.js` | Registers the service worker and shows the install button / iOS hint |
| `sw.js` | Service worker: precaches the game for offline play |
| `manifest.webmanifest` | Web app manifest (name, colours, icons, portrait, full screen) |
| `icons/` | App icons: regular, maskable, Apple touch icon and favicons |
| `vercel.json` | Vercel headers for the service worker, manifest and icons |
| `tools/make_icons.py` | Regenerates the icon set from SVG (needs `rsvg-convert`) |

There is no build step and no dependencies: it is plain HTML, CSS and JavaScript.

## Run locally

Service workers need `http://localhost` or HTTPS, so serve the folder rather than opening the file:

```bash
python3 -m http.server 8000
# or
npx serve .
```

Then open <http://localhost:8000>.

## Deploy to Vercel

**From the dashboard:** go to [vercel.com/new](https://vercel.com/new), import this repository, leave the framework preset as **Other** with no build command and the output directory as the project root, then click **Deploy**. Every push to `main` redeploys automatically.

**From the CLI:**

```bash
npm i -g vercel
vercel        # preview deployment
vercel --prod # production deployment
```

## Installing the app

- **Android (Chrome) / desktop (Chrome, Edge):** tap the **Install app** button on the title screen, or use the browser's install icon or menu.
- **iPhone / iPad (Safari):** tap **Share**, then **Add to Home Screen**.

## Shipping updates

The service worker caches the game for offline play. When you change `index.html`, `styles.css`, `game.js`, `pwa.js` or the icons, bump `VERSION` in `sw.js` (for example `neon-trust-v2`) so installed copies pick up the new files.

## Regenerating the icons

```bash
python3 tools/make_icons.py icons
```
