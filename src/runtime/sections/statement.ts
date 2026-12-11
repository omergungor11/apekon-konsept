// @ts-nocheck
/* eslint-disable */
/**
 * sections/statement — studio-description + pre-footer-spacer scroll scenes
 * Unit: sections · Port of reference/assets/script.pretty.js L51522–51589.
 */
import { ScrollTrigger } from "@/runtime/core/lib";

let od = null,
  ox = 0;
const CL = 10,
  Ro = { pause: 0.4, fadeIn: 0.5, fadeOut: 0.6, after: 0.25, pin: 2.55, pinNarrow: 2.8 },
  Sb = () => (window.matchMedia("(max-width: 899px)").matches ? Ro.pinNarrow : Ro.pin);
function LW() {
  return ox;
}
function FT() {
  (od && document.removeEventListener("awk:motion-change", od), (od = null), (ox = 0));
  const s = document.querySelector(".studio-description");
  if (s) {
    const t = s.parentElement;
    t && (t.style.overflow = "clip");
    const n = s.offsetHeight,
      i = (a) => {
        const l = Sb(),
          c = Ro.pause / l,
          u = (Ro.pause + Ro.fadeIn) / l,
          h = 1 - Ro.after / l,
          d = h - Ro.fadeOut / l;
        ox = Math.min(1, Math.max(0, (a - d) / (h - d)));
        const f = s.querySelector(".studio-description__text");
        if (!f) return;
        if (document.documentElement.classList.contains("reduce-motion")) {
          ((f.style.opacity = "1"), (f.style.filter = "none"));
          return;
        }
        const p = a < u ? (a - c) / (u - c) : a > d ? (h - a) / (h - d) : 1,
          m = Math.min(1, Math.max(0, p)),
          g = (1 - m) * CL;
        ((f.style.opacity = m), (f.style.filter = `blur(${g}px)`));
      },
      r = (a) => {
        const l = (Ro.pause + Ro.fadeIn) / Sb();
        s.dataset.autoscrollStopAt = String(Math.round(a.start + l * (a.end - a.start)));
      },
      o = ScrollTrigger.create({
        trigger: s,
        start: "top top",
        end: () => `+=${n * Sb()}`,
        markers: !1,
        pin: ".studio-description__content",
        pinSpacing: !0,
        anticipatePin: 1,
        fastScrollEnd: !0,
        onUpdate: (a) => i(a.progress),
        onRefresh: (a) => r(a),
      });
    (r(o), (od = () => i(o.progress)), document.addEventListener("awk:motion-change", od), i(o.progress));
  }
  const e = document.querySelector(".pre-footer-spacer");
  if (e) {
    const t = e.parentElement;
    t && (t.style.overflow = "clip");
    const n = e.offsetHeight;
    ScrollTrigger.create({
      trigger: e,
      start: "top top",
      end: () => `+=${n}`,
      markers: !1,
      pin: ".pre-footer-spacer__content",
      pinSpacing: !0,
      anticipatePin: 1,
      fastScrollEnd: !0,
    });
  }
}
export { CL as STATEMENT_BLUR_PX, LW as getStatementProgress, FT as initStatementScenes };
