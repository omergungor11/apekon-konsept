# Unit `gl-surfaces` — Background shader + waves, silk/graphite surfaces, triangle reveal helpers, bent text copies

Read `docs/SPEC.md` first (architecture, porting rules, three.js alias table, ownership rules). Bundle line numbers
(`L123`) refer to `reference/assets/script.pretty.js`. Heavy unit: yes.

## Owned files (only these may be edited; paths ending in `/` are directories you own entirely and may add files to)

- `src/runtime/gl/triangleGrid.ts`
- `src/runtime/gl/viewHelpers.ts`
- `src/runtime/gl/backgroundWaves.ts`
- `src/runtime/gl/surfaceShader.ts`
- `src/runtime/gl/bendCopy.ts`
- `src/runtime/gl/surfaces/`
- `src/styles/units/gl-surfaces.css`

Every other file is read-only for this unit. Needed changes elsewhere go in your final report.

## Markup

Elements with `data-surface-layer="silk"` (home `#about`, `.product-panel`), `data-surface-shader="silk"` (product pages `.studio-overview`, `.studio-access`, legal `.privacy-policy__body`), `.surface-white`, `.surface-grey`, `data-bend`, `data-bend-copy`, `data-edge-arc*`, `data-edge-light`, `data-background-waves="off|random"` (home `.studio-description` is `off`). The mobile menu (`.header__nav`) asks for a `graphite` layer through `createSurfaceLayer(nav, "graphite")` (called from `chrome/events`).

Original markup: `reference/pages/*.html`.

## CSS

`.surface-white`, `.surface-grey`, `.surface-shader`, `.surface-shaders`, `.surface-layer`, `.has-page-surface`, `.is-bent`, `@property --bent`, `--surface-dim` (`src/styles/original/07-surfaces-menu.css`, `08-products.css`).

The original rules are already in place (verbatim). Put additions in `src/styles/units/gl-surfaces.css` only when the
original gets the same result another way (for example a rule the original injects from JS should stay injected from JS).

## What it is

Four original files in one unit, all GLSL-heavy.

### `gl/backgroundWaves.ts` — `awkShaderBackground.js` (L42735–43099)
- `pH` (L42735): the background fragment shader — a height field of slow folds ("curtains") lit from the pointer's
  side, gold flakes, vignette, `reveal`. `BACKGROUND_SHADER_PATCHES` (bundle `eg`, L42766): **check what it is** — the
  scene uses it as the `fragmentShader` of the background quad (L51967) and the surface shader imports it too; it is
  built from `pH` by the replacements listed at L42766–42814 (gold flakes arriving, waves, bleed at the page end).
- `POST_FRAGMENT` (`EH`), `FULLSCREEN_VERTEX` (`tl`), `POST_DEBUG` (`TH`, `?post=1`), `WAVE_SPEED` (`bc`, 650 px/s).
- `createShaderBackground(THREE)` (bundle `DH`, L42830–43099): returns the object the scene drives:
  `uniforms.background`, `uniforms.post`, pointer easing, `stir(amount)`, `restartReveal()`, `holdScroll()`,
  `releaseScroll()`, `rebaseScroll()`, `tilt(x, y)`, per-frame update. It listens to `awk:background-wave`
  (`detail: { x, y, reverse, orb }`, 0..1 of the viewport) and `awk:background-wave-hold` (`detail.seconds`) and
  spreads ring waves across the background; random waves when the page has `[data-background-waves="random"]` and
  none with `"off"` (`bH`, L42756).

### `gl/triangleGrid.ts` + `gl/viewHelpers.ts` (L42377–42734)
Shared pieces of the "triangle" look: `cursorField` GLSL (`zw`), `TRIANGLE_REVEAL_GLSL` (`g0`: uReveal, uDpr, uCentre,
uHalf, uOrigin, uFlip — a model appears/disappears as a field of triangles), `createRevealUniforms()` (`yP`),
`fitRevealToModel()` (`xP`), `loadGlbModel(url)` (`bP`: GLTFLoader + MeshoptDecoder, bakes world matrices, L42490),
`HOVER_TRAIL_GLSL` (`Ny`) + `PointerTrail` (`wP`: a 2D canvas the pointer paints on, sampled as `uTrail`),
`fH` (patches a three material's fragment shader with the reveal + dithering), `ModelReveal` (`MP`),
`easeInOutQuad` (`SP`). Used by the orb, the footer emblem, chrome text and the loader.

### `gl/surfaceShader.ts` — `awkSurfaceShader.js` (L44210–44840)
White "silk" and dark "graphite" surfaces that continue the background's folds and light across DOM sections.
- Two back ends: **page surfaces** drawn inside the main three.js canvas as page objects (`createPageSurface(el, kind)`,
  bundle `qP`, L44691 — needs the scene: `getRenderer()`, `getBackground()`, `addPageObject`, `matrixOf`,
  `applyDomMatrix`, `pageBendGeometry`, `PAGE_BEND_VERTEX`); and **layer canvases**: a shared hidden WebGL1 canvas
  (`VP`, L44543, class `surface-shader`) rendered per element into a 2D `canvas.surface-layer` inserted as the
  element's first child (`createSurfaceLayer(el, kind)`, bundle `Xw`, L44627; `WP`, `CG`, `PG`).
- `initSurfaceLayers(root)` (bundle `LG`): for each `[data-surface-layer]` → page surface if possible
  (`.has-page-surface`) else a layer canvas. `initSurfaceShaders()` (bundle `IG`, L44781–44840): the scroll/resize loop
  for `[data-surface-shader]` sections (`.surface-shaders` container, visibility culling, `--surface-dim`).
- GLSL (L44222–44343, L44384–44487): `BACKGROUND_UNIFORMS_GLSL` (`Ww`), `SILK_SHADE_GLSL` (`HP`), triangle edge of a
  revealing surface (`TRIANGLE_REVEAL_EDGE_PX` = 220), edge arcs (`edgeArcOf`, bundle `Vw`; `EDGE_ARC_SPAN` comes from
  `scroll/autoscroll`), edge light, cursor light, the orb-reveal front (`_awkOrbReveal`, comment at L44395).
- `syncBackgroundUniforms()` (bundle `GP`) copies the background's uniforms (list `BACKGROUND_UNIFORM_NAMES`, `Ch`)
  so a surface is lit exactly like the background behind it; `isSurfaceShaderReady()` (bundle `RG`).

### `gl/bendCopy.ts` — `utils/awkBendCopy.js` (L48160–48441)
Text inside a bent sheet must bend with it. For every `[data-bend-copy]` inside `[data-bend]` the text is measured
line by line (`$V`, `jV`, `JV`: font, colour, each line's box), drawn to a canvas texture and shown as a page object
with the bend vertex shader and the triangle-arrival fragment (`WV`, L48160–48192), while the DOM text is hidden
(`_awkBent`, `_awkCopies`); a MutationObserver redraws on text changes (L48415). `initBendCopies()` (bundle `e6`).

## Desktop vs mobile

Bend and page surfaces are for wide screens (check the width conditions in `hT`, `qP`, `IG`: 900px and
`reduce-motion`); narrow screens use layer canvases / plain CSS backgrounds. Verify both.

## Interactions

Pointer (cursor light on surfaces; `html.surface-cursor-light`), scroll (bend, reveal), page change (surfaces of the
old page must be released: disposers from `addPageObject`, `_awkSurface`).

## Exports this unit must keep (from `docs/SYMBOLS.md`)

### `src/runtime/gl/triangleGrid.ts` — unit `gl-surfaces` — bundle L42377–42546

shared triangle-grid GLSL chunk + helpers

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `g0` | `TRIANGLE_REVEAL_GLSL` | 42394 | variable | yes | gl/scene, gl/viewHelpers, intro/loader |
| `bP` | `loadGlbModel` | 42490 | function | yes | visuals/chromeText, visuals/footerEmblem |
| `yP` | `createRevealUniforms` | 42518 | function | yes | gl/scene, gl/viewHelpers |
| `xP` | `fitRevealToModel` | 42530 | function | yes | gl/scene, gl/viewHelpers |

### `src/runtime/gl/viewHelpers.ts` — unit `gl-surfaces` — bundle L42547–42734

wP / fH / MP helpers (render-target views, dithering material patch, tween helper)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `Ny` | `HOVER_TRAIL_GLSL` | 42547 | variable | yes | gl/scene |
| `wP` | `PointerTrail` | 42556 | class | yes | gl/scene |
| `SP` | `easeInOutQuad` | 42709 | variable | yes | gl/scene, visuals/chromeText |
| `MP` | `ModelReveal` | 42710 | class | yes | visuals/chromeText, visuals/footerEmblem |

### `src/runtime/gl/backgroundWaves.ts` — unit `gl-surfaces` — bundle L42735–43099

awkShaderBackground.js: fullscreen background shader + waves

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `bc` | `WAVE_SPEED` | 42740 | variable | yes | gl/scene |
| `eg` | `BACKGROUND_SHADER_PATCHES` | 42766 | variable | yes | gl/scene, gl/surfaceShader |
| `EH` | `POST_FRAGMENT` | 42815 | variable | yes | gl/scene |
| `tl` | `FULLSCREEN_VERTEX` | 42817 | variable | yes | gl/scene |
| `TH` | `POST_DEBUG` | 42818 | variable | yes | gl/scene |
| `DH` | `createShaderBackground` | 42830 | function | yes | gl/scene |

### `src/runtime/gl/surfaceShader.ts` — unit `gl-surfaces` — bundle L44210–44840

awkSurfaceShader.js: silk/graphite surface layers, sheets

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `Vw` | `edgeArcOf` | 44210 | function | yes | visuals/founderPortrait |
| `Gy` | `TRIANGLE_REVEAL_EDGE_PX` | 44221 | variable | yes | chrome/surfaceContrast |
| `Ww` | `BACKGROUND_UNIFORMS_GLSL` | 44281 | variable | yes | visuals/founderPortrait, visuals/productVisuals |
| `HP` | `SILK_SHADE_GLSL` | 44317 | variable | yes | visuals/productVisuals |
| `Ch` | `BACKGROUND_UNIFORM_NAMES` | 44326 | variable | yes | visuals/founderPortrait, visuals/productVisuals |
| `GP` | `syncBackgroundUniforms` | 44344 | function | yes | visuals/founderPortrait |
| `RG` | `isSurfaceShaderReady` | 44581 | function | yes | chrome/events |
| `Xw` | `createSurfaceLayer` | 44627 | function | yes | chrome/events, sections/productStack |
| `qP` | `createPageSurface` | 44691 | function | yes | sections/productStack |
| `LG` | `initSurfaceLayers` | 44773 | function | yes | core/page |
| `IG` | `initSurfaceShaders` | 44781 | function | yes | boot |

### `src/runtime/gl/bendCopy.ts` — unit `gl-surfaces` — bundle L48160–48441

awkBendCopy.js: text copies drawn on bent sheets

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `e6` | `initBendCopies` | 48427 | function | yes | core/page |

## What this unit imports from other units

| export | bundle | file | bundle line |
|---|---|---|---|
| `addPageObject` | `ap` | `src/runtime/gl/scene.ts` | 52798 |
| `PAGE_BEND_VERTEX` | `r1` | `src/runtime/gl/scene.ts` | 52815 |
| `pageBendGeometry` | `o1` | `src/runtime/gl/scene.ts` | 52819 |
| `getFrameId` | `qL` | `src/runtime/gl/scene.ts` | 52821 |
| `opacityOf` | `l1` | `src/runtime/gl/scene.ts` | 52868 |
| `matrixOf` | `zf` | `src/runtime/gl/scene.ts` | 52880 |
| `applyDomMatrix` | `YL` | `src/runtime/gl/scene.ts` | 52918 |
| `placeAtRect` | `u1` | `src/runtime/gl/scene.ts` | 52925 |
| `getRenderer` | `mr` | `src/runtime/gl/scene.ts` | 53251 |
| `getBackground` | `Ic` | `src/runtime/gl/scene.ts` | 53254 |
| `getCursorUniform` | `f1` | `src/runtime/gl/scene.ts` | 53268 |
| `EDGE_ARC_SPAN` | `UP` | `src/runtime/scroll/autoscroll.ts` | 44191 |
| `scrollFlow` | `Wn` | `src/runtime/scroll/autoscroll.ts` | 44193 |

Until the owning unit lands these are stubs (no-ops / harmless values). Read the bundle at the given line to see what
the real one does and code against that.

## Check URLs and reference screenshots

- `/#about` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/#products` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/apekon-studio` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/tamplo` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/privacy-policy` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)

Home also has `state-*.jpg` (arrival, cursor over the orb, nav hover, accessibility panel, shortcuts list; mobile: menu
open). For hash URLs the page lands on the section after the intro; compare with the frame whose scrollY equals the
section top in `sections.json`.

## Done when

The checklist in `docs/SPEC.md` §10 passes for this unit's behaviour on every check URL, desktop 1440x900 and mobile
390x844, and your report lists: what was ported (bundle ranges), what is still approximate, and every change you need
in a file you do not own.
