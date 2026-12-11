/**
 * chrome/wordmark — header wordmark roll (Nf)
 * Unit: header-frame · Port of reference/assets/script.pretty.js L50653–50704.
 */
/* eslint-disable */
// @ts-nocheck
const FIRST_PLAY_MS = 700; // bundle `iW`
const PLAY_MS = 3000; // bundle `sW`
const PLAY_STAGGER_MS = 110; // bundle `rW`
const MIN_GAP_MS = 8000; // bundle `ST`
const MAX_GAP_MS = 20000; // bundle `oW`

/** bundle `Nf` / `ql` (L50698) */
export class AwkWordmark {
  static instance: any = null;
  element: any = null;
  animating = false;
  static getInstance(): AwkWordmark {
    return (AwkWordmark.instance ??= new AwkWordmark());
  }
  init() {
    if (this.element) return this;
    this.element = document.querySelector(".header__wordmark");
    if (!this.element) return this;
    this.animating = false;
    this.element.closest("a")?.addEventListener("mouseenter", () => this.play());
    if (!this.reducedMotion() && !document.getElementById("loading-screen")) setTimeout(() => this.play(), FIRST_PLAY_MS);
    this.schedule();
    return this;
  }
  reducedMotion() {
    return document.documentElement.classList.contains("reduce-motion");
  }
  play() {
    if (this.animating) return;
    this.animating = true;
    this.element.classList.add("is-animating");
    setTimeout(() => {
      this.element.classList.remove("is-animating");
      this.animating = false;
    }, PLAY_MS + 5 * PLAY_STAGGER_MS);
  }
  schedule() {
    const wait = MIN_GAP_MS + Math.random() * (MAX_GAP_MS - MIN_GAP_MS);
    setTimeout(() => {
      if (document.visibilityState === "visible" && !this.reducedMotion()) this.play();
      this.schedule();
    }, wait);
  }
}
