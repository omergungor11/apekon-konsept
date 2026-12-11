// @ts-nocheck
/**
 * chrome/a11y — AwkAccessibilityWidget (bundle `U0`)
 * Unit: player-tools · Port of reference/assets/script.pretty.js L55371–55964.
 *
 * @fileoverview Accessibility panel in the frame's bottom-right page tools.
 * @copyright 2025 Apekon (apekon.com)
 * @author Andreas Zorpidis
 * @license MIT
 *
 * @example
 * AwkAccessibilityWidget.getInstance().init();
 *
 * Settings, kept per browser:
 * - Text size: 87.5% to 150% of the base size (the site is sized in rem, so everything scales).
 * - High contrast: muted text at full strength, stronger rules, the 3D background dimmed behind the text.
 * - Text spacing: the line, paragraph, letter and word spacing that WCAG 1.4.12 asks text to survive.
 * - Underline links.
 * - Focus outline: a thick two-tone ring on whatever has keyboard focus, visible on any background.
 * - Standard cursor: the system pointer instead of the custom ring, with the ring's labels as native tooltips.
 * - Reduce motion: no smooth scrolling or random logo animation, and near-instant transitions. Always
 *   starts off: the system's reduced-motion preference is deliberately ignored (many people turn system
 *   animations off for performance, not because they need less motion on the site).
 * - Pause 3D background: the orb and shader stop drawing (awkThreeScene.js checks the class) and are hidden.
 * - Keyboard shortcuts: on by default; single-key shortcuts (components/awkShortcuts.singleton.js) can be turned off
 *   here, as WCAG 2.1.4 asks. The panel also opens their list.
 * - Insights: what the site has learned about how the visitor uses it (components/awkVisitorInsights.singleton.js),
 *   live while shown, with its switches (Learning; Remember on this device, which alone stores anything) and a way to
 *   forget it. Nothing adapts yet.
 *
 * The panel is a sheet (see "Sheets" in style.css, shared with the cookie banner) that opens upward from the button. Escape or a click outside
 * closes it, and focus returns to the button.
 */
/* eslint-disable */
import { onDomAdded, matchingWithin, onWindowLoad } from "@/runtime/core/dom";
import { AwkInsights } from "@/runtime/chrome/insights";

const Nl = [87.5, 100, 112.5, 125, 150],
  CA = "awkA11ySettings";
export class AwkAccessibilityWidget {
  static instance = null;
  static getInstance() {
    return (AwkAccessibilityWidget.instance ??= new AwkAccessibilityWidget());
  }
  constructor() {
    if (AwkAccessibilityWidget.instance) throw new Error("AwkAccessibilityWidget is a singleton. Use AwkAccessibilityWidget.getInstance() instead.");
    ((this.defaults = {
      textSize: 100,
      spacing: !1,
      contrast: !1,
      underline: !1,
      focus: !1,
      standardCursor: !1,
      reduceMotion: !1,
      pause3d: !1,
      shortcuts: !0,
    }),
      (this.settings = { ...this.defaults }),
      (this.open = !1));
  }
  init() {
    return this.widget
      ? this
      : (this.injectStyles(),
        this.createWidget(),
        (this.settings = this.loadSettings()),
        this.apply(),
        this.bindEvents(),
        onWindowLoad(() => this.applyMotion()),
        requestAnimationFrame(() => this.widget.classList.add("is-visible")),
        this);
  }
  createWidget() {
    ((document.querySelector(".page-tools") || document.body).insertAdjacentHTML(
      "beforeend",
      `
      <div class="a11y-widget">
        <button class="a11y-toggle" type="button" aria-expanded="false" aria-controls="a11y-panel" aria-label="Accessibility settings" data-tooltip-title="Accessibility">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M9.5 1.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0M6 5.5l-4.535-.442A.531.531 0 0 1 1.531 4H14.47a.531.531 0 0 1 .066 1.058L10 5.5V9l.452 6.42a.535.535 0 0 1-1.053.174L8.243 9.97c-.064-.252-.422-.252-.486 0l-1.156 5.624a.535.535 0 0 1-1.053-.174L6 9z"/>
          </svg>
        </button>
        <section class="a11y-panel awk-sheet" id="a11y-panel" role="dialog" aria-label="Accessibility settings" hidden>
          <div class="a11y-tabs" role="tablist" aria-label="Panel">
            <button type="button" class="a11y-tab" role="tab" id="a11y-tab-settings" aria-selected="true" aria-controls="a11y-view-settings" data-view="settings">Accessibility</button>
            <button type="button" class="a11y-tab" role="tab" id="a11y-tab-insights" aria-selected="false" aria-controls="a11y-view-insights" data-view="insights" tabindex="-1">Insights</button>
          </div>
          <div class="a11y-view" id="a11y-view-settings" role="tabpanel" aria-labelledby="a11y-tab-settings">
          <div class="awk-sheet__row">
            <span class="a11y-row__name" id="a11y-text-label">Text size</span>
            <div class="a11y-stepper" role="group" aria-labelledby="a11y-text-label">
              <button type="button" class="a11y-stepper__btn" data-action="text-down" aria-label="Smaller text">&minus;</button>
              <output class="a11y-stepper__value" aria-live="polite">100%</output>
              <button type="button" class="a11y-stepper__btn" data-action="text-up" aria-label="Larger text">+</button>
            </div>
          </div>
          <button type="button" class="awk-sheet__row a11y-switch" role="switch" aria-checked="false" data-setting="spacing">
            <span class="a11y-row__name">Text spacing</span><span class="awk-sheet__state">Off</span>
          </button>
          <button type="button" class="awk-sheet__row a11y-switch" role="switch" aria-checked="false" data-setting="contrast">
            <span class="a11y-row__name">High contrast</span><span class="awk-sheet__state">Off</span>
          </button>
          <button type="button" class="awk-sheet__row a11y-switch" role="switch" aria-checked="false" data-setting="underline">
            <span class="a11y-row__name">Underline links</span><span class="awk-sheet__state">Off</span>
          </button>
          <button type="button" class="awk-sheet__row a11y-switch" role="switch" aria-checked="false" data-setting="focus">
            <span class="a11y-row__name">Focus outline</span><span class="awk-sheet__state">Off</span>
          </button>
          <button type="button" class="awk-sheet__row a11y-switch" role="switch" aria-checked="false" data-setting="standardCursor">
            <span class="a11y-row__name">Standard cursor</span><span class="awk-sheet__state">Off</span>
          </button>
          <button type="button" class="awk-sheet__row a11y-switch" role="switch" aria-checked="false" data-setting="reduceMotion">
            <span class="a11y-row__name">Reduce motion</span><span class="awk-sheet__state">Off</span>
          </button>
          <button type="button" class="awk-sheet__row a11y-switch" role="switch" aria-checked="false" data-setting="pause3d">
            <span class="a11y-row__name">Pause 3D background</span><span class="awk-sheet__state">Off</span>
          </button>
          <button type="button" class="awk-sheet__row a11y-switch" role="switch" aria-checked="true" data-setting="shortcuts">
            <span class="a11y-row__name">Keyboard shortcuts</span><span class="awk-sheet__state">On</span>
          </button>
          <button type="button" class="awk-sheet__link" data-action="shortcut-list">Keyboard shortcut list <kbd>?</kbd></button>
          <button type="button" class="awk-sheet__link" data-action="reset">Reset settings</button>
          </div>
          <div class="a11y-view" id="a11y-view-insights" role="tabpanel" aria-labelledby="a11y-tab-insights" hidden>
          <p class="a11y-insights__intro">What the site has learned about how you use it, during this visit. Nothing changes for you, and nothing is sent anywhere.</p>
          <ul class="a11y-insights"></ul>
          <button type="button" class="awk-sheet__row a11y-switch" role="switch" aria-checked="true" data-action="learning">
            <span class="a11y-row__name">Learning</span><span class="awk-sheet__state">On</span>
          </button>
          <button type="button" class="awk-sheet__row a11y-switch" role="switch" aria-checked="false" data-action="remember">
            <span class="a11y-row__name">Remember on this device</span><span class="awk-sheet__state">Off</span>
          </button>
          <button type="button" class="awk-sheet__link" data-action="forget">Forget what was learned</button>
          </div>
        </section>
      </div>
    `,
    ),
      (this.widget = document.querySelector(".a11y-widget")),
      (this.toggle = this.widget.querySelector(".a11y-toggle")),
      (this.panel = this.widget.querySelector(".a11y-panel")),
      (this.textValue = this.widget.querySelector(".a11y-stepper__value")));
  }
  bindEvents() {
    (this.toggle.addEventListener("click", () => this.setOpen(!this.open)),
      this.panel.addEventListener("click", (e) => {
        const t = e.target.closest(".a11y-tab");
        if (t) {
          this.showView(t.dataset.view);
          return;
        }
        const n = e.target.closest(".a11y-insights__toggle");
        if (n) {
          ((this.openGroup = n.getAttribute("aria-expanded") === "true" ? null : n.dataset.group), this.renderInsights());
          return;
        }
        const i = e.target.closest("[data-action], [data-setting]");
        if (!i) return;
        const { action: r, setting: o } = i.dataset;
        r === "text-up"
          ? this.stepText(1)
          : r === "text-down"
            ? this.stepText(-1)
            : r === "reset"
              ? this.update({ ...this.defaults })
              : r === "learning"
                ? (AwkInsights.getInstance().setLearning(!AwkInsights.getInstance().learning), this.renderInsights())
                : r === "remember"
                  ? (AwkInsights.getInstance().setRemember(!AwkInsights.getInstance().remembering), this.renderInsights())
                  : r === "forget"
                    ? (AwkInsights.getInstance().forget(), this.renderInsights())
                    : r === "shortcut-list"
                      ? (this.setOpen(!1), document.dispatchEvent(new CustomEvent("awk:shortcuts-list")))
                      : o && this.update({ [o]: !this.settings[o] });
      }),
      this.panel.querySelector(".a11y-tabs").addEventListener("keydown", (e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        const t = [...this.panel.querySelectorAll(".a11y-tab")],
          n = t[(t.indexOf(document.activeElement) + (e.key === "ArrowRight" ? 1 : t.length - 1)) % t.length];
        (this.showView(n.dataset.view), n.focus(), e.preventDefault());
      }),
      document.addEventListener("click", (e) => {
        this.open && !e.composedPath().includes(this.widget) && this.setOpen(!1);
      }),
      document.addEventListener("keydown", (e) => {
        this.open && e.key === "Escape" && (this.setOpen(!1), this.toggle.focus());
      }));
  }
  setOpen(e) {
    ((this.open = e),
      this.toggle.setAttribute("aria-expanded", String(e)),
      this.toggle.classList.toggle("active", e),
      clearTimeout(this.hideTimer),
      this.followInsights(),
      e
        ? (this.renderInsights(), (this.panel.hidden = !1), requestAnimationFrame(() => this.panel.classList.add("is-open")))
        : (this.panel.classList.remove("is-open"),
          (this.hideTimer = setTimeout(() => {
            this.open || (this.panel.hidden = !0);
          }, 250))));
  }
  followInsights() {
    (clearInterval(this.insightsTimer),
      this.open &&
        !this.panel.querySelector("#a11y-view-insights").hidden &&
        (this.insightsTimer = setInterval(() => this.renderInsights(), 1e3)));
  }
  showView(e) {
    (this.panel.querySelectorAll(".a11y-tab").forEach((t) => {
      const n = t.dataset.view === e;
      (t.setAttribute("aria-selected", String(n)), (t.tabIndex = n ? 0 : -1));
    }),
      this.panel.querySelectorAll(".a11y-view").forEach((t) => {
        t.hidden = t.id !== `a11y-view-${e}`;
      }),
      e === "insights" && this.renderInsights(),
      this.followInsights());
  }
  renderInsights() {
    var r;
    const e = AwkInsights.getInstance(),
      t = this.panel.querySelector(".a11y-insights"),
      n = e.learning ? e.report() : [];
    this.openGroup !== null && !n.some((o) => o.title === this.openGroup) && (this.openGroup = (r = n[0]) == null ? void 0 : r.title);
    const i = e.learning
      ? n.flatMap((o) => {
          const a = o.title === this.openGroup;
          return [
            { key: `${o.title}|${o.lines.length}|${a}`, heading: o, open: a },
            ...(a ? o.lines.map((l) => ({ key: l, text: l })) : []),
          ];
        })
      : [{ key: "off", text: "Learning is off" }];
    for (
      i.forEach((o, a) => {
        const l = t.children[a] || t.appendChild(document.createElement("li"));
        if (l.dataset.key !== o.key)
          if (((l.dataset.key = o.key), l.classList.toggle("a11y-insights__group", !!o.heading), o.heading)) {
            const c = document.createElement("button");
            ((c.type = "button"),
              (c.className = "a11y-insights__toggle"),
              (c.dataset.group = o.heading.title),
              c.setAttribute("aria-expanded", String(o.open)),
              (c.innerHTML = '<span></span><span class="a11y-insights__count"></span>'),
              (c.firstChild.textContent = o.heading.title),
              (c.lastChild.textContent = o.open ? "−" : String(o.heading.lines.length)),
              l.replaceChildren(c));
          } else l.textContent = o.text;
      });
      t.children.length > i.length;

    )
      t.lastElementChild.remove();
    [
      ["learning", e.learning],
      ["remember", e.remembering],
    ].forEach(([o, a]) => {
      const l = this.panel.querySelector(`[data-action="${o}"]`);
      (l.setAttribute("aria-checked", String(a)), (l.querySelector(".awk-sheet__state").textContent = a ? "On" : "Off"));
    });
  }
  stepText(e) {
    const t = Nl.indexOf(this.settings.textSize),
      n = Nl[Math.min(Nl.length - 1, Math.max(0, (t < 0 ? 1 : t) + e))];
    this.update({ textSize: n });
  }
  update(e) {
    ((this.settings = { ...this.settings, ...e }), this.apply(), this.saveSettings());
  }
  apply() {
    const { textSize: e, spacing: t, contrast: n, underline: i, focus: r, standardCursor: o, reduceMotion: a, pause3d: l } = this.settings,
      c = document.documentElement,
      u = c.classList.contains("reduce-motion") !== a;
    ((c.style.fontSize = e === 100 ? "" : `${e}%`),
      c.classList.toggle("text-spacing", t),
      c.classList.toggle("high-contrast", n),
      c.classList.toggle("show-links", i),
      c.classList.toggle("focus-outline", r),
      c.classList.toggle("standard-cursor", o),
      c.classList.toggle("reduce-motion", a),
      c.classList.toggle("pause-3d", l),
      this.applyMotion(),
      u && document.dispatchEvent(new CustomEvent("awk:motion-change", { detail: { reduced: a } })),
      this.applyNativeTooltips(o),
      (this.textValue.textContent = `${e}%`),
      (this.panel.querySelector('[data-action="text-down"]').disabled = e === Nl[0]),
      (this.panel.querySelector('[data-action="text-up"]').disabled = e === Nl[Nl.length - 1]),
      this.panel.querySelectorAll("[data-setting]").forEach((h) => {
        const d = !!this.settings[h.dataset.setting];
        (h.setAttribute("aria-checked", String(d)), (h.querySelector(".awk-sheet__state").textContent = d ? "On" : "Off"));
      }));
  }
  applyNativeTooltips(e) {
    var n;
    const t = (i) => {
      i.forEach((r) => {
        (r.setAttribute("title", r.getAttribute("data-tooltip-title")), r.setAttribute("data-a11y-title", ""));
      });
    };
    e
      ? (t([...document.querySelectorAll("[data-tooltip-title]:not([title])")]),
        this.stopTitles ?? (this.stopTitles = onDomAdded((i) => t(matchingWithin(i, "[data-tooltip-title]:not([title])")))))
      : ((n = this.stopTitles) == null || n.call(this),
        (this.stopTitles = null),
        document.querySelectorAll("[data-a11y-title]").forEach((i) => {
          (i.removeAttribute("title"), i.removeAttribute("data-a11y-title"));
        }));
  }
  applyMotion() {
    const e = window.lenis;
    e && (e.options.smoothWheel = !this.settings.reduceMotion);
  }
  loadSettings() {
    try {
      const e = JSON.parse(localStorage.getItem(CA)) || {},
        t = { ...this.defaults };
      (typeof e.textSize == "number"
        ? (t.textSize = e.textSize)
        : typeof e.fontSize == "number" && (t.textSize = Math.round((e.fontSize / 16) * 1e3) / 10),
        Nl.includes(t.textSize) || (t.textSize = 100));
      for (const n of ["spacing", "contrast", "underline", "focus", "standardCursor", "pause3d", "shortcuts"])
        typeof e[n] == "boolean" && (t[n] = e[n]);
      return (e.version >= 2 && typeof e.reduceMotion == "boolean" && (t.reduceMotion = e.reduceMotion), t);
    } catch {
      return { ...this.defaults };
    }
  }
  saveSettings() {
    try {
      localStorage.setItem(CA, JSON.stringify({ ...this.settings, version: 2 }));
    } catch {}
  }
  injectStyles() {
    const e = document.createElement("style");
    ((e.textContent = `
      /* Fixed sizes in px so the panel keeps its size when the text size setting changes the rem. */
      .a11y-widget {
        position: relative;
        opacity: 0;
        transition: opacity 0.3s ease;
      }

      .a11y-widget.is-visible {
        opacity: 1;
      }

      .a11y-toggle {
        cursor: pointer;
        color: var(--white);
      }

      .a11y-toggle svg {
        fill: currentColor;
      }

      /* Placement only; the look and the open motion come from .awk-sheet (style.css). */
      .a11y-panel {
        position: absolute;
        right: 0;
        bottom: calc(100% + 12px);
        width: 300px;
        max-height: calc(100vh - 120px);
        overflow-y: auto;
        overscroll-behavior: contain;
      }

      /* The cursor's "Accessibility" label would sit on top of the open panel. */
      html:has(.a11y-panel.is-open) .cursor-tooltip {
        opacity: 0 !important;
      }

      .a11y-switch {
        cursor: pointer;
      }

      /* Two views, one at a time (showView): the settings and Insights, as two words in sentence case at the top (the
         panel stays the settings' height). The chosen one in White, the other muted. */
      .a11y-tabs {
        display: flex;
        gap: 24px;
        margin: 0 0 16px;
      }

      .a11y-tab {
        padding: 0;
        border: 0;
        background: none;
        font: inherit;
        font-size: var(--sheet-text);
        color: rgba(250, 250, 250, 0.45);
        cursor: pointer;
        transition: color 0.2s ease;
      }

      .a11y-tab[aria-selected="true"] {
        color: #FAFAFA;
      }

      @media (hover: hover) {
        .a11y-tab:hover {
          color: #FAFAFA;
        }
      }

      /* Insights: the report as plain lines, each on its own row like the settings, the introduction in the sheet's
         quieter colour. */

      .a11y-insights__intro {
        margin: 0 0 16px;
        font-size: var(--sheet-text);
        line-height: 1.5;
        color: rgba(250, 250, 250, 0.55);
      }

      .a11y-insights {
        margin: 0 0 6px;
        padding: 0;
        list-style: none;
      }

      .a11y-insights li {
        padding: 8px 0;
        font-size: var(--sheet-text);
        line-height: 1.4;
      }

      /* A group's title: a row in the muted colour that opens the group; how many lines it holds on the right (a minus
         while open). The open group's lines follow, set in a little. */
      .a11y-insights li.a11y-insights__group {
        padding: 0;
      }

      .a11y-insights__toggle {
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 100%;
        padding: 11px 0;
        border: 0;
        background: none;
        color: rgba(250, 250, 250, 0.6);
        font: inherit;
        font-size: var(--sheet-text);
        cursor: pointer;
        transition: color 0.2s ease;
      }

      .a11y-insights__toggle[aria-expanded="true"],
      .a11y-insights__toggle:hover {
        color: #FAFAFA;
      }

      .a11y-insights__count {
        font-variant-numeric: tabular-nums;
      }

      .a11y-insights li:not(.a11y-insights__group) {
        padding-left: 12px;
      }

      .a11y-stepper {
        display: flex;
        align-items: center;
        gap: 4px;
      }

      .a11y-stepper__btn {
        width: 30px;
        height: 30px;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: rgba(250, 250, 250, 0.08);
        color: inherit;
        font: inherit;
        font-size: 16px;
        line-height: 1;
        cursor: pointer;
        transition: background-color 0.2s ease, opacity 0.2s ease;
      }

      .a11y-stepper__btn:disabled {
        opacity: 0.3;
        cursor: default;
      }

      .a11y-stepper__value {
        min-width: 52px;
        text-align: center;
        font-variant-numeric: tabular-nums;
      }

      @media (hover: hover) {
        .a11y-stepper__btn:not(:disabled):hover {
          background: rgba(250, 250, 250, 0.16);
        }
      }

      .a11y-toggle:focus-visible {
        outline: 1px solid currentColor;
        outline-offset: 3px;
      }

      @media (max-width: 359px) {
        .a11y-panel {
          width: calc(100vw - 2 * var(--frame-inset, 20px));
        }
      }

      /* High contrast: muted text at full strength, stronger rules, the 3D background dimmed behind the text. */
      html.high-contrast {
        --muted: #FAFAFA;
        --rule: rgba(250, 250, 250, 0.4);
      }

      html.high-contrast .surface-white {
        --muted: #121212;
        --rule: rgba(18, 18, 18, 0.5);
      }

      html.high-contrast .canvas-container {
        opacity: 0.35 !important;
      }

      html.high-contrast h1 span,
      html.high-contrast h2 span,
      html.high-contrast h3 span {
        color: inherit;
      }

      /* Underline links. */
      html.show-links a {
        text-decoration: underline !important;
        text-underline-offset: 0.2em;
      }

      /* Text spacing (WCAG 1.4.12): line height 1.5, paragraph spacing 2em, letter 0.12em, word 0.16em. Headings
         get lighter spacing so large type stays composed. Sheets (this panel, the cookie banner) keep their own fixed type. */
      html.text-spacing :is(p, li, dd, dt, label, input, textarea, figcaption, .text-link):not(.awk-sheet *) {
        line-height: 1.5 !important;
        letter-spacing: 0.12em !important;
        word-spacing: 0.16em !important;
      }

      html.text-spacing p:not(.awk-sheet *) {
        margin-bottom: 2em !important;
      }

      html.text-spacing :is(h1, h2, h3, h4):not(.awk-sheet *) {
        line-height: 1.25 !important;
        letter-spacing: 0.02em !important;
        word-spacing: 0.1em !important;
      }

      /* Focus outline: a light ring with a dark halo, visible on the shader, Grey and White alike. */
      html.focus-outline :focus-visible {
        outline: 3px solid #FAFAFA !important;
        outline-offset: 3px !important;
        box-shadow: 0 0 0 6px #121212 !important;
      }

      /* Standard cursor: the system pointer, no ring or floating label (labels become native tooltips). */
      html.standard-cursor,
      html.standard-cursor body,
      html.standard-cursor * {
        cursor: auto !important;
      }

      html.standard-cursor :is(a, button, [role="switch"], label, summary, select) {
        cursor: pointer !important;
      }

      html.standard-cursor :is(input, textarea) {
        cursor: text !important;
      }

      html.standard-cursor .cursor,
      html.standard-cursor .cursor-tooltip {
        display: none !important;
      }

      /* Pause 3D background: the canvas is hidden (and not drawn, see awkThreeScene.js). */
      html.pause-3d .canvas-container {
        visibility: hidden !important;
      }

      /* Reduce motion: transitions and CSS animations finish at once. */
      html.reduce-motion *,
      html.reduce-motion *::before,
      html.reduce-motion *::after {
        animation-duration: 0.01ms !important;
        animation-delay: 0ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        transition-delay: 0ms !important;
        scroll-behavior: auto !important;
      }
    `),
      document.head.appendChild(e));
  }
}
