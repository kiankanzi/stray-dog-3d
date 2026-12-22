# The Stray Dog in two translations

A 3D chart presentation of a term paper by Kian Kanzi:
*An analysis of culture-specific items in Sadeq Hedayat's "The Stray Dog" and its English translations by Brian Spooner and Iraj Bashiri.*

**Open it here: https://kiankanzi.github.io/stray-dog-3d/**

The paper follows 25 culture-specific items through two translations, which gives 50 renderings. Here each rendering is one block, and every chart in the talk is the same 50 blocks in a new order.

| Colour | Meaning |
| --- | --- |
| Blue | Conservation: the translator keeps the item |
| Orange | Substitution: the translator replaces it |
| Orange frame, empty | Deletion, a form of substitution |
| Green | A mark that sounds foreign to an English reader |
| Grey | Not coded, or not the subject of the chart |

On the last slide the blocks come together as Pat, the dog of the story, who sits, looks at the audience and wags his tail. He sits still on a device that is set to reduce motion.

Each slide has a headline, a chart and a line or two of text. The full explanation is in the notes (`N`) and in the presenter view (`P`).

## Presenting

| Key | What it does |
| --- | --- |
| `→`, `Space`, `PageDown`, or a click on the empty floor | Next slide |
| `←`, `PageUp` | Previous slide |
| `Home`, `End` | First slide, last slide |
| Point at a block | Read the item and its two renderings |
| Drag | Turn the chart |
| `N` | Show or hide the notes |
| `A` | Open the full list of the 25 items (Table A1), with filters |
| `P` | Open the presenter view in a second window |
| `F` | Full screen |

A clicker that sends `PageDown` and `PageUp` works as it does with slides.

**Presenter view.** Press `P` and keep the new window on your own screen. It shows the notes, the next slide and a clock, and it stays in step with the main window in both directions.

**Jumping to a slide.** The address ends in the slide number, for example `…/stray-dog-3d/#/8` for Table 2.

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
| The text and notes of each slide, and which chart it shows | `src/data/stops.js` |
| The 25 items, their categories and strategy codes | `src/data/items.js` |
| How the blocks are arranged, coloured and labelled in each chart | `src/scene/views.js` |
| The dog on the last slide: his 50 parts and how he moves | `src/scene/dog.js` |
| Light, camera and motion | `src/scene/stage.js` |
| Type and layout of the page | `src/styles.css` |

The charts are computed from `src/data/items.js`, so they cannot drift apart from the list. `npm run check` confirms that the list still gives the totals of Tables 1 and 2 of the paper.

Adding `?still=1` to the address switches off all motion, which is useful for screenshots.

An earlier version of this presentation was set in a 3D model of the square of Varamin. It is in the history at commit `72c3359`.

## Publishing

The site is served by GitHub Pages from the `gh-pages` branch.

- Every push to `main` rebuilds and republishes it (see `.github/workflows/deploy.yml`).
- To publish by hand from your own machine, run:

```bash
npm run deploy
```

## Built with

- [Three.js](https://threejs.org/) for the charts (MIT licence)
- [Vite](https://vite.dev/) for the build (MIT licence)
- [Vazirmatn](https://github.com/rastikerdar/vazirmatn), one typeface for both Persian and English, through Fontsource (SIL Open Font Licence)

The paper itself is not part of this repository.
