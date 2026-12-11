/**
 * chrome/events — y7: orb click/drag music, anchor clicks, menu toggle
 * Unit: header-frame · Port of reference/assets/script.pretty.js L56582–56844.
 */
/* eslint-disable */
// @ts-nocheck
import { gsap, ScrollTrigger } from "@/runtime/core/lib";
import { lenis } from "@/runtime/core/scroll";
import { EASE_OUT } from "@/runtime/core/ease";
import { onWindowLoad } from "@/runtime/core/dom";
import { deferUntilRevealed } from "@/runtime/core/tasks";
import { isMobileUA } from "@/runtime/core/config";
import { AwkAudioPlayer } from "@/runtime/chrome/player";
import { AwkCursor } from "@/runtime/chrome/cursor";
import { AwkVolume } from "@/runtime/chrome/volume";
import { shortcutsEnabled } from "@/runtime/chrome/shortcuts";
import { createSheet } from "@/runtime/chrome/sheet";
import {
  onPointerMove,
  onPointerRelease,
  ORB_TOOLTIP_OFF,
  requestDeviceOrientation,
  onResize,
  getRenderer,
  getEnvironment,
  stirBackground,
} from "@/runtime/gl/scene";
import { isSurfaceShaderReady, createSurfaceLayer } from "@/runtime/gl/surfaceShader";
import { landingOffset, focusTarget, holdLanding, cutTo, goToPageTarget } from "@/runtime/scroll/navigation";
import { scrollToTarget } from "@/runtime/scroll/scrollTo";

// module-level drag state of the original entry (bundle `Fm`, `FA`, `Om`, L56500–56502)
let dragging = false; // `Fm`
let dragStartX = 0; // `FA`
let dragged = false; // `Om`

/** bundle `y7` (L56582) */
export function initEventListeners() {
  try {
    const audio = AwkAudioPlayer.getInstance(); // `wr`
    /** `s` — empty footer area */
    const isFooterEmpty = (el) => !!el?.closest?.(".footer") && !el.closest("a, button, input, .footer__row");
    /** `e` — cursor style over the orb / empty footer */
    const updateCursorStyle = (el) => {
      const orb = document.querySelector("[data-orb]");
      const cursor = AwkCursor.getInstance();
      const over = !document.getElementById("loading-screen") && ((!!orb && orb.contains(el)) || isFooterEmpty(el));
      const style = cursor.cursorState.currentStyle;
      if (over) {
        const next = audio.audio && !audio.audio.paused ? "pause" : "play";
        if (style !== next) {
          cursor.switchCursorStyle(next);
          if (!ORB_TOOLTIP_OFF) {
            if (next === "play") cursor.setTooltipText(shortcutsEnabled() ? "Click or press M to play" : "Click to play");
            else cursor.setTooltipText(null);
          }
        }
      } else if (style === "play" || style === "pause") {
        cursor.switchCursorStyle("default");
        cursor.setTooltipText(null);
      }
    };
    window.addEventListener("mousemove", onPointerMove, false);
    window.addEventListener("touchmove", onPointerMove, false);
    window.addEventListener("touchend", onPointerRelease, false);
    window.addEventListener("mouseup", onPointerRelease, false);
    window.addEventListener("resize", onResize);
    document.addEventListener("click", function (event) {
      if (event.defaultPrevented) return;
      const link = event.target.closest("a[href]");
      if (link)
        try {
          const href = link.getAttribute("href");
          if (href.startsWith("#")) return;
          const url = new URL(href, window.location.origin);
          if (url.pathname === window.location.pathname && !url.hash) {
            event.preventDefault();
            if (cutTo(0)) return;
            scrollToTarget({ target: 0, options: { duration: 2, position: "top" }, isMobile: isMobileUA, lenis });
          }
        } catch {}
    });
    const consentButtons = "#cookie-consent-btn-reject-all, #cookie-consent-btn-accept-all, #cookie-consent-btn-accept-some";
    document.addEventListener("click", function (event) {
      const orb = document.querySelector("[data-orb]");
      if (!dragged && orb && event.target === orb) {
        audio.toggleAudio();
        requestDeviceOrientation();
        AwkVolume.getInstance().show();
      } else if (isFooterEmpty(event.target) || (event.target.closest?.(consentButtons) && (!audio.audio || audio.audio.paused))) {
        audio.toggleAudio();
        AwkVolume.getInstance().show();
      }
      dragged = false;
    });
    let lastPointer = null; // `n`
    document.addEventListener("awk:pointer-under", function (event) {
      if (lastPointer) updateCursorStyle(event.detail.target);
    });
    document.addEventListener("mousemove", function (event) {
      lastPointer = { x: event.clientX, y: event.clientY };
      updateCursorStyle(event.target);
    });
    document.addEventListener("pointerdown", (event) => {
      const orb = document.querySelector("[data-orb]");
      if (!event.isPrimary || !orb || !orb.contains(event.target)) return;
      dragging = true;
      dragged = false;
      dragStartX = event.clientX;
    });
    document.addEventListener("pointermove", (event) => {
      if (!dragging || !event.isPrimary) return;
      const dx = event.clientX - dragStartX;
      if (Math.abs(dx) > 50) {
        dragged = true;
        if (dx > 0) audio.debouncedPlayNextSong();
        else audio.debouncedPlayPreviousSong();
        setTimeout(() => AwkVolume.getInstance().syncMuteState(), 600);
        dragging = false;
      }
    });
    const endDrag = () => {
      dragging = false;
    };
    document.addEventListener("pointerup", endDrag);
    document.addEventListener("pointercancel", endDrag);

    const backToTop = document.getElementById("backToTopButton");
    if (backToTop)
      try {
        backToTop.addEventListener("click", () => {
          cutTo(0) || scrollToTarget({ target: 0, options: { duration: 2, position: "top" }, isMobile: isMobileUA, lenis });
        });
        backToTop.addEventListener("touchend", (event) => {
          event.preventDefault();
          !cutTo(0) && scrollToTarget({ target: 0, options: { duration: 2, position: "top" }, isMobile: isMobileUA, lenis });
        });
      } catch (error) {
        console.error("Error setting up back to top button event listeners:", error);
      }

    const toggle = document.querySelector(".header__menu-toggle");
    const nav = document.querySelector(".header__nav");
    const body = document.body;
    if (toggle && nav)
      try {
        /** `c` — toggle the menu */
        const toggleMenu = function () {
          if (!document.documentElement.classList.contains("menu-mode") && !nav.classList.contains("header__nav--active")) return;
          const open = nav.classList.toggle("header__nav--active");
          toggle.classList.toggle("header__menu-toggle--active");
          body.style.overflow = open ? "hidden" : "";
          if (open) lenis?.stop?.();
          else lenis?.start?.();
          if (open) {
            markCurrent();
            const r = toggle.getBoundingClientRect();
            sheet.open({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
          } else sheet.close();
          gsap.to(audio, {
            menuMuffle: open ? 1 : 0,
            duration: open ? sheet.openSeconds : sheet.closeSeconds,
            ease: EASE_OUT,
            overwrite: true,
            onUpdate: () => {
              if (typeof window.onScroll == "function") window.onScroll();
            },
          });
        };
        /** `u` — mark the nav item of the section in view */
        const markCurrent = function () {
          const items = [...nav.querySelectorAll(".header__nav-item")];
          let current = null;
          let best = -Infinity;
          items.forEach((item) => {
            const hash = item.querySelector("a")?.hash;
            const target = hash && document.getElementById(hash.slice(1));
            if (!target) return;
            const r = target.getBoundingClientRect();
            if (r.top <= window.innerHeight * 0.5 && r.bottom > 0 && r.top > best) {
              best = r.top;
              current = item;
            }
          });
          if (!current) {
            const section = document.querySelector('[data-barba="container"][data-nav-section]')?.dataset.navSection;
            if (section) current = items.find((item) => item.querySelector("a")?.hash === `#${section}`) || null;
          }
          items.forEach((item) => item.classList.toggle("is-current", item === current));
        };
        let touchY = 0; // `h`
        let touchX = 0; // `d`
        const SCROLL_GUARD_PX = 10; // `f`
        let touchScrolled = false; // `p`
        let layer; // `m`
        const sheetColor = () => ((layer ??= createSurfaceLayer(nav, "graphite")) && isSurfaceShaderReady() ? layer : "#121212"); // `g`
        const warm = () => {
          if (document.documentElement.classList.contains("menu-mode")) sheetColor();
        }; // `v`
        deferUntilRevealed(warm, { idleWait: 2e3 });
        for (const type of ["pointerdown", "pointerenter", "focus"]) toggle.addEventListener(type, warm, { passive: true });
        const sheet = createSheet(nav, { color: sheetColor, screenGrid: true, openSeconds: 1.2 * 1.5, answer: true }); // `x`
        const clearPressed = () => nav.querySelectorAll(".header__nav-item.is-pressed").forEach((el) => el.classList.remove("is-pressed")); // `b`
        nav.addEventListener("pointerdown", (event) => {
          clearPressed();
          event.target.closest(".header__nav-item")?.classList.add("is-pressed");
        });
        for (const type of ["pointerup", "pointercancel", "pointerleave"]) nav.addEventListener(type, () => setTimeout(clearPressed, 350));
        toggle.addEventListener("click", toggleMenu);
        toggle.addEventListener("touchend", (event) => {
          event.preventDefault();
          toggleMenu();
        });
        const list = document.querySelector(".header__nav-list");
        if (list) {
          list.addEventListener(
            "touchstart",
            (event) => {
              touchY = event.touches[0].clientY;
              touchX = event.touches[0].clientX;
              touchScrolled = false;
            },
            { passive: true },
          );
          list.addEventListener(
            "touchmove",
            (event) => {
              const y = event.touches[0].clientY;
              const x = event.touches[0].clientX;
              const dy = Math.abs(y - touchY);
              const dx = Math.abs(x - touchX);
              if (dy > SCROLL_GUARD_PX && dy > dx) touchScrolled = true;
            },
            { passive: true },
          );
        }
        document.querySelectorAll(".header__nav-link, .header__logo").forEach((el) => {
          el.addEventListener("click", () => {
            if (nav.classList.contains("header__nav--active") && !touchScrolled) toggleMenu();
          });
          el.addEventListener("touchend", () => {
            if (nav.classList.contains("header__nav--active") && !touchScrolled) toggleMenu();
          });
        });
      } catch (error) {
        console.error("Error setting up menu toggle event listeners:", error);
      }

    document.addEventListener(
      "click",
      (event) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target.closest?.('a[href*="#"]');
        if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
        let url;
        try {
          url = new URL(link.getAttribute("href"), window.location.href);
        } catch {
          return;
        }
        if (url.origin !== window.location.origin || url.hash.length < 2) return;
        if (link.classList.contains("skip-link")) {
          event.preventDefault();
          [...document.querySelectorAll('[data-barba="container"]')].pop()?.focus({ preventScroll: true });
          return;
        }
        const id = decodeURIComponent(url.hash.slice(1));
        const selector = `#${CSS.escape(id)}`;
        if (url.pathname !== window.location.pathname) {
          event.preventDefault();
          stirBackground();
          goToPageTarget(url.pathname, selector);
          return;
        }
        if (document.getElementById(id)) {
          event.preventDefault();
          stirBackground();
          !cutTo(selector, { always: link.hasAttribute("data-cut") }) &&
            scrollToTarget({
              target: selector,
              options: {
                offset: landingOffset(selector),
                duration: 2,
                position: "top",
                onComplete: () => {
                  holdLanding(selector);
                  focusTarget(selector);
                },
              },
              isMobile: isMobileUA,
              lenis,
            });
        }
      },
      true,
    );
    onWindowLoad(() => {
      try {
        ScrollTrigger.refresh();
        lenis.resize();
      } catch (error) {
        console.error("Error in load event handler:", error);
      }
    });
    window.addEventListener("beforeunload", () => {
      try {
        lenis.destroy();
        ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
        const renderer = getRenderer();
        if (renderer) renderer.dispose();
        const env = getEnvironment();
        if (env) env.dispose();
      } catch (error) {
        console.error("Error in beforeunload handler:", error);
      }
    });
  } catch (error) {
    console.error("Error in initEventListeners:", error);
  }
}
