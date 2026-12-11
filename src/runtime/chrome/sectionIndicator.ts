/**
 * chrome/sectionIndicator — awkSectionIndicator.js: frame__section label/number, page-emblem founder state
 * Unit: header-frame · Port of reference/assets/script.pretty.js L50705–50778.
 */
/* eslint-disable */
// @ts-nocheck
import { createLineSwap } from "@/runtime/sections/services";

let container: any = null; // bundle `Tr`
let sections: any[] = []; // bundle `Zy`
let frame = 0; // bundle `Qy`
let listening = false; // bundle `MT`
let swapHost: any = null; // bundle `ET`
let swap: any = null; // bundle `rd`

/** bundle `TT` */
function setText(host, numberEl, labelEl, number, label, immediate) {
  if (host !== swapHost) {
    swap?.destroy();
    swapHost = host;
    swap = createLineSwap(host, [numberEl, labelEl]);
  }
  swap.update(
    JSON.stringify([number, label]),
    !!label,
    () => {
      numberEl.textContent = number;
      numberEl.hidden = !number;
      labelEl.textContent = label;
    },
    immediate,
  );
}

/** bundle `yb` */
function mark(el, label, number = "") {
  el.dataset.frameSectionLabel = label;
  el.dataset.frameSectionNumber = number;
}

/** bundle `ex` */
function update(immediate = false) {
  frame = 0;
  const host = document.querySelector(".frame__section");
  const numberEl = host?.querySelector(".frame__section-number");
  const labelEl = host?.querySelector(".frame__section-label");
  if (!host || !numberEl || !labelEl) return;
  let current = null;
  if (container?.isConnected) {
    const mid = window.innerHeight * 0.5;
    for (const section of sections) if (section.isConnected) {
      current ??= section;
      if (section.getBoundingClientRect().top <= mid) current = section;
    }
  }
  document.querySelector(".page-emblem")?.classList.toggle("is-founder", !!current?.closest('[data-emblem="founder"]'));
  if (!current?.dataset.frameSectionLabel) {
    setText(host, numberEl, labelEl, "", "", immediate);
    return;
  }
  setText(host, numberEl, labelEl, current.dataset.frameSectionNumber || "", current.dataset.frameSectionLabel, immediate);
}

/** bundle `AT` */
function schedule() {
  frame ||= window.requestAnimationFrame(() => update());
}

/** bundle `tx` (L50746) */
export function initSectionIndicator(root: any = document) {
  container = root.matches?.('[data-barba="container"]') ? root : root.querySelector('[data-barba="container"]');
  sections = [];
  if (!container || !document.querySelector(".frame__section")) {
    update(true);
    return;
  }
  container.querySelectorAll(".section-label").forEach((label) => {
    const section = label.closest("section");
    if (!section || !container.contains(section)) return;
    const number = label.querySelector("span")?.textContent.trim() || "";
    const clone = label.cloneNode(true);
    clone.querySelector("span")?.remove();
    mark(section, clone.textContent.trim(), number);
    label.remove();
  });
  container.querySelectorAll("[data-section-label]").forEach((el) => {
    if (!el.dataset.frameSectionLabel) mark(el, el.dataset.sectionLabel);
  });
  if (!container.querySelector("[data-frame-section-label]")) {
    const h1 = container.querySelector("h1");
    if (h1) mark(h1.closest("section") || h1.parentElement, h1.textContent.trim());
  }
  sections = [...container.querySelectorAll("section, footer, [data-frame-section-label]")].filter(
    (el) => el.dataset.frameSectionLabel || !el.parentElement.closest("section, footer"),
  );
  if (!listening) {
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    listening = true;
  }
  update(true);
}
