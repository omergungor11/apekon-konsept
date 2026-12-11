// @ts-nocheck
/**
 * chrome/player — AwkAudioPlayer: music player, ticker, playlist, mic/upload, analyser
 * Unit: player-tools · Port of reference/assets/script.pretty.js L7191–7969.
 *
 * @fileoverview Audio Player for web applications
 * @copyright 2025 Apekon (apekon.com)
 * @author Andreas Zorpidis
 * @license MIT
 *
 * @example
 * // Initialize the audio player (with method chaining)
 * const audioPlayer = AwkAudioPlayer.getInstance().init();
 * or
 * const audioPlayer = AwkAudioPlayer.getInstance();
 * audioPlayer.init();
 */
/* eslint-disable */
import { gsap } from "@/runtime/core/lib";
import { AwkCursor } from "@/runtime/chrome/cursor";

const COARSE_GAIN = 3; // zk
const TONE_Q = 0.7; // bS
const RING_Q = 20; // Hk
const ARRIVE_FALLBACK_S = 3; // Gk
const LEAVE_RATE = 0.45; // Vk
const LEAVE_SECONDS = 0.5; // Wk
const ARRIVE_SECONDS = 1.4; // qk
const TICKER_SPEED = 40; // Xk

/** bundle `Xr` (exported as `Yn`, L7968) */
export class AwkAudioPlayer {
  static #instance: AwkAudioPlayer | null = null; // Uo

  #debounceMs = 500; // nc
  #originalVolume = 0.5; // Hf
  #defaultVolume = 0.1; // Bo
  #songs = [
    { title: "Dark Cinematic Documentary - PenguinMusic", src: "/sounds/Dark_Cinematic_Documentary_PenguinMusic.ogg" },
    { title: "Deep Timelapse - Arctsound", src: "/sounds/Deep_Timelapse_Arctsound.ogg" },
    { title: "Investigative Ambient Pulse - Nxtlvl Snds", src: "/sounds/Investigative_Ambient_Pulse_Nxtlvl_Snds.ogg", notFirst: true },
    { title: "Conservatory at Midnight - Turning Pages", src: "/sounds/Conservatory_At_Midnight_Turning_Pages.ogg" },
  ]; // hi
  #isAudioPlaying = false; // Ar
  #nextLock = false; // Wu
  #prevLock = false; // qu
  #audioContext: any = null; // hn
  #audio: any = null; // kt
  #analyser: any = null; // us
  #dataArray: any = null; // zo
  #soundIntensity = 0; // Xu
  #wasPlaying = false; // Yu
  #isFadingOut = false; // $u
  #isFadingIn = false; // Ku
  #currentSongIndex = 0; // Yi
  #microphoneActive = false; // er
  #micStream: any = null; // ic
  #micSource: any = null; // Na
  #micTimer: any = null; // sc
  #filter: any = null; // hs
  #toneGain: any = null; // rc
  #ring = 0; // Ua
  #leaveAudio: any = null; // ju
  #leaveTimer: any = 0; // Ju
  #rateTween: any = null; // Gf
  #mediaGain: any = null; // Ba
  #boostGain: any = null; // oc
  #tone = 1; // ac
  #loadAbort: any = null; // Zu
  menuMuffle = 0;
  #tickerText: any = null; // lc
  #tickerTimer: any = null; // za
  debouncedPlayNextSong: any;
  debouncedPlayPreviousSong: any;

  constructor() {
    this.debouncedPlayNextSong = this.#debounce(this.#playNextSong.bind(this), this.#debounceMs); // lC
    this.debouncedPlayPreviousSong = this.#debounce(this.#playPreviousSong.bind(this), this.#debounceMs); // cC
    if (AwkAudioPlayer.#instance) return AwkAudioPlayer.#instance;
    AwkAudioPlayer.#instance = this;
    document.addEventListener("awk:motion-change", (e: any) => {
      e.detail?.reduced && this.#showTicker();
    });
  }

  static getInstance() {
    return (AwkAudioPlayer.#instance || (AwkAudioPlayer.#instance = new AwkAudioPlayer()), AwkAudioPlayer.#instance);
  }

  setupAudio() {
    if (!this.#audioContext) {
      this.#audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.#analyser = this.#audioContext.createAnalyser();
      this.#analyser.fftSize = 256;
      this.#dataArray = new Uint8Array(this.#analyser.frequencyBinCount);
      this.#audioContext.state === "suspended" &&
        this.#audioContext
          .resume()
          .then(() => {})
          .catch((n) => {
            console.error("Error resuming AudioContext:", n);
          });
    }
    if (this.#audio) {
      this.#audio.pause();
      this.#audio.src = "";
    }
    this.#audio = new Audio(this.#songs[this.#currentSongIndex].src);
    for (const n of ["playing", "pause", "ended"])
      this.#audio.addEventListener(n, () => {
        document.dispatchEvent(new CustomEvent("awk:music", { detail: { playing: !this.#audio.paused && !this.#audio.ended } }));
      });
    if (!this.#filter) {
      this.#filter = this.#audioContext.createBiquadFilter();
      this.#filter.type = "lowpass";
      this.#filter.Q.value = TONE_Q;
      this.#toneGain = this.#audioContext.createGain();
      this.#filter.connect(this.#toneGain);
      this.#toneGain.connect(this.#audioContext.destination);
      this.setTone(this.#tone, this.#ring);
      this.#boostGain = this.#audioContext.createGain();
      this.#boostGain.gain.value = window.matchMedia?.("(hover: none) and (pointer: coarse)").matches ? COARSE_GAIN : 1;
      this.#boostGain.connect(this.#filter);
      this.#mediaGain = this.#audioContext.createGain();
      this.#mediaGain.connect(this.#boostGain);
      this.#mediaGain.connect(this.#analyser);
    }
    this.#audioContext.createMediaElementSource(this.#audio).connect(this.#mediaGain);
    this.#routeVolume(this.#audio); // uC
    this.#audio.addEventListener("ended", this.debouncedPlayNextSong.bind(this));
    this.updateAudioData();
  }

  updateAudioData(e = 0, t = null) {
    if (!this.#analyser) return;
    this.#analyser.getByteFrequencyData(this.#dataArray);
    const n = this.#dataArray.reduce((a, l) => a + l) / this.#dataArray.length,
      i = 70,
      r = (this.#originalVolume / this.#defaultVolume) * 0.3;
    this.#soundIntensity = Math.max(Math.min((n / 255) * i * r, i), 0.5 * r);
    const o = this.#soundIntensity * (1 - e);
    t && t.uniforms && (t.uniforms.u_soundIntensity.value += (o - t.uniforms.u_soundIntensity.value) * 0.9);
  }

  setTone(e, t = 0) {
    this.#tone = Math.min(1, Math.max(0, e));
    this.#ring = Math.min(1, Math.max(0, t));
    if (!this.#filter || !this.#audioContext) return;
    const n = this.#audioContext.currentTime,
      i = 650 * Math.pow(2e4 / 650, this.#tone);
    this.#filter.frequency.setTargetAtTime(i, n, 0.08);
    this.#filter.Q.setTargetAtTime(TONE_Q + RING_Q * this.#ring, n, 0.08);
    this.#toneGain.gain.setTargetAtTime(Math.pow(10, (-10 * this.#ring) / 20), n, 0.08);
  }

  toggleAudio() {
    const cursor = AwkCursor.getInstance();
    cursor.setTooltipText(null);
    const playing = () => {
      this.#isAudioPlaying = true;
      cursor.cursorState.previousStyle = "pause";
      cursor.switchCursorStyle("pause");
    };
    if (this.#audio) {
      if (this.#audio.paused) {
        if (this.#audioContext.state === "suspended")
          this.#audioContext
            .resume()
            .then(() => {
              this.#audio.play();
              playing();
            })
            .catch((e) => {
              console.error("Error resuming AudioContext:", e);
            });
        else {
          this.#audio.play();
          playing();
        }
      } else {
        this.#audio.pause();
        this.#isAudioPlaying = false;
        cursor.cursorState.previousStyle = "play";
        cursor.switchCursorStyle("play");
      }
    } else {
      this.setupAudio();
      if (this.#audioContext.state === "suspended")
        this.#audioContext
          .resume()
          .then(() => {
            this.#playSong(this.#currentSongIndex);
            playing();
          })
          .catch((e) => {
            console.error("Error resuming AudioContext:", e);
          });
      else {
        this.#playSong(this.#currentSongIndex);
        playing();
      }
    }
  }

  initAwkAudioPlayer() {
    if (document.querySelector(".player")) {
      this.#addMotionMasks();
      return;
    }
    const e = `
          <div class="player" hidden>
              <div class="player__controls-wrapper">
                  <div class="player__controls">
                      <button class="prevButton" aria-label="Previous song" data-bs-toggle="tooltip"
                          data-bs-placement="top" data-tooltip-title="Previous song">
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor"
                              class="bi bi-chevron-left" viewBox="0 0 16 16">
                              <path fill-rule="evenodd"
                                  d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0">
                              </path>
                          </svg>
                      </button>
                      <div class="ticker">
                          <div class="ticker__item">Loading...</div>
                      </div>
                      <button class="nextButton" aria-label="Next song" data-bs-toggle="tooltip"
                          data-bs-placement="top" data-tooltip-title="Next song">
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor"
                              class="bi bi-chevron-right" viewBox="0 0 16 16">
                              <path fill-rule="evenodd"
                                  d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708">
                              </path>
                          </svg>
                      </button>
                  </div>
                  <div class="player__extras">
                      <button id="uploadButton" aria-label="Play your own song" data-bs-toggle="tooltip"
                          data-bs-placement="top" data-tooltip-title="Play your own song">
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor"
                              class="bi bi-upload" viewBox="0 0 16 16">
                              <path
                                  d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5">
                              </path>
                              <path
                                  d="M7.646 1.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1-.708.708L8.5 2.707V11.5a.5.5 0 0 1-1 0V2.707L5.354 4.854a.5.5 0 1 1-.708-.708z">
                              </path>
                          </svg>
                      </button>
                      <input type="file" id="uploadInput" accept=".mp3" style="display: none;">
                      <button id="microphoneButton" aria-label="Use your microphone" aria-pressed="false"
                          data-bs-toggle="tooltip" data-bs-placement="top" data-tooltip-title="Use your microphone">
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor"
                              class="bi bi-mic" viewBox="0 0 16 16">
                              <path
                                  d="M3.5 6.5A.5.5 0 0 1 4 7v1a4 4 0 0 0 8 0V7a.5.5 0 0 1 1 0v1a5 5 0 0 1-4.5 4.975V15h3a.5.5 0 0 1 0 1h-7a.5.5 0 0 1 0-1h3v-2.025A5 5 0 0 1 3 8V7a.5.5 0 0 1 .5-.5">
                              </path>
                              <path
                                  d="M10 8a2 2 0 1 1-4 0V3a2 2 0 1 1 4 0zM8 0a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V3a3 3 0 0 0-3-3">
                              </path>
                          </svg>
                      </button>
                  </div>
              </div>
          </div>
      `,
      t = document.querySelector(".frame__player");
    if (t) {
      t.replaceWith(document.createRange().createContextualFragment(e));
      this.#addMotionMasks();
      return;
    }
    const n = document.getElementById("canvas-container"),
      i = document.querySelector(".page-wrapper");
    n && i && (i.parentNode.insertBefore(document.createRange().createContextualFragment(e), i), this.#addMotionMasks());
  }

  get audioContext() {
    return this.#audioContext;
  }
  get audio() {
    return this.#audio;
  }
  get analyser() {
    return this.#analyser;
  }
  get dataArray() {
    return this.#dataArray;
  }
  get soundIntensity() {
    return this.#soundIntensity;
  }
  get isAudioPlaying() {
    return this.#isAudioPlaying;
  }
  get wasPlaying() {
    return this.#wasPlaying;
  }
  get isFadingOut() {
    return this.#isFadingOut;
  }
  get isFadingIn() {
    return this.#isFadingIn;
  }
  get defaultVolume() {
    return this.#defaultVolume;
  }
  get microphoneActive() {
    return this.#microphoneActive;
  }
  get tone() {
    return this.#tone;
  }
  get ring() {
    return this.#ring;
  }

  leave() {
    const e = this.#audio;
    return !e || e.paused
      ? false
      : (this.#preservePitch(e, false),
        this.#tweenRate(e, LEAVE_RATE, LEAVE_SECONDS, "power2.in"),
        (this.#leaveAudio = e),
        clearTimeout(this.#leaveTimer),
        (this.#leaveTimer = setTimeout(() => this.arrive(), ARRIVE_FALLBACK_S * 1e3)),
        true);
  }

  arrive() {
    const e = this.#leaveAudio;
    e &&
      ((this.#leaveAudio = null),
      clearTimeout(this.#leaveTimer),
      this.#tweenRate(e, 1, ARRIVE_SECONDS, "power2.out", () => this.#preservePitch(e, true)));
  }

  get toneFrequency() {
    return this.#filter ? this.#filter.frequency.value : null;
  }
  get originalVolume() {
    return this.#originalVolume;
  }
  get songs() {
    return this.#songs;
  }
  get currentSongIndex() {
    return this.#currentSongIndex;
  }

  init() {
    this.#shuffle(this.#songs);
    if (this.#songs[0]?.notFirst) {
      const t = this.#songs.map((n, i) => i).filter((n) => !this.#songs[n].notFirst);
      if (t.length) {
        const n = t[Math.floor(Math.random() * t.length)];
        [this.#songs[0], this.#songs[n]] = [this.#songs[n], this.#songs[0]];
      }
    }
    return (this.initAwkAudioPlayer(), this.#bindControls(), this);
  }

  initAwkAudioPlayerEventListeners() {
    return (this.#bindControls(), this);
  }

  // ---- private methods ----

  /** bundle `rC` — Fisher-Yates shuffle */
  #shuffle(e) {
    for (let t = e.length - 1; t > 0; t--) {
      const n = Math.floor(Math.random() * (t + 1));
      [e[t], e[n]] = [e[n], e[t]];
    }
  }

  /** bundle `hy` — debounce */
  #debounce(e, t) {
    let n;
    return function (...i) {
      n && clearTimeout(n);
      n = setTimeout(() => {
        e.apply(this, i);
      }, t);
    };
  }

  /** bundle `oC` — fade out */
  #fadeOut(e, t, n) {
    this.#isFadingOut = true;
    const i = 50,
      r = t / i,
      o = e.volume / r,
      a = setInterval(() => {
        e.volume > 0 ? (e.volume = Math.max(0, e.volume - o)) : (clearInterval(a), (this.#isFadingOut = false), n && n());
      }, i);
  }

  /** bundle `Yk` — fade in (unused in the original) */
  #fadeIn(e, t) {
    this.#isFadingIn = true;
    const n = 50,
      i = t / n,
      r = this.#defaultVolume / i,
      o = setInterval(() => {
        e.volume < this.#defaultVolume ? (e.volume = Math.min(this.#defaultVolume, e.volume + r)) : (clearInterval(o), (this.#isFadingIn = false));
      }, n);
  }

  /** bundle `aC` — load + autoplay a song */
  #loadSong(e) {
    this.#audio.src = this.#songs[e].src;
    this.#audio.volume = this.#defaultVolume;
    this.#setTicker("Loading...");
    this.#loadAbort?.abort();
    this.#loadAbort = new AbortController();
    const { signal: t } = this.#loadAbort;
    this.#audio.addEventListener(
      "error",
      () => {
        console.error("Error loading song:", this.#songs[e].src);
        this.debouncedPlayNextSong();
      },
      { once: true, signal: t },
    );
    this.#audio.addEventListener(
      "canplay",
      () => {
        this.#audio
          .play()
          .then(() => {
            this.#setTicker();
            typeof window.onScroll == "function" && window.onScroll();
          })
          .catch((i) => {
            console.error("Error playing audio:", i);
            this.#setTicker();
          });
      },
      { once: true, signal: t },
    );
  }

  /** bundle `yd` */
  #playSong(e) {
    this.#audio || this.setupAudio();
    const t = () => {
      this.#loadSong(e);
      this.#isAudioPlaying = true;
      AwkCursor.getInstance().cursorState.previousStyle = "pause";
      AwkCursor.getInstance().switchCursorStyle("pause");
    };
    this.#audio && !this.#audio.paused ? this.#fadeOut(this.#audio, 500, t) : t();
  }

  /** bundle `lC` */
  #playNextSong() {
    if (this.#nextLock) return;
    this.#nextLock = true;
    this.#currentSongIndex = (this.#currentSongIndex + 1) % this.#songs.length;
    this.#playSong(this.#currentSongIndex);
    this.#setTicker();
    this.#audio && !this.#audio.paused
      ? (AwkCursor.getInstance().cursorState.previousStyle = "pause")
      : (AwkCursor.getInstance().cursorState.previousStyle = "play");
    AwkCursor.getInstance().switchCursorStyle("pause");
    setTimeout(() => {
      this.#nextLock = false;
    }, this.#debounceMs);
  }

  /** bundle `cC` */
  #playPreviousSong() {
    if (this.#prevLock) return;
    this.#prevLock = true;
    this.#currentSongIndex = (this.#currentSongIndex - 1 + this.#songs.length) % this.#songs.length;
    this.#playSong(this.#currentSongIndex);
    this.#setTicker();
    this.#audio && !this.#audio.paused
      ? (AwkCursor.getInstance().cursorState.previousStyle = "pause")
      : (AwkCursor.getInstance().cursorState.previousStyle = "play");
    AwkCursor.getInstance().switchCursorStyle("pause");
    setTimeout(() => {
      this.#prevLock = false;
    }, this.#debounceMs);
  }

  /** bundle `uC` — route element.volume to the media gain node */
  #routeVolume(e) {
    const t = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "volume"),
      n = this.#mediaGain.gain;
    n.value = t.get.call(e);
    t.set.call(e, 1);
    Object.defineProperty(e, "volume", {
      configurable: true,
      get: () => n.value,
      set: (i) => {
        n.value = Math.min(1, Math.max(0, i));
      },
    });
  }

  /** bundle `Ym` — wrap button svgs and the ticker in .player__mask > .player__motion */
  #addMotionMasks() {
    const e = document.querySelector(".player");
    if (!e || e.querySelector(".player__motion")) return;
    const t = (i, r) => {
      const o = document.createElement("span");
      o.className = "player__mask";
      const a = document.createElement("span");
      a.className = "player__motion";
      a.append(...r);
      o.append(a);
      i.append(o);
    };
    e.querySelectorAll("button svg").forEach((i) => t(i.parentElement, [i]));
    const n = e.querySelector(".ticker");
    n && t(n, [...n.childNodes]);
  }

  /** bundle `dy` — control wiring */
  #bindControls() {
    const e = document.querySelector("#uploadInput"),
      t = document.querySelector("#uploadButton"),
      n = document.querySelector("#microphoneButton"),
      i = document.querySelector(".prevButton"),
      r = document.querySelector(".nextButton");
    t.addEventListener("click", () => {
      e.click();
    });
    t.addEventListener("touchend", (o) => {
      o.preventDefault();
      e.click();
    });
    e.addEventListener("change", this.#onUpload.bind(this));
    n.addEventListener("click", this.#toggleMicrophone.bind(this));
    n.addEventListener("touchend", (o) => {
      o.preventDefault();
      this.#toggleMicrophone();
    });
    i.addEventListener("click", this.debouncedPlayPreviousSong);
    i.addEventListener("touchend", (o) => {
      o.preventDefault();
      this.debouncedPlayPreviousSong();
    });
    r.addEventListener("click", this.debouncedPlayNextSong);
    r.addEventListener("touchend", (o) => {
      o.preventDefault();
      this.debouncedPlayNextSong();
    });
    document.addEventListener("visibilitychange", this.#onVisibility.bind(this));
    this.#setTicker();
  }

  /** bundle `hC` */
  #onVisibility() {
    document.visibilityState === "hidden"
      ? ((this.#wasPlaying = this.#audio && !this.#audio.paused),
        this.#audioContext &&
          this.#audioContext.suspend().catch((e) => {
            console.error("Error suspending audio context:", e);
          }))
      : this.#audioContext &&
        this.#audioContext
          .resume()
          .then(() => {
            this.#wasPlaying &&
              this.#audio &&
              this.#audio.paused &&
              this.#audio.play().catch((e) => {
                console.error("Error resuming audio playback:", e);
              });
          })
          .catch((e) => {
            console.error("Error resuming audio context:", e);
          });
  }

  /** bundle `Rs` — set the ticker text (default: "N. title"), re-show after 500ms unless reduce-motion */
  #setTicker(e?) {
    this.#tickerText = e !== void 0 ? e : `${this.#currentSongIndex + 1}. ${this.#songs[this.#currentSongIndex].title}`;
    clearTimeout(this.#tickerTimer);
    this.#tickerTimer = null;
    if (document.documentElement.classList.contains("reduce-motion")) {
      this.#showTicker();
      return;
    }
    document.querySelectorAll(".ticker__item").forEach((t) => {
      t.classList.remove("active");
    });
    this.#tickerTimer = setTimeout(() => this.#showTicker(), 500);
  }

  /** bundle `xd` */
  #showTicker() {
    clearTimeout(this.#tickerTimer);
    this.#tickerTimer = null;
    this.#tickerText !== null &&
      document.querySelectorAll(".ticker__item").forEach((e) => {
        e.textContent = this.#tickerText;
        e.classList.add("active");
        const t = e.closest(".ticker");
        t && (e.style.animationDuration = `${((t.clientWidth + e.offsetWidth) / TICKER_SPEED).toFixed(2)}s`);
      });
  }

  /** bundle `dC` — "play your own song" */
  #onUpload(e) {
    const t = e.target.files[0];
    if (!t) return;
    if (t.type !== "audio/mpeg") {
      alert("Please upload a valid MP3 file.");
      return;
    }
    const n = URL.createObjectURL(t);
    this.#audio && !this.#audio.paused && this.#audio.pause();
    this.#audio || this.setupAudio();
    this.#audio.src = n;
    this.#audio
      .play()
      .then(() => {
        this.#setTickerText(t.name);
        AwkCursor.getInstance().switchCursorStyle("pause");
        this.#isAudioPlaying = true;
      })
      .catch((i) => {
        console.error("Error playing uploaded file:", i);
        alert("Error playing the uploaded file. Please try again.");
      });
  }

  /** bundle `fC` */
  #setTickerText(e) {
    this.#tickerText = `Your song: ${e}`;
    this.#showTicker();
  }

  /** bundle `fy` */
  #toggleMicrophone() {
    this.#microphoneActive ? this.#stopMicrophone() : this.#startMicrophone();
  }

  /** bundle `py` — make sure there is a running AudioContext + analyser */
  #ensureContext() {
    this.#audioContext ||
      ((this.#audioContext = new (window.AudioContext || window.webkitAudioContext)()),
      (this.#analyser = this.#audioContext.createAnalyser()),
      (this.#analyser.fftSize = 256),
      (this.#dataArray = new Uint8Array(this.#analyser.frequencyBinCount)));
    this.#audioContext.state !== "running" && this.#audioContext.resume().catch(() => {});
  }

  /** bundle `pC` */
  #startMicrophone() {
    this.#ensureContext();
    if (!navigator.mediaDevices?.getUserMedia) {
      this.#setTicker("No microphone available");
      clearTimeout(this.#micTimer);
      this.#micTimer = setTimeout(() => {
        this.#microphoneActive || this.#setTicker();
      }, 3500);
      return;
    }
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((t) => {
        this.#micStream = t;
        this.#microphoneActive = true;
        this.#syncMicButton();
        this.#connectMicrophone(t);
      })
      .catch((t) => {
        console.warn("Microphone unavailable:", t);
        this.#microphoneActive = false;
        this.#syncMicButton();
        this.#setTicker(t?.name === "NotAllowedError" ? "Microphone access was not allowed" : "No microphone available");
        clearTimeout(this.#micTimer);
        this.#micTimer = setTimeout(() => {
          this.#microphoneActive || this.#setTicker();
        }, 3500);
      });
  }

  /** bundle `mC` */
  #stopMicrophone() {
    if (this.#micStream) {
      this.#micStream.getTracks().forEach((n) => n.stop());
      this.#micStream = null;
    }
    this.#micSource?.disconnect();
    this.#micSource = null;
    const e = this.#microphoneActive;
    this.#microphoneActive = false;
    this.#syncMicButton();
    e && this.#setTicker();
  }

  /** bundle `$m` */
  #syncMicButton() {
    const e = document.getElementById("microphoneButton");
    if (!e) return;
    const t = this.#microphoneActive,
      n = t ? "Stop using your microphone" : "Use your microphone";
    e.setAttribute("aria-pressed", String(t));
    e.setAttribute("aria-label", n);
    e.setAttribute("data-tooltip-title", n);
    t && this.#setTicker("Listening to your microphone");
  }

  /** bundle `gC` */
  #connectMicrophone(e) {
    this.#ensureContext();
    this.#micSource?.disconnect();
    this.#micSource = this.#audioContext.createMediaStreamSource(e);
    this.#micSource.connect(this.#analyser);
    this.updateAudioData();
  }

  /** bundle `my` */
  #preservePitch(e, t) {
    e.preservesPitch = t;
    e.mozPreservesPitch = t;
    e.webkitPreservesPitch = t;
  }

  /** bundle `gy` */
  #tweenRate(e, t, n, i, r?) {
    this.#rateTween?.kill();
    const o = { rate: e.playbackRate };
    this.#rateTween = gsap.to(o, {
      rate: t,
      duration: n,
      ease: i,
      onUpdate: () => {
        e.playbackRate = o.rate;
      },
      onComplete: () => {
        e.playbackRate = t;
        r?.();
      },
    });
  }
}

window.toggleAudio = () => AwkAudioPlayer.getInstance().toggleAudio();
