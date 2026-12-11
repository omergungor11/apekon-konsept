# apekon-konsept — SPEC

A 1:1 concept recreation of https://apekon.com in Next.js (App Router). Six routes: `/`, `/apekon-studio`,
`/tamplo`, `/writerspec`, `/privacy-policy`, `/terms-of-use`. Target: the same look, motion and interactions at
desktop 1440x900 and mobile 390x844.

Read this file first, then your unit's file in `docs/units/`, then `docs/SYMBOLS.md` for the names you import/export.

## 1. How the original is built (and why the clone is built the same way)

The original is a vanilla, DOM-driven app: static HTML per page, one CSS file, one Vite bundle
(three.js + gsap/ScrollTrigger + Lenis + @barba/core + about 16,000 lines of site code). The site code never renders
markup from data; it *finds* elements by class / `data-*` attribute and animates them, and it keeps state on the
elements themselves (`el._awkBuffer`, `el._awkOrbReveal`, `el._awkCopies`, `el._awkSurface`, `el._awkWarm`, ...).
Modules call each other freely (the scroll handler in the WebGL scene calls into the section code and back).

Rewriting that as idiomatic React state would be an approximation. So the clone keeps the architecture:

| layer | where | rule |
|---|---|---|
| markup | `src/components/**` (server components) + `src/app/**/page.tsx` | the original markup, ported 1:1 to JSX. Static: nothing re-renders. |
| styles | `src/app/globals.css` + `src/styles/original/*.css` | the original stylesheet, verbatim, in the original order |
| behaviour | `src/runtime/**` (plain TypeScript modules, client-only) | a port of the original site code, module by module |
| seam | `src/components/RuntimeProvider.tsx` + `src/runtime/core/router.ts` | loads the runtime once; maps Barba's page lifecycle onto the Next router |

`three`, `gsap`, `lenis` come from npm (versions match the bundle: three r187-ish API, gsap 3.15, lenis 1.3.x).
`@barba/core` is **not** used: `src/runtime/core/router.ts` exposes the same hooks on top of the Next router.

## 2. Reference material (read-only, gitignored)

| path | what |
|---|---|
| `reference/pages/*.html` | original markup of the six pages (home.html, apekon-studio.html, ...) |
| `reference/assets/script.pretty.js` | **the bundle, prettified (56,844 lines). All `L123` line numbers in the docs refer to this file.** |
| `reference/assets/script-aGaCdSjC.js` | the bundle as served (minified) |
| `reference/assets/style.pretty.css` | the stylesheet, prettified (4,652 lines) — identical to what `src/styles` holds |
| `reference/cookie/cookieconsent.js` | the cookie banner script (separate file on the original) |
| `reference/shots/<desktop|mobile>/<page>/` | screenshots of the live site: `00-arrival.jpg`, a scroll sequence `NN-y<scrollY>.jpg`, `state-*.jpg`, `sections.json` (section tops/heights) |
| `reference/shots/shots.py` | the capture script; run it against `http://localhost:3217` to get the same frames locally |

Useful facts about the bundle:
- GLSL comments survive minification and name the original source files (`core/awkThreeScene.js`,
  `components/awkSurfaceShader.js`, `components/awkLoadingScreen.js`, `utils/awkBendCopy.js`,
  `awkShaderBackground.js`, `utils/awkAnimations.js`, `components/awkSectionIndicator.js`). Read them: they explain intent.
- Several classes keep their JSDoc header (`@fileoverview`, usage, shortcuts list, settings list). Read those too.
- Site code regions and their target files: §4. Everything else is library code — do not port it.

To capture the same frames locally (system Chrome with the GPU; much closer to the original than SwiftShader):

```
SHOTS_CHROME=1 python3 reference/shots/shots.py http://localhost:3217 /private/tmp/claude-501/s/369418551549/scratchpad/<your-unit> desktop home
SHOTS_CHROME=1 python3 reference/shots/shots.py http://localhost:3217 /private/tmp/claude-501/s/369418551549/scratchpad/<your-unit> mobile home --step 0.5
```

Pages: `home apekon-studio tamplo writerspec privacy-policy terms-of-use`. `--quick` = coarse 1.5-viewport steps.
Write your own Playwright scripts for hover / drag / click states (same launch options as `shots.py`).

## 3. Files and ownership

```
src/app/layout.tsx, globals.css, */page.tsx     shared — owned by NOBODY
src/components/RuntimeProvider.tsx              shared — owned by NOBODY
src/styles/original/NN-*.css                    shared — verbatim original CSS, owned by NOBODY
src/runtime/core/{lib,stub,ease,dom,tasks,scroll,page,config}.ts, src/runtime/boot.ts   shared — owned by NOBODY
src/styles/units/<unit>.css                     one per unit (additions/overrides; should stay almost empty)
src/components/**                               markup; owner per file in the unit specs
src/runtime/**                                  behaviour; owner per file in §4
docs/, reference/, public/                      shared; public assets are final (see §8)
```

Rules for builders:
1. Edit only the files your unit owns (`ownedFiles` in your unit spec). You may add new files **inside directories or
   with prefixes your unit owns** (stated in the unit spec).
2. Never edit a shared file or another unit's file. If you need a change there, write it in your report
   (exact file, exact change, why) — the integrator applies it.
3. Keep every export listed for your files in `docs/SYMBOLS.md` (name and meaning). Other units already import them.
   You may add exports. Internals are yours.
4. Other units' modules are stubs until they land: a stub function returns a harmless value, a stub singleton answers
   any method with a no-op. Code against the real meaning (read the bundle for what the callee does), not the stub.
5. The dev server on :3217 is shared. A syntax/type error in your file breaks the page for everyone: save working
   states. Do not start/stop servers, do not run `next build`, do not `git commit`.
6. Verify with screenshots against `reference/shots` at desktop **and** mobile before you finish.

## 4. Runtime modules: bundle regions → files → units

| file | unit | bundle lines | what |
|---|---|---|---|
| *(library: sw)* | — | L1–175 | not ported; import from npm |
| *(library: gsap)* | — | L176–6176 | not ported; import from npm |
| `src/runtime/core/ease.ts` | foundation | L6177–6181 | eases |
| *(not ported)* | foundation | L6182–6264 | AwkBrand console/ASCII (omitted in the concept) |
| `src/runtime/core/dom.ts` | foundation | L6265–6314 | cached querySelectorAll (Si), mutation watcher (qf), qx |
| `src/runtime/chrome/cursor.ts` | cursor-say | L6315–6985 | AwkCursor: custom cursor, tooltip, magnetic, hover shapes |
| `src/runtime/chrome/say.ts` | cursor-say | L6986–7190 | speech-bubble lines: hover-say, tickle-say, speed-say, loop, insight |
| `src/runtime/chrome/player.ts` | player-tools | L7191–7969 | AwkAudioPlayer: music player, ticker, playlist, mic/upload, analyser |
| `src/runtime/chrome/insights.ts` | cursor-say | L7970–8344 | insights tracker (awk-insights storage, data-insight) |
| *(library: three)* | — | L8345–40274 | not ported; import from npm |
| `src/runtime/gl/lens.ts` | gl-scene | L40275–40340 | lens bend/edge blur GLSL chunks + frozen clock (fP) |
| *(library: three-addons)* | — | L40341–42376 | not ported; import from npm |
| `src/runtime/gl/triangleGrid.ts` | gl-surfaces | L42377–42546 | shared triangle-grid GLSL chunk + helpers |
| `src/runtime/gl/viewHelpers.ts` | gl-surfaces | L42547–42734 | wP / fH / MP helpers (render-target views, dithering material patch, tween helper) |
| `src/runtime/gl/backgroundWaves.ts` | gl-surfaces | L42735–43099 | awkShaderBackground.js: fullscreen background shader + waves |
| *(library: lenis)* | — | L43100–43842 | not ported; import from npm |
| `src/runtime/core/scroll.ts` | foundation | L43843–43977 | Lenis instance (Mn), scroll buffer/tail (PP, hl, ZH, QH) |
| `src/runtime/scroll/autoscroll.ts` | scroll-nav | L43978–44209 | autoscroll engine: stops, pace, ease, hold, wait/invite |
| `src/runtime/gl/surfaceShader.ts` | gl-surfaces | L44210–44840 | awkSurfaceShader.js: silk/graphite surface layers, sheets |
| `src/runtime/sections/reveal.ts` | sections | L44841–45237 | awkAnimations.js: reduce-motion flags, mask words, reveal system, parallax |
| `src/runtime/sections/productStack.ts` | sections | L45238–45452 | home products stack/stage cards |
| `src/runtime/sections/industries.ts` | sections | L45453–45575 | about-steps (industries) pin + counter, scroll-word |
| `src/runtime/sections/aboutFounder.ts` | sections | L45576–45675 | about pin / founder stage scroll progress, founder name split |
| `src/runtime/sections/services.ts` | sections | L45676–45885 | services list: active row, folds, counter, ticks |
| `src/runtime/visuals/productVisuals.ts` | visuals | L45886–47146 | canvas[data-visual]: head (GLB), signals, manuscript, light; triangle cover shader |
| `src/runtime/visuals/founderPortrait.ts` | visuals | L47147–47761 | founder portrait WebGL (clay/chrome image, triangles), name chars |
| `src/runtime/visuals/chromeText.ts` | visuals | L47762–48112 | [data-chrome-text] WebGL text |
| `src/runtime/chrome/footerEmail.ts` | header-frame | L48113–48159 | copy email, footer year |
| `src/runtime/gl/bendCopy.ts` | gl-surfaces | L48160–48441 | awkBendCopy.js: text copies drawn on bent sheets |
| `src/runtime/core/page.ts` | foundation | L48442–48567 | page lifecycle: initPage (pL), frame inset + hero scroll (Zw), reveal=text observer, player motion sync |
| *(library: barba)* | — | L48568–50182 | not ported; import from npm |
| `src/runtime/core/tasks.ts` | foundation | L50183–50200 | tasks deferred until the page is revealed (wL, k6) |
| `src/runtime/visuals/footerEmblem.ts` | loader-intro | L50201–50652 | footer chrome emblem GLB (S0) |
| `src/runtime/chrome/wordmark.ts` | header-frame | L50653–50704 | header wordmark roll (Nf) |
| `src/runtime/chrome/sectionIndicator.ts` | header-frame | L50705–50778 | awkSectionIndicator.js: frame__section label/number, page-emblem founder state |
| `src/runtime/scroll/navigation.ts` | scroll-nav | L50779–51249 | anchor landing, cut jumps (Ka), page transitions (vW), chrome leave/enter |
| `src/runtime/chrome/backToTop.ts` | header-frame | L51250–51371 | AwkBackToTop: page emblem |
| `src/runtime/scroll/loop.ts` | scroll-nav | L51372–51521 | scroll loop at page end/top (data-scroll-loop) |
| `src/runtime/sections/statement.ts` | sections | L51522–51589 | studio-description + pre-footer-spacer scroll scenes (FT) |
| `src/runtime/gl/scene.ts` | gl-scene | L51590–53583 | awkThreeScene.js: renderer, orb, env, particles, orb reveal, bend, onScroll (Ac) |
| `src/runtime/intro/intro.ts` | loader-intro | L53584–53636 | intro timeline after the loader (hX) |
| `src/runtime/chrome/letterRoll.ts` | header-frame | L53637–53692 | data-letter-roll |
| `src/runtime/intro/loader.ts` | loader-intro | L53693–54294 | awkLoadingScreen.js: counter, WebGL2 loader canvas, AwkPreloader |
| `src/runtime/scroll/scrollTo.ts` | scroll-nav | L54295–54342 | Cd scrollTo helper |
| `src/runtime/chrome/sheet.ts` | header-frame | L54343–54667 | lI: triangle-grid sheet opener (menu overlay, panels) |
| `src/runtime/chrome/triangleButton.ts` | sections | L54668–54801 | data-triangle-button reveal/hover |
| `src/runtime/scroll/scrollButton.ts` | scroll-nav | L54802–55045 | scroll-down / autoscroll button ($X, KX) |
| `src/runtime/chrome/clicker.ts` | cursor-say | L55046–55262 | AwkClicker: click/hover sounds |
| *(not ported)* | - | L55263–55370 | AwkScreenshot (?screenshot only; not ported) |
| `src/runtime/chrome/a11y.ts` | player-tools | L55371–55964 | AwkAccessibilityWidget |
| `src/runtime/chrome/shortcuts.ts` | player-tools | L55965–56125 | AwkShortcuts |
| `src/runtime/chrome/volume.ts` | player-tools | L56126–56245 | AwkVolume |
| `src/runtime/chrome/headerNav.ts` | header-frame | L56246–56357 | header nav compact/fold/menu-mode |
| `src/runtime/chrome/surfaceContrast.ts` | header-frame | L56358–56455 | frame colours over light/dark surfaces, data-follows-link |
| `src/runtime/boot.ts` | foundation | L56456–56581 | config (af), boot order (b7) |
| `src/runtime/chrome/events.ts` | header-frame | L56582–56844 | y7: orb click/drag music, anchor clicks, menu toggle |

Also: `src/runtime/chrome/cookieConsent.ts` (unit `player-tools`) ports `reference/cookie/cookieconsent.js`;
`src/runtime/core/config.ts` holds `isMobileUA` (bundle `tc`) and `sceneConfig` (bundle `af`);
`src/runtime/core/router.ts` (unit `scroll-nav`) replaces Barba.

Boot order: `src/runtime/boot.ts` is a line-for-line port of the original entry (`b7`, L56522). Read it to see when your
module's `init*` runs. Per-page work runs through `initPage()` in `src/runtime/core/page.ts` (bundle `pL`): at boot and
on every page enter.

### Porting rules

- **Port, do not paraphrase.** Take the region of `script.pretty.js`, keep the control flow, constants, easings,
  durations, thresholds and GLSL exactly; rename minified identifiers to readable ones where you can do it safely.
  When unsure what something does, keep it as it is. Do not "simplify" maths or drop branches (reduced motion,
  touch, narrow screens, resize, page change all matter).
- Keep a `// bundle \`Xy\`` or `/** bundle \`Xy\` */` note on each ported top-level function/const so the next reader can
  find the source.
- Runtime files may start with `// @ts-nocheck` while porting. Exported functions should still have sane signatures.
  ESLint ignores `src/runtime/**`.
- Module top-level side effects (listeners, observers, `window.matchMedia`, tickers) are fine and should stay where
  the original has them: the runtime is only ever evaluated in the browser, once.
- Private class fields compiled to WeakMaps (`K(this, x)`, `tt(this, x, v)`, `bt(this, x, fn)`, `Et(Class, x, v)`,
  `ot(this, "name", v)`) are just `#private` fields/methods and plain properties: write them as normal class members.
- Singletons (`AwkCursor`, `AwkAudioPlayer`, ...): keep `static getInstance()` and `init()` (returns `this`).
- Element expandos (`el._awk*`) are part of the cross-module contract. Keep their names.
- Custom events are part of the contract. Keep names and `detail` shapes: `awk:music`, `awk:motion-change`,
  `awk:insight`, `awk:loop`, `awk:cut-landed`, `awk:pointer-under`, `awk:background-wave`,
  `awk:background-wave-hold`, `awk:play`, `awk:shortcuts-list`.
- `window.lenis`, `window.onScroll`, `window.awkScrollButton`, `window.setTooltipText`, `window.toggleAudio` exist on
  the original and are used across modules: keep them.
- localStorage keys: `awk-insights`, `awkA11ySettings`, `consentMode.v2`. Keep them.
- CSS that the original injects from JS (`document.head.appendChild(style)` in the scroll button, back-to-top,
  accessibility widget, cursor, player...) stays injected from JS, same text.
- Library aliases in the bundle: `je` = `gsap`, `wt` = `ScrollTrigger`, `Mn` = the Lenis instance (`lenis` from
  `@/runtime/core/scroll`), `Di` = Barba (`barba` from `@/runtime/core/router`), `Si(sel)` = `qsaCached`,
  `Vf(fn)` = `onWindowLoad`, `cn()` = `isReducedMotion`, `kn`/`ch` = `EASE_OUT`/`EASE_IN`. three.js: §5.
- MIT headers: where the original module carries a `@copyright ... @license MIT` JSDoc header, keep that header on
  the ported file.
- Not ported: `AwkServiceWorker` (L43–84), `AwkBrand` (L6182–6264), `AwkScreenshot` (L55263–55370), Google Tag Manager.

## 5. three.js aliases used by site code

Import from `three` unless noted.

| bundle | three | bundle | three |
|---|---|---|---|
| `$8` | `import * as THREE` (the whole namespace; passed to `createShaderBackground`) | `B` | `Vector3` |
| `be` | `Vector2` | `Bt` | `Vector4` |
| `Mt` | `Matrix4` | `$n` | `Quaternion` |
| `Ks` | `Euler` | `We` | `Color` |
| `Tt` | `MathUtils` | `ti` | `Box3` |
| `eo` | `Plane` | `Ow` | `Raycaster` |
| `Qt` | `Object3D` | `Ui` | `Group` |
| `ss` | `Scene` | `$f` | `Fog` |
| `Ct` | `Mesh` | `cv` | `InstancedMesh` |
| `dv` | `Points` | `Rv` | `PointLight` |
| `Ah` | `Camera` | `qn` | `PerspectiveCamera` |
| `ua` | `OrthographicCamera` | `rp` | `WebGLRenderer` |
| `zn` | `WebGLRenderTarget` | `Sh` | `PMREMGenerator` |
| `Pt` | `BufferGeometry` | `sn` | `BufferAttribute` |
| `pt` | `Float32BufferAttribute` | `Mi` | `PlaneGeometry` |
| `mo` | `BoxGeometry` | `np` | `IcosahedronGeometry` |
| `un` | `ShaderMaterial` | `Bi` | `MeshBasicMaterial` |
| `Tc` | `MeshStandardMaterial` | `os` | `MeshPhysicalMaterial` |
| `Sw` | `MeshLambertMaterial` | `En` | `Texture` |
| `Xs` | `DataTexture` | `Zf` | `CanvasTexture` |
| `Ao` | `DataUtils` | `Tv` | `LoadingManager` |
| `e2` | `setConsoleFunction` | `Fn` / `On` | `SRGBColorSpace` / `LinearSRGBColorSpace` |
| `Dr` / `hr` | `ACESFilmicToneMapping` (4) / `NoToneMapping` (0) | `vc` | `EquirectangularReflectionMapping` (303) |
| `An` | `HalfFloatType` (1016) | `Dn` | `RGBAFormat` (1023) |
| `Zt` | `LinearFilter` (1006) | `Hi` / `Us` | `BackSide` (1) / `DoubleSide` (2) |
| `ur` / `Rg` / `pl` | `NoBlending` (0) / `AdditiveBlending` (2) / `CustomBlending` (5) | `Es` / `rs` | `OneFactor` (201) / `OneMinusSrcAlphaFactor` (205) |
| `w4` | `EffectComposer` (`three/examples/jsm/postprocessing/EffectComposer.js`) | `eE` | `RenderPass` (same folder) |
| `dP` | `ShaderPass` (same folder) | `mP` | `GLTFLoader` (`three/examples/jsm/loaders/GLTFLoader.js`) |
| `m4` | `EXRLoader` (`three/examples/jsm/loaders/EXRLoader.js`) | `_P` | `MeshoptDecoder` (`three/examples/jsm/libs/meshopt_decoder.module.js`) |
| `Q8` | `DeviceOrientationControls` — removed from three long ago: port the class from L38275–38338 into `src/runtime/gl/` (unit `gl-scene`) | | |

Any other minified name inside a site region that is not in `docs/SYMBOLS.md` and not declared in your region is a
three.js internal constant: find its definition in L8345–8600 (numeric constants) and map it by value and context.

## 6. Global systems (what exists; details in the unit specs)

| system | unit | one-line description |
|---|---|---|
| Lenis smooth scroll | foundation (`core/scroll.ts`) | one instance, duration 1.2, expo-out easing, wheel deltas clamped to ±100, driven by `gsap.ticker`, `ScrollTrigger.update` on scroll; `syncTouch: false` (native touch scrolling on mobile) |
| scroll buffer / tail | foundation (`core/scroll.ts`) | `[data-scroll-buffer]` holds the *next* section back by N viewport heights, easing out as it arrives (≥900px wide); `[data-scroll-tail]` |
| page lifecycle | foundation (`core/page.ts`, `core/router.ts`) | `initPage()` at boot and on each enter; Barba-compatible hooks |
| loader + intro | loader-intro | black loading screen: emblem filling with real load progress, rolling 3-digit counter, WebGL2 triangle canvas that "breaks" on leave; then the intro (chrome fades in, orb grows, hero copy arrives) |
| WebGL scene | gl-scene | fixed full-screen canvas: shader background ("curtains"/waves), chrome orb with triangle shell, particles, HDR environment, lens bend at screen edges, pointer + device-orientation parallax, audio-reactive orb, orb shrink/grow on page change, "orb reveal" of white sections, page-space objects other modules add (`addPageObject`) |
| surfaces | gl-surfaces | white "silk" and dark "graphite" surfaces (`[data-surface-layer]`, `[data-surface-shader]`, `.surface-white`) shaded like the background, triangle reveal edges, bent sheets (`[data-bend]`) with text copies drawn in WebGL (`[data-bend-copy]`), background waves (`awk:background-wave`) |
| product / founder visuals | visuals | `canvas[data-visual]` (head GLB, signals chart, manuscript, light), founder portrait (photo → chrome "clay" in triangles, tickle), chrome text |
| footer emblem | loader-intro | the footer's chrome 3D emblem (emblem.glb) reacting to pointer proximity, tilt and press |
| autoscroll ("Take the tour") | scroll-nav | the bottom-centre button scrolls the page by itself from stop to stop (`data-autoscroll-*`), with per-stop duration, ease, hold, pace; any wheel/touch/key/pointer input stops it |
| scroll loop | scroll-nav | pushing past the end/top of a `[data-scroll-loop]` page for long enough jumps to the top/bottom or to the next/previous product page |
| navigation | scroll-nav | anchor landing offsets, long jumps as a "cut" (fade out, jump, fade in), page transition (leave/enter), scroll restore on back |
| cursor | cursor-say | custom cursor (ball, shapes for play/pause/links), tooltip from `data-tooltip-title`, magnetic elements, hover hold/release during transitions |
| say / insights / clicker | cursor-say | short speech lines near the cursor (hover-say, tickle-say, speed-say, loop, idle); an "insights" tracker of what the visitor looked at (shown in the accessibility panel); click/hover sounds |
| music player | player-tools | bottom player with ticker, previous/next, upload your own song, microphone; Web Audio analyser feeding the orb; volume follows scroll; click on the hero/orb or footer toggles it, horizontal drag on the hero changes the song |
| page tools | player-tools | mute button (AwkVolume), accessibility widget (panel sheet with settings + insights), keyboard shortcuts and their list (`?`), cookie consent banner |
| header / frame | header-frame | wordmark with rolling letters (Latin ↔ Greek), nav with letter-roll links, compact/collapsed nav and menu mode (<1024px) with the triangle-grid sheet opening from the toggle, frame colours flipping over light surfaces, section indicator (number + label, bottom left), page emblem (back to top; founder mark in the founder section), copy-email buttons |
| sections | sections | reveals (mask words, fades, rows, triangles), hero arrive, studio-description statement scene, about pin, services list, products stack, industries steps, founder name, triangle buttons |

## 7. Design tokens (from `:root`, `src/app/globals.css`)

- Font: `Montserrat Z` (custom cut of Montserrat; 9 weights 100–900, `/fonts/MontserratZ-*.woff2`), fallback `sans-serif`.
- Root font size: `max(16px, min(100vw / 120, 100vh / 67.5))` — the whole layout scales with the viewport above 1920x1080.
- Type scale: `--type-label .75rem`, `--type-small clamp(.875rem,.8rem+.25vw,.9375rem)`, `--type-body clamp(1rem,1.35vw,1.125rem)`,
  `--type-lead clamp(1.25rem,1.75vw,1.75rem)`, `--type-title clamp(1.5rem,2.4vw,2.5rem)`, `--type-heading clamp(1.625rem,3vw,3.375rem)`,
  `--type-display clamp(2rem,4.5vw,4.5rem)`, `--type-display-lg clamp(2.75rem,6.4vw,7.5rem)`.
- Colour: `--white #fafafa`, `--black #121212`, `--muted rgba(250,250,250,.55)`, `--grey #333`, `--lightgrey #ccc`; page background `#000`.
- Frame: `--frame-inset-start 40px`, `--frame-inset-end 20px`, `--frame-inset` (JS: 40→20px over the first 1.5 viewports above 1440px wide, else 20px), `--frame-gap 28px`.
- Radii: `--media-radius 1rem`, `--sheet-radius 12px`.
- Easing: `--ease-out cubic-bezier(.22,1,.36,1)`, `--ease-in cubic-bezier(.32,0,.67,0)`, `--ease-in-out cubic-bezier(.76,0,.24,1)`; JS: `power4.out` (default out), `power2.in`, `power3.inOut`.
- Durations: `--dur-fast .3s`, `--dur-med .6s`, `--dur-slow 1s`, `--letter-dur .6s`, `--letter-step 35ms`, `--menu-pace .85`.
- Breakpoints used by CSS and JS: 359, 379, 419, 479/480, 767/768, 899/900 (the main narrow/wide switch for sections), 1023/1024 (menu mode), 1366, 1440/1441, 1800; plus height queries (560, 700, 780, 820) and aspect-ratio queries.
- State classes on `<html>`: `menu-mode`, `intro-pending`, `reduce-motion`, `lenis*`, `is-animating`, `nav-collapsed`, `surface-top-light`, `surface-bottom-light`, `surface-cursor-light`; on `<body>`: `loading`.

## 8. Assets (`public/`, final)

`/fonts/MontserratZ-*.woff2`, `/icons/*` (emblem_white.svg, andreas-zorpidis-logo.svg, favicons), `/images/andreas_full.webp`,
`/images/andreas_chrome.webp`, `/images/studio/interface.webp`, `/models/andreas-head.glb`, `/models/emblem.glb` (meshopt-compressed),
`/textures/hdr_map.exr`, `/sounds/click.ogg` + 4 music tracks (`.ogg`), `/manifest.json`.
The original also requests `.mp3` variants of the tracks for browsers without Ogg support (see the player, L7211–7270):
only the `.ogg` files are in `public/sounds/`; if the port needs the mp3 fallback, fetch the files from
`https://apekon.com/sounds/<name>.mp3` into `public/sounds/` (unit `player-tools`).

## 9. Deliberate differences from the original

- No Google Tag Manager, no service worker, no author console signature, no `?screenshot` tool.
- `<head>`: title/description per page as on the original; no canonical/OG/JSON-LD pointing at apekon.com; `robots: noindex`.
- Page transitions run on the Next router (`core/router.ts`) instead of Barba; hooks, order and timings are the same.
- The Next dev indicator is disabled (`next.config.ts`) because it covers the page emblem.

## 10. Verification checklist (every unit)

- No console errors on any of the six routes, desktop and mobile.
- Frames at the same `scrollY` match `reference/shots` (layout, type, colours, WebGL look) at 1440x900 and 390x844.
- Scroll-scrubbed behaviour matches across the sequence, not just at rest (compare several consecutive frames).
- Hover / click / drag / keyboard states of your unit match (capture the original live for the states you need).
- `html.reduce-motion` (accessibility panel → reduce motion) path works for your unit.
- Navigate home → product page → back: your unit re-initialises, nothing is duplicated or left behind.
- `npx tsc --noEmit -p .` passes.
