/**
 * chrome/letterRoll — data-letter-roll
 * Unit: header-frame · Port of reference/assets/script.pretty.js L53637–53692.
 */
/* eslint-disable */
// @ts-nocheck
/** bundle `Hv` (L53637) */
export const LETTER_ROLL_MS: any = 600;

/** bundle `v1` (L53638) */
export const LETTER_ROLL_STAGGER_MS: any = 35;

/** bundle `xA` */
function roll(el) {
  if (el.classList.contains("is-rolling")) return;
  el.classList.add("is-rolling");
  const chars = el.querySelectorAll(".letter-roll__char").length;
  setTimeout(() => el.classList.remove("is-rolling"), LETTER_ROLL_MS + Math.max(0, chars - 1) * LETTER_ROLL_STAGGER_MS);
}

const span = (className, text) => {
  const el = document.createElement("span");
  el.className = className;
  el.textContent = text;
  return el;
};
const INTERACTIVE = 'a[href], button, input, select, textarea, [role]:not([role="generic"], [role="presentation"], [role="none"])'; // bundle `fX`

/** bundle `oI` (also `pX`) */
function splitLetters(el) {
  if (el.hasAttribute("data-letter-roll-ready")) return;
  const text = el.textContent.trim();
  el.dataset.letterRollReady = "";
  const labelled = el.hasAttribute("aria-label") || el.matches(INTERACTIVE);
  if (!el.hasAttribute("aria-label") && labelled) el.setAttribute("aria-label", text);
  el.classList.add("letter-roll");
  el.textContent = "";
  let index = 0;
  for (const ch of text) {
    if (/\s/.test(ch)) {
      const gap = document.createElement("span");
      gap.setAttribute("aria-hidden", "true");
      gap.textContent = ch;
      el.append(gap);
      continue;
    }
    const char = document.createElement("span");
    char.className = "letter-roll__char";
    char.setAttribute("aria-hidden", "true");
    char.style.setProperty("--i", index++);
    const track = document.createElement("span");
    track.className = "letter-roll__track";
    const line = span("letter-roll__line", ch);
    line.dataset.char = ch;
    track.append(line);
    char.append(track);
    el.append(char);
  }
  if (!labelled) {
    const hidden = document.createElement("span");
    hidden.className = "visually-hidden";
    hidden.textContent = text;
    el.append(hidden);
  }
}

/** bundle `wA` (L53678) */
export function initLetterRolls(root: ParentNode = document) {
  root.querySelectorAll("[data-letter-roll]:not([data-letter-roll-ready])").forEach((el) => {
    splitLetters(el);
    el.addEventListener("pointerenter", (event) => {
      if ((event as PointerEvent).pointerType !== "touch") roll(el);
    });
    el.addEventListener("focus", () => {
      let visible = true;
      try {
        visible = el.matches(":focus-visible");
      } catch {}
      if (visible) roll(el);
    });
  });
}

/** bundle `pX` — split one element into letter-roll characters without wiring hover */
export function splitLetterRoll(el) {
  splitLetters(el);
}
