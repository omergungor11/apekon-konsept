/**
 * core/page — bundle L48442–48567 (the tail of utils/awkAnimations.js).
 * `initPage` (bundle `pL`) starts every per-page behaviour for the page now in the document; it runs once at
 * boot and again each time a page enters. `updateFrame` (bundle `Zw`) is the part of the scroll handler that
 * lives outside WebGL: the frame's inset, the hero copy drifting away, the player's motion.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { gsap } from "@/runtime/core/lib";
import { qsaCached } from "@/runtime/core/dom";
import {
  TEXT_HIDDEN,
  TEXT_SHOWN,
  TEXT_STAGGER,
  FRAME_SCROLL_SCREENS,
  initReveals,
  initParallax,
} from "@/runtime/sections/reveal";
import { initProductStack, initFocusStops, updateProductStack } from "@/runtime/sections/productStack";
import { initIndustries } from "@/runtime/sections/industries";
import { initAboutFounder } from "@/runtime/sections/aboutFounder";
import { initServices, createLineSwap } from "@/runtime/sections/services";
import { initSurfaceLayers } from "@/runtime/gl/surfaceShader";
import { initBendCopies } from "@/runtime/gl/bendCopy";
import { initVisuals } from "@/runtime/visuals/productVisuals";
import { initFounderPortrait } from "@/runtime/visuals/founderPortrait";
import { initChromeText } from "@/runtime/visuals/chromeText";
import { setFooterYear } from "@/runtime/chrome/footerEmail";

const REVEAL_TEXT = '[data-reveal="text"] > *'; // t6
const showText = (el: Element, delay = 0) => gsap.to(el, { ...TEXT_SHOWN, delay, overwrite: true }); // dL
const hideText = (el: Element) => {
  gsap.killTweensOf(el);
  gsap.set(el, TEXT_HIDDEN);
}; // n6

/** bundle `dT` */
const textObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const el = entry.target as any;
      if (entry.isIntersecting && entry.intersectionRatio >= 0.15) {
        if (!el._awkShown) {
          el._awkShown = true;
          showText(el);
        }
      } else if (entry.boundingClientRect.top > window.innerHeight || entry.boundingClientRect.bottom < 0) {
        el._awkShown = false;
        hideText(el);
      }
    });
  },
  { threshold: [0, 0.15] },
);

const HERO_DRIFT = 0.5; // i6
const narrow = window.matchMedia("(max-width: 899px)"); // s6
let resizeBound = false; // fT
let lastInset: string | null = null; // pT

/** bundle `r6` */
function bindResize() {
  if (resizeBound) return;
  resizeBound = true;
  window.addEventListener("resize", () => updateFrame(), { passive: true });
}

let lastProgress = 0; // mT
let playerEl: Element | null = null; // gT
let playerSwap: any = null; // nd
const MUSIC_STOP_MS = 400; // o6
let musicPlaying = false; // x0
let playerInView = false; // Yy
let musicTimer = 0; // vT

/** bundle `_T` */
const syncPlayer = () => {
  const controls = document.querySelector(".player__controls-wrapper");
  if (controls) setPlayerMotion(controls, playerInView && musicPlaying);
};

document.addEventListener("awk:music", (event: any) => {
  clearTimeout(musicTimer);
  if (event.detail.playing) {
    musicPlaying = true;
    syncPlayer();
  } else
    musicTimer = window.setTimeout(() => {
      musicPlaying = false;
      syncPlayer();
    }, MUSIC_STOP_MS);
});

/** bundle `fL` */
function setPlayerMotion(controls: Element, on: boolean) {
  const player = controls.closest(".player");
  if (!player) return;
  if (player !== playerEl) {
    playerSwap?.destroy();
    playerEl = player;
    playerSwap = createLineSwap(player, player.querySelectorAll(".player__motion"));
  }
  playerSwap.update(on, on);
}

/**
 * bundle `Zw` — `scene` is passed by the WebGL scroll handler and unused here; `progress` is the page's
 * scroll progress as the scene measures it (kept between calls).
 */
export function updateFrame(_scene?: unknown, progress?: number) {
  if (progress === undefined) progress = lastProgress;
  else lastProgress = progress;
  bindResize();
  const t = Math.min(1, window.scrollY / (window.innerHeight * FRAME_SCROLL_SCREENS));
  const root = getComputedStyle(document.documentElement);
  const start = parseFloat(root.getPropertyValue("--frame-inset-start")) || 40;
  const end = parseFloat(root.getPropertyValue("--frame-inset-end")) || 20;
  const inset = `${(window.innerWidth > 1440 ? start - (start - end) * t : end).toFixed(2)}px`;
  if (inset !== lastInset) {
    lastInset = inset;
    document.documentElement.style.setProperty("--frame-inset", inset);
  }
  const logo = document.querySelector<HTMLElement>(".header__logo-img");
  if (logo) logo.style.height = "2.55rem";
  const controls = document.querySelector(".player__controls-wrapper");
  if (controls) {
    const onHero = (qsaCached('[data-barba="container"]').at(-1) || document).querySelector("[data-orb]") ? 1 - t : 0;
    const atEnd = Math.min(1, Math.max(0, (progress - 0.45) / 0.4));
    playerInView = onHero > 0.5 || atEnd > 0.5;
    setPlayerMotion(controls, playerInView && musicPlaying);
  }
  const heroContent = document.querySelector<HTMLElement>("[data-orb].hero--statement .hero__content");
  if (heroContent) {
    const drift =
      narrow.matches && !document.documentElement.classList.contains("reduce-motion")
        ? Math.min(window.scrollY, window.innerHeight * 1.5) * HERO_DRIFT
        : 0;
    heroContent.style.translate = drift ? `0 ${drift.toFixed(1)}px` : "";
  }
  updateProductStack();
  const title = document.querySelector<HTMLElement>("[data-orb] .hero__title");
  if (title) {
    title.style.opacity = String(1 - t);
    title.style.filter = `blur(${5 * t}px)`;
    title.style.transform = `translateX(${-5 * t}vw)`;
  }
  const location = document.querySelector<HTMLElement>("[data-orb] .hero__location");
  if (location) {
    location.style.opacity = String(1 - t);
    location.style.filter = `blur(${5 * t}px)`;
    const shift = window.innerWidth < 1024 ? -5 * t : 5 * t;
    location.style.transform = `translateX(${shift}vw)`;
  }
}

/** bundle `pL` */
export function initPage({ entering = false }: { entering?: boolean } = {}) {
  textObserver.disconnect();
  initReveals();
  initParallax();
  initProductStack();
  initSurfaceLayers();
  initFocusStops();
  initIndustries();
  initAboutFounder();
  initServices();
  initVisuals();
  initBendCopies();
  initFounderPortrait();
  initChromeText();
  setFooterYear();
  if (document.documentElement.classList.contains("reduce-motion")) return;
  const vh = window.innerHeight;
  const items = [...document.querySelectorAll<HTMLElement>(REVEAL_TEXT)]
    .filter((el) => !el.closest("header"))
    .map((el) => {
      const rect = el.getBoundingClientRect();
      const onScreen = rect.top < vh && rect.bottom > 0;
      const hidden = onScreen ? entering && !el.matches("h1") : true;
      gsap.killTweensOf(el);
      gsap.set(el, { ...(hidden ? TEXT_HIDDEN : { opacity: 1, y: 0 }), transition: "none" });
      (el as any)._awkShown = !hidden;
      return { element: el, onScreen, hidden };
    });
  let shown = 0;
  items.forEach(({ element, onScreen, hidden }) => {
    if (onScreen) {
      if (hidden) {
        (element as any)._awkShown = true;
        showText(element, 0.45 + Math.min(shown++, 8) * TEXT_STAGGER);
      }
    } else textObserver.observe(element);
  });
}
