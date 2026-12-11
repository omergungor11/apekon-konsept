// @ts-nocheck
/**
 * chrome/say — speech-bubble lines: hover-say, tickle-say, speed-say, loop, insight
 * Unit: cursor-say · Port of reference/assets/script.pretty.js L6986–7190.
 */
/* eslint-disable */
import { qsaCached as Si } from "@/runtime/core/dom";
import { AwkCursor } from "@/runtime/chrome/cursor";

const Lk = 10,
  Ik = 0,
  kk = 5,
  a_ = { turns: 6, withinMs: 900, minPx: 30 },
  Dk = 5,
  Fk = 350,
  Ok = 8e3,
  Nk = 4500,
  Uk = 1200,
  vS = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "KeyB", "KeyA"],
  _S = "Ideas, put to work. Come back.",
  yl = {
    idle: "Still there?",
    back: "Oh, hi.",
    dizzy: "Easy…",
    late: "Working late?",
    waves: "You found the waves.",
    loop: "Again?",
    secret: "You found it.",
  },
  Bk =
    'a, button, input, textarea, select, label, summary, [role="button"], [tabindex]:not([tabindex="-1"]), [data-cursor-initialized], [data-tooltip-title], .cookie-consent-banner, .a11y-widget';

/** bundle `uy` (L7190) — used by: boot */
export class AwkSay {
  static instance: any = null;
  ready: any;
  cursor: any;
  done: any;
  moved: any;
  lastMove: any;
  idle: any;
  turns: any;
  dir: any;
  run: any;
  lastX: any;
  waves: any;
  lastWave: any;
  hovers: any;
  tickle: any;
  keys: any;
  title: any;
  lastTickle: any;

  static getInstance(): any {
    return (AwkSay.instance ??= new AwkSay());
  }
  init() {
    if (this.ready) return this;
    ((this.ready = !0),
      (this.cursor = AwkCursor.getInstance()),
      (this.done = new Set()),
      (this.moved = !1),
      (this.lastMove = performance.now()),
      (this.idle = !1),
      (this.turns = []),
      (this.dir = 0),
      (this.run = 0),
      (this.lastX = null),
      (this.waves = 0),
      (this.lastWave = 0),
      (this.hovers = new Map()),
      (this.tickle = new Map()),
      (this.keys = []),
      (this.title = null),
      window.addEventListener("pointermove", (e) => this.onMove(e), { passive: !0 }));
    for (const e of ["wheel", "scroll", "keydown", "pointerdown", "touchstart"])
      window.addEventListener(e, () => this.active(), { passive: !0 });
    return (
      document.addEventListener("mouseover", (e) => this.onOver(e)),
      document.addEventListener("click", (e) => this.onClick(e)),
      window.addEventListener("keydown", (e) => this.onKey(e), !0),
      document.addEventListener("awk:loop", () => setTimeout(() => this.once("loop", () => this.say(yl.loop)), 900)),
      document.addEventListener("visibilitychange", () => this.onVisibility()),
      this.watchSpeed(),
      setInterval(() => this.checkIdle(), 500),
      this
    );
  }
  once(e, t) {
    this.done.has(e) || (t() !== !1 && (this.done.add(e), e !== "back" && this.found(e.split(":")[0])));
  }
  found(e) {
    document.dispatchEvent(new CustomEvent("awk:insight", { detail: { surprise: e } }));
  }
  say(e, t?) {
    return this.cursor.say(e, t);
  }
  onMove(e) {
    if (e.pointerType === "touch") return;
    const t = performance.now();
    if (!this.moved) {
      this.moved = !0;
      const n = new Date().getHours();
      n >= Ik && n < kk && setTimeout(() => this.once("late", () => this.say(yl.late)), 800);
    }
    (this.active(), this.dizzy(e.clientX, t), this.tickled(e, t));
  }
  active() {
    ((this.lastMove = performance.now()),
      this.idle && ((this.idle = !1), this.cursor.breathe(!1), this.once("back", () => this.say(yl.back))));
  }
  checkIdle() {
    !this.moved ||
      this.idle ||
      document.hidden ||
      this.done.has("idle") ||
      performance.now() - this.lastMove < Lk * 1e3 ||
      ((this.idle = !0), this.cursor.breathe(!0), this.once("idle", () => this.say(yl.idle, 4)));
  }
  dizzy(e, t) {
    if (this.lastX === null) {
      this.lastX = e;
      return;
    }
    const n = e - this.lastX;
    if (((this.lastX = e), !n)) return;
    const i = Math.sign(n);
    if (i === this.dir) {
      this.run += Math.abs(n);
      return;
    }
    (this.dir && this.run >= a_.minPx && this.turns.push(t),
      (this.dir = i),
      (this.run = Math.abs(n)),
      (this.turns = this.turns.filter((r) => t - r < a_.withinMs)),
      this.turns.length >= a_.turns &&
        !this.done.has("dizzy") &&
        ((this.turns = []), this.cursor.wobble(), this.once("dizzy", () => this.say(yl.dizzy))));
  }
  onOver(e) {
    const t = e.target.closest?.("[data-hover-say]");
    if (!t || t.contains(e.relatedTarget)) return;
    const n = t.dataset.hoverSay;
    if (!t.dataset.hoverSayCount) {
      if (this.say(n, 4.5) === !1 || this.done.has(`hover:${n}`)) return;
      (this.done.add(`hover:${n}`), this.found("hover"));
      return;
    }
    if (this.done.has(`hover:${n}`)) return;
    const i = performance.now(),
      r = (this.hovers.get(t) || []).filter((l) => i - l < Ok);
    (r.push(i),
      this.hovers.set(t, r),
      r.length >= (parseInt(t.dataset.hoverSayCount, 10) || 1) && (this.hovers.delete(t), this.once(`hover:${n}`, () => this.say(n, 4.5))));
  }
  tickled(e, t) {
    const n = e.target.closest?.("[data-tickle-say]");
    if (!n) {
      this.lastTickle = null;
      return;
    }
    const i = n.dataset.tickleSay;
    if (this.done.has(`tickle:${i}`)) return;
    const r = this.lastTickle;
    if (((this.lastTickle = { x: e.clientX, y: e.clientY }), !r)) return;
    const o = (this.tickle.get(n) || 0) + Math.hypot(e.clientX - r.x, e.clientY - r.y);
    (this.tickle.set(n, o), o >= Uk && this.once(`tickle:${i}`, () => this.say(i)));
  }
  onClick(e) {
    if (
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.target.closest?.(Bk) ||
      ["play", "pause"].includes(this.cursor.cursorState?.currentStyle) ||
      String(window.getSelection?.() || "").trim()
    )
      return;
    const t = performance.now();
    t - this.lastWave < Fk ||
      ((this.lastWave = t),
      document.dispatchEvent(
        new CustomEvent("awk:background-wave", { detail: { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight } }),
      ),
      (this.waves += 1),
      this.waves >= Dk && this.once("waves", () => this.say(yl.waves)));
  }
  onKey(e) {
    e.target.closest?.('input, textarea, select, [contenteditable="true"]') ||
      (this.keys.push(e.code),
      this.keys.length > vS.length && this.keys.shift(),
      this.keys.join() === vS.join() &&
        ((this.keys = []),
        e.preventDefault(),
        e.stopImmediatePropagation(),
        document.dispatchEvent(new CustomEvent("awk:background-wave")),
        document.querySelectorAll(".letter-roll").forEach((i, r) => {
          setTimeout(() => i.dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" })), r * 120);
        }),
        this.say(yl.secret),
        this.found("secret")));
  }
  onVisibility() {
    document.hidden
      ? ((this.title = document.title), (document.title = _S))
      : this.title !== null && (this.found("tab"), document.title === _S && (document.title = this.title), (this.title = null));
  }
  watchSpeed() {
    let e = window.scrollY,
      t = performance.now(),
      n = 0;
    const i = () => {
      const r = performance.now(),
        o = (r - t) / 1e3;
      if (o <= 0) return;
      const a = Math.abs(window.scrollY - e) / o;
      if (((e = window.scrollY), (t = r), (n += (a - n) * Math.min(1, o * 12)), n < Nk)) return;
      const l = window.innerHeight / 2;
      Si("[data-speed-say]").forEach((c) => {
        const u = c.getBoundingClientRect();
        u.top < l && u.bottom > l && this.once(`speed:${c.dataset.speedSay}`, () => this.say(c.dataset.speedSay));
      });
    };
    window.addEventListener("scroll", i, { passive: !0 });
  }
}
