// @ts-nocheck
/**
 * scroll/scrollButton — scroll-down / autoscroll button ($X, KX)
 * Unit: scroll-nav · Port of reference/assets/script.pretty.js L54802–55045.
 */
/* eslint-disable */
import { onWindowLoad } from "@/runtime/core/dom";
import { CSS_EASE_OUT, CSS_EASE_IN } from "@/runtime/core/ease";
import { AwkAudioPlayer } from "@/runtime/chrome/player";
import { initTriangleButtons } from "@/runtime/chrome/triangleButton";
import { scrollToTarget } from "@/runtime/scroll/scrollTo";
import { cutTo } from "@/runtime/scroll/navigation";
import {
  toggleAutoscroll,
  isAutoscrolling,
  isAutoscrollWait,
  isAutoscrollInvite,
  getCountdown,
  onAutoscrollChange,
  initAutoscrollListeners,
} from "@/runtime/scroll/autoscroll";

const SCROLL_OPTIONS = { offset: 0, duration: 2, easing: (s) => Math.min(1, 1.001 - Math.pow(2, -10 * s)) },
  REPLAY_DELAY = 700;
class ScrollButton {
  constructor(e, t) {
    ((this.isMobile = e),
      (this.lenis = t),
      this.addStyles(),
      document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", () => this.init()) : this.init(),
      onWindowLoad(() => this.updateButtonVisibility()));
  }
  addStyles() {
    const e = document.createElement("style");
    ((e.textContent = `
            .scroll-down-btn {
                position: fixed;
                bottom: 1.2rem;
                left: 50%;
                transform: translateX(-50%);
                background: transparent;
                color: var(--white);
                border: none;
                cursor: pointer;
                display: flex;
                flex-direction: row;
                align-items: center;
                z-index: 998;
                opacity: 0;
                visibility: hidden;
                transition: opacity 0.5s ${CSS_EASE_OUT}, visibility 0.5s;
                text-decoration: none;
                text-transform: uppercase;
                letter-spacing: 0.1em;
                font-size: 0.6875rem;
            }

            .scroll-down-btn:hover {
                opacity: 0.6;
                transition: 0.5s;
            }

            .scroll-down-btn.visible {
                opacity: 1;
                visibility: visible;
            }

            .scroll-down-btn.visible:hover {
                opacity: 0.6;
                transition: 0.5s;
            }

            .scroll-down-btn span {
                font-family: 'Montserrat Z', sans-serif;
            }
        `),
      document.head.appendChild(e));
  }
  init() {
    (this.createButton(), this.setupEventListeners(), this.updateButtonVisibility());
  }
  createButton() {
    const e = document.createElement("button");
    ((e.className = "scroll-down-btn"),
      e.setAttribute("aria-label", "Scroll the page for me"),
      e.setAttribute("data-tooltip-title", "Scroll for me"),
      e.setAttribute("data-triangle-button", ""),
      e.setAttribute("data-triangle-glint", ".is-inviting, .is-replay"),
      (e.innerHTML = `
            <span class="scroll-down-btn__icon" aria-hidden="true">
                <span class="scroll-down-btn__arrow"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path fill-rule="evenodd" d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708"/></svg></span>
                <svg class="scroll-down-btn__play" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M5 3.25v9.5L12.5 8z"/></svg>
                <svg class="scroll-down-btn__pause" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><rect x="4" y="3" width="2" height="10"/><rect x="10" y="3" width="2" height="10"/></svg>
            </span>
            <span class="scroll-down-btn__words" aria-hidden="true"></span>
        `));
    const t = document.querySelector(".frame");
    (t ? t.after(e) : document.body.appendChild(e),
      (this.button = e),
      initTriangleButtons(e.parentElement),
      (this.wordsSlot = e.querySelector(".scroll-down-btn__words")),
      (this.words = ""),
      (this.countWords = ""));
  }
  setWords(e) {
    if (e === this.words) return;
    this.words = e;
    const t = this.wordsSlot,
      n = document.documentElement.classList.contains("reduce-motion") || !t.animate,
      i = t.querySelector(".scroll-down-btn__line:not(.is-leaving)");
    let r = null;
    (e && ((r = document.createElement("span")), (r.className = "scroll-down-btn__line"), (r.textContent = e), t.append(r)),
      (t.style.width = `${r ? r.offsetWidth : 0}px`),
      this.button.classList.toggle("has-words", !!e),
      i &&
        (i.classList.add("is-leaving"),
        n
          ? i.remove()
          : (i.animate(
              [
                { transform: "translateY(0)", opacity: 1 },
                { transform: "translateY(-100%)", opacity: 0 },
              ],
              { duration: 350, easing: CSS_EASE_IN, fill: "forwards" },
            ).onfinish = () => i.remove())),
      r &&
        !n &&
        r.animate(
          [
            { transform: "translateY(100%)", opacity: 0 },
            { transform: "translateY(0)", opacity: 1 },
          ],
          { duration: 550, delay: i ? 120 : 0, easing: CSS_EASE_OUT, fill: "backwards" },
        ));
  }
  isInViewport(e, t = 0.3) {
    const n = e.getBoundingClientRect(),
      i = window.innerHeight,
      r = Math.min(n.bottom, i) - Math.max(n.top, 0);
    return n.top < i && n.bottom > 0 && r >= i * t;
  }
  getSections() {
    return [
      ...(document.querySelector('[data-barba="container"]:not([style*="display: none"])') || document).querySelectorAll("section"),
    ].filter((t) => !t.parentElement.closest("section"));
  }
  getCurrentSection() {
    const e = this.getSections(),
      t = window.scrollY + window.innerHeight,
      n = document.documentElement.scrollHeight;
    if (t >= n - 10) return null;
    for (let i = 0; i < e.length; i++) if (this.isInViewport(e[i])) return { index: i, element: e[i], next: e[i + 1] || null };
    return null;
  }
  showsArrow(e) {
    return !!(e != null && e.next) && (e.index === 0 || e.element.hasAttribute("data-scroll-next"));
  }
  scrollToTarget() {
    const e = this.getCurrentSection();
    if (!this.showsArrow(e)) return;
    const t = e.next.dataset.scrollPosition || "top";
    scrollToTarget({ target: e.next, options: { ...SCROLL_OPTIONS, position: t }, isMobile: this.isMobile, lenis: this.lenis });
  }
  activate({ wait: e = !1 } = {}) {
    var r;
    if (isAutoscrolling()) {
     toggleAutoscroll();
      return;
    }
    if (this.button.classList.contains("is-replay")) {
      this.replay();
      return;
    }
    const t = (r = AwkAudioPlayer.getInstance) == null ? void 0 : r.call(AwkAudioPlayer),
      n = !!t && (!t.audio || t.audio.paused),
      i = (n || e) && isAutoscrollWait();
    (toggleAutoscroll({ delay: i }), n && t.toggleAudio(), i && this.showCountdown());
  }
  replay() {
    isAutoscrolling() && toggleAutoscroll();
    const e = () => {
      isAutoscrolling() || this.activate({ wait: !0 });
    };
    if (cutTo(0)) {
      document.addEventListener("awk:cut-landed", () => setTimeout(e, REPLAY_DELAY), { once: !0 });
      return;
    }
    this.lenis.scrollTo(0, { onComplete: e });
  }
  showCountdown() {
    const e = () => {
      const t = getCountdown();
      if (!t) {
        (this.button.classList.remove("is-counting"), this.syncLabels());
        return;
      }
      this.button.classList.add("is-counting");
      const n = `Starting in ${Math.ceil(t.left)}`;
      (this.countWords !== n && ((this.countWords = n), this.syncLabels()), requestAnimationFrame(e));
    };
    requestAnimationFrame(e);
  }
  showAutoScroll(e) {
    var t;
    (this.button.classList.toggle("is-autoscrolling", e),
      this.updateButtonVisibility(),
      this.button.matches(":hover") &&
        ((t = window.setTooltipText) == null || t.call(window, this.button.getAttribute("data-tooltip-title"))));
  }
  syncLabels() {
    const e = isAutoscrolling(),
      t = this.button.classList.contains("is-inviting"),
      n = this.button.classList.contains("is-replay"),
      [i, r] = e
        ? ["Stop scrolling", "Stop"]
        : n
          ? ["Take the tour again: back to the top, and the page scrolls itself", ""]
          : t
            ? ["Take the tour: scroll the page for me", ""]
            : ["Scroll the page for me", "Scroll for me"];
    (this.button.getAttribute("aria-label") !== i && this.button.setAttribute("aria-label", i),
      this.button.getAttribute("data-tooltip-title") !== r && this.button.setAttribute("data-tooltip-title", r));
    const o = e && this.button.classList.contains("is-counting");
    this.setWords(o ? this.countWords : n ? "Take the tour again" : t ? "Take the tour" : "");
  }
  updateButtonVisibility() {
    const e = window.scrollY + window.innerHeight,
      t = document.documentElement.scrollHeight,
      n = e >= t - 10,
      i = !isAutoscrolling() && n && !!document.querySelector("[data-autoscroll-invite]");
    if (
      (this.button.classList.toggle("is-replay", i),
      this.button.classList.toggle("is-inviting", !isAutoscrolling() && (isAutoscrollInvite() || i)),
      this.syncLabels(),
      isAutoscrolling())
    ) {
      this.button.classList.add("visible");
      return;
    }
    if (n) {
      this.button.classList.toggle("visible", i);
      return;
    }
    this.button.classList.add("visible");
  }
  setupEventListeners() {
    if (!this.lenis) {
      console.warn("Lenis instance not provided to AwkScrollButton");
      return;
    }
    (initAutoscrollListeners(this.lenis, (e) => this.button.contains(e)),
      onAutoscrollChange((e) => this.showAutoScroll(e)),
      this.button.addEventListener("click", () => this.activate()),
      document.addEventListener("click", (e) => {
        !(e.target instanceof Element) || !e.target.closest("[data-tour-replay]") || (e.preventDefault(), this.replay());
      }),
      this.button.addEventListener("touchend", (e) => {
        (e.preventDefault(), this.activate());
      }),
      this.lenis.on("scroll", () => this.updateButtonVisibility()),
      window.addEventListener("resize", () => this.updateButtonVisibility()));
  }
}
export function createScrollButton(s, e) {
  return e ? new ScrollButton(s, e) : (console.warn("No Lenis instance provided to AwkScrollButton."), null);
}