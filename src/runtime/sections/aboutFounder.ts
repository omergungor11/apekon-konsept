// @ts-nocheck
/* eslint-disable */
/**
 * sections/aboutFounder — about pin / founder stage scroll progress, founder name split, scroll-word
 * Unit: sections · Port of reference/assets/script.pretty.js L45552–45674.
 */
import { qsaCached } from "@/runtime/core/dom";
import { scrollShiftOf, scrollShiftAt } from "@/runtime/core/scroll";
import { setAutoscrollStopAt, setAutoscrollStopAtRaw } from "@/runtime/scroll/autoscroll";
import { isReducedMotion as cn, clamp01 as Ds, splitMaskWords as Lf, readWholeText as $P, hiddenText as YP, kG, DG, OG, zG, HG, VG } from "@/runtime/sections/reveal";

let HE = !1,
  Df = 0;
function x9(s) {
  if (s._awkWords) return s._awkWords;
  const e = document.createTreeWalker(s, NodeFilter.SHOW_TEXT),
    t = [];
  for (; e.nextNode(); ) t.push(e.currentNode);
  const n = $P(s);
  for (const i of t) {
    const r = document.createDocumentFragment();
    for (const o of i.textContent.split(/(\s+)/)) {
      if (!o) continue;
      if (/^\s+$/.test(o)) {
        r.appendChild(YP(o));
        continue;
      }
      const a = document.createElement("span");
      ((a.className = "scroll-word"), a.setAttribute("aria-hidden", "true"), (a.textContent = o), r.appendChild(a));
    }
    i.replaceWith(r);
  }
  return (s.append(n), (s._awkWords = [...s.querySelectorAll(".scroll-word")]), s._awkWords);
}
const GE = (s, e) => (s / HG) * e;
function QP() {
  Df = 0;
  const s = window.innerHeight,
    e = cn();
  (qsaCached(".founder__stage").forEach((t) => {
    const n = t.querySelector(".founder__pin"),
      i = t.querySelector(".founder__name");
    let r, o;
    if (e) r = o = 1;
    else if (getComputedStyle(n).position === "sticky") {
      const a = t.getBoundingClientRect(),
        l = s * VG;
      ((r = o = Ds((l - a.top) / Math.max(1, a.height - s + l))), setAutoscrollStopAt(t, window.scrollY + a.top + a.height - s));
    } else {
      const a = t.querySelector(".founder__portrait").getBoundingClientRect(),
        l = a.top + a.height / 2,
        c = getComputedStyle(t),
        u = parseFloat(c.getPropertyValue("--reveal-from")) || 1.05,
        h = parseFloat(c.getPropertyValue("--reveal-to")) || 0.4;
      r = Ds((s * u - l) / (s * Math.max(0.1, u - h)));
      const d = i == null ? void 0 : i.getBoundingClientRect();
      o = d ? Ds((s * 0.85 - d.top) / (s * 0.4)) * 0.5 : r;
    }
    (t.style.setProperty("--p", r.toFixed(4)), i == null || i.style.setProperty("--np", o.toFixed(4)));
  }),
    qsaCached(".founder__statement, .about__copy > p").forEach((t) => {
      var g;
      const n = x9(t),
        i = t.getBoundingClientRect(),
        r = t.closest(".home-about"),
        o = r == null ? void 0 : r.querySelector(".about__pin");
      let a = null;
      const l = r != null && r.hasAttribute("data-orb-reveal") ? 0 : s * 0.25;
      if (o && getComputedStyle(o).position === "sticky") {
        const v = parseFloat(getComputedStyle(r).paddingBottom) || 0,
          _ = `${Math.ceil(o.offsetHeight + Math.max(0, GE(n.length, s) - l) + v)}px`;
        r.style.minHeight !== _ && (r.style.minHeight = _);
        const x = r.getBoundingClientRect(),
          b = Math.max(1, x.height - o.offsetHeight - v);
        a = { top: x.top, range: Math.min(GE(n.length, s), l + b) };
      }
      const c = a ? null : t.closest("[data-orb-reveal]"),
        u = s * 0.4 + i.height,
        h = c ? i.top - c.getBoundingClientRect().top : s * 0.85,
        d = i.top - scrollShiftOf(t);
      if (
        (setAutoscrollStopAt(
          t,
          a
            ? window.scrollY + a.top - (l - a.range)
            : c
              ? window.scrollY + i.top - (h - u)
              : window.scrollY + i.top - (s * 0.45 - i.height),
        ),
        !a && (g = t.parentElement) != null && g.hasAttribute("data-autoscroll-stop"))
      ) {
        const v = window.scrollY + i.top - scrollShiftOf(t),
          _ = scrollShiftAt(t),
          x = (T) => v - T + _(T);
        let b = v - s * 0.85,
          S = b + s * 2;
        for (let T = 0; T < 24; T++) {
          const E = (b + S) / 2;
          x(E) > s * 0.85 ? (b = E) : (S = E);
        }
        setAutoscrollStopAtRaw(t.parentElement, S);
      }
      if (!e && (i.bottom < -s || i.top > s * 2)) return;
      let f = e ? 1 : Ds((h - (c ? d : i.top)) / u);
      !e && a && (f = Ds((l - a.top) / a.range));
      const p = 4,
        m = f * (n.length + p);
      n.forEach((v, _) => {
        v.style.setProperty("--lit", Ds((m - _) / p).toFixed(3));
      });
    }));
}
function w9() {
  document.querySelectorAll(".founder__name:not([data-split])").forEach((s) => {
    ((s.dataset.split = "true"),
      s.setAttribute("aria-label", s.textContent.replace(/\s+/g, " ").trim()),
      s.querySelectorAll(".founder__first, .founder__last").forEach((e) => {
        const t = [...e.textContent.trim()];
        ((e.textContent = ""),
          e.setAttribute("aria-hidden", "true"),
          t.forEach((n, i) => {
            const r = document.createElement("span");
            ((r.className = "founder__char"), r.style.setProperty("--i", i), (r.textContent = n), e.appendChild(r));
          }));
      }));
  });
}
function S9() {
  w9();
  const s = () => {
    Df || (Df = requestAnimationFrame(QP));
  };
  (HE || ((HE = !0), window.addEventListener("scroll", s, { passive: !0 }), window.addEventListener("resize", s, { passive: !0 })), s());
}
export { S9 as initAboutFounder };
export const scheduleAboutFounder = () => {
  Df || (Df = requestAnimationFrame(QP));
};
