# Unit `gl-scene` — Global WebGL scene: renderer, orb, particles, environment, lens, scroll handler

Read `docs/SPEC.md` first (architecture, porting rules, three.js alias table, ownership rules). Bundle line numbers
(`L123`) refer to `reference/assets/script.pretty.js`. Heavy unit: yes.

## Owned files (only these may be edited; paths ending in `/` are directories you own entirely and may add files to)

- `src/runtime/gl/scene.ts`
- `src/runtime/gl/lens.ts`
- `src/runtime/gl/scene/`
- `src/runtime/gl/deviceOrientationControls.ts`
- `src/styles/units/gl-scene.css`

Every other file is read-only for this unit. Needed changes elsewhere go in your final report.

## Markup

`<div class="canvas-container" id="canvas-container"><canvas class="webgl">` in `src/app/layout.tsx` (shared). Sections opt in with `data-orb` (hero: the orb lives here; `data-orb-range="4.3"`), `data-orb-reveal` (`#about`), `data-bend`, `data-emblem`.

Original markup: `reference/pages/*.html`.

## CSS

`.canvas-container`, `.canvas-container .webgl` (`src/styles/original/05-footer-canvas-legal.css`), `html.reduce-motion` / pause-3D rules injected by the accessibility widget (L55930–55962). `grep -n "canvas-container\|\.webgl" src/styles/original/*.css`.

The original rules are already in place (verbatim). Put additions in `src/styles/units/gl-scene.css` only when the
original gets the same result another way (for example a rule the original injects from JS should stay injected from JS).

## What it is

`core/awkThreeScene.js` of the original: one fixed, full-viewport three.js canvas behind every page.

- **Renderer** (`initScene`, bundle `cq`, L51946): `WebGLRenderer({ antialias, alpha: true, precision: "highp", canvas })`,
  pixel ratio `min(devicePixelRatio, 2)`, sRGB output, ACES filmic tone mapping (exposure 1.2 desktop / 1 mobile),
  `PerspectiveCamera(75, aspect, 0.1, 100)` at z = 7, `Fog(0x161216-ish 1446422, 1, 1000)`.
- **Background**: a full-screen quad drawn first with the background shader from `gl/backgroundWaves`
  (`createShaderBackground(THREE)` → `Dt`; its `uniforms.background`, `uniforms.post`, `stir`, `restartReveal`,
  `holdScroll`, `releaseScroll`, `rebaseScroll`, `tilt`). Default path (no `?post=1`): the scene is rendered into a
  half-float render target (`dl`) and then copied to the screen through the **lens** shader (`HW`, built from
  `LENS_BEND_GLSL` + `LENS_EDGE_BLUR_GLSL`: the picture bends and blurs at the screen edges, more on the pointer's
  side, with scroll speed and pointer speed). `?post=1` switches to an EffectComposer path (keep it).
- **Environment**: `/textures/hdr_map.exr` through `EXRLoader` with the shared `LoadingManager` (the preloader
  watches it: `initSceneLoading(preloader)`, bundle `lq`, L51937 — `onLoad` → cursor default, build the orb (`dq`),
  first `onScroll()`, `pq()`, `preloader.hide()`).
- **Orb** (`dq`, L52125–52394, the largest function): icosahedron radius 1.6 (`Bv`), physical chrome material with a
  triangle-shell fragment patch (GLSL at L52186–52330: grid lines, reveal front, hover trail from `PointerTrail`,
  `u_bleed`, `u_alpha`), reflections from the environment. It follows the pointer by rotation
  (`onPointerMove`/`onPointerRelease`, L51595–51609: `tanh` soft limit 0.0785 rad), reacts to audio
  (`rX`, L53523: analyser level/bass/high from `AwkAudioPlayer`), "breathes", emits `awk:background-wave` when it
  grows (`Kq`, L53396), shrinks on page leave (`shrinkOrb`, L53322) and grows on enter (`growOrb(seconds, delay)`,
  L53421; `fadeOrbIn`, L53509). On pages without `[data-orb]` it stays at scale 0 or 1 as the transition code asks
  (see `scroll/navigation`). At the end of the page it sinks/shrinks (`ZL`, L53243) as the loop pull grows
  (`loopTopProgress`/`loopBottomProgress` from `scroll/loop`, `Uq`, L53231).
- **Particles** (`uq`, L52028–52121): 500 (desktop) / 250 (mobile) points in a radius-15/10 cloud, opacity 0.1–0.6,
  slow drift.
- **Scroll handler** `onScroll` (bundle `Ac`, L53116–53206) — also `window.onScroll`, also bound to
  `lenis.on("scroll")` (L53583). It computes the page progress, moves/dims the orb and background per section
  (`data-orb-range`), sets the music volume from the scroll position unless `holdScrollVolume()` is on, and calls
  `updateFrame(scene, progress)` from `@/runtime/core/page`. Read all of it.
- **Per-frame loop** (`fq`, L52395–52448 and `UL`, L52453–52550): time, pointer easing, device orientation
  (`DeviceOrientationControls`, bundle `Q8`, L38275–38338 — port it into `deviceOrientationControls.ts`; permission
  request on first tap on iOS: `requestDeviceOrientation`, L51911), orb, particles, then every **page object**.
- **Page objects**: other units put meshes in a second, orthographic "page" scene measured in CSS pixels
  (`addPageObject(object3D, update, element)` → disposer, bundle `ap`, L52798; `onFrame(fn)`, `WL`). Helpers they use
  and you own: `rectInCanvas(el)`, `placeAtRect(mesh, rect)`, `matrixOf(el)` (the element's CSS matrix, cached per
  frame), `applyDomMatrix(mesh, matrix, w, h)`, `opacityOf(el)`, `pageBendGeometry(width)`, `PAGE_BEND_VERTEX`,
  `getFrameId()`, `getCursorUniform()`, `precompile(scene, camera)`, `getRenderer()`, `getBackground()`
  (`{ uniforms, canvas }` of the background, used by the surface shaders to continue the same light), `getScene()`,
  `getCamera()`, `getOrb()`, `getEnvironment()`. Render order of page objects follows DOM order (`Cq`, L52860).
- **Orb reveal** (`jW`, L51753–51819; `zL`, L52662; `BL`, `yq`, `cx`, `xq`): on `[data-orb-reveal]` sections (home
  `#about`) the white surface opens from the orb's position as a growing triangle front; elements get
  `data-revealing`, `--reveal-from`/`--reveal-to`, `_awkOrbReveal`. Coordinates with `sections/aboutFounder` and
  `gl/surfaceShader`.
- **Bend** (`Tq`, `Aq`, `Rq`, L52823–52858): `[data-bend]` elements get `--bent`/`.is-bent` and a `pageBend` uniform
  from the scroll flow (`getScrollFlow()` from `scroll/autoscroll`), so sheets curve while scrolling.
- **Resize** `onResize` (bundle `Dq`, L53101), view offset for mobile browser bars (`JL`, L53090: a 100svh probe).
- **Reduced motion / pause 3D**: checks `html.reduce-motion` and the accessibility widget's pause class in many
  places; `sceneSeconds()` (bundle `fP`, L40336) freezes time under reduced motion.

## Desktop vs mobile

`sceneConfig.active` (`@/runtime/core/config`): tone-mapping exposure, particle count/radius/opacity/speed,
`rotationInfluence` 1 vs 0.5. Mobile adds device-orientation parallax (camera x/y ± 0.9, eased) instead of the
pointer. `isMobileUA` is a user-agent test, not a width test.

## Interactions

Pointer move/leave (rotation, hover trail on the orb's shell, lens bend), touch move, device tilt, click on the hero
(handled in `chrome/events`, toggles music → the orb reacts to audio), scroll.

## Notes

- `viewport` (bundle `zs`): object with `width`/`height`/`aspectRatio` getters from `.canvas-container`.
- Split `scene.ts` into files under `src/runtime/gl/scene/` if you like, but `scene.ts` must keep re-exporting every
  symbol listed below.
- Until `gl-surfaces` lands, `createShaderBackground` returns null: guard nothing extra — instead develop against the
  real function by reading L42830–43099 so both sides agree; if it is still a stub when you finish, say so.

## Exports this unit must keep (from `docs/SYMBOLS.md`)

### `src/runtime/gl/lens.ts` — unit `gl-scene` — bundle L40275–40340

lens bend/edge blur GLSL chunks + frozen clock (fP)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `Uw` | `LENS_BEND` | 40275 | variable | yes | chrome/surfaceContrast |
| `kv` | `LENS_BEND_GLSL` | 40280 | variable | yes | gl/scene, intro/loader |
| `Bw` | `LENS_EDGE_BLUR_GLSL` | 40297 | variable | yes | gl/scene, intro/loader |
| `fP` | `sceneSeconds` | 40336 | function | yes | gl/scene, intro/loader |

### `src/runtime/gl/scene.ts` — unit `gl-scene` — bundle L51590–53583

awkThreeScene.js: renderer, orb, env, particles, orb reveal, bend, onScroll (Ac)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `BT` | `onPointerMove` | 51595 | function | yes | chrome/events |
| `zT` | `onPointerRelease` | 51607 | function | yes | chrome/events |
| `kW` | `setSceneConfig` | 51635 | function | yes | boot |
| `OL` | `ORB_TOOLTIP_OFF` | 51832 | variable | yes | chrome/events |
| `zs` | `viewport` | 51848 | variable | yes | boot |
| `lx` | `requestDeviceOrientation` | 51911 | function | yes | chrome/events |
| `lq` | `initSceneLoading` | 51937 | function | yes | boot |
| `cq` | `initScene` | 51946 | function | yes | boot |
| `VL` | `precompile` | 52785 | function | yes | visuals/chromeText, visuals/footerEmblem |
| `WL` | `onFrame` | 52795 | function | yes | visuals/chromeText, visuals/footerEmblem |
| `ap` | `addPageObject` | 52798 | function | yes | gl/bendCopy, gl/surfaceShader, visuals/founderPortrait, visuals/productVisuals |
| `r1` | `PAGE_BEND_VERTEX` | 52815 | variable | yes | gl/bendCopy, gl/surfaceShader, visuals/productVisuals |
| `o1` | `pageBendGeometry` | 52819 | variable | yes | gl/bendCopy, gl/surfaceShader, visuals/productVisuals |
| `qL` | `getFrameId` | 52821 | variable | yes | gl/bendCopy |
| `l1` | `opacityOf` | 52868 | function | yes | gl/surfaceShader, visuals/productVisuals |
| `c1` | `rectInCanvas` | 52875 | function | yes | visuals/chromeText, visuals/footerEmblem, visuals/founderPortrait |
| `zf` | `matrixOf` | 52880 | function | yes | gl/surfaceShader, sections/productStack, visuals/productVisuals |
| `YL` | `applyDomMatrix` | 52918 | function | yes | gl/surfaceShader, visuals/productVisuals |
| `u1` | `placeAtRect` | 52925 | function | yes | gl/bendCopy, gl/surfaceShader, visuals/founderPortrait |
| `Dq` | `onResize` | 53101 | function | yes | chrome/events |
| `Ac` | `onScroll` | 53116 | function | yes | chrome/events |
| `mr` | `getRenderer` | 53251 | function | yes | boot, chrome/events, gl/bendCopy, gl/surfaceShader, visuals/chromeText, visuals/footerEmblem, visuals/founderPortrait, visuals/productVisuals |
| `Ic` | `getBackground` | 53254 | function | yes | gl/surfaceShader, visuals/founderPortrait, visuals/productVisuals |
| `f1` | `getCursorUniform` | 53268 | function | yes | gl/bendCopy, gl/surfaceShader |
| `zq` | `getScene` | 53276 | function | yes | boot |
| `Hq` | `getCamera` | 53279 | function | yes | boot |
| `Au` | `getOrb` | 53282 | function | yes | intro/intro, scroll/navigation |
| `eI` | `shrinkOrb` | 53322 | function | yes | scroll/navigation |
| `dA` | `finishOrbShrink` | 53338 | function | yes | scroll/navigation |
| `Wq` | `getEnvironment` | 53384 | function | yes | chrome/events |
| `qq` | `restartBackgroundReveal` | 53387 | function | yes | intro/intro |
| `fA` | `stirBackground` | 53390 | function | yes | chrome/events |
| `Xq` | `ORB_ARRIVE_DELAY` | 53393 | variable | yes | intro/intro |
| `tI` | `holdBackgroundWave` | 53416 | function | yes | scroll/navigation |
| `p1` | `growOrb` | 53421 | function | yes | intro/intro, scroll/navigation |
| `m1` | `cancelOrbGrow` | 53505 | function | yes | scroll/navigation |
| `sX` | `fadeOrbIn` | 53509 | function | yes | scroll/navigation |
| `aX` | `holdBackgroundScroll` | 53561 | function | yes | scroll/navigation |
| `yA` | `releaseBackgroundScroll` | 53564 | function | yes | scroll/navigation |
| `rI` | `rebaseBackgroundScroll` | 53567 | function | yes | scroll/navigation |
| `lX` | `resetOrb` | 53570 | function | yes | scroll/navigation |
| `Ru` | `holdScrollVolume` | 53574 | function | yes | scroll/navigation |
| `Cu` | `releaseScrollVolume` | 53577 | function | yes | scroll/navigation |
| `cX` | `isScrollVolumeHeld` | 53580 | function | yes | scroll/navigation |

## What this unit imports from other units

| export | bundle | file | bundle line |
|---|---|---|---|
| `AwkCursor` | `rn` | `src/runtime/chrome/cursor.ts` | 6984 |
| `AwkAudioPlayer` | `Yn` | `src/runtime/chrome/player.ts` | 7968 |
| `qsaCached` | `Si` | `src/runtime/core/dom.ts` | 6294 |
| `EASE_OUT` | `kn` | `src/runtime/core/ease.ts` | 6177 |
| `updateFrame` | `Zw` | `src/runtime/core/page.ts` | 48496 |
| `lenis` | `Mn` | `src/runtime/core/scroll.ts` | 43864 |
| `WAVE_SPEED` | `bc` | `src/runtime/gl/backgroundWaves.ts` | 42740 |
| `BACKGROUND_SHADER_PATCHES` | `eg` | `src/runtime/gl/backgroundWaves.ts` | 42766 |
| `POST_FRAGMENT` | `EH` | `src/runtime/gl/backgroundWaves.ts` | 42815 |
| `FULLSCREEN_VERTEX` | `tl` | `src/runtime/gl/backgroundWaves.ts` | 42817 |
| `POST_DEBUG` | `TH` | `src/runtime/gl/backgroundWaves.ts` | 42818 |
| `createShaderBackground` | `DH` | `src/runtime/gl/backgroundWaves.ts` | 42830 |
| `TRIANGLE_REVEAL_GLSL` | `g0` | `src/runtime/gl/triangleGrid.ts` | 42394 |
| `createRevealUniforms` | `yP` | `src/runtime/gl/triangleGrid.ts` | 42518 |
| `fitRevealToModel` | `xP` | `src/runtime/gl/triangleGrid.ts` | 42530 |
| `HOVER_TRAIL_GLSL` | `Ny` | `src/runtime/gl/viewHelpers.ts` | 42547 |
| `PointerTrail` | `wP` | `src/runtime/gl/viewHelpers.ts` | 42556 |
| `easeInOutQuad` | `SP` | `src/runtime/gl/viewHelpers.ts` | 42709 |
| `setAutoscrollStopAtRaw` | `FP` | `src/runtime/scroll/autoscroll.ts` | 44085 |
| `EDGE_ARC_SPAN` | `UP` | `src/runtime/scroll/autoscroll.ts` | 44191 |
| `getScrollFlow` | `vG` | `src/runtime/scroll/autoscroll.ts` | 44207 |
| `loopBottomProgress` | `AW` | `src/runtime/scroll/loop.ts` | 51492 |
| `loopTopProgress` | `RW` | `src/runtime/scroll/loop.ts` | 51495 |
| `STATEMENT_BLUR_PX` | `CL` | `src/runtime/sections/statement.ts` | 51524 |
| `getStatementProgress` | `LW` | `src/runtime/sections/statement.ts` | 51527 |

Until the owning unit lands these are stubs (no-ops / harmless values). Read the bundle at the given line to see what
the real one does and code against that.

## Check URLs and reference screenshots

- `/` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/#about` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/#footer` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/apekon-studio` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/privacy-policy` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)

Home also has `state-*.jpg` (arrival, cursor over the orb, nav hover, accessibility panel, shortcuts list; mobile: menu
open). For hash URLs the page lands on the section after the intro; compare with the frame whose scrollY equals the
section top in `sections.json`.

## Done when

The checklist in `docs/SPEC.md` §10 passes for this unit's behaviour on every check URL, desktop 1440x900 and mobile
390x844, and your report lists: what was ported (bundle ranges), what is still approximate, and every change you need
in a file you do not own.
