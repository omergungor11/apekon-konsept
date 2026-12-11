// @ts-nocheck
/**
 * intro/intro — the intro timeline after the loader (hX)
 * Unit: loader-intro · Port of reference/assets/script.pretty.js L53584–53636.
 *
 * The loader's emblem flies to the page emblem while the black screen clears, then the header logo, nav items,
 * actions and frame labels arrive staggered, the wordmark plays, the orb grows and the hero copy arrives.
 * `html.intro-pending` (set when the runtime starts) keeps that chrome hidden until then (07-surfaces-menu.css).
 */
import { gsap } from "@/runtime/core/lib";
import { EASE_OUT, EASE_IN_OUT } from "@/runtime/core/ease";
import { AwkWordmark } from "@/runtime/chrome/wordmark";
import { jumpToTarget } from "@/runtime/scroll/navigation";
import { getOrb, restartBackgroundReveal, ORB_ARRIVE_DELAY, growOrb } from "@/runtime/gl/scene";
import { playHeroArrive } from "@/runtime/sections/reveal";

/** bundle `g1` */
const root = document.documentElement;

/** bundle `uX` (L53585) — used by: boot */
export function markIntroPending() {
  root.classList.add("intro-pending");
}

/** bundle `Lb` */
export function clearIntroPending() {
  root.classList.remove("intro-pending");
}

/** bundle `hX` (L53591) — used by: intro/loader */
export function playIntro(loadingScreen?: HTMLElement | null): Promise<unknown> {
  const reduced = root.classList.contains("reduce-motion"),
    logo = loadingScreen?.querySelector(".loading-screen__logo-container"),
    marks = document.querySelector(".page-emblem__marks"),
    removeScreen = () => loadingScreen?.parentNode?.removeChild(loadingScreen);
  if (location.hash.length > 1) jumpToTarget(location.hash);
  restartBackgroundReveal();
  AwkWordmark.getInstance().play();
  if (reduced) {
    removeScreen();
    clearIntroPending();
    return Promise.resolve();
  }
  const navItems = document.querySelectorAll(".header__nav-item, .header__actions > *"),
    frameItems = document.querySelectorAll(".frame__section, .player, .page-tools"),
    orb = document.querySelector("[data-orb]") ? getOrb() : null,
    tl = gsap.timeline({
      onComplete: () => {
        gsap.set([marks, ".header__logo", navItems, frameItems].filter(Boolean), { clearProps: "opacity,transform" });
        removeScreen();
        clearIntroPending();
      },
    });
  if (loadingScreen) {
    loadingScreen.style.transition = "none";
    tl.to(loadingScreen, { backgroundColor: "rgba(0,0,0,0)", duration: 0.45, ease: EASE_OUT }, 0.05);
  }
  if (logo && marks) {
    const from = logo.getBoundingClientRect(),
      to = marks.getBoundingClientRect(),
      scale = to.width / from.width;
    tl.to(
      logo,
      {
        x: to.left + to.width / 2 - (from.left + from.width / 2),
        y: to.top + to.height / 2 - (from.top + from.height / 2),
        scale,
        duration: 1,
        ease: EASE_IN_OUT,
      },
      0,
    );
    tl.set(marks, { opacity: 1 }, 1);
    tl.set(logo, { opacity: 0 }, 1);
  } else if (loadingScreen) {
    tl.to(loadingScreen, { opacity: 0, duration: 0.5 }, 0);
    if (marks) tl.fromTo(marks, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.8);
  }
  if (orb) {
    tl.set(orb.scale, { x: 0, y: 0, z: 0 }, 0);
    tl.call(() => growOrb(1.3), null, 0.35 + ORB_ARRIVE_DELAY);
  }
  tl.add(playHeroArrive(), 0.45);
  tl.fromTo(".header__logo", { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.8, ease: EASE_OUT }, 0.7);
  if (navItems.length)
    tl.fromTo(navItems, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.7, ease: EASE_OUT, stagger: 0.06 }, 0.78);
  if (frameItems.length)
    tl.fromTo(frameItems, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.7, ease: EASE_OUT, stagger: 0.08 }, 1);
  tl.call(clearIntroPending, null, 1.4);
  tl.to({}, { duration: 0.01 }, 2.1);
  return tl.then();
}
