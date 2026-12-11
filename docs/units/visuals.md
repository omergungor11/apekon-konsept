# Unit `visuals` — Product visuals (canvas[data-visual]), founder portrait WebGL, chrome text

Read `docs/SPEC.md` first (architecture, porting rules, three.js alias table, ownership rules). Bundle line numbers
(`L123`) refer to `reference/assets/script.pretty.js`. Heavy unit: yes.

## Owned files (only these may be edited; paths ending in `/` are directories you own entirely and may add files to)

- `src/runtime/visuals/productVisuals.ts`
- `src/runtime/visuals/founderPortrait.ts`
- `src/runtime/visuals/chromeText.ts`
- `src/runtime/visuals/product/`
- `src/runtime/visuals/founder/`
- `src/styles/units/visuals.css`

Every other file is read-only for this unit. Needed changes elsewhere go in your final report.

## Markup

`canvas.product-panel__media[data-visual="head|signals|manuscript"][data-layout="banner"]` in `src/components/home/Products.tsx`; `canvas.studio-media__visual[data-visual]` in `src/components/{studio,tamplo,writerspec}/Overview.tsx`; `.founder__stage` / `.founder__pin` / `figure.founder__portrait[data-tickle-say] > img[data-clay]` / `.founder__name` in `src/components/home/Founder.tsx`; `[data-chrome-text]` (search the six pages: if no element carries it, port the module anyway and say so in the report). Markup files belong to the `sections` unit — report needed changes.

Original markup: `reference/pages/*.html`.

## CSS

`.product-panel__media`, `.studio-media*`, `.is-screen`, `--cover`, `.founder*`, `.founder__canvas`, `.is-gl`, `.is-gl-page`, `--open-rate`, `.chrome-text*` (`src/styles/original/08-products.css`, `09-founder.css`, `06-sections-services.css`).

The original rules are already in place (verbatim). Put additions in `src/styles/units/visuals.css` only when the
original gets the same result another way (for example a rule the original injects from JS should stay injected from JS).

## What it is

### `visuals/productVisuals.ts` (L45886–47146)
Each `canvas[data-visual]` is a small live illustration, initialised lazily (`initVisuals(root)`, bundle `uV`,
L47135 → `iL(canvas)`, L46940–47111; `data-ready` when started, `_awkWarm`, `_awkRelease`; released on page leave by
`releaseVisuals(container)`, bundle `lV`). The registry `mb` (L46695): `{ light, signals, manuscript, ... }` plus `head`.
- **head** (`eV`, L46494–46694): `/models/andreas-head.glb` rendered in its own three scene with studio lights
  (colour table L45886–45950: camera angles in degrees, light colours `#fff4e5`, `#b9ddff`, `#2368ff`...), turning
  between saved views — the "Apekon Studio renders a model the same way every time" idea. World-Y clip / shader
  patches at L46439–46493.
- **signals** (`q9`, L46247–46369): 2D canvas chart animation — live signal traces (IoT / brain signals) for Tamplo.
  This is the "graph animation": port the drawing maths exactly (`W9`, `KE`, `X9`).
- **manuscript** (`Y9`, L46390–46430 and helpers `k9`–`N9`, L45985–46102): lines of "writing" being analysed, for
  WriterSpec.
- **light** (`z9`, `H9`, `G9`, L46114–46214).
- The canvas is covered/uncovered by a triangle shader (`Jw`, L46716–46785: `SIDE=34.` px triangles; `rV`, `aV`,
  L46786–46939) drawn as a page object in the main scene when it sits on a silk surface (`.surface-white`), with
  `--cover`, `.is-screen` on the product stage; it follows the element's CSS matrix (`matrixOf`, `applyDomMatrix`).
- `data-layout="banner"`, `data-follows-link` (click → the panel's link; handled in `chrome/surfaceContrast`),
  `data-tooltip-title`, `data-surface-dark` (head panel: frame colours).
- Pauses when off screen and on `awk:motion-change`.

### `visuals/founderPortrait.ts` (L47147–47761)
`.founder__stage` (sticky pin, `data-land="0.75"`): the portrait `img` (andreas_full.webp) and its `data-clay`
alternative (andreas_chrome.webp) are drawn in WebGL (`bV`, L47484–47751; canvas `.founder__canvas`, classes
`is-gl`, `is-gl-page`; shader L47147–47286 with `SIDE=30.` triangles): scrolling through the stage (`--p`,
`--open-rate`) opens the photo in triangles and turns it chrome; the pointer "tickles" it (`data-tickle-say` is
spoken by `chrome/say`). `.founder__name` characters (`.founder__char`, split by `sections/aboutFounder`) are part of
the choreography. `initFounderPortrait(root)` (bundle `xV`: `.founder__stage:not([data-gl])`),
`releaseFounderPortrait(container)` (bundle `yV`). Uses `edgeArcOf`, `syncBackgroundUniforms`,
`BACKGROUND_UNIFORMS_GLSL`, `BACKGROUND_UNIFORM_NAMES` from `gl/surfaceShader`.

### `visuals/chromeText.ts` (L47762–48112)
`ChromeScene` (bundle `oL`, a `Scene` subclass with its own lights/environment for chrome objects; **also used by the
footer emblem**, unit `loader-intro`) and the `[data-chrome-text]` renderer (`OV`, L47854–48102: canvas
`.chrome-text__canvas`, `is-gl`, plays on `awk:play`). `initChromeText(root)` (bundle `UV`),
`releaseChromeText(container)` (bundle `NV`).

## Desktop vs mobile

Sizes/layout come from CSS; the canvases resize with their element (ResizeObserver / dpr caps in `iL`). The founder
stage differs below 900px (see CSS `@media (max-width: 899px)` blocks in `09-founder.css`). Check both.

## Interactions

Hover on a product canvas (cursor tooltip "Explore …", pointer parallax on the head), click (follows the link),
pointer over the founder portrait (tickle), scroll through products and the founder stage.

## Exports this unit must keep (from `docs/SYMBOLS.md`)

### `src/runtime/visuals/productVisuals.ts` — unit `visuals` — bundle L45886–47146

canvas[data-visual]: head (GLB), signals, manuscript, light; triangle cover shader

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `lV` | `releaseVisuals` | 47112 | function | yes | scroll/navigation |
| `uV` | `initVisuals` | 47135 | function | yes | core/page |

### `src/runtime/visuals/founderPortrait.ts` — unit `visuals` — bundle L47147–47761

founder portrait WebGL (clay/chrome image, triangles), name chars

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `yV` | `releaseFounderPortrait` | 47752 | function | yes | scroll/navigation |
| `xV` | `initFounderPortrait` | 47759 | function | yes | core/page |

### `src/runtime/visuals/chromeText.ts` — unit `visuals` — bundle L47762–48112

[data-chrome-text] WebGL text

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `oL` | `ChromeScene` | 47762 | class | yes | visuals/footerEmblem |
| `NV` | `releaseChromeText` | 48103 | function | yes | scroll/navigation |
| `UV` | `initChromeText` | 48110 | function | yes | core/page |

## What this unit imports from other units

| export | bundle | file | bundle line |
|---|---|---|---|
| `precompile` | `VL` | `src/runtime/gl/scene.ts` | 52785 |
| `onFrame` | `WL` | `src/runtime/gl/scene.ts` | 52795 |
| `addPageObject` | `ap` | `src/runtime/gl/scene.ts` | 52798 |
| `PAGE_BEND_VERTEX` | `r1` | `src/runtime/gl/scene.ts` | 52815 |
| `pageBendGeometry` | `o1` | `src/runtime/gl/scene.ts` | 52819 |
| `opacityOf` | `l1` | `src/runtime/gl/scene.ts` | 52868 |
| `rectInCanvas` | `c1` | `src/runtime/gl/scene.ts` | 52875 |
| `matrixOf` | `zf` | `src/runtime/gl/scene.ts` | 52880 |
| `applyDomMatrix` | `YL` | `src/runtime/gl/scene.ts` | 52918 |
| `placeAtRect` | `u1` | `src/runtime/gl/scene.ts` | 52925 |
| `getRenderer` | `mr` | `src/runtime/gl/scene.ts` | 53251 |
| `getBackground` | `Ic` | `src/runtime/gl/scene.ts` | 53254 |
| `edgeArcOf` | `Vw` | `src/runtime/gl/surfaceShader.ts` | 44210 |
| `BACKGROUND_UNIFORMS_GLSL` | `Ww` | `src/runtime/gl/surfaceShader.ts` | 44281 |
| `SILK_SHADE_GLSL` | `HP` | `src/runtime/gl/surfaceShader.ts` | 44317 |
| `BACKGROUND_UNIFORM_NAMES` | `Ch` | `src/runtime/gl/surfaceShader.ts` | 44326 |
| `syncBackgroundUniforms` | `GP` | `src/runtime/gl/surfaceShader.ts` | 44344 |
| `loadGlbModel` | `bP` | `src/runtime/gl/triangleGrid.ts` | 42490 |
| `easeInOutQuad` | `SP` | `src/runtime/gl/viewHelpers.ts` | 42709 |
| `ModelReveal` | `MP` | `src/runtime/gl/viewHelpers.ts` | 42710 |
| `isReducedMotion` | `cn` | `src/runtime/sections/reveal.ts` | 44841 |

Until the owning unit lands these are stubs (no-ops / harmless values). Read the bundle at the given line to see what
the real one does and code against that.

## Check URLs and reference screenshots

- `/#products` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/#about-content` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/apekon-studio` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/tamplo` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/writerspec` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)

Home also has `state-*.jpg` (arrival, cursor over the orb, nav hover, accessibility panel, shortcuts list; mobile: menu
open). For hash URLs the page lands on the section after the intro; compare with the frame whose scrollY equals the
section top in `sections.json`.

## Done when

The checklist in `docs/SPEC.md` §10 passes for this unit's behaviour on every check URL, desktop 1440x900 and mobile
390x844, and your report lists: what was ported (bundle ranges), what is still approximate, and every change you need
in a file you do not own.
