# Unit `loader-intro` — Loading screen, intro timeline, footer 3D emblem

Read `docs/SPEC.md` first (architecture, porting rules, three.js alias table, ownership rules). Bundle line numbers
(`L123`) refer to `reference/assets/script.pretty.js`. Heavy unit: yes.

## Owned files (only these may be edited; paths ending in `/` are directories you own entirely and may add files to)

- `src/runtime/intro/`
- `src/runtime/visuals/footerEmblem.ts`
- `src/components/chrome/LoadingScreen.tsx`
- `src/styles/units/loader-intro.css`

Every other file is read-only for this unit. Needed changes elsewhere go in your final report.

## Markup

`#loading-screen` (`src/components/chrome/LoadingScreen.tsx`: `canvas.loader__canvas`, `p.loader__count > span.loader__count-value "000" + span "Loading"`, `.loading-screen__logo-container > svg.loading-screen__emblem[role=progressbar]`); footer: `.footer__row > .footer__middle > img` (`src/components/chrome/Footer.tsx`, owned by `header-frame`).

Original markup: `reference/pages/*.html`.

## CSS

Loader: the head-inline block at the top of `src/app/globals.css` (`.loading-screen*`, `.loader__*`, `body.loading`). Footer emblem: `.footer__middle`, `.footer__middle--chrome`, `.footer__chrome-emblem` (`src/styles/original/05-footer-canvas-legal.css`). Intro: `html.intro-pending ...` (`07-surfaces-menu.css`).

The original rules are already in place (verbatim). Put additions in `src/styles/units/loader-intro.css` only when the
original gets the same result another way (for example a rule the original injects from JS should stay injected from JS).

## What it is

### `intro/loader.ts` — `components/awkLoadingScreen.js` (L53693–54294)
- `AwkPreloader` (bundle `$r`/`hx`, L54180–54292): `init()`, `initThreeJSLoading(manager)` (hooks the scene's
  `LoadingManager`: `onProgress` → `updateProgress(url, loaded, total)`), `updateAssetBytes(event)` (byte progress of
  the EXR/GLB downloads), `setProgress(0..1)` (drives the counter and the emblem: the SVG emblem `fill` goes from
  `#505050` to white from the bottom up — find how in L54232–54250 and `SX`; `aria-valuenow`), `hide()` (L54253:
  flushes deferred tasks with `flushDeferredTasks()`, plays the leave, removes `body.loading`, starts the intro),
  `show()`, `handleError()`, `remove()`.
- Counter (`SX`, L53712–53763): three digits, each a `.loader__digit` mask with a two-line `.loader__digit-track`
  rolling to the next value; timings from `LETTER_ROLL_MS` (600) / `LETTER_ROLL_STAGGER_MS` (35).
- Canvas (`CX`, L53861–54020; shaders `EX`/`TX`/`AX`/`RX`, L53775–53860, **WebGL2**, `#version 300 es`): empty while
  loading; on leave the black screen itself breaks into triangles (uses `TRIANGLE_REVEAL_GLSL`, `LENS_BEND_GLSL`,
  `LENS_EDGE_BLUR_GLSL`, `sceneSeconds`) and fires `awk:background-wave`. `PX` (L54021), `LX` (L54050–54166) run the
  leave: `.is-leaving`, the logo container handed over to the intro.
- The foundation stub hides the loader after `window.load`; the real one is hidden by the scene
  (`initSceneLoading` → `manager.onLoad` → `preloader.hide()`) or by `boot.ts` when WebGL is unavailable. Until
  `gl-scene` lands nothing calls `hide()`: keep a safety timeout **only if the original has one** (check
  `D6 = 3e3` at L50201 and L54213–54222) and tell the integrator.

### `intro/intro.ts` (L53584–53636)
`markIntroPending()` (bundle `uX`: `html.intro-pending`), `clearIntroPending()` (`Lb`), `playIntro(loaderEl)`
(bundle `hX`, L53591): the loader's emblem flies/fades to the page emblem (`.page-emblem__marks`), then the header
logo, nav items, actions, `.frame__section, .player, .page-tools` fade in staggered, the wordmark plays
(`AwkWordmark.getInstance().play()`), the orb grows (`growOrb(1.3)` after `0.35 + ORB_ARRIVE_DELAY`), the hero copy
arrives (`playHeroArrive(container)` from `sections/reveal`), `restartBackgroundReveal()`. With a deep link
(`#about` on load) it lands on the target (`jumpToTarget` from `scroll/navigation`). Reduced motion path included.
`intro-pending` must be on `<html>` from the first paint — it is set when the runtime loads; if you see a flash of
the chrome under the loader, report it (the fix is a class in `layout.tsx`, a shared file).

### `visuals/footerEmblem.ts` (L50201–50652)
`AwkFooterEmblem` (bundle `Wl`/`S0`): replaces the footer's flat `img` emblem with a chrome 3D emblem
(`/models/emblem.glb` via `loadGlbModel`, rendered with `ChromeScene` from `visuals/chromeText`, `ModelReveal`
triangles from `gl/viewHelpers`, `precompile`/`onFrame`/`rectInCanvas`/`getRenderer` from `gl/scene`): `mount`,
`build`, `observe`, `place`, `resize`, `tick`, `updateProximity` (pointer distance), `updateTilt`, `updatePush`,
`updateEntrance`, `updateRig`, `updateEffects`, `press` (click: the emblem is pushed in), `leave(seconds)` on page
leave, `unmount`. Constants L50201–50228. Classes `.footer__middle--chrome`, `.footer__chrome-emblem`. Built after
the page is revealed (`deferUntilRevealed`). Present on every page's footer: re-mount on page enter.

## Desktop vs mobile

Counter inset 20px (40px above 1440px). The loader and intro are the same on both; on mobile the nav is the menu
button (`html.menu-mode`), so the intro's staggered header items differ (selector `.header__actions > *`).

## Interactions

Footer emblem: pointer proximity/tilt, press. Loader: none.

## Capturing the reference

The loader is over before `reference/shots/*/home/00-arrival.jpg` is taken. Record the first seconds of the live site
yourself (Playwright `page.screenshot` every 150 ms from `goto(..., wait_until="commit")`, or
`context = browser.new_context(record_video_dir=...)`), desktop and mobile, and compare frame by frame.

## Exports this unit must keep (from `docs/SYMBOLS.md`)

### `src/runtime/intro/loader.ts` — unit `loader-intro` — bundle L53693–54294

awkLoadingScreen.js: counter, WebGL2 loader canvas, AwkPreloader

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `hx` | `AwkPreloader` | 54294 | variable | yes | boot |

### `src/runtime/intro/intro.ts` — unit `loader-intro` — bundle L53584–53636

intro timeline after the loader (hX)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `uX` | `markIntroPending` | 53585 | function | yes | boot |
| `hX` | `playIntro` | 53591 | function | no | intro/loader |

### `src/runtime/visuals/footerEmblem.ts` — unit `loader-intro` — bundle L50201–50652

footer chrome emblem GLB (S0)

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `S0` | `AwkFooterEmblem` | 50652 | variable | yes | boot, scroll/navigation |

## What this unit imports from other units

| export | bundle | file | bundle line |
|---|---|---|---|
| `LETTER_ROLL_MS` | `Hv` | `src/runtime/chrome/letterRoll.ts` | 53637 |
| `LETTER_ROLL_STAGGER_MS` | `v1` | `src/runtime/chrome/letterRoll.ts` | 53638 |
| `AwkWordmark` | `Nf` | `src/runtime/chrome/wordmark.ts` | 50698 |
| `onDomAdded` | `qf` | `src/runtime/core/dom.ts` | 6311 |
| `EASE_OUT` | `kn` | `src/runtime/core/ease.ts` | 6177 |
| `EASE_IN_OUT` | `ok` | `src/runtime/core/ease.ts` | 6179 |
| `CSS_EASE_OUT` | `ry` | `src/runtime/core/ease.ts` | 6180 |
| `CSS_EASE_IN` | `iC` | `src/runtime/core/ease.ts` | 6181 |
| `deferUntilRevealed` | `wL` | `src/runtime/core/tasks.ts` | 50185 |
| `flushDeferredTasks` | `k6` | `src/runtime/core/tasks.ts` | 50192 |
| `LENS_BEND_GLSL` | `kv` | `src/runtime/gl/lens.ts` | 40280 |
| `LENS_EDGE_BLUR_GLSL` | `Bw` | `src/runtime/gl/lens.ts` | 40297 |
| `sceneSeconds` | `fP` | `src/runtime/gl/lens.ts` | 40336 |
| `precompile` | `VL` | `src/runtime/gl/scene.ts` | 52785 |
| `onFrame` | `WL` | `src/runtime/gl/scene.ts` | 52795 |
| `rectInCanvas` | `c1` | `src/runtime/gl/scene.ts` | 52875 |
| `getRenderer` | `mr` | `src/runtime/gl/scene.ts` | 53251 |
| `getOrb` | `Au` | `src/runtime/gl/scene.ts` | 53282 |
| `restartBackgroundReveal` | `qq` | `src/runtime/gl/scene.ts` | 53387 |
| `ORB_ARRIVE_DELAY` | `Xq` | `src/runtime/gl/scene.ts` | 53393 |
| `growOrb` | `p1` | `src/runtime/gl/scene.ts` | 53421 |
| `TRIANGLE_REVEAL_GLSL` | `g0` | `src/runtime/gl/triangleGrid.ts` | 42394 |
| `loadGlbModel` | `bP` | `src/runtime/gl/triangleGrid.ts` | 42490 |
| `ModelReveal` | `MP` | `src/runtime/gl/viewHelpers.ts` | 42710 |
| `jumpToTarget` | `t1` | `src/runtime/scroll/navigation.ts` | 50815 |
| `isReducedMotion` | `cn` | `src/runtime/sections/reveal.ts` | 44841 |
| `clamp01` | `Ds` | `src/runtime/sections/reveal.ts` | 44842 |
| `playHeroArrive` | `Yw` | `src/runtime/sections/reveal.ts` | 44921 |
| `ChromeScene` | `oL` | `src/runtime/visuals/chromeText.ts` | 47762 |

Until the owning unit lands these are stubs (no-ops / harmless values). Read the bundle at the given line to see what
the real one does and code against that.

## Check URLs and reference screenshots

- `/` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/#footer` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/apekon-studio` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
- `/terms-of-use` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)

Home also has `state-*.jpg` (arrival, cursor over the orb, nav hover, accessibility panel, shortcuts list; mobile: menu
open). For hash URLs the page lands on the section after the intro; compare with the frame whose scrollY equals the
section top in `sections.json`.

## Done when

The checklist in `docs/SPEC.md` §10 passes for this unit's behaviour on every check URL, desktop 1440x900 and mobile
390x844, and your report lists: what was ported (bundle ranges), what is still approximate, and every change you need
in a file you do not own.
