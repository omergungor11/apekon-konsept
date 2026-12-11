/**
 * chrome/headerNav — header nav compact/fold/menu-mode
 * Unit: header-frame · Port of reference/assets/script.pretty.js L56246–56357.
 */
/* eslint-disable */
// @ts-nocheck
import { LETTER_ROLL_MS, LETTER_ROLL_STAGGER_MS, splitLetterRoll } from "@/runtime/chrome/letterRoll";

const MENU_MODE_QUERY = "(max-width: 1023px)"; // bundle `n7`
const COMPACT_SELECTOR = "[data-nav-compact]"; // bundle `i7`
const FOLD_STEP_MS = 70; // bundle `s7`
const COLLAPSE_HOLD_MS = 350; // bundle `r7`
const HOT_ZONE_PX = 24; // bundle `Dm`
/** bundle `kb` */
const rollMs = (el) => LETTER_ROLL_MS + Math.max(0, el.querySelectorAll(".letter-roll__char").length - 1) * LETTER_ROLL_STAGGER_MS;

/** bundle `o7` (L56252) */
export function initHeaderNav() {
  const html = document.documentElement;
  const header = document.querySelector(".header");
  const list = header?.querySelector(".header__nav-list");
  const toggle = header?.querySelector(".header__menu-toggle");
  const menuText = toggle?.querySelector(".header__menu-text");
  if (!list || !menuText) return;
  const links = [...list.querySelectorAll(".header__nav-link")];
  const mq = window.matchMedia(MENU_MODE_QUERY);
  splitLetterRoll(menuText);
  let overCompact = false; // `a`
  let revealed = false; // `l`
  let hideTimer = 0; // `c`
  let foldTimer = 0; // `u`

  /** `h` */
  const setCollapsed = (collapsed, animate) => {
    if (html.classList.contains("nav-collapsed") === collapsed) return;
    links.forEach((link) => link.classList.remove("is-rolling"));
    if (!animate || html.classList.contains("reduce-motion")) {
      [...links, menuText].forEach((el) => el.style.setProperty("--d", "0ms"));
      header.classList.add("is-folding");
      html.classList.toggle("nav-collapsed", collapsed);
      clearTimeout(foldTimer);
      foldTimer = setTimeout(() => header.classList.remove("is-folding"), rollMs(menuText) + 50);
      return;
    }
    let longest = 0;
    links.forEach((link, i) => {
      const delay = (collapsed ? links.length - 1 - i : i) * FOLD_STEP_MS;
      link.style.setProperty("--d", `${delay}ms`);
      longest = Math.max(longest, delay + rollMs(link));
    });
    const menuDelay = collapsed ? Math.max(0, longest - LETTER_ROLL_MS) : 0;
    menuText.style.setProperty("--d", `${Math.round(menuDelay)}ms`);
    header.classList.add("is-folding");
    html.classList.toggle("nav-collapsed", collapsed);
    clearTimeout(foldTimer);
    foldTimer = setTimeout(() => header.classList.remove("is-folding"), Math.max(longest, menuDelay + rollMs(menuText)) + 50);
  };

  /** `d` */
  const sync = (animate = true) => {
    if (mq.matches) {
      html.classList.add("menu-mode");
      html.classList.remove("nav-collapsed");
      return;
    }
    html.classList.remove("menu-mode");
    const bottom = list.getBoundingClientRect().bottom;
    overCompact = [...document.querySelectorAll(COMPACT_SELECTOR)].some((el) => {
      const r = el.getBoundingClientRect();
      return r.height > 0 && r.top < bottom && r.bottom > 0;
    });
    setCollapsed(overCompact && !revealed, animate);
  };
  /** `f` */
  const reveal = () => {
    clearTimeout(hideTimer);
    if (!revealed) {
      revealed = true;
      sync();
    }
  };
  /** `p` */
  const scheduleHide = () => {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      revealed = false;
      sync();
    }, COLLAPSE_HOLD_MS);
  };
  /** `m` */
  const inside = (rect, x, y) =>
    x >= rect.left - HOT_ZONE_PX && x <= rect.right + HOT_ZONE_PX && y >= rect.top - HOT_ZONE_PX && y <= rect.bottom + HOT_ZONE_PX;
  /** `g` */
  const focusVisible = (el) => {
    try {
      return el.matches(":focus-visible");
    } catch {
      return true;
    }
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      if (mq.matches || event.pointerType === "touch") return;
      if (overCompact && (inside(toggle.getBoundingClientRect(), event.clientX, event.clientY) || (revealed && inside(list.getBoundingClientRect(), event.clientX, event.clientY)))) reveal();
      else if (revealed && !(header.contains(document.activeElement) && focusVisible(document.activeElement))) scheduleHide();
    },
    { passive: true },
  );
  toggle.addEventListener("click", () => {
    if (!mq.matches) reveal();
  });
  document.addEventListener("pointerdown", (event) => {
    if (revealed && !mq.matches && !toggle.contains(event.target) && !list.contains(event.target)) {
      revealed = false;
      sync();
    }
  });
  header.addEventListener("focusin", (event) => {
    if (!mq.matches && (toggle.contains(event.target) || list.contains(event.target)) && focusVisible(event.target)) reveal();
  });
  header.addEventListener("focusout", (event) => {
    if (!header.contains(event.relatedTarget)) scheduleHide();
  });

  const nav = list.closest("nav");
  /** `_` */
  const syncAria = () => {
    const menuMode = html.classList.contains("menu-mode");
    const expanded = menuMode ? !!nav?.classList.contains("header__nav--active") : !html.classList.contains("nav-collapsed");
    if (toggle.getAttribute("aria-expanded") !== String(expanded)) toggle.setAttribute("aria-expanded", String(expanded));
    if (menuMode) {
      toggle.removeAttribute("tabindex");
      toggle.removeAttribute("aria-hidden");
    } else if (toggle.getAttribute("aria-hidden") !== "true") {
      toggle.setAttribute("tabindex", "-1");
      toggle.setAttribute("aria-hidden", "true");
    }
  };
  const observer = new MutationObserver(syncAria);
  observer.observe(html, { attributes: true, attributeFilter: ["class"] });
  if (nav) observer.observe(nav, { attributes: true, attributeFilter: ["class"] });
  sync(false);
  syncAria();
  window.addEventListener("scroll", () => sync(), { passive: true });
  window.addEventListener("resize", () => sync(), { passive: true });
  mq.addEventListener("change", () => sync(false));
}
