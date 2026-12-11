// @ts-nocheck
/* eslint-disable */
/**
 * sections/industries — about-steps (industries) pin + counter
 * Unit: sections · Port of reference/assets/script.pretty.js L45453–45551.
 */
import { qsaCached } from "@/runtime/core/dom";
import { setAutoscrollStopAt } from "@/runtime/scroll/autoscroll";
import { animateDigits as eL } from "@/runtime/sections/services";
import { isReducedMotion as cn, clamp01 as Ds, splitMaskWords as Lf, readWholeText as $P, hiddenText as YP, kG, DG, OG, zG, HG, VG } from "@/runtime/sections/reveal";

const BE = 0.15;
let zE = !1,
  kf = 0;
function ZP() {
  kf = 0;
  const s = window.innerWidth,
    e = window.innerHeight;
  qsaCached(".about-steps").forEach((t) => {
    const n = t.querySelector(".about-steps__pin"),
      i = t.querySelector(".about-steps__track"),
      r = [...i.querySelectorAll(".about-step:not(.about-step--cta)")],
      o = getComputedStyle(n).position === "sticky";
    let a = 1;
    if ((b9(t, r), o)) {
      const p = Math.max(0, i.scrollWidth - n.clientWidth),
        m = p * zG,
        g = `${Math.ceil(n.getBoundingClientRect().height + m)}px`;
      (t.style.height !== g && (t.style.height = g),
        cn() || (a = Math.min(1, Math.max(0, -t.getBoundingClientRect().top / Math.max(1, m)))),
        (i.style.transform = `translate3d(${(-a * p).toFixed(1)}px, 0, 0)`));
      const v = window.scrollY + t.getBoundingClientRect().top;
      [...i.children].forEach((_) => {
        const x = _.getBoundingClientRect(),
          b = x.left + a * p + x.width / 2,
          S = p ? Math.min(1, Math.max(0, (b - s * 0.35) / p)) : 0;
        setAutoscrollStopAt(_, v + S * m);
      });
    } else ((t.style.height = ""), (i.style.transform = ""), [...i.children].forEach((p) => setAutoscrollStopAt(p, null)));
    t.style.setProperty("--p", a.toFixed(4));
    let l = s * 0.35;
    if (o && r.length) {
      const p = r[r.length - 1].getBoundingClientRect(),
        m = Math.max(0, i.scrollWidth - n.clientWidth),
        g = p.left + p.width / 2 - (1 - a) * m;
      g > l && (l += (g - l) * Ds((a - (1 - BE)) / BE));
    }
    let c = 0,
      u = 1 / 0;
    r.forEach((p, m) => {
      const g = p.getBoundingClientRect(),
        v = Math.abs(o ? g.left + g.width / 2 - l : g.top + g.height / 2 - e / 2);
      v < u && ((u = v), (c = m));
    });
    const h = t._awkActive === void 0,
      d = (p) => (p.querySelector(".about-step__clients") || p).getBoundingClientRect().top < e * 0.95;
    if (
      (r.forEach((p, m) => {
        const g = o ? m <= c && d(p) : p.getBoundingClientRect().top < e * 0.85;
        _9(p, g, h);
      }),
      t._awkActive === c)
    )
      return;
    ((t._awkActive = c),
      r.forEach((p, m) => p.classList.toggle("is-active", m === c)),
      t.style.setProperty("--i", c),
      eL(t.querySelector(".about-steps__counter"), c));
    const f = t.querySelector(".about-steps__current");
    f && (f.textContent = String(c + 1).padStart(2, "0"));
  });
}
function _9(s, e, t) {
  s._awkSeen !== e &&
    ((s._awkSeen = e),
    t && (s.classList.add("is-instant"), requestAnimationFrame(() => requestAnimationFrame(() => s.classList.remove("is-instant")))),
    s.classList.toggle("is-seen", e));
}
function b9(s, e) {
  if (s._awkSetUp) return;
  s._awkSetUp = !0;
  const t = s.querySelector(".about-steps__counter");
  if (t && !t.childElementCount) {
    const n = document.createElement("span");
    ((n.className = "about-steps__digits"),
      e.forEach((r, o) => {
        const a = document.createElement("span");
        ((a.textContent = String(o + 1).padStart(2, "0")), n.append(a));
      }));
    const i = document.createElement("span");
    ((i.className = "about-steps__total"), (i.textContent = `/${String(e.length).padStart(2, "0")}`), t.append(n, i));
  }
  e.forEach((n) => {
    const i = n.querySelector(".about-step__clients");
    i &&
      [...i.children].forEach((r, o) => {
        if (!r.querySelector(":scope > .about-step__client-line")) {
          const a = document.createElement("span");
          ((a.className = "about-step__client-line"), a.append(...r.childNodes), r.append(a));
        }
        r.style.setProperty("--k", o);
      });
  });
}
function y9() {
  const s = () => {
    kf || (kf = requestAnimationFrame(ZP));
  };
  (zE || ((zE = !0), window.addEventListener("scroll", s, { passive: !0 }), window.addEventListener("resize", s, { passive: !0 })), s());
}
export { y9 as initIndustries };
export const scheduleIndustries = () => {
  kf || (kf = requestAnimationFrame(ZP));
};
