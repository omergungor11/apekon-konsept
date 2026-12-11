// @ts-nocheck
/* eslint-disable */
/**
 * sections/reveal — awkAnimations.js: reduce-motion flags, mask words, reveal system, parallax
 * Unit: sections · Port of reference/assets/script.pretty.js L44841–45237.
 */
import { gsap } from "@/runtime/core/lib";
import { qsaCached } from "@/runtime/core/dom";
import { EASE_OUT, EASE_IN } from "@/runtime/core/ease";
import { scheduleIndustries } from "@/runtime/sections/industries";
import { scheduleAboutFounder } from "@/runtime/sections/aboutFounder";

const cn = () => document.documentElement.classList.contains("reduce-motion"),
  Ds = (s) => Math.min(1, Math.max(0, s)),
  Oo = EASE_OUT,
  kG = { opacity: 1, yPercent: 0, duration: 0.6, ease: Oo },
  DG = { opacity: 0, yPercent: -115, duration: 0.25, ease: EASE_IN },
  FG = 0.08,
  OG = 1.5,
  NG = 1.1,
  Ad = 0.8,
  XP = { opacity: 0, y: 18 },
  UG = { opacity: 1, y: 0, duration: Ad, ease: Oo },
  BG = 0.08,
  zG = 0.65,
  HG = 30,
  GG = 1.5,
  VG = 0.7;
function Lf(s) {
  const e = [],
    t = document.createTreeWalker(s, NodeFilter.SHOW_TEXT),
    n = [];
  for (; t.nextNode(); ) n.push(t.currentNode);
  const i = $P(s);
  for (const l of n) {
    const c = document.createDocumentFragment();
    for (const u of l.textContent.split(/([^\S\u00A0]+)/))
      if (u) {
        if (/^[^\S\u00A0]+$/.test(u)) {
          c.appendChild(YP(u));
          continue;
        }
        u.split(new RegExp("(?<=[-‐–—])(?=.)")).forEach((h, d) => {
          d && c.appendChild(document.createElement("wbr"));
          const f = document.createElement("span");
          ((f.className = "mask-word"), f.setAttribute("aria-hidden", "true"));
          const p = document.createElement("span");
          ((p.className = "mask-word__inner"), (p.textContent = h), f.appendChild(p), c.appendChild(f));
        });
      }
    (e.push([l, [...c.childNodes]]), l.replaceWith(c));
  }
  const r = [];
  let o = null;
  return (
    s.querySelectorAll(".mask-word").forEach((l) => {
      const c = Math.round(l.getBoundingClientRect().top);
      ((o === null || Math.abs(c - o) > 4) && ((o = c), r.push([])), r[r.length - 1].push(l.firstChild));
    }),
    s.append(i),
    {
      el: s,
      lines: r,
      restore: () => {
        (e.splice(0).forEach(([l, c]) => {
          (c[0].before(l), c.forEach((u) => u.remove()));
        }),
          i.remove());
      },
    }
  );
}
const YP = (s) => {
  const e = document.createElement("span");
  return (e.setAttribute("aria-hidden", "true"), (e.textContent = s), e);
};
function $P(s) {
  const e = document.createElement("span");
  return ((e.className = "visually-hidden"), (e.dataset.readWhole = ""), (e.textContent = s.textContent.replace(/\s+/g, " ").trim()), e);
}
function v0(s) {
  gsap.set(s.flat(), { yPercent: 115 });
}
function _0(s, { duration: e = NG, stagger: t = FG } = {}) {
  const n = gsap.timeline();
  return (
    s.forEach((i, r) => {
      n.fromTo(i, { yPercent: 115 }, { yPercent: 0, duration: e, ease: Oo }, r * t);
    }),
    n
  );
}
function Yw(s = document) {
  var o;
  const e = gsap.timeline();
  (o = s.querySelectorAll) == null || o.call(s, '[data-play="arrive"]').forEach((a) => a.dispatchEvent(new CustomEvent("awk:play")));
  const t = s.querySelector(".hero__title") || s.querySelector("h1"),
    n = s.querySelector(".hero__location");
  for (const a of [t, n]) a && ((a.style.transition = "none"), (a.style.opacity = "1"), (a.style.transform = ""));
  const i = t ? Lf(t) : null,
    r = n ? Lf(n) : null;
  return cn()
    ? (i == null || i.restore(), r == null || r.restore(), e)
    : (i && (v0(i.lines), e.add(_0(i.lines), 0)),
      r && (v0(r.lines), e.add(_0(r.lines, { duration: 0.9 }), 0.45)),
      e.eventCallback("onComplete", () => {
        (i == null || i.restore(), r == null || r.restore());
        for (const a of [t, n]) a && (a.style.transition = "");
      }),
      e);
}
const Ov = ".home-section, .footer",
  RE = '.home-section__heading:not([data-reveal="none"]), [data-reveal="mask"]',
  KP = '[data-reveal="image"]',
  CE =
    '.section-label, .text-link:not([data-reveal="none"], [data-reveal="triangles"]), .home-section__copy:not([data-reveal="none"]) > p, [data-reveal="fade"]',
  WG = '[data-reveal="row"]',
  PE = '[data-reveal="group"]',
  qG = '[data-reveal="triangles"]',
  XG = (s) => {
    s._awkTriangleReveal ? s._awkTriangleReveal() : s.hasAttribute("data-triangle-button") || delete s.dataset.triangleHidden;
  },
  LE = (s) => (s._awkTriangleSettle ? s._awkTriangleSettle() : delete s.dataset.triangleHidden),
  YG = 0.95;
let na = [],
  b0 = [],
  IE = !1,
  kE = !1;
function jP(s = document) {
  (s.querySelectorAll(Ov).forEach((e) => {
    var t, n, i;
    ((t = e._awkFinishReveal) == null || t.call(e),
      (n = e._awkSettleRows) == null || n.call(e),
      (i = e._awkSettleGroups) == null || i.call(e));
  }),
    (na = na.filter((e) => e.isConnected && e.dataset.reveal === "pending")));
}
function $G() {
  kE ||
    ((kE = !0),
    document.addEventListener("awk:motion-change", () => {
      (cn() && jP(),
        scheduleIndustries(),
        scheduleAboutFounder(),
        If || (If = requestAnimationFrame(JP)));
    }));
}
function KG(s) {
  s.querySelectorAll(KP).forEach((e) => {
    e.loading === "lazy" && (e.loading = "eager");
  });
}
const jG = 1.5;
function JG(s) {
  const e = s.filter((n) => n.tagName === "IMG" && !n.complete);
  if (!e.length) return Promise.resolve();
  e.forEach((n) => {
    n.loading = "eager";
  });
  const t = Promise.all(e.map((n) => n.decode().catch(() => {})));
  return Promise.race([t, new Promise((n) => setTimeout(n, jG * 1e3))]);
}
function ZG(s) {
  var p, m, g, v;
  if (s.dataset.reveal && s.dataset.reveal !== "reset") return null;
  if (cn()) return ((s.dataset.reveal = "done"), null);
  ((s.dataset.reveal = "pending"),
    (p = s._awkSettleGroups) == null || p.call(s),
    (m = s._awkRestoreSplits) == null || m.call(s),
    (s._awkRestoreSplits = null));
  const e = (_) => !_.closest(PE),
    t = [...s.querySelectorAll(RE)].filter(e).map(Lf),
    n = [...s.querySelectorAll(KP)],
    i = [...s.querySelectorAll(CE)].filter(e),
    r = [...s.querySelectorAll(WG)],
    o = [...s.querySelectorAll(qG)].filter(e);
  o.forEach((_) => {
    ((_.dataset.triangleHidden = ""), XG(_));
  });
  const a = [...s.querySelectorAll(PE)].map((_) => ({
    el: _,
    splits: [..._.querySelectorAll(RE)].map(Lf),
    fades: [..._.querySelectorAll(CE)],
    media: [],
    timeline: null,
  }));
  (t.forEach((_) => v0(_.lines)),
    n.length && gsap.set(n, { clipPath: "inset(100% 0% 0% 0%)", scale: 1.08 }),
    (i.length || r.length) && gsap.set([...i, ...r], { opacity: 0, y: 18, transition: "none" }),
    a.forEach((_) => {
      (_.splits.forEach((x) => v0(x.lines)), _.fades.length && gsap.set(_.fades, { opacity: 0, y: 18, transition: "none" }));
    }),
    (g = s._awkRowObserver) == null || g.disconnect(),
    (s._awkRowObserver = null));
  const l = () => {
    var _;
    ((_ = s._awkRowObserver) == null || _.disconnect(),
      (s._awkRowObserver = null),
      r.length && (gsap.killTweensOf(r), gsap.set(r, { clearProps: "transform,opacity,transition" })));
  };
  ((s._awkSettleRows = l), (v = s._awkGroupObserver) == null || v.disconnect(), (s._awkGroupObserver = null));
  const c = (_) => {
      var b;
      ((b = _.timeline) == null || b.kill(), (_.timeline = null), _.splits.forEach((S) => S.restore()), (_.splits = []));
      const x = [..._.media, ..._.fades];
      x.length && gsap.set(x, { clearProps: "clipPath,transform,opacity,transition" });
    },
    u = () => {
      var _;
      ((_ = s._awkGroupObserver) == null || _.disconnect(), (s._awkGroupObserver = null), a.forEach(c));
    };
  s._awkSettleGroups = u;
  let h = null,
    d = !1;
  const f = () => {
    if (d) return;
    ((d = !0), h == null || h.kill(), t.forEach((x) => x.restore()), cn() && o.forEach(LE));
    const _ = [...n, ...i];
    (_.length && gsap.set(_, { clearProps: "clipPath,transform,opacity,transition" }),
      (s.dataset.reveal = "done"),
      (s._awkReveal = null),
      (s._awkFinishReveal = null));
  };
  return (
    (s._awkFinishReveal = f),
    (s._awkShowReveal = () => {
      if (d) return;
      ((d = !0), h == null || h.kill(), t.forEach((b) => gsap.set(b.lines.flat(), { yPercent: 0 })));
      const _ = t.splice(0);
      ((s._awkRestoreSplits = () => _.forEach((b) => b.restore())), cn() && o.forEach(LE));
      const x = [...n, ...i];
      (x.length && gsap.set(x, { clearProps: "clipPath,transform,opacity,transition" }),
        (s.dataset.reveal = "done"),
        (s._awkReveal = null),
        (s._awkFinishReveal = null),
        (s._awkShowReveal = null));
    }),
    () => {
      if (cn()) {
        (f(), l(), u());
        return;
      }
      const _ = performance.now(),
        x = (w) => w.getBoundingClientRect().top > window.innerHeight * YG,
        b = (w, A) => {
          const R = w.filter(A);
          return (R.forEach((L) => w.splice(w.indexOf(L), 1)), R);
        };
      if (
        (b(t, (w) => x(w.el)).forEach((w) => a.push({ el: w.el, splits: [w], fades: [], media: [], timeline: null })),
        b(n, x).forEach((w) => a.push({ el: w, watch: w.parentElement, splits: [], fades: [], media: [w], timeline: null })),
        b(i, (w) => !w.classList.contains("section-label") && x(w)).forEach((w) =>
          a.push({ el: w, splits: [], fades: [w], media: [], timeline: null }),
        ),
        a.length)
      ) {
        const w = (s._awkGroupObserver = new IntersectionObserver(
          (A) => {
            A.filter((R) => R.isIntersecting).forEach((R) => {
              const L = a.find((k) => (k.watch || k.el) === R.target);
              if ((w.unobserve(R.target), !L)) return;
              const I = Math.max(0, 0.1 - (performance.now() - _) / 1e3),
                O = (L.timeline = gsap.timeline({ delay: I, paused: L.media.length > 0, onComplete: () => c(L) }));
              (L.media.length &&
                (O.to(L.media, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1.4, ease: Oo }, 0),
                JG(L.media).then(() => {
                  L.timeline === O && O.play();
                })),
                L.splits.forEach((k, G) => O.add(_0(k.lines), G * 0.18)),
                L.fades.length && O.to(L.fades, { opacity: 1, y: 0, duration: Ad, ease: Oo, stagger: 0.08 }, 0.25));
            });
          },
          { threshold: 0.2 },
        ));
        a.forEach((A) => w.observe(A.watch || A.el));
      }
      if (r.length) {
        const w = (s._awkRowObserver = new IntersectionObserver(
          (A) => {
            const R = A.filter((I) => I.isIntersecting).map((I) => I.target);
            if (!R.length) return;
            R.forEach((I) => w.unobserve(I));
            const L = Math.max(0, 0.4 - (performance.now() - _) / 1e3);
            R.forEach((I, O) =>
              gsap.to(I, {
                opacity: 1,
                y: 0,
                duration: Ad,
                ease: Oo,
                delay: L + O * 0.06,
                onComplete: () => gsap.set(I, { clearProps: "transform,opacity,transition" }),
              }),
            );
          },
          { threshold: 0.15 },
        ));
        r.forEach((A) => w.observe(A));
      }
      const S = (h = gsap.timeline({ onComplete: f })),
        T = i.filter((w) => w.classList.contains("section-label")),
        E = i.filter((w) => !w.classList.contains("section-label"));
      return (
        T.length && S.to(T, { opacity: 1, y: 0, duration: Ad, ease: Oo }, 0),
        n.length && S.to(n, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1.4, ease: Oo, stagger: 0.1 }, 0.05),
        t.forEach((w, A) => S.add(_0(w.lines), 0.1 + A * 0.18)),
        E.length && S.to(E, { opacity: 1, y: 0, duration: Ad, ease: Oo, stagger: 0.08 }, 0.35),
        S
      );
    }
  );
}
function $w(s) {
  const e = ZG(s);
  e &&
    ((s._awkReveal = () => {
      ((s._awkReveal = null), e());
    }),
    na.push(s));
}
function QG() {
  const s = window.innerHeight;
  for (const e of b0) {
    if (e.dataset.reveal !== "done" || !e.isConnected) continue;
    const t = e.getBoundingClientRect();
    (t.top > s || t.bottom < 0) && ((e.dataset.reveal = "reset"), $w(e));
  }
}
function e9() {
  if (cn()) {
    jP();
    return;
  }
  if ((QG(), !na.length)) return;
  const s = window.innerHeight;
  na = na.filter((e) => {
    var i, r, o, a;
    if (!e.isConnected) return !1;
    const t = s * (parseFloat(e.dataset.revealLine) || 0.82),
      n = e.getBoundingClientRect();
    return (
      n.top < s * 3 && n.bottom > -s * 2 && KG(e),
      n.top > t || n.bottom < s - t
        ? !0
        : e.hasAttribute("data-revealing")
          ? ((i = e._awkShowReveal || e._awkFinishReveal) == null || i(),
            (r = e._awkSettleRows) == null || r.call(e),
            (o = e._awkSettleGroups) == null || o.call(e),
            !1)
          : ((a = e._awkReveal) == null || a.call(e), !1)
    );
  });
}
function t9(s) {
  var t;
  const e = (t = s == null ? void 0 : s.closest) == null ? void 0 : t.call(s, Ov);
  !e || cn() || !b0.includes(e) || e.dataset.reveal !== "done" || ((e.dataset.reveal = "reset"), $w(e));
}
function n9(s) {
  (qsaCached(Ov).forEach((e) => {
    var t, n, i;
    e.getBoundingClientRect().top + window.scrollY >= s - 1 ||
      ((t = e._awkFinishReveal) == null || t.call(e),
      (n = e._awkSettleRows) == null || n.call(e),
      (i = e._awkSettleGroups) == null || i.call(e));
  }),
    (na = na.filter((e) => e.isConnected && e.dataset.reveal === "pending")));
}
let lb = 0;
function cb() {
  lb ||
    (lb = requestAnimationFrame(() => {
      ((lb = 0), e9());
    }));
}
function i9(s = document) {
  ($G(),
    IE || ((IE = !0), window.addEventListener("scroll", cb, { passive: !0 }), window.addEventListener("resize", cb, { passive: !0 })),
    (na = []),
    (b0 = []),
    s.querySelectorAll(Ov).forEach((e) => {
      ("revealOnce" in e.dataset || b0.push(e), $w(e));
    }),
    cb());
}
let DE = !1,
  If = 0;
function JP() {
  if (((If = 0), cn())) {
    document.querySelectorAll("[data-parallax]").forEach((e) => {
      e.style.transform = "";
    });
    return;
  }
  const s = window.innerHeight / 2;
  qsaCached("[data-parallax]").forEach((e) => {
    const t = e.parentElement.getBoundingClientRect();
    if (t.bottom < 0 || t.top > window.innerHeight) return;
    const n = (t.top + t.height / 2 - s) * parseFloat(e.dataset.parallax);
    e.style.transform = `translate3d(0, ${n.toFixed(1)}px, 0) scale(1.18)`;
  });
}
function s9() {
  if (DE) return;
  DE = !0;
  const s = () => {
    If || (If = requestAnimationFrame(JP));
  };
  (window.addEventListener("scroll", s, { passive: !0 }), window.addEventListener("resize", s, { passive: !0 }), s());
}

export {
  cn as isReducedMotion, // bundle `cn`
  Ds as clamp01, // bundle `Ds`
  XP as TEXT_HIDDEN, // bundle `XP`
  UG as TEXT_SHOWN, // bundle `UG`
  BG as TEXT_STAGGER, // bundle `BG`
  GG as FRAME_SCROLL_SCREENS, // bundle `GG`
  Yw as playHeroArrive, // bundle `Yw`
  t9 as resetSectionReveal, // bundle `t9`
  n9 as settleRevealsAbove, // bundle `n9`
  i9 as initReveals, // bundle `i9`
  s9 as initParallax, // bundle `s9`
  Lf as splitMaskWords, // bundle `Lf`
  $P as readWholeText, // bundle `$P`
  YP as hiddenText, // bundle `YP`
  kG, DG, OG, zG, HG, VG,
};
