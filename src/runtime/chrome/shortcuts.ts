// @ts-nocheck
/**
 * chrome/shortcuts — AwkShortcuts
 * Unit: player-tools · Port of reference/assets/script.pretty.js L55965–56125.
 *
 * @fileoverview Keyboard shortcuts for the whole site, and their list (press ?).
 * @copyright 2025 Apekon (apekon.com)
 * @author Andreas Zorpidis
 * @license MIT
 *
 * @example
 * AwkShortcuts.getInstance().init();
 *
 * Each shortcut presses one of the site's own controls (the music buttons, the footer email, the accessibility
 * button, the logo, a section link), so it does exactly what clicking it does. Sections are found from the page:
 * the digits go to the sections numbered by their labels ("01"..., which the frame's section indicator keeps on each
 * section as data-frame-section-number, components/awkSectionIndicator.js), the next digit to the footer, and J / K
 * to the next and previous section; a new page or section gets its keys without changes here.
 *
 * So they never get in anyone's way (WCAG 2.1.4):
 * - single keys only: nothing happens with Ctrl, Cmd or Alt held, and Space, the arrows, Page Up/Down, Home/End,
 *   Tab and Enter keep their usual jobs;
 * - nothing happens while typing in a field;
 * - they can be turned off in the accessibility panel (Keyboard shortcuts);
 * - keys are matched by position (event.code), so they work with any keyboard layout, Greek included.
 */
/* eslint-disable */
import { AwkAudioPlayer } from "@/runtime/chrome/player";
import { AwkAccessibilityWidget } from "@/runtime/chrome/a11y";

/** bundle `hI` (L55986) */
export function shortcutsEnabled() {
  return AwkAccessibilityWidget.getInstance().settings?.shortcuts !== false;
}

/** bundle `Eo` — click the first match */
const press = (selector: string) => {
  const el = document.querySelector<HTMLElement>(selector);
  return el ? (el.click(), true) : false;
};

/** bundle `mx` — go to a section the way an anchor click does */
function goTo(section: Element | null | undefined) {
  if (!section) return;
  if (section.id) {
    const link = document.createElement("a");
    link.href = `#${section.id}`;
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
  } else section.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** bundle `dI` */
const pageContainer = () => [...document.querySelectorAll('[data-barba="container"]')].pop() || document.body;

/** bundle `fI` */
function numberedSections() {
  return [...pageContainer().querySelectorAll<HTMLElement>("[data-frame-section-number]")]
    .map((section) => ({ number: parseInt(section.dataset.frameSectionNumber!, 10), section }))
    .filter(({ number }) => Number.isFinite(number))
    .sort((a, b) => a.number - b.number);
}

/** bundle `pI` */
const footerEl = () => document.querySelector("#footer, footer");

/** bundle `ZX` */
function orderedSections() {
  const list = [pageContainer().querySelector("section"), ...numberedSections().map(({ section }) => section), footerEl()].filter(Boolean);
  return [...new Set(list)].sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
}

/** bundle `PA` — next (1) / previous (-1) section */
function jumpSection(direction: number) {
  const list = orderedSections(),
    target =
      direction > 0
        ? list.find((el) => el.getBoundingClientRect().top > 8)
        : list.filter((el) => el.getBoundingClientRect().top < -8).pop();
  goTo(target);
}

/** bundle `QX` — numbered section, then the footer */
function jumpNumber(n: number) {
  const list = numberedSections(),
    found = list.find(({ number }) => number === n);
  found ? goTo(found.section) : n === list.length + 1 && goTo(footerEl());
}

/** bundle `Ib` — the shortcut table */
const SHORTCUTS: any[] = [
  { group: "Music", keys: ["M"], codes: ["KeyM"], label: "Play or pause the music", run: () => AwkAudioPlayer.getInstance().toggleAudio() },
  { group: "Music", keys: ["."], codes: ["Period"], label: "Next track", run: () => press(".player .nextButton") },
  { group: "Music", keys: [","], codes: ["Comma"], label: "Previous track", run: () => press(".player .prevButton") },
  { group: "Music", keys: ["V"], codes: ["KeyV"], label: "Mute or unmute", run: () => press("#volumeButton") },
  { group: "Music", keys: ["L"], codes: ["KeyL"], label: "Microphone on or off", run: () => press("#microphoneButton") },
  { group: "Music", keys: ["U"], codes: ["KeyU"], label: "Play your own song", run: () => press("#uploadButton") },
  { group: "Navigation", keys: ["J"], codes: ["KeyJ"], label: "Next section", run: () => jumpSection(1) },
  { group: "Navigation", keys: ["K"], codes: ["KeyK"], label: "Previous section", run: () => jumpSection(-1) },
  {
    group: "Navigation",
    keys: ["1", "–", "9"],
    label: "Go to a numbered section, then contact",
    codes: [1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((n) => [`Digit${n}`, `Numpad${n}`]),
    run: (event) => jumpNumber(Number(event.code.slice(-1))),
  },
  { group: "Navigation", keys: ["H"], codes: ["KeyH"], label: "Home page", run: () => press(".header__logo") },
  { group: "More", keys: ["E"], codes: ["KeyE"], label: "Copy the email address", run: () => press(".footer__email") },
  { group: "More", keys: ["A"], codes: ["KeyA"], label: "Accessibility settings", run: () => press(".a11y-toggle") },
  { group: "More", keys: ["?"], codes: [], label: "This list", run: () => AwkShortcuts.getInstance().toggleList() },
  { group: "More", keys: ["Esc"], codes: [], label: "Close a panel or the menu" },
];

/** bundle `e7` — is the target a text field */
const isTyping = (target) =>
  target instanceof Element && target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]') !== null;

/** bundle `Xl` (exported as `B0`, L56125) */
export class AwkShortcuts {
  static #instance: AwkShortcuts | null = null; // nh
  bound: boolean;
  list: any;
  hideTimer: any;
  returnFocus: any;

  static getInstance() {
    return (AwkShortcuts.#instance || (AwkShortcuts.#instance = new AwkShortcuts()), AwkShortcuts.#instance);
  }

  init() {
    if (this.bound) return this;
    this.bound = true;
    document.addEventListener("keydown", (e) => this.onKey(e));
    document.addEventListener("awk:shortcuts-list", () => setTimeout(() => this.toggleList(true)));
    return this;
  }

  onKey(e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (e.key === "Escape") {
      if (this.list && !this.list.hidden) {
        this.toggleList(false);
        return;
      }
      document.querySelector(".header__nav--active") && press(".header__menu-toggle");
      return;
    }
    if (!shortcutsEnabled() || isTyping(e.target) || e.repeat) return;
    if (e.key === "?" || (e.shiftKey && e.code === "Slash")) {
      e.preventDefault();
      this.toggleList();
      return;
    }
    if (e.shiftKey) return;
    const t = SHORTCUTS.find(({ codes }) => codes.includes(e.code));
    t?.run && (e.preventDefault(), t.run(e));
  }

  toggleList(e = !this.list || this.list.hidden) {
    this.list || this.buildList();
    clearTimeout(this.hideTimer);
    if (e) {
      this.returnFocus = document.activeElement;
      this.list.hidden = false;
      requestAnimationFrame(() => this.list.classList.add("is-open"));
      this.list.querySelector(".shortcuts__close").focus({ preventScroll: true });
    } else {
      this.list.classList.remove("is-open");
      this.hideTimer = setTimeout(() => {
        this.list.hidden = true;
      }, 250);
      this.returnFocus?.isConnected && this.returnFocus.focus({ preventScroll: true });
    }
  }

  buildList() {
    const groups = [...new Set(SHORTCUTS.map(({ group }) => group))],
      rows = (group) =>
        SHORTCUTS.filter((item) => item.group === group)
          .map(
            ({ keys, label }) => `
            <li class="shortcuts__row"><span>${label}</span><span class="shortcuts__keys">${keys.map((k) => (k === "–" ? "–" : `<kbd>${k}</kbd>`)).join("")}</span></li>`,
          )
          .join("");
    document.body.insertAdjacentHTML(
      "beforeend",
      `
            <section class="shortcuts awk-sheet" role="dialog" aria-modal="true" aria-labelledby="shortcuts-title" hidden>
                <div class="shortcuts__head">
                    <p class="awk-sheet__label" id="shortcuts-title">Keyboard shortcuts</p>
                    <button type="button" class="shortcuts__close" aria-label="Close keyboard shortcuts">Close</button>
                </div>
                ${groups.map((g) => `<p class="shortcuts__group">${g}</p><ul class="shortcuts__list">${rows(g)}</ul>`).join("")}
                <p class="shortcuts__note">Turn them off in Accessibility.</p>
            </section>`,
    );
    this.list = document.querySelector(".shortcuts");
    this.list.querySelector(".shortcuts__close").addEventListener("click", () => this.toggleList(false));
    document.addEventListener("click", (n) => {
      this.list.hidden || this.list.contains(n.target) || this.toggleList(false);
    });
    this.list.addEventListener("keydown", (n) => {
      n.key === "Tab" && (n.preventDefault(), this.list.querySelector(".shortcuts__close").focus());
    });
  }
}
