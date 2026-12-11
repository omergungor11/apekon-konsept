# Unit `player-tools` — Music player, mute button, accessibility widget, keyboard shortcuts, cookie consent

Read `docs/SPEC.md` first (architecture, porting rules, three.js alias table, ownership rules). Bundle line numbers
(`L123`) refer to `reference/assets/script.pretty.js`. Heavy unit: no.

## Owned files (only these may be edited; paths ending in `/` are directories you own entirely and may add files to)

- `src/runtime/chrome/player.ts`
- `src/runtime/chrome/a11y.ts`
- `src/runtime/chrome/shortcuts.ts`
- `src/runtime/chrome/volume.ts`
- `src/runtime/chrome/cookieConsent.ts`
- `src/runtime/chrome/player/`
- `src/runtime/chrome/a11y/`
- `public/sounds/`
- `src/styles/units/player-tools.css`

Every other file is read-only for this unit. Needed changes elsewhere go in your final report.

## Markup

Containers in `src/components/chrome/FrameBottom.tsx` (owned by `header-frame`): `.frame__player` (the player mounts here), `.page-tools` (mute button + accessibility toggle mount here). Everything else is created from JS (`.player`, `.player__controls-wrapper`, `.ticker`, `#uploadInput`, `#uploadButton`, `#microphoneButton`, `.prevButton`, `.nextButton`, `#volumeButton`, `.a11y-widget`, `.a11y-toggle`, `.a11y-panel.awk-sheet`, `.shortcuts.awk-sheet`, `#cookie-consent-banner.awk-sheet`). The footer link `.cookie-consent-banner-open` reopens the cookie banner.

Original markup: `reference/pages/*.html`.

## CSS

`.player*`, `.ticker*`, `@keyframes ticker/float` (`src/styles/original/04-hero-frame-tools.css`), `.page-tools`, `.awk-sheet*`, `.shortcuts*`, `.cookie-consent-*` (`02-frame-header.css`, `03-sheets-cookie.css`), `.volume-btn*`; plus the CSS `AwkAccessibilityWidget.injectStyles()` injects (L55700–55962: all the `html.a11y-*` / `reduce-motion` / high-contrast / pause-3D rules — port verbatim, keep injecting).

The original rules are already in place (verbatim). Put additions in `src/styles/units/player-tools.css` only when the
original gets the same result another way (for example a rule the original injects from JS should stay injected from JS).

## What it is

### `chrome/player.ts` — AwkAudioPlayer (L7191–7969, MIT header at L7192)
Playlist of four tracks in `/sounds/` (see L7211–7270 for names/titles/credits and the `.mp3` fallback test), an
`<audio>` element + Web Audio graph (`setupAudio`: analyser, `dataArray`, a tone/filter `setTone(0|1)` that muffles
the music on product pages, `menuMuffle` tweened while the menu is open, `ring`), `toggleAudio()` with fade in/out
(`isFadingIn`/`isFadingOut`, `defaultVolume`), next/previous (debounced: `debouncedPlayNextSong`,
`debouncedPlayPreviousSong`), **play your own song** (`#uploadInput` file → object URL), **microphone** input
(`microphoneActive`), ticker with the track title (`.ticker__item`), `leave()` / `arrive()` around page changes and
cuts, `updateAudioData()` each frame for the orb. Emits `awk:music` (`detail.playing`) and listens to
`awk:motion-change`. `window.toggleAudio`. The player UI is built by `initAwkAudioPlayer()` (template at
L7422–7491) inside `.frame__player`; its event wiring is the big block L7582–7967 (private methods).
Volume by scroll position is set from the scene's `onScroll` (unit `gl-scene`) unless `holdScrollVolume()`.

### `chrome/volume.ts` — AwkVolume (L56126–56245, MIT header)
The speaker button in `.page-tools`: first click starts the music, then mutes/unmutes (`#volumeButton`,
`.volume-btn--muted`, tooltip "Mute music"/…); `show()`, `syncMuteState()`; follows `awk:music`.

### `chrome/a11y.ts` — AwkAccessibilityWidget (L55371–55964, MIT header with the full settings list)
Button `.a11y-toggle` + panel sheet opening upward (uses `createSheet` from `chrome/sheet`, unit `header-frame` —
check how `setOpen` drives it), tabs (`.a11y-tab`, `.a11y-view`): settings rows (`[data-setting]`: text size
87.5–150%, high contrast, text spacing, underline links, focus outline, standard cursor, reduce motion, pause 3D
background, keyboard shortcuts) and the **Insights** view (`renderInsights`, `followInsights`, `stepText`: live
`AwkInsights.report()` with Learning / Remember switches and Forget). Settings in
`localStorage["awkA11ySettings"]` (`version: 2`), applied as classes on `<html>` (`apply`, `applyMotion` →
`html.reduce-motion` + `awk:motion-change`; `applyNativeTooltips`: `data-tooltip-title` → `title` when the standard
cursor is on). Escape / outside click closes, focus returns to the button.

### `chrome/shortcuts.ts` — AwkShortcuts (L55965–56125, MIT header with the rules)
Table `Ib` at L56023: M play/pause, `.`/`,` next/previous, V mute, L microphone, U upload, J/K next/previous
section, 1–9 numbered sections then contact, H home, E copy email, A accessibility, `?` the list, Esc closes.
Matched by `event.code`; ignored with modifiers or while typing; `shortcutsEnabled()` (bundle `hI`). The list is a
sheet (`.shortcuts.awk-sheet`, `buildList`, `toggleList`, event `awk:shortcuts-list`). Section jumps use
`[data-frame-section-number]` kept by `chrome/sectionIndicator` and the same anchor path as a nav click.

### `chrome/cookieConsent.ts` — `reference/cookie/cookieconsent.js`
The banner sheet (bottom right on desktop, see `reference/shots/desktop/home/00-arrival.jpg`): text + Privacy policy
link, "Reject all" / "Accept all" with equal weight, "Customize" → rows Necessary / Analytics / Marketing with
Off/On, "Hide options". Stores `localStorage["consentMode.v2"]`, calls `gtag('consent','update',…)` (GTM itself is
not loaded; `window.dataLayer`/`gtag` exist from the head script). Reopened by `.cookie-consent-banner-open`.
Hidden while `html.intro-pending`. Clicking any of `#cookie-consent-btn-reject-all|accept-all|accept-some` also
starts the music (wired in `chrome/events`). Export `initCookieConsent()`; boot calls it on window load.

## Desktop vs mobile

Player and tools sit in the frame's bottom row on both; check the narrow layouts (`@media (max-width: 767px)`
blocks) and that sheets fit 390px. Sheets on mobile may open full-width (see "Sheets" rules in `03-sheets-cookie.css`).

## Interactions

Click/keyboard on every control; drag is not here (the hero drag-to-change-song is in `chrome/events`); file
upload; microphone permission (do not block on it in tests); settings persistence across reloads; `?` list.

## Exports this unit must keep (from `docs/SYMBOLS.md`)

### `src/runtime/chrome/player.ts` — unit `player-tools` — bundle L7191–7969

AwkAudioPlayer: music player, ticker, playlist, mic/upload, analyser

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `Yn` | `AwkAudioPlayer` | 7968 | variable | yes | boot, chrome/clicker, chrome/insights, chrome/shortcuts, chrome/volume, gl/scene, scroll/navigation, scroll/scrollButton |

### `src/runtime/chrome/a11y.ts` — unit `player-tools` — bundle L55371–55964

AwkAccessibilityWidget

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `U0` | `AwkAccessibilityWidget` | 55964 | variable | yes | boot, chrome/shortcuts |

### `src/runtime/chrome/shortcuts.ts` — unit `player-tools` — bundle L55965–56125

AwkShortcuts

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `hI` | `shortcutsEnabled` | 55986 | function | yes | chrome/events |
| `B0` | `AwkShortcuts` | 56125 | variable | yes | boot |

### `src/runtime/chrome/volume.ts` — unit `player-tools` — bundle L56126–56245

AwkVolume

| bundle | export | L | kind | cross-unit | used by |
|---|---|---|---|---|---|
| `ec` | `AwkVolume` | 56245 | variable | yes | boot, chrome/events |

## What this unit imports from other units

| export | bundle | file | bundle line |
|---|---|---|---|
| `AwkCursor` | `rn` | `src/runtime/chrome/cursor.ts` | 6984 |
| `AwkInsights` | `Fo` | `src/runtime/chrome/insights.ts` | 8344 |
| `onDomAdded` | `qf` | `src/runtime/core/dom.ts` | 6311 |
| `matchingWithin` | `qx` | `src/runtime/core/dom.ts` | 6314 |
| `updateFrame` | `Zw` | `src/runtime/core/page.ts` | 48496 |

Until the owning unit lands these are stubs (no-ops / harmless values). Read the bundle at the given line to see what
the real one does and code against that.

## Check URLs and reference screenshots

- `/` → `reference/shots/desktop/<page>/` and `reference/shots/mobile/<page>/` (frames named by scrollY; section tops in `sections.json`)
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
