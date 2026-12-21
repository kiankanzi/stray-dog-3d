# The Stray Dog in two translations

A guided 3D presentation of a term paper by Kian Kanzi:
*An analysis of culture-specific items in Sadeq Hedayat's "The Stray Dog" and its English translations by Brian Spooner and Iraj Bashiri.*

**Open it here: https://kiankanzi.github.io/stray-dog-3d/**

The talk takes place where the story does, in the square of Varamin. Eighteen stops move the camera around a low-poly model of the square (the plane tree, the shops, the water channel, the tower, the dog), and the light goes from noon to dusk as the argument goes from the introduction to the conclusion.

Turquoise means one thing everywhere: a Persian item that survives in the English text. Plain mud means an item that was replaced.

## Presenting

| Key | What it does |
| --- | --- |
| `→`, `Space`, `PageDown`, or a click on the scene | Next stop |
| `←`, `PageUp` | Previous stop |
| `Home`, `End` | First stop, last stop |
| `N` | Show or hide the notes for the current stop |
| `A` | Open the full list of the 25 items (Table A1), with filters |
| `P` | Open the presenter view in a second window |
| `F` | Full screen |
| Drag on the scene | Look around from where you stand |

A clicker that sends `PageDown` and `PageUp` works as it does with slides.

**Presenter view.** Press `P` and keep the new window on your own screen. It shows the notes, the next stop and a clock, and it stays in step with the main window in both directions.

**Jumping to a stop.** The address ends in the stop number, for example `…/stray-dog-3d/#/7` for Table 2. The dots along the bottom line also jump.

**No internet in the room?** Run it from your laptop:

```bash
npm install
```

```bash
npm run build
```

```bash
npm run preview
```

Then open the address that the last command prints.

## Working on it

You need Node.js 22 or newer.

```bash
npm install
```

```bash
npm run dev
```

| To change | Edit |
| --- | --- |
| The text, notes, camera position and time of day of each stop | `src/data/stops.js` |
| The 25 items, their categories and strategy codes | `src/data/items.js` |
| The buildings, tree, tower and outskirts | `src/world/town.js` |
| The people, the dog, the crows and the sparrows | `src/world/figures.js` |
| The item markers and the two brick walls of Table 2 | `src/world/charts.js` |
| The light from noon to dusk | `src/world/sky.js` |
| Colours, type and layout | `src/styles.css` |

The tables on screen are computed from `src/data/items.js`, so they cannot drift apart from the list. `npm run check` confirms that the list still gives the totals of Tables 1 and 2 of the paper.

Adding `?still=1` to the address freezes all motion, which is useful for screenshots.

## Publishing

The site is served by GitHub Pages from the `gh-pages` branch.

- Every push to `main` rebuilds and republishes it (see `.github/workflows/deploy.yml`).
- To publish by hand from your own machine, run:

```bash
npm run deploy
```

## Built with

- [Three.js](https://threejs.org/) for the scene (MIT licence)
- [Vite](https://vite.dev/) for the build (MIT licence)
- [Markazi Text](https://fonts.google.com/specimen/Markazi+Text), one typeface for both Persian and English, through Fontsource (SIL Open Font Licence)

The square is an illustration, not a reconstruction. The paper itself is not part of this repository.
