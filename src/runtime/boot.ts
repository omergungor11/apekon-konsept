/**
 * boot — bundle L56494–56581 (the entry: module top level + `b7`).
 * Starts every global system in the original order. Loaded once, client-side only, by
 * src/components/RuntimeProvider.tsx through a dynamic import — nothing under src/runtime may be imported
 * statically from a React component, because these modules touch window/document at their top level.
 *
 * Not ported on purpose: AwkServiceWorker (`Db`), AwkBrand (`oy`, the author's console signature),
 * AwkScreenshot (`px`, ?screenshot dev tool), Google Tag Manager.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { ScrollTrigger } from "@/runtime/core/lib";
import { onWindowLoad } from "@/runtime/core/dom";
import { isMobileUA, sceneConfig } from "@/runtime/core/config";
import { lenis, initScrollBuffers } from "@/runtime/core/scroll";
import { barba } from "@/runtime/core/router";
import { initPage } from "@/runtime/core/page";
import { AwkAudioPlayer } from "@/runtime/chrome/player";
import { AwkPreloader } from "@/runtime/intro/loader";
import { markIntroPending } from "@/runtime/intro/intro";
import { setSceneConfig, initSceneLoading, initScene, onScroll } from "@/runtime/gl/scene";
import { initSurfaceShaders } from "@/runtime/gl/surfaceShader";
import { AwkAccessibilityWidget } from "@/runtime/chrome/a11y";
import { AwkShortcuts } from "@/runtime/chrome/shortcuts";
import { AwkBackToTop } from "@/runtime/chrome/backToTop";
import { AwkFooterEmblem } from "@/runtime/visuals/footerEmblem";
import { AwkWordmark } from "@/runtime/chrome/wordmark";
import { AwkVolume } from "@/runtime/chrome/volume";
import { AwkClicker } from "@/runtime/chrome/clicker";
import { AwkCursor } from "@/runtime/chrome/cursor";
import { AwkSay } from "@/runtime/chrome/say";
import { AwkInsights } from "@/runtime/chrome/insights";
import { initSectionIndicator } from "@/runtime/chrome/sectionIndicator";
import { initSurfaceContrast, initFollowsLink } from "@/runtime/chrome/surfaceContrast";
import { initTriangleButtons } from "@/runtime/chrome/triangleButton";
import { initLetterRolls } from "@/runtime/chrome/letterRoll";
import { initHeaderNav } from "@/runtime/chrome/headerNav";
import { initCopyEmail } from "@/runtime/chrome/footerEmail";
import { initEventListeners } from "@/runtime/chrome/events";
import { initCookieConsent } from "@/runtime/chrome/cookieConsent";
import { initScrollLoop } from "@/runtime/scroll/loop";
import { stopAutoscroll } from "@/runtime/scroll/autoscroll";
import { createScrollButton } from "@/runtime/scroll/scrollButton";
import { initNavigation, setAfterEnter } from "@/runtime/scroll/navigation";
import { initStatementScenes } from "@/runtime/sections/statement";

// A hot update re-evaluates this module: the runtime is not written to start twice, so reload instead.
if ((window as any).__awkRuntime) window.location.reload();
(window as any).__awkRuntime = true;

// ---- module top level of the original entry (runs as soon as the runtime is loaded) ----
setSceneConfig(sceneConfig, isMobileUA);
const audioPlayer = AwkAudioPlayer.getInstance(); // wr
markIntroPending();
const preloader = AwkPreloader.getInstance().init(); // _x
initSceneLoading(preloader);

// --scrollbar-gutter: the width the scrollbar takes from 100vw (bundle `mg`, `b1`).
const probe = document.createElement("div");
probe.style.cssText = "position:absolute;top:0;left:0;width:100vw;height:0;visibility:hidden;pointer-events:none";
const measureGutter = () => {
  if (!probe.isConnected) document.documentElement.appendChild(probe);
  const gutter = Math.max(0, Math.round(probe.getBoundingClientRect().width - document.documentElement.clientWidth));
  document.documentElement.style.setProperty("--scrollbar-gutter", `${gutter}px`);
};
measureGutter();
new ResizeObserver(measureGutter).observe(document.documentElement);
window.addEventListener("resize", measureGutter);

(window as any).onScroll = onScroll;

const START_WAIT_MS = 100; // v7

/** bundle `b7` */
function start() {
  audioPlayer.init();
  const webgl2 = (() => {
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
      return !!gl;
    } catch {
      return false;
    }
  })();
  if (document.querySelector("canvas.webgl") && webgl2)
    try {
      initScene();
    } catch (error) {
      console.error("3D scene failed to start:", error);
      preloader.hide();
    }
  else if (document.querySelector("canvas.webgl")) {
    document.querySelector<HTMLElement>(".canvas-container")?.style.setProperty("display", "none");
    preloader.hide();
  } else
    onWindowLoad(() => {
      ScrollTrigger.refresh();
      lenis.resize();
    });

  AwkAccessibilityWidget.getInstance().init();
  AwkShortcuts.getInstance().init();
  AwkBackToTop.getInstance().init();
  initScrollLoop();
  initScrollBuffers();
  AwkFooterEmblem.getInstance().init();
  AwkWordmark.getInstance().init();
  initSectionIndicator();
  initSurfaceContrast();
  initSurfaceShaders();
  initFollowsLink();
  initTriangleButtons();
  initLetterRolls();
  initHeaderNav();
  initCopyEmail();
  AwkVolume.getInstance().init();
  initPage();
  initStatementScenes();
  (window as any).awkScrollButton = createScrollButton(isMobileUA, lenis);
  barba.hooks.beforeLeave(() => stopAutoscroll(true));
  AwkClicker.getInstance().init();
  AwkCursor.getInstance().init();
  AwkSay.getInstance().init();
  AwkInsights.getInstance().init();
  initEventListeners();
  initNavigation();
  setAfterEnter(() => {
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    initStatementScenes();
    initLetterRolls();
    initTriangleButtons();
    if (typeof (window as any).onScroll === "function") (window as any).onScroll();
    requestAnimationFrame(() => (lenis as any).emit("scroll"));
  });
  // The original loads /cookie/cookieconsent.js as its own deferred script that waits for window.onload.
  onWindowLoad(() => initCookieConsent());
}

let booted = false;

/** bundle `_7(b7)` on DOMContentLoaded — here: called by RuntimeProvider once the document is hydrated. */
export function boot() {
  if (booted) return;
  booted = true;
  let ran = false;
  const once = () => {
    if (ran) return;
    ran = true;
    start();
  };
  requestAnimationFrame(() => setTimeout(once, 0));
  setTimeout(once, START_WAIT_MS);
}
