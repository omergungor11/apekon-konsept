// @ts-nocheck
/**
 * chrome/cursor — AwkCursor: custom cursor, tooltip, magnetic, hover shapes
 * Unit: cursor-say · Port of reference/assets/script.pretty.js L6315–6985.
 */
/**
 * @fileoverview Custom cursor with tooltip functionality
 * @copyright 2025 Apekon (apekon.com)
 * @author Andreas Zorpidis
 * @license MIT
 *
 * @example
 * // Initialize the preloader (with method chaining)
 * const cursor = AwkCursor.getInstance().init();
 * or
 * const cursor = AwkCursor.getInstance();
 * cursor.init();
 *
 * // Set cursor style
 * AwkCursor.getInstance().switchCursorStyle('play');
 *
 * // Set tooltip text
 * AwkCursor.getInstance().setTooltipText("Click to play");
 */
/* eslint-disable */
import { gsap as je } from "@/runtime/core/lib";
import { EASE_OUT as kn } from "@/runtime/core/ease";
import { onDomAdded as qf, matchingWithin as qx } from "@/runtime/core/dom";

const ha = 30,
  Mp = 10,
  lk = 120,
  ck = new RegExp("([Ͱ-Ͽἀ-῿])́", "g"),
  Ep = 24,
  lS = 9,
  uk = 0.32,
  hk = 2600,
  dk = { width: 360, height: 160 },
  fk = { width: 1400, height: 220 };
/** bundle `pk` — a function giving the box to wrap around a hovered element, or null */
function pk(s) {
  if (s.closest('[data-cursor-wrap="none"]')) return null;
  const e = (o, a) => o.width > 0 && o.width <= a.width && o.height <= a.height,
    t = document.createRange(),
    n = () => {
      t.selectNodeContents(s);
      const o = t.getBoundingClientRect();
      return o.width > 0 ? o : s.getBoundingClientRect();
    },
    i = s.getBoundingClientRect(),
    r = getComputedStyle(s).display === "inline" && n().height > i.height + 1 ? n : () => s.getBoundingClientRect();
  return e(r(), dk) ? r : e(n(), fk) ? n : null;
}
const mk = 12,
  gk = 3,
  vk = 2.5,
  r_ = { x: 14, y: 9 },
  _k = 0.14,
  bk = 0.18,
  yk = 800,
  xk = 1e3,
  wk = 2.5,
  Sk = 500,
  cS = 140,
  uS = 11,
  Mk = 0.22,
  hS = 40,
  dS = 1.8,
  Ek = 2.6,
  Tk = 0.18,
  Ak = 2.2,
  fS = 7,
  pS = 1.4,
  mS = 8,
  Rk = 60,
  gS = 3,
  si = (s) => s.toFixed(2);
/** bundle `Ck` — rounded-rect path */
function Ck({ hw: s, hh: e, rx: t }) {
  const n = Math.max(0, Math.min(t, s, e)),
    i = s - n,
    r = e - n,
    o = `A${si(n)} ${si(n)} 0 0 1`;
  return `M${si(-i)} ${si(-e)}H${si(i)}${o} ${si(s)} ${si(-r)}V${si(r)}${o} ${si(i)} ${si(e)}H${si(-i)}${o} ${si(-s)} ${si(r)}V${si(-r)}${o} ${si(-i)} ${si(-e)}Z`;
}
/** bundle `Pk` — rounded-triangle path */
function Pk({ R: s, c: e, rot: t }) {
  const n = Math.max(0, Math.min(e, s / 2)),
    i = (o, a) => {
      const l = t + (o * Math.PI * 2) / 3,
        c = t + ((a + 0.5) * Math.PI * 2) / 3,
        u = s - 2 * n;
      return `${si(Math.cos(l) * u + Math.cos(c) * n)} ${si(Math.sin(l) * u + Math.sin(c) * n)}`;
    };
  let r = `M${i(0, 2)}`;
  for (let o = 0; o < 3; o++) r += `A${si(n)} ${si(n)} 0 0 1 ${i(o, o)}L${i((o + 1) % 3, o)}`;
  return `${r}Z`;
}
/** bundle `Tp` */
const Tp = (s, e, t = 0) => (s === "rect" ? { kind: s, hw: e, hh: e, rx: e } : { kind: s, R: e * 2, c: e, rot: t });
/** bundle `o_` */
const o_ = (s) => (s.kind === "rect" ? Math.min(s.hw, s.hh) : s.R / 2);

const CURSOR_CSS = `
      /* Cursor Styles */
          .cursor {
          animation: fadeIn 1s ease-in-out forwards;
          position: fixed;
          pointer-events: none;
          /* No mix-blend-mode (it forced a full-page re-blend over the WebGL canvas every frame); over White
             sections the ring and dot turn dark instead (style.css, html.surface-cursor-light). Above everything,
             sheets included (the keyboard shortcut list sits at 100001). */
          z-index: 100100;
      }

      .cursor__ball {
          position: fixed;
          top: 0;
          left: 0;
          z-index: 1001;
      }

      .cursor__ball--big {
          will-change: transform;
      }

      .cursor__ball--big svg {
          overflow: visible;
      }

      /* The ring's outline (tick draws it, in px around the 60px box's centre); the stretch scales it, its line
         stays 1px. */
      .cursor__ball--big path {
          stroke: white;
          fill: transparent;
          stroke-linejoin: round;
          vector-effect: non-scaling-stroke;
      }

      .cursor__ball--small {
          width: 1.25rem;
          /* 20px */
          height: 1.25rem;
          /* 20px */
      }

      .cursor__ball--small circle {
          fill: white;
      }

      .cursor__ball__style--loading {
          animation: rotate 3s linear infinite;
          transform-origin: center;
      }

      .cursor__ball--small svg {
          position: absolute;
          transition: opacity 0.5s ease, transform 0.5s ease;
          opacity: 0;
          transform: scale(0.8);
      }

      .cursor__ball__style--default {
          opacity: 1;
          transform: scale(1);
      }

      /* Cursor Animations */
      @keyframes fadeIn {
          from {
              opacity: 0;
          }

          to {
              opacity: 1;
          }
      }

      @keyframes rotate {
          from {
              transform: rotate(0deg);
          }

          to {
              transform: rotate(360deg);
          }
      }

      /* Hide default cursor */
      a:hover,
      button:hover {
      }

      .cursor-tooltip {
          position: fixed;
          text-align: left;
          top: 0;
          left: 0;
          pointer-events: none;
          color: white;
          padding: 7px 10px;
          font-size: 0.85rem;
          white-space: nowrap;
          transition: opacity 0.2s ease;
          z-index: 100099; /* with the cursor, above the sheets */
          font-family: 'Montserrat Z', sans-serif;
          font-weight: 400;
          transition: opacity 0.6s ease-out, filter 0.6s ease-out;
          background: rgb(0 0 0 / 10%);;
          box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
          backdrop-filter: blur(2px);
          -webkit-backdrop-filter: blur(2px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 2rem;
          mix-blend-mode: difference;
      }
    `;
const CURSOR_HTML = `
      <div class="cursor" aria-hidden="true">
          <div class="cursor__ball cursor__ball--big" style="opacity: 0;">
              <svg height="60" width="60">
                  <path d="M30 6A24 24 0 1 1 29.9 6Z" stroke-width="1"></path>
              </svg>
          </div>
          <div class="cursor__ball cursor__ball--small" style="opacity: 0;">
              <!-- Default circle -->
              <svg class="cursor__ball__style--default" height="20" width="20" viewBox="0 0 20 20">
                  <g transform="translate(3, 3) rotate(-15, 0, 7) scale(0.7, 0.7)">
                      <polygon points="10 2, 19 18, 1 18" fill="white"></polygon>
                  </g>
              </svg>
              <!-- Play icon -->
              <svg class="cursor__ball__style--play" height="20" width="20" viewBox="0 0 20 20">
                  <path d="M7 5 L15 10 L7 15 Z" fill="none" stroke="white" stroke-width="2"></path>
              </svg>
              <!-- Pause icon -->
              <svg class="cursor__ball__style--pause" height="20" width="20" viewBox="0 0 20 20">
                  <rect x="6" y="6" width="2" height="8" fill="white"></rect>
                  <rect x="12" y="6" width="2" height="8" fill="white"></rect>
              </svg>
              <!-- Loading icon -->
              <svg class="cursor__ball__style--loading" height="20" width="20" viewBox="0 0 20 20">
                  <g transform="translate(3, 3) rotate(-15, 0, 7) scale(0.7, 0.7)">
                      <polygon points="10 2, 19 18, 1 18" fill="white"></polygon>
                  </g>
              </svg>
          </div>
      </div>
      <div class="cursor-tooltip" aria-hidden="true"></div>
    `;

/** bundle `rn` (L6984) — used by: boot, chrome/events, chrome/footerEmail, chrome/player, chrome/say, gl/scene, scroll/navigation */
export class AwkCursor {
  static instance: any = null;

  cursorState: any;
  cursorSmall: any = null;
  cursorDefault: any = null;
  cursorPlay: any = null;
  cursorPause: any = null;
  cursorLoading: any = null;
  cursorTooltip: any = null;
  cursorBigScaleVal = 1;
  cursorMultiplier = 1;
  cursorHovering = false;
  runOnce = true;
  prevMouseEvent: any = null;
  currentMouseEvent: any = null;
  prevTouchEvent: any = null;
  currentTouchEvent: any = null;
  canvasContainer: any = null;
  pointer: any = null;
  ring: any = { x: 0, y: 0, r: Ep, stretch: 0, angle: 0 };
  magnet: any = null;
  magnetBox: any = null;
  hoverElement: any = null;
  hoverHold: any = null;
  magnetics: any[] = [];
  magneticsAt = -1 / 0;
  tension = { x: 0, y: 0, vx: 0, vy: 0 };
  speaker: any = null;
  spoken: any = null;
  sayingUntil = 0;
  sayTimer: any = 0;
  breathing = false;
  wobbleUntil = 0;
  lastScrollY = window.scrollY;
  pressed = false;
  ringElement: any = null;
  ringPath: any = null;
  shape: any = Tp("rect", Ep);
  lastTick = 0;
  cursorObserver: any = null;
  updateCursorScaleInterval: any = null;
  lastPointer: any;
  lastHoverSync: any;
  hoverDue: any;
  clickSettle: any;

  constructor() {
    if (AwkCursor.instance) throw new Error("AwkCursor is a singleton. Use AwkCursor.getInstance() instead.");
    this.cursorState = { currentStyle: "default", previousStyle: "default", tooltipText: null, tooltipVisible: false };
    AwkCursor.instance = this;
  }

  tick = (e) => {
    requestAnimationFrame(this.tick);
    const t = Math.min(0.05, (e - (this.lastTick || e)) / 1e3);
    if (((this.lastTick = e), !this.pointer || !this.ringElement)) return;
    (window.scrollY !== this.lastScrollY && ((this.lastScrollY = window.scrollY), (this.hoverDue = !0)),
      this.hoverDue && e - (this.lastHoverSync || 0) >= lk && ((this.hoverDue = !1), (this.lastHoverSync = e), this.syncHover()));
    const n = this.ring;
    (this.magnet && !this.magnet.isConnected && (this.magnet = null),
      this.hoverElement && !this.hoverElement.isConnected && (this.hoverElement = null));
    let i = this.magnet ? this.magnetBox() : null;
    i && !i.width && !i.height && (this.onMouseLeave({ currentTarget: this.hoverElement }), (this.magnet = null), (i = null));
    let r = this.pointer.x,
      o = this.pointer.y;
    if (i) {
      const k = i.left + i.width / 2,
        G = i.top + i.height / 2,
        j = (W) => Math.max(-mS, Math.min(mS, W * _k));
      ((r = k + j(r - k)), (o = G + j(o - G)));
    }
    const [a, l] = i ? [0, 0] : this.magneticPull(this.pointer.x, this.pointer.y, e);
    this.speak();
    const c = this.tension;
    ((c.vx += (cS * (a - c.x) - uS * c.vx) * t),
      (c.vy += (cS * (l - c.y) - uS * c.vy) * t),
      (c.x += c.vx * t),
      (c.y += c.vy * t),
      i || ((r += c.x), (o += c.y)));
    const u = 1 - Math.exp(-t * (i ? lS * 1.6 : lS)),
      h = (r - n.x) * u,
      d = (o - n.y) * u;
    ((n.x += h), (n.y += d));
    const f = t > 0 ? Math.hypot(h, d) / t : 0,
      p = i ? 0 : Math.min(1, f / hk) * uk,
      m = Math.hypot(c.x, c.y),
      g = i ? 0 : Math.min(1, m / hS) * Mk,
      v = Math.max(p, g);
    if (((n.stretch += (v - n.stretch) * (1 - Math.exp(-t * 14))), g > p && m > 1)) {
      let k = (Math.atan2(c.y, c.x) - n.angle) % Math.PI;
      (k > Math.PI / 2 && (k -= Math.PI), k < -Math.PI / 2 && (k += Math.PI), (n.angle += k * (1 - Math.exp(-t * 10))));
    } else f > 40 && (n.angle = Math.atan2(d, h));
    const _ = this.shapeTarget(i),
      x = this.shape,
      b = _.kind === x.kind ? _ : Tp(x.kind, o_(x) * 0.5 + o_(_) * 0.5, x.rot),
      S = 1 - Math.exp(-t * mk * (_.kind === x.kind ? 1 : gk));
    let T = 0;
    for (const k of x.kind === "rect" ? ["hw", "hh", "rx"] : ["R", "c"])
      ((x[k] += (b[k] - x[k]) * S), (T = Math.max(T, Math.abs(b[k] - x[k]))));
    if (x.kind === "tri") {
      const k = (Math.PI * 2) / 3;
      let G = (b.rot - x.rot) % k;
      (G > k / 2 && (G -= k), G < -k / 2 && (G += k), (x.rot += G * S));
    }
    _.kind !== x.kind && T < vk && (this.shape = Tp(_.kind, o_(x), _.rot));
    const E = this.shape;
    this.ringPath.setAttribute("d", E.kind === "rect" ? Ck(E) : Pk(E));
    const w = (n.angle * 180) / Math.PI;
    this.ringPath.setAttribute(
      "transform",
      n.stretch > 0.001
        ? `translate(${ha} ${ha}) rotate(${w.toFixed(1)}) scale(${(1 + n.stretch).toFixed(3)} ${(1 - n.stretch * 0.55).toFixed(3)}) rotate(${(-w).toFixed(1)})`
        : `translate(${ha} ${ha})`,
    );
    const A = i ? 0 : Math.min(1, m / hS),
      R = e / 1e3;
    let L = A * dS * (Math.sin(R * 71) * 0.5 + Math.sin(R * 113 + 1.3) * 0.3 + Math.sin(R * 167 + 2.1) * 0.2),
      I = A * dS * (Math.sin(R * 79 + 0.7) * 0.5 + Math.sin(R * 127 + 2.4) * 0.3 + Math.sin(R * 157 + 0.4) * 0.2);
    const O = Math.max(0, (this.wobbleUntil - e) / (pS * 1e3));
    (O > 0 && ((L += O * fS * Math.sin(R * 26)), (I += O * fS * Math.sin(R * 19 + 1.1) * 0.6)),
      (this.ringElement.style.transform = `translate(${(n.x - ha + L).toFixed(2)}px, ${(n.y - ha + I).toFixed(2)}px)`));
  };
  onMouseMove = (e) => {
    (this.isTouchDevice() || (this.currentMouseEvent = e),
      this.movePointer(e.clientX, e.clientY),
      this.cursorTooltip &&
        ((this.lastPointer = { x: e.clientX, y: e.clientY }),
        je.to(this.cursorTooltip, { duration: 0.5, ...this.tooltipPlacement(e.clientX, e.clientY), ease: kn })),
      this.cursorSpeedScale());
  };
  onMouseEnter = (e) => {
    if (this.hoverHold) return;
    const t = e.currentTarget;
    if (this.hoverElement === t) return;
    (this.hoverElement && this.onMouseLeave({ currentTarget: this.hoverElement }),
      (this.hoverElement = t),
      (this.cursorHovering = !0),
      (this.magnetBox = pk(t)),
      (this.magnet = this.magnetBox ? t : null),
      this.cursorBigScale(this.cursorBigScaleVal, 2, 1.3, "elastic"),
      this.switchCursorStyle("loading"));
    const n = t.getAttribute("data-tooltip-title");
    n ? ((this.sayingUntil = 0), this.setTooltipText(n)) : performance.now() >= this.sayingUntil && this.setTooltipText(null);
  };
  onMouseLeave = (e) => {
    this.hoverHold ||
      (e && e.currentTarget !== this.hoverElement) ||
      ((this.hoverElement = null),
      (this.cursorHovering = !1),
      (this.magnet = null),
      this.cursorBigScale(this.cursorBigScaleVal, 1, 1.3, "elastic"),
      this.switchCursorStyle(this.cursorState.previousStyle),
      performance.now() >= this.sayingUntil && this.setTooltipText(null));
  };
  onMouseDown = () => {
    ((this.pressed = !0), this.cursorBigScale(this.cursorBigScaleVal, 2, 1, "elastic"));
  };
  onMouseUp = () => {
    ((this.pressed = !1), this.cursorBigScale(this.cursorBigScaleVal, this.cursorHovering ? 2 : 1, 1, "elastic"));
  };
  onTouchMove = (e) => {
    this.currentTouchEvent = e;
    const t = e.touches[0];
    (this.cursorTooltip && je.to(this.cursorTooltip, { duration: 0, ...this.tooltipPlacement(t.clientX, t.clientY) }),
      this.movePointer(t.clientX, t.clientY),
      this.cursorSpeedScale());
  };
  onTouchStart = () => {
    this.cursorBigScale(this.cursorBigScaleVal, 4, 1.3, "elastic");
  };
  onTouchEnd = () => {
    this.cursorBigScale(this.cursorBigScaleVal, 1, 1.3, "elastic");
  };
  onClickCursor = () => {
    this.cursorBigScale(this.cursorBigScaleVal, 4, 0.3, kn);
    this.clickSettle?.kill();
    this.clickSettle = je.delayedCall(0.3, () =>
      this.cursorBigScale(this.cursorBigScaleVal, this.cursorHovering ? 2 : 1, 0.9, "elastic"),
    );
  };
  updateCursorScale = () => {
    if ((this.prevMouseEvent && this.currentMouseEvent) || (this.prevTouchEvent && this.currentTouchEvent)) {
      const e =
          this.prevTouchEvent && this.currentTouchEvent
            ? Math.abs(this.currentTouchEvent.touches[0].clientX - this.prevTouchEvent.touches[0].clientX)
            : Math.abs(this.currentMouseEvent.clientX - this.prevMouseEvent.clientX),
        t =
          this.prevTouchEvent && this.currentTouchEvent
            ? Math.abs(this.currentTouchEvent.touches[0].clientY - this.prevTouchEvent.touches[0].clientY)
            : Math.abs(this.currentMouseEvent.clientY - this.prevMouseEvent.clientY),
        n = Math.sqrt(e * e + t * t);
      ((this.cursorBigScaleVal = this.scaleValDivider(n)),
        this.cursorBigScaleVal === 1 && this.runOnce && (this.cursorSpeedScale(), (this.runOnce = !1)),
        this.cursorBigScaleVal !== 1 && (this.runOnce = !0));
    }
    ((this.prevMouseEvent = this.currentMouseEvent), (this.prevTouchEvent = this.currentTouchEvent));
  };

  static getInstance(): any {
    return AwkCursor.instance || new AwkCursor();
  }
  isTouchDevice() {
    return !window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.innerWidth <= 768;
  }
  scaleValDivider(e) {
    const t = e / 50;
    return t > 1 ? t : 1;
  }
  cursorBigScale(e, t, n, i) {
    ((this.cursorMultiplier = t), je.to(this.ring, { duration: n, r: Ep * e * t, ease: i, overwrite: "auto" }));
  }
  shapeTarget(e) {
    const t = this.breathing ? 1 + Tk * (0.5 - 0.5 * Math.cos((performance.now() / 1e3) * Ak)) : 1,
      n = Math.max(0.5, this.ring.r) * t,
      i = this.cursorState.currentStyle;
    if (e) {
      const r = 1 + Math.max(0, n / (Ep * 2) - 1) * 0.25,
        o = (e.width / 2 + Math.max(r_.x, e.height * 0.2)) * r,
        a = (e.height / 2 + r_.y) * r;
      return { kind: "rect", hw: o, hh: a, rx: Math.min(o, a) };
    }
    return this.pressed
      ? { kind: "tri", R: n * 1.2, c: gS, rot: -Math.PI / 2 }
      : i === "play"
        ? { kind: "tri", R: n * 1.15, c: gS, rot: 0 }
        : i === "pause"
          ? { kind: "rect", hw: n * 0.82, hh: n * 0.82, rx: n * 0.25 }
          : Tp("rect", n);
  }
  movePointer(e, t) {
    (this.pointer || ((this.ring.x = e), (this.ring.y = t)),
      (this.pointer = { x: e, y: t }),
      this.hoverHold && Math.hypot(e - this.hoverHold.x, t - this.hoverHold.y) > 3 && this.releaseHover(),
      this.ringElement && (this.ringElement.style.opacity = "1"),
      je.set(".cursor__ball--small", { x: e - Mp, y: t - Mp, opacity: 1 }));
  }
  cursorSpeedScale() {
    this.cursorBigScale(this.cursorBigScaleVal, this.cursorMultiplier, 0.5, kn);
  }
  magneticPull(e, t, n) {
    n - this.magneticsAt > xk && ((this.magnetics = [...document.querySelectorAll("[data-magnetic]")]), (this.magneticsAt = n));
    let i = e,
      r = t;
    const o = document.createRange();
    this.speaker = null;
    let a = -1;
    for (const l of this.magnetics) {
      o.selectNodeContents(l);
      let c = o.getBoundingClientRect();
      c.width || (c = l.getBoundingClientRect());
      const u = Sk;
      if (c.bottom < -u || c.top > window.innerHeight + u || c.right < -u || c.left > window.innerWidth + u) continue;
      const h = c.left + c.width / 2,
        d = c.top + c.height / 2,
        f = Math.hypot(Math.max(0, Math.abs(e - h) - c.width / 2), Math.max(0, Math.abs(t - d) - c.height / 2)),
        p = parseFloat(l.dataset.magneticReach) || yk,
        m = parseFloat(l.dataset.magneticField) || p * wk;
      if (f > m) continue;
      const g = Math.min(1, (m - f) / (m * 0.25)),
        v = (parseFloat(l.dataset.magneticPull) || bk) * Math.exp(-f / p) * g * g * (3 - 2 * g);
      ((i += (h - e) * v), (r += (d - t) * v));
      const _ = window.innerWidth / 2 + u,
        x = window.innerHeight / 2 + u,
        b = 1 - Math.max(Math.abs(h - window.innerWidth / 2) / _, Math.abs(d - window.innerHeight / 2) / x);
      l.dataset.magneticSay && b > a && ((a = b), (this.speaker = { element: l, into: Math.min(1, Math.max(0, b)) }));
    }
    return [i - e, r - t];
  }
  speak() {
    if (performance.now() < this.sayingUntil) return;
    let e = null;
    if (!this.hoverElement && this.speaker) {
      const t = (this.speaker.element.dataset.magneticSay || "")
        .split("|")
        .map((n) => n.trim())
        .filter(Boolean);
      t.length && (e = t[Math.min(t.length - 1, Math.floor(this.speaker.into * t.length))]);
    }
    if (this.hoverElement) {
      this.spoken = null;
      return;
    }
    e !== this.spoken && ((this.spoken = e), this.setTooltipText(e));
  }
  say(e, t = Ek) {
    return !this.cursorTooltip || this.hoverElement?.hasAttribute("data-tooltip-title")
      ? false
      : ((this.sayingUntil = performance.now() + t * 1e3),
        (this.spoken = undefined),
        this.setTooltipText(e),
        clearTimeout(this.sayTimer),
        (this.sayTimer = setTimeout(() => {
          this.hoverElement?.hasAttribute("data-tooltip-title") || this.setTooltipText(null);
        }, t * 1e3)),
        true);
  }
  breathe(e) {
    this.breathing = e;
  }
  wobble() {
    this.wobbleUntil = performance.now() + pS * 1e3;
  }
  syncHover() {
    if (!this.pointer) return;
    const e = document.elementFromPoint(this.pointer.x, this.pointer.y);
    if ((e && document.dispatchEvent(new CustomEvent("awk:pointer-under", { detail: { target: e } })), this.hoverHold)) return;
    const t = e?.closest("[data-cursor-initialized]") || null;
    t !== this.hoverElement &&
      (this.hoverElement && this.onMouseLeave({ currentTarget: this.hoverElement }), t && this.onMouseEnter({ currentTarget: t }));
  }
  holdHover() {
    this.pointer && (this.hoverHold = { ...this.pointer });
  }
  releaseHover() {
    this.hoverHold && ((this.hoverHold = null), this.syncHover());
  }
  tooltipPlacement(e, t) {
    const o = this.cursorTooltip ? this.cursorTooltip.offsetWidth : 0;
    if (this.magnet && this.magnetBox) {
      const c = this.magnetBox();
      if (c.height > Rk)
        return {
          x: Math.min(Math.max(c.left + c.width / 2 - o / 2, 16), window.innerWidth - o - 16),
          y: c.bottom + r_.y + 14,
          xPercent: 0,
          yPercent: 0,
        };
    }
    const a = Math.min(Math.max(e - o / 2, 16), window.innerWidth - o - 16);
    if (t < 120) return { x: a, y: t + 38 + 10, xPercent: 0, yPercent: 0 };
    if (t > window.innerHeight - 120) return { x: a, y: t - 38 - 10, xPercent: 0, yPercent: -100 };
    const l = e + 38 + o + 16 > window.innerWidth;
    return { x: l ? e - 38 : e + 38, y: t, xPercent: l ? -100 : 0, yPercent: -50 };
  }
  setTooltipText(e) {
    this.cursorTooltip &&
      (e &&
        ((this.cursorState.tooltipText = e),
        (this.cursorTooltip.textContent = e.normalize("NFD").replace(ck, "$1").normalize("NFC")),
        this.lastPointer && je.set(this.cursorTooltip, this.tooltipPlacement(this.lastPointer.x, this.lastPointer.y))),
      e
        ? (je.to(this.cursorTooltip, { opacity: 1, duration: 0.2 }), (this.cursorState.tooltipVisible = !0))
        : (je.to(this.cursorTooltip, { opacity: 0, duration: 0.2 }), (this.cursorState.tooltipVisible = !1)));
  }
  attachCursorEvents(e) {
    e.forEach((t) => {
      t.hasAttribute("data-cursor-initialized") ||
        (t.addEventListener("touchstart", this.onTouchStart),
        t.addEventListener("touchend", this.onTouchEnd),
        t.addEventListener("mouseenter", this.onMouseEnter),
        t.addEventListener("mouseleave", this.onMouseLeave),
        t.addEventListener("click", this.onClickCursor),
        t.setAttribute("data-cursor-initialized", "true"));
    });
  }
  reinitializeCursorEvents(e) {
    if (!e) return;
    const t = [...e.querySelectorAll("a, button, [data-tooltip-title]")];
    this.attachCursorEvents(t);
  }
  createCursorStyles() {
    if (this.isTouchDevice()) return;
    const t = document.createElement("style");
    ((t.textContent = CURSOR_CSS), document.head.appendChild(t));
  }
  createCursorHTML() {
    if (this.isTouchDevice()) return;
    const t = document.createElement("div");
    ((t.innerHTML = CURSOR_HTML), document.body.appendChild(t.firstElementChild), document.body.appendChild(t.lastElementChild));
  }
  switchCursorStyle(e) {
    if (!this.cursorSmall) return;
    const t = { default: this.cursorDefault, play: this.cursorPlay, pause: this.cursorPause, loading: this.cursorLoading };
    (Object.values(t).forEach((n: any) => (n.style.opacity = "0")),
      t[e] && (t[e].style.opacity = "1"),
      (this.cursorState.previousStyle = this.cursorState.currentStyle),
      (this.cursorState.currentStyle = e));
  }
  addEventListeners() {
    (document.addEventListener("touchmove", this.onTouchMove, { passive: !0 }),
      document.addEventListener("mousemove", this.onMouseMove),
      document.addEventListener("mousedown", this.onMouseDown),
      document.addEventListener("mouseup", this.onMouseUp));
  }
  removeEventListeners() {
    (document.removeEventListener("touchmove", this.onTouchMove),
      document.removeEventListener("mousemove", this.onMouseMove),
      document.removeEventListener("mousedown", this.onMouseDown),
      document.removeEventListener("mouseup", this.onMouseUp));
  }
  init() {
    if (this.isTouchDevice()) return this;
    (this.createCursorStyles(),
      this.createCursorHTML(),
      (this.cursorTooltip = document.querySelector(".cursor-tooltip")),
      je.set(this.cursorTooltip, { x: 0, y: 0, opacity: 0 }),
      (this.cursorSmall = document.querySelector(".cursor__ball--small")),
      (this.cursorDefault = this.cursorSmall.querySelector(".cursor__ball__style--default")),
      (this.cursorPlay = this.cursorSmall.querySelector(".cursor__ball__style--play")),
      (this.cursorPause = this.cursorSmall.querySelector(".cursor__ball__style--pause")),
      (this.cursorLoading = this.cursorSmall.querySelector(".cursor__ball__style--loading")),
      (this.canvasContainer = document.querySelector(".canvas-container")));
    const e = [...document.querySelectorAll("a, button, [data-tooltip-title]")],
      t = window.innerWidth / 2,
      n = window.innerHeight / 2;
    return (
      (this.ringElement = document.querySelector(".cursor__ball--big")),
      (this.ringPath = this.ringElement.querySelector("path")),
      (this.ring.x = t),
      (this.ring.y = n),
      (this.ringElement.style.transform = `translate(${t - ha}px, ${n - ha}px)`),
      je.set(".cursor__ball--small", { x: t - Mp, y: n - Mp, opacity: 0 }),
      requestAnimationFrame(this.tick),
      this.addEventListeners(),
      this.attachCursorEvents(e),
      this.cursorObserver?.(),
      (this.cursorObserver = qf((r) => {
        const o = qx(
          r.filter((a) => !a.closest(".cursor")),
          "a, button, [data-tooltip-title]",
        );
        o.length && this.attachCursorEvents(o);
      })),
      (this.updateCursorScaleInterval = setInterval(this.updateCursorScale, 100)),
      (window.setTooltipText = this.setTooltipText.bind(this)),
      this
    );
  }
  destroy() {
    this.updateCursorScaleInterval && clearInterval(this.updateCursorScaleInterval);
    this.cursorObserver?.();
    this.cursorObserver = null;
    this.removeEventListeners();
    const e = document.querySelector(".cursor"),
      t = document.querySelector(".cursor-tooltip");
    e && e.remove();
    t && t.remove();
  }
}
// bundle: `rn.getInstance().cursorState;` — the singleton is created at module load
AwkCursor.getInstance().cursorState;
