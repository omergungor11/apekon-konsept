/**
 * chrome/footerEmail — copy email, footer year
 * Unit: header-frame · Port of reference/assets/script.pretty.js L48113–48159.
 */
/* eslint-disable */
// @ts-nocheck
import { AwkCursor } from "@/runtime/chrome/cursor";

const COPIED_MS = 2600; // bundle `cT`
const COPY_LABEL = "Copy email address"; // bundle `BV`
const COPIED_FOLLOW = "Talk soon."; // bundle `zV`
const EMAIL_SELECTOR = ".footer__email, [data-copy-email]"; // bundle `HV`
let wired = false; // bundle `uT`

/** bundle `GV` */
async function copyEmail(el) {
  const email = el.dataset.email || (el.getAttribute("href") || "").replace(/^mailto:/, "");
  const copied = el.closest(".footer__contact")?.querySelector(".footer__copied");
  const cursor = AwkCursor.getInstance();
  el._awkLabel ??= el.getAttribute("data-tooltip-title") || COPY_LABEL;
  const setTip = (text) => {
    el.setAttribute("data-tooltip-title", text);
    if (el.matches(":hover")) cursor.setTooltipText(text);
  };
  try {
    await navigator.clipboard.writeText(email);
  } catch {
    window.location.href = `mailto:${email}`;
    return;
  }
  el.classList.add("is-copied");
  setTip("Email copied");
  if (copied) copied.textContent = "Email copied";
  clearTimeout(el._awkFollow);
  clearTimeout(el._awkReset);
  el._awkFollow = setTimeout(() => {
    setTip(COPIED_FOLLOW);
    document.dispatchEvent(new CustomEvent("awk:insight", { detail: { surprise: "email" } }));
  }, COPIED_MS / 2);
  el._awkReset = setTimeout(() => {
    el.classList.remove("is-copied");
    setTip(el._awkLabel);
    if (copied) copied.textContent = "";
  }, COPIED_MS);
}

/** bundle `aL` (L48145) */
export function setFooterYear(root: ParentNode = document) {
  const year = String(new Date().getFullYear());
  root.querySelectorAll(".footer__year").forEach((el) => {
    el.textContent = year;
  });
}

/** bundle `VV` (L48151) */
export function initCopyEmail() {
  setFooterYear();
  if (!wired) {
    wired = true;
    document.addEventListener("click", (event) => {
      const el = (event.target as Element).closest(EMAIL_SELECTOR);
      if (el) {
        if (el.matches('a[href^="mailto:"]')) event.preventDefault();
        copyEmail(el);
      }
    });
  }
}
