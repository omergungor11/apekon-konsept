// @ts-nocheck
/**
 * chrome/volume — AwkVolume
 * Unit: player-tools · Port of reference/assets/script.pretty.js L56126–56245.
 *
 * @fileoverview Music button in the header: starts the music, then mutes and unmutes it
 * @copyright 2025 Apekon (apekon.com)
 * @author Andreas Zorpidis
 * @license MIT
 *
 * @example
 * const volume = AwkVolume.getInstance().init();
 */
/* eslint-disable */
import { AwkAudioPlayer } from "@/runtime/chrome/player";
import { updateFrame } from "@/runtime/core/page";

/** bundle `LA` — speaker icon */
const SPEAKER_ICON = `
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        <path d="M11.536 14.01A8.473 8.473 0 0 0 14.026 8a8.473 8.473 0 0 0-2.49-6.01l-.708.707A7.476 7.476 0 0 1 13.025 8c0 2.071-.84 3.946-2.197 5.303z"/>
        <path d="M10.121 12.596A6.48 6.48 0 0 0 12.025 8a6.48 6.48 0 0 0-1.904-4.596l-.707.707A5.483 5.483 0 0 1 11.025 8a5.483 5.483 0 0 1-1.611 3.89z"/>
        <path d="M8.707 11.182A4.486 4.486 0 0 0 10.025 8a4.486 4.486 0 0 0-1.318-3.182L8 5.525A3.489 3.489 0 0 1 9.025 8 3.49 3.49 0 0 1 8 10.475zM6.717 3.55A.5.5 0 0 1 7 4v8a.5.5 0 0 1-.812.39L3.825 10.5H1.5A.5.5 0 0 1 1 10V6a.5.5 0 0 1 .5-.5h2.325L6.188 3.61a.5.5 0 0 1 .529-.06"/>
    </svg>`;
/** bundle `t7` — muted icon */
const MUTED_ICON = `
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        <path d="M6.717 3.55A.5.5 0 0 1 7 4v8a.5.5 0 0 1-.812.39L3.825 10.5H1.5A.5.5 0 0 1 1 10V6a.5.5 0 0 1 .5-.5h2.325L6.188 3.61a.5.5 0 0 1 .529-.06m7.137 2.096a.5.5 0 0 1 0 .708L12.207 8l1.647 1.646a.5.5 0 0 1-.708.708L11.5 8.707l-1.646 1.647a.5.5 0 0 1-.708-.708L10.793 8 9.146 6.354a.5.5 0 1 1 .708-.708L11.5 7.293l1.646-1.647a.5.5 0 0 1 .708 0"/>
    </svg>`;

/** bundle `jr` (exported as `ec`, L56245) */
export class AwkVolume {
  static #instance: AwkVolume | null = null; // Wo
  #button: HTMLButtonElement | null = null; // tr
  #muted = false; // Qr

  constructor() {
    if (AwkVolume.#instance) return AwkVolume.#instance;
    AwkVolume.#instance = this;
  }

  static getInstance() {
    return (AwkVolume.#instance || (AwkVolume.#instance = new AwkVolume()), AwkVolume.#instance);
  }

  show() {
    this.#button?.classList.add("visible");
    this.#button && this.#render();
    window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
    updateFrame();
  }

  syncMuteState() {
    const e = AwkAudioPlayer.getInstance();
    e.audio && (e.audio.muted = this.#muted);
  }

  init() {
    this.#injectStyles();
    this.#createButton();
    this.#button.addEventListener("click", () => this.#onPress());
    this.#button.addEventListener("touchend", (e) => {
      e.preventDefault();
      this.#onPress();
    });
    document.addEventListener("awk:music", () => this.#render());
    this.show();
    return this;
  }

  /** bundle `mI` */
  #injectStyles() {
    const e = document.createElement("style");
    e.textContent = `
            /* In the bottom-right page tools (partials/body-start.html). */
            .volume-btn {
                position: relative;
                width: 36px;
                height: 36px;
                padding: 0;
                align-items: center;
                justify-content: center;
                color: var(--white);
                border-radius: 50%;
                cursor: pointer;
                display: none;
                transition: opacity 0.3s ease, color 0.2s ease;
                background: rgb(0 0 0 / 10%);
                box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
                backdrop-filter: blur(4.8px);
                -webkit-backdrop-filter: blur(4.8px);
                border: 1px solid rgba(255, 255, 255, 0.2);
                z-index: 998;
            }

            .volume-btn.visible {
                display: flex;
            }

            .volume-btn--muted {
                border-color: rgba(255, 255, 255, 0.1);
            }
        `;
    document.head.appendChild(e);
  }

  /** bundle `gI` */
  #createButton() {
    const e = document.createElement("button");
    e.id = "volumeButton";
    e.className = "volume-btn";
    e.setAttribute("aria-label", "Mute music");
    e.setAttribute("data-tooltip-title", "Mute music");
    e.innerHTML = SPEAKER_ICON;
    (document.querySelector(".page-tools") || document.body).appendChild(e);
    this.#button = e;
  }

  /** bundle `gx` */
  #onPress() {
    const e = AwkAudioPlayer.getInstance();
    if (!e.audio) {
      this.#muted = false;
      e.toggleAudio();
      this.#render();
      return;
    }
    this.#muted = !this.#muted;
    e.audio.muted = this.#muted;
    this.#render();
  }

  /** bundle `Pd` */
  #render() {
    const e = !!AwkAudioPlayer.getInstance().audio,
      t = !e || this.#muted;
    this.#button.innerHTML = t ? MUTED_ICON : SPEAKER_ICON;
    this.#button.classList.toggle("volume-btn--muted", t);
    const n = e ? (this.#muted ? "Unmute music" : "Mute music") : "Play music";
    this.#button.setAttribute("aria-label", n);
    this.#button.setAttribute("data-tooltip-title", n);
  }
}
