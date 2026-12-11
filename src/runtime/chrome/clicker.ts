// @ts-nocheck
/**
 * chrome/clicker — AwkClicker: click/hover sounds
 * Unit: cursor-say · Port of reference/assets/script.pretty.js L55046–55262.
 */
/**
 * @fileoverview A JavaScript library that adds click and hover sound effects to interactive elements
 * @copyright 2025 Apekon (apekon.com)
 * @author Andreas Zorpidis
 * @license MIT
 *
 * @example
 * // Initialize the click sound effects (with method chaining)
 * const clicker = AwkClicker.getInstance().init();
 * or
 * const clicker = AwkClicker.getInstance();
 * const observer = clicker.init();
 *
 * // When you want to stop the sound effects and clean up resources:
 * clicker.cleanup();
 * observer.disconnect();
 *
 * Features:
 * - Automatically adds click and hover sounds to all <a> and <button> elements
 * - Works with dynamically added elements
 * - Configurable volume and sound file
 * - Touch device support
 * - No audio set-up (a ~300 ms stall) until the page has been clicked or typed in, which a browser needs before it
 *   plays any sound: until then a hover plays nothing anyway. The set-up then happens in the next idle moment, so a
 *   hover never pays for it mid-scroll.
 *
 * Configuration:
 * - Modify AUDIO_CONFIG.VOLUME to adjust sound volume (0.0 to 1.0)
 * - Change AUDIO_CONFIG.SOUND_PATH to use a different sound file
 * - Update AUDIO_CONFIG.SELECTORS to target different HTML elements
 */ 
/* eslint-disable */
import { barba } from "@/runtime/core/router";
import { onDomAdded as qf, matchingWithin as qx } from "@/runtime/core/dom";
import { AwkAudioPlayer } from "@/runtime/chrome/player";

const jX = 1500,
  cI = 2500,
  JX = 1e3;
let Gv = 0,
  uI = 0;
barba.hooks.before(() => {
  Gv = 1 / 0;
});
barba.hooks.after(() => {
  Gv = performance.now() + cI;
});
document.addEventListener("awk:cut-landed", () => {
  Gv = performance.now() + cI;
});
window.addEventListener(
  "scroll",
  () => {
    uI = performance.now();
  },
  { passive: !0 },
);
const RA = () => {
  var e;
  const s = performance.now();
  return !((e = barba.transitions) != null && e.isRunning) && s >= Gv && s - uI >= JX && !document.body.classList.contains("loading");
};

/** bundle `fx` (L55262) — used by: boot */
export class AwkClicker {
  static instance: any = null;
  AUDIO_CONFIG: any;
  clickSoundContext: any;
  clickSoundBuffer: any;
  boundEventHandler: any;
  stopWatching: any;
  activated: any;
  preparing: any;
  constructor() {
    if (AwkClicker.instance) throw new Error("AwkClicker is a singleton. Use AwkClicker.getInstance() instead.");
    ((this.AUDIO_CONFIG = { VOLUME: 0.05, SOUND_PATH: "/sounds/click.ogg", SELECTORS: ["a", "button"] }),
      (this.clickSoundContext = null),
      (this.clickSoundBuffer = null),
      (this.boundEventHandler = null),
      (this.stopWatching = null),
      (AwkClicker.instance = this));
  }
  static getInstance(): any {
    return AwkClicker.instance || new AwkClicker();
  }
  createGainNode() {
    const e = this.clickSoundContext.createGain();
    return ((e.gain.value = this.AUDIO_CONFIG.VOLUME), e);
  }
  playClickSound() {
    if (!this.clickSoundContext || !this.clickSoundBuffer) {
      console.warn("Audio context or buffer not initialized");
      return;
    }
    try {
      const e = this.clickSoundContext.createBufferSource();
      e.buffer = this.clickSoundBuffer;
      const t = this.createGainNode();
      (e.connect(t), t.connect(this.clickSoundContext.destination), e.start(0));
    } catch (e) {
      console.error("Error playing click sound:", e);
    }
  }
  async initializeAudioContext() {
    var e;
    try {
      if (!this.clickSoundContext) {
        const t = (e = AwkAudioPlayer.getInstance()) == null ? void 0 : e.audioContext;
        this.clickSoundContext = t || new (window.AudioContext || window.webkitAudioContext)();
      }
      if (!this.clickSoundBuffer) {
        const t = await fetch(this.AUDIO_CONFIG.SOUND_PATH);
        if (!t.ok) throw new Error(`Failed to load sound: ${t.statusText}`);
        const n = await t.arrayBuffer();
        this.clickSoundBuffer = await this.clickSoundContext.decodeAudioData(n);
      }
      this.clickSoundContext.state === "suspended" && (await this.clickSoundContext.resume());
    } catch (t) {
      throw (console.error("Error initializing audio:", t), t);
    }
  }
  canPlay() {
    return navigator.userActivation ? navigator.userActivation.hasBeenActive : this.activated === !0;
  }
  prepareOnActivation() {
    const e = (t) => {
      (t == null ? void 0 : t.pointerType) !== "touch" &&
        (["pointerdown", "keydown"].forEach((n) => window.removeEventListener(n, e, { capture: !0 })),
        (this.activated = !0),
        this.prepareSoon());
    };
    if (this.canPlay()) {
      e();
      return;
    }
    ["pointerdown", "keydown"].forEach((t) => window.addEventListener(t, e, { capture: !0 }));
  }
  prepareSoon() {
    if (this.preparing || this.clickSoundBuffer) return;
    this.preparing = !0;
    const e = window.requestIdleCallback || ((n) => setTimeout(n, 1)),
      t = () => {
        if (!RA()) {
          setTimeout(t, 500);
          return;
        }
        e(
          () => {
            if (!RA()) {
              setTimeout(t, 500);
              return;
            }
            this.initializeAudioContext()
              .catch(() => {})
              .finally(() => {
                this.preparing = !1;
              });
          },
          { timeout: 1e3 },
        );
      };
    setTimeout(t, jX);
  }
  async clickSound() {
    if (this.canPlay()) {
      if (!this.clickSoundContext || !this.clickSoundBuffer) {
        this.prepareSoon();
        return;
      }
      try {
        (this.clickSoundContext.state === "suspended" && (await this.clickSoundContext.resume()), this.playClickSound());
      } catch (e) {
        console.warn("Error in clickSound:", e);
      }
    }
  }
  attachClickSoundEvents(e) {
    if (!this.boundEventHandler) {
      let t = 0;
      this.boundEventHandler = (n) => {
        const i = Date.now();
        i - t > 100 && (this.clickSound(), (t = i));
      };
    }
    e.forEach((t) => {
      t.hasAttribute("data-sound-initialized") ||
        (t.addEventListener("click", this.boundEventHandler),
        t.addEventListener("mouseenter", this.boundEventHandler),
        t.setAttribute("data-sound-initialized", "true"));
    });
  }
  removeClickSoundEvents(e) {
    this.boundEventHandler &&
      e.forEach((t) => {
        t.hasAttribute("data-sound-initialized") &&
          (t.removeEventListener("click", this.boundEventHandler),
          t.removeEventListener("touchend", this.boundEventHandler),
          t.removeEventListener("mouseenter", this.boundEventHandler),
          t.removeAttribute("data-sound-initialized"));
      });
  }
  addEventListeners() {
    const e = [...document.querySelectorAll(this.AUDIO_CONFIG.SELECTORS.join(","))];
    (this.attachClickSoundEvents(e),
      (this.stopWatching = qf((t) => {
        const n = qx(t, this.AUDIO_CONFIG.SELECTORS.join(","));
        n.length && this.attachClickSoundEvents(n);
      })),
      (window.clickSound = () => this.clickSound()));
  }
  removeEventListeners() {
    var t;
    const e = document.querySelectorAll("[data-sound-initialized]");
    (e.length && this.removeClickSoundEvents([...e]),
      (t = this.stopWatching) == null || t.call(this),
      (this.stopWatching = null),
      window.clickSound && delete window.clickSound);
  }
  init() {
    return (this.addEventListeners(), this.prepareOnActivation(), this);
  }
  cleanup() {
    var e;
    if ((this.removeEventListeners(), this.clickSoundContext)) {
      const t = (e = AwkAudioPlayer.getInstance()) == null ? void 0 : e.audioContext;
      (this.clickSoundContext !== t && this.clickSoundContext.close(), (this.clickSoundContext = null));
    }
    ((this.clickSoundBuffer = null), (this.boundEventHandler = null), (AwkClicker.instance = null));
  }
}
