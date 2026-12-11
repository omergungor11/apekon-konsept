// @ts-nocheck
/**
 * visuals/founderPortrait — founder portrait WebGL (clay/chrome image, triangles), name chars
 * Unit: visuals · Port of reference/assets/script.pretty.js L47484–47761 (shader and hosts: founder/portraitGl.ts).
 *
 * `.founder__stage` (scroll progress `--p` set by sections/aboutFounder, `--open-rate` from CSS): the portrait opens in
 * triangles, the photograph developing over the clay (chrome) portrait; the pointer's trail turns triangles back to the
 * clay. As a page layer of the main scene the founder's name is drawn over it in difference.
 */
/* eslint-disable */
import { isReducedMotion } from "@/runtime/sections/reveal";
import { edgeArcOf } from "@/runtime/gl/surfaceShader";
import { isInHiddenRoute } from "./productVisuals";
import { TRAIL_FADE, TRAIL_RADIUS, TRAIL_SCALE, createPortraitCanvas, createPortraitLayer, loadImage } from "./founder/portraitGl";

/** bundle `bV` (L47484) */
function initPortrait(s) {
  var $;
  const e = s.querySelector(".founder__pin"),
    t = s.querySelector(".founder__portrait"),
    n = t == null ? void 0 : t.querySelector("img");
  if (!e || !t || !n) return;
  s.dataset.gl = "pending";
  const i = createPortraitLayer(e, () => ve()) || createPortraitCanvas(e, () => ue());
  if (!i) {
    delete s.dataset.gl;
    return;
  }
  const r = document.createElement("canvas"), // the photo, at the size it's drawn
    o = document.createElement("canvas"), // the clay
    a = document.createElement("canvas"), // the pointer's trail
    l = a.getContext("2d");
  let c = null,
    u = null,
    h = 1,
    d = 0,
    f = 0,
    p = { x: 0, y: 0, w: 1, h: 1 },
    m = !1, // images ready
    g = !1, // running
    v = !1, // in view
    _ = 0,
    x = performance.now(),
    b = 0,
    S = null, // the pointer, client px
    T = !1, // the pointer is over the pin
    E = null, // the trail's last point
    w = !1, // the trail has ink
    A = 0; // when the pointer left
  const R = () => {
      if (!c || ((h = i.ratio()), (d = e.clientWidth), (f = e.clientHeight), !d || !f)) return;
      i.size(Math.round(d * h), Math.round(f * h));
      const J = e.getBoundingClientRect(),
        F = t.getBoundingClientRect();
      p = { x: F.left - J.left, y: F.top - J.top, w: F.width, h: F.height };
      const ae = Math.min(c.naturalWidth, Math.ceil(p.w * h * 1.4)),
        Te = Math.round((ae * c.naturalHeight) / c.naturalWidth);
      if (r.width !== ae) {
        ((r.width = ae), (r.height = Te));
        const Ie = r.getContext("2d");
        ((Ie.imageSmoothingQuality = "high"), Ie.drawImage(c, 0, 0, ae, Te), i.texture("photo", r), (o.width = ae), (o.height = Te));
        const ze = o.getContext("2d");
        ((ze.imageSmoothingQuality = "high"), ze.drawImage(u || c, 0, 0, ae, Te), i.texture("clay", o));
      }
      ((a.width = Math.max(2, Math.ceil(d / TRAIL_SCALE))),
        (a.height = Math.max(2, Math.ceil(f / TRAIL_SCALE))),
        (l.fillStyle = "#000"),
        l.fillRect(0, 0, a.width, a.height),
        i.texture("trail", a),
        (E = null),
        m && !i.layered && oe());
    },
    L = (J, F, ae) => {
      const Te = Math.max(4, (Math.min(d, f) * TRAIL_RADIUS) / TRAIL_SCALE),
        Ie = l.createRadialGradient(J, F, 0, J, F, Te);
      return (
        Ie.addColorStop(0, `rgba(255,255,255,${ae})`),
        Ie.addColorStop(1, "rgba(255,255,255,0)"),
        (l.fillStyle = Ie),
        l.fillRect(J - Te, F - Te, Te * 2, Te * 2),
        Te
      );
    },
    I = () => {
      if (S) {
        const J = e.getBoundingClientRect(),
          F = S.x - J.left,
          ae = S.y - J.top;
        if (F >= 0 && ae >= 0 && F <= J.width && ae <= J.height) return ((T = !0), (w = !0), { x: F, y: ae });
      }
      return (T && ((T = !1), (A = performance.now())), null);
    },
    O = (J, F) => {
      if (
        ((l.globalCompositeOperation = "source-over"),
        (l.fillStyle = `rgba(0,0,0,${(1 - Math.pow(1 - TRAIL_FADE, F * 60)).toFixed(4)})`),
        l.fillRect(0, 0, a.width, a.height),
        J)
      ) {
        const ae = { x: J.x / TRAIL_SCALE, y: J.y / TRAIL_SCALE },
          Te = E || ae,
          Ie = Math.hypot(ae.x - Te.x, ae.y - Te.y);
        if (E && Ie < 0.5) {
          i.texture("trail", a);
          return;
        }
        const ze = Math.min(0.55, 0.12 + Ie * 0.04),
          ut = Math.max(4, (Math.min(d, f) * TRAIL_RADIUS) / TRAIL_SCALE),
          Y = Math.max(1, Math.ceil(Ie / (ut * 0.35)));
        l.globalCompositeOperation = "lighter";
        for (let ct = 1; ct <= Y; ct++) L(Te.x + ((ae.x - Te.x) * ct) / Y, Te.y + ((ae.y - Te.y) * ct) / Y, ze / Math.sqrt(Y));
        E = ae;
      } else E = null;
      i.texture("trail", a);
    },
    k = i.layered ? s.querySelector(".founder__name") : null,
    G = k ? [...k.querySelectorAll(".founder__first, .founder__last")] : [],
    j = (($ = (k ? getComputedStyle(k).color : "").match(/[\d.]+/g)) == null ? void 0 : $.slice(0, 3).map((J) => Number(J) / 255)) || [
      1, 1, 1,
    ],
    W = document.createElement("canvas"), // the name's mask
    ee = W.getContext("2d"),
    X = (J) => {
      const F = G.map((ct) => {
        var Ae;
        const Xe = getComputedStyle(ct),
          z = ct.getBoundingClientRect(),
          P = (((Ae = Xe.clipPath.match(/inset\(([^)]*)\)/)) == null ? void 0 : Ae[1]) || "0").trim().split(/\s+/).map(parseFloat),
          [ne, Z = ne, de = ne, Ce = Z] = P;
        return { row: ct, style: Xe, x: z.left - J.left + Ce, y: z.top - J.top + ne, w: z.width - Ce - Z, h: z.height - ne - de };
      });
      if (!F.length) return null;
      const ae = Math.max(0, Math.floor(Math.min(...F.map((ct) => ct.x)) * h)),
        Te = Math.max(0, Math.floor(Math.min(...F.map((ct) => ct.y)) * h)),
        Ie = Math.min(Math.round(d * h), Math.ceil(Math.max(...F.map((ct) => ct.x + ct.w)) * h)),
        ze = Math.min(Math.round(f * h), Math.ceil(Math.max(...F.map((ct) => ct.y + ct.h)) * h));
      if (Ie <= ae || ze <= Te) return null;
      const ut = Math.ceil((Ie - ae) / 64) * 64,
        Y = Math.ceil((ze - Te) / 64) * 64;
      ((W.width !== ut || W.height !== Y) && ((W.width = ut), (W.height = Y)),
        ee.setTransform(1, 0, 0, 1, 0, 0),
        ee.clearRect(0, 0, W.width, W.height),
        ee.setTransform(h, 0, 0, h, -ae, -Te),
        (ee.fillStyle = "#fff"),
        (ee.textBaseline = "alphabetic"));
      for (const { row: ct, style: Xe, x: z, y: P, w: ne, h: Z } of F) {
        (ee.save(),
          ee.beginPath(),
          ee.rect(z, P, ne, Z),
          ee.clip(),
          (ee.font = `${Xe.fontStyle} ${Xe.fontWeight} ${Xe.fontSize} ${Xe.fontFamily}`));
        const de = ee.measureText("Hg"),
          Ce = de.fontBoundingBoxAscent,
          Ae = de.fontBoundingBoxDescent;
        for (const xe of ct.querySelectorAll(".founder__char")) {
          const Me = xe.getBoundingClientRect();
          ee.fillText(xe.textContent, Me.left - J.left, Me.top - J.top + (Me.height - Ce - Ae) / 2 + Ce);
        }
        ee.restore();
      }
      return { x: ae, y: Te, w: ut, h: Y };
    },
    U = (J) => {
      let F = 1;
      for (
        let ae = J;
        ae && ae !== document.documentElement && ((F *= parseFloat(getComputedStyle(ae).opacity) || 0), F !== 0);
        ae = ae.parentElement
      );
      return F;
    },
    oe = () => {
      if (!d || !f) return;
      const J = isReducedMotion(),
        F = parseFloat(s.style.getPropertyValue("--p")) || 0,
        ae = parseFloat(getComputedStyle(s).getPropertyValue("--open-rate")) || 1.4,
        Te = Math.min(1, Math.max(0, F * ae)),
        [Ie, ze] = edgeArcOf(t, p.w),
        ut = e.getBoundingClientRect();
      (i.layered && i.name(W, X(ut), j),
        i.draw({
          width: Math.round(d * h),
          height: Math.round(f * h),
          dpr: h,
          rect: [p.x * h, p.y * h, p.w * h, p.h * h],
          arcs: [Ie * h, ze * h],
          imgAspect: c.naturalWidth / c.naturalHeight,
          open: Te,
          p: F,
          time: J ? 0 : b,
          trailOn: J ? 0 : 1,
          pin: [ut.left, ut.top],
          fade: i.layered ? U(s) : 1,
        }));
    },
    ve = () => (!m || !v || !s.isConnected ? !1 : (oe(), !0)),
    me = (J) => {
      if (((_ = 0), !g)) return;
      if (!s.isConnected) {
        q();
        return;
      }
      const F = Math.min(0.05, Math.max(0, (J - x) / 1e3));
      ((x = J), (b += F));
      const ae = I();
      (!T &&
        w &&
        J - A > 1500 &&
        ((w = !1),
        (l.globalCompositeOperation = "source-over"),
        (l.fillStyle = "#000"),
        l.fillRect(0, 0, a.width, a.height),
        i.texture("trail", a),
        (E = null)),
        !isReducedMotion() && w && O(ae, F),
        i.layered || oe(),
        (_ = requestAnimationFrame(me)));
    },
    qe = () => {
      !m || g || ((g = !0), (x = performance.now()), (_ = requestAnimationFrame(me)));
    },
    Ve = () => {
      ((g = !1), _ && cancelAnimationFrame(_), (_ = 0));
    },
    nt = (J, F) => {
      S = { x: J, y: F };
    },
    Q = () => {
      S = null;
    },
    he = (J) => {
      J.pointerType !== "touch" && nt(J.clientX, J.clientY);
    },
    we = (J) => {
      const F = J.touches[0];
      F && nt(F.clientX, F.clientY);
    };
  (window.addEventListener("pointermove", he, { passive: !0 }),
    document.documentElement.addEventListener("pointerleave", Q),
    e.addEventListener("touchmove", we, { passive: !0 }),
    e.addEventListener("touchend", Q),
    e.addEventListener("touchcancel", Q));
  let fe = 0;
  const ge = new ResizeObserver(() => {
      (clearTimeout(fe), (fe = setTimeout(R, m ? 120 : 0)));
    }),
    Oe = new IntersectionObserver(([J]) => {
      ((v = J.isIntersecting), v ? qe() : Ve());
    });
  function ue() {
    (s.classList.remove("is-gl", "is-gl-page"), delete s.dataset.gl, q());
  }
  function q() {
    (Ve(),
      clearTimeout(fe),
      ge.disconnect(),
      Oe.disconnect(),
      window.removeEventListener("pointermove", he),
      document.documentElement.removeEventListener("pointerleave", Q),
      e.removeEventListener("touchmove", we),
      e.removeEventListener("touchend", Q),
      e.removeEventListener("touchcancel", Q),
      i.release(),
      s.classList.remove("is-gl-page"),
      (s._awkRelease = null),
      // CLONE: Next keeps a left route's DOM (hidden) and shows the same nodes again on back; let it re-initialise.
      s.classList.remove("is-gl"),
      delete s.dataset.gl);
  }
  ((s._awkRelease = q),
    Promise.all([loadImage(n.currentSrc || n.src), n.dataset.clay ? loadImage(n.dataset.clay).catch(() => null) : null])
      .then(([J, F]) => {
        !s.isConnected ||
          !s._awkRelease ||
          ((c = J),
          (u = F),
          R(),
          (m = !0),
          i.layered || oe(),
          s.classList.add("is-gl"),
          i.layered && s.classList.add("is-gl-page"),
          (s.dataset.gl = "on"),
          ge.observe(e),
          Oe.observe(s));
      })
      .catch(ue));
}

/** bundle `yV` (L47752) — used by: scroll/navigation */
export function releaseFounderPortrait(s?: ParentNode | null): void {
  s == null ||
    s.querySelectorAll(".founder__stage").forEach((e) => {
      var t;
      return (t = e._awkRelease) == null ? void 0 : t.call(e);
    });
}

/** bundle `xV` (L47759) — used by: core/page */
export function initFounderPortrait(s: ParentNode = document): void {
  s.querySelectorAll(".founder__stage:not([data-gl])").forEach((e) => isInHiddenRoute(e) || initPortrait(e));
}
