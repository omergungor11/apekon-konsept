// @ts-nocheck
/* eslint-disable */
/**
 * sections/triangleButton — data-triangle-button reveal/hover
 * Unit: sections · Port of reference/assets/script.pretty.js L54668–54801.
 */
import { createSheet } from "@/runtime/chrome/sheet";

const UX = 0.25,
  BX = 9,
  zX = 30,
  TA = 2.4,
  km = 1e3,
  AA = 4e3,
  HX = 9e3,
  GX = 1.6,
  VX = 0.75,
  WX = (s) => (s.match(/[\d.]+/g) || ["250", "250", "250"]).slice(0, 3).map(Number);
function qX(s) {
  s.dataset.triangleReady = "";
  const e = parseFloat(getComputedStyle(s).fontSize) || 16,
    t = createSheet(s, { side: Math.min(zX, Math.max(BX, e * UX)) }),
    n = () => WX(getComputedStyle(s).color).join(", ");
  if (s.dataset.reveal === "triangles") {
    const a = document.createElement("span");
    ((a.className = "triangle-face"),
      [...s.childNodes]
        .filter((x) => {
          var b;
          return !((b = x.classList) != null && b.contains("triangle-cover"));
        })
        .forEach((x) => a.append(x)));
    const l = getComputedStyle(s);
    (l.display.includes("flex") &&
      Object.assign(a.style, { display: "inline-flex", flexWrap: l.flexWrap, alignItems: l.alignItems, gap: l.gap }),
      s.append(a));
    const c = s.querySelector(":scope > .triangle-cover"),
      u = () => {
        for (let x = s.parentElement; x && x !== document.body; x = x.parentElement)
          if (getComputedStyle(x).overflowX !== "visible") return !0;
        return !1;
      },
      h = () => {
        const x = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        let b = a.offsetLeft - 1.4 * x,
          S = a.offsetLeft + a.offsetWidth + 1.4 * x;
        if (!u()) {
          const T = s.getBoundingClientRect().left;
          ((b = Math.max(b, -T)), (S = Math.min(S, document.documentElement.clientWidth - T)));
        }
        Object.assign(c.style, {
          left: `${b}px`,
          top: `${a.offsetTop - 0.9 * x}px`,
          width: `${Math.max(0, S - b)}px`,
          height: `${a.offsetHeight + 1.8 * x}px`,
        });
      },
      d = new ResizeObserver(h);
    (d.observe(a), d.observe(document.documentElement), h());
    let f = !1,
      p = !1,
      m = 0;
    const g = () => {
        if (document.visibilityState !== "visible" || document.documentElement.classList.contains("intro-pending")) return !1;
        const x = a.getBoundingClientRect();
        if (!x.width || !x.height) return !1;
        const b = Math.min(x.right, window.innerWidth) - Math.max(x.left, 0),
          S = Math.min(x.bottom, window.innerHeight) - Math.max(x.top, 0);
        if (
          b <= 0 ||
          S <= 0 ||
          (b * S) / (x.width * x.height) < VX ||
          (s.checkVisibility && !s.checkVisibility({ opacityProperty: !0, visibilityProperty: !0 }))
        )
          return !1;
        const T = (getComputedStyle(s).color.match(/[\d.]+/g) || [])[3];
        return T === void 0 || parseFloat(T) >= 0.5;
      },
      v = () => {
        if (((m = 0), !(!f || !p || !s.isConnected))) {
          if (!g()) {
            m = requestAnimationFrame(v);
            return;
          }
          ((f = !1),
            t.sweep({ fx: 0, fy: 0.5 }, n(), GX, {
              el: a,
              done: () => {
                delete s.dataset.triangleHidden;
              },
            }));
        }
      };
    (new IntersectionObserver(([x]) => {
      ((p = x.isIntersecting), p && f && !m && v());
    }).observe(s),
      (s._awkTriangleReveal = () => {
        ((f = !0), p && !m && v());
      }),
      (s._awkTriangleSettle = () => {
        ((f = !1), t.endSweep(), delete s.dataset.triangleHidden);
      }),
      s.hasAttribute("data-triangle-hidden") && s._awkTriangleReveal());
  }
  const i = () => {
    if (
      document.visibilityState !== "visible" ||
      document.documentElement.classList.contains("intro-pending") ||
      s.querySelector(".mask-word") ||
      s.hasAttribute("data-triangle-hidden") ||
      (s.dataset.triangleGlint && !s.matches(s.dataset.triangleGlint))
    )
      return !1;
    const a = s.getBoundingClientRect();
    return !a.width || a.bottom < 0 || a.top > window.innerHeight
      ? !1
      : s.checkVisibility
        ? s.checkVisibility({ opacityProperty: !0, visibilityProperty: !0 })
        : !0;
  };
  let r = !1;
  const o = () => {
    if (!s.isConnected) return;
    const a = i() && !s.matches(":hover") && !document.documentElement.classList.contains("reduce-motion");
    if (!(a && r)) {
      ((r = a), setTimeout(o, km));
      return;
    }
    (t.sweep({ fx: 0, fy: 0.5 }, n(), TA),
      (r = !1),
      setTimeout(
        () => {
          ((r = i()), setTimeout(o, km));
        },
        TA * 1e3 + AA - km + Math.random() * (HX - AA),
      ));
  };
  setTimeout(o, km);
}
function dx(s = document) {
  s.querySelectorAll("[data-triangle-button]:not([data-triangle-ready])").forEach(qX);
}
export { dx as initTriangleButtons };
