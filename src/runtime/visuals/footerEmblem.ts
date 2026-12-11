// @ts-nocheck
/**
 * visuals/footerEmblem — the footer's chrome 3D emblem (S0)
 * Unit: loader-intro · Port of reference/assets/script.pretty.js L50201–50652.
 *
 * Replaces the footer's flat emblem image with the emblem GLB in polished chrome: it rises in as the footer
 * arrives (entrance), floats, tilts toward the pointer (and springs with its speed), leans in when the pointer is
 * near (proximity), and is pushed in where it is clicked (press). Drawn into the main scene's renderer as a view
 * (`onFrame`) when the scene exists, else into its own canvas. Built only once the page is revealed.
 */
import {
  Vector2,
  Vector3,
  Color,
  MathUtils,
  Box3,
  Plane,
  Raycaster,
  Group,
  Scene,
  Mesh,
  BoxGeometry,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  WebGLRenderer,
  PMREMGenerator,
  SRGBColorSpace,
  ACESFilmicToneMapping,
} from "three";
import { onDomAdded } from "@/runtime/core/dom";
import { deferUntilRevealed } from "@/runtime/core/tasks";
import { CSS_EASE_IN } from "@/runtime/core/ease";
import { getRenderer, onFrame, rectInCanvas, precompile } from "@/runtime/gl/scene";
import { loadGlbModel } from "@/runtime/gl/triangleGrid";
import { ModelReveal } from "@/runtime/gl/viewHelpers";
import { ChromeScene } from "@/runtime/visuals/chromeText";

/** bundle `D6` — idle wait before building once the page is revealed. */
const IDLE_WAIT = 3e3;
/** bundle `F6` */
const MODEL_URL = "/models/emblem.glb";
/** bundle `O6` — entrance: horizontal offset (share of the viewport width). */
const ENTRANCE_SHIFT_X = 0.12;
/** bundle `N6` — entrance roll. */
const ENTRANCE_ROLL = -0.32;
/** bundle `U6` — entrance yaw. */
const ENTRANCE_YAW = 0.55;
/** bundle `sd` — the canvas is this many times the image's width (room for tilt/push). */
const SLOT_SCALE = 1.6;
/** bundle `B6` */
const PUSH_DEPTH = 48;
/** bundle `z6` */
const PUSH_TILT_X = 9;
/** bundle `H6` */
const PUSH_TILT_Y = 10;
/** bundle `Sm` */
const PUSH_TILT_MAX = 14;
/** bundle `G6` — push spring stiffness (critically damped). */
const PUSH_SPRING = 6;
/** bundle `V6` */
const ENTRANCE_START_SCREENS = 0.5;
/** bundle `W6` */
const ENTRANCE_END_SCREENS = 0.04;
/** bundle `q6` */
const ENTRANCE_FOLLOW = 6;
/** bundle `X6` */
const REVEAL_AT = 0.8;
/** bundle `xT` — seconds for the triangle reveal. */
const REVEAL_SECONDS = 2.5;
/** bundle `Y6` */
const TILT_X = 0.26;
/** bundle `$6` */
const TILT_Y = 0.36;
/** bundle `K6` */
const LEAN_X = 0.3;
/** bundle `j6` */
const LEAN_Y = 0.36;
/** bundle `J6` — proximity reach, in half-widths of the emblem. */
const PROXIMITY_REACH = 2.6;
/** bundle `wT` — pointer speed → tilt velocity. */
const FLICK = 16;
/** bundle `Z6` — tilt spring frequency. */
const TILT_FREQ = 6.5;
/** bundle `Q6` — tilt spring damping ratio. */
const TILT_DAMPING = 0.55;
/** bundle `eW` */
const ENV_TILT_X = 0.35;
/** bundle `tW` */
const ENV_TILT_Y = 1.1;
/** bundle `nW` */
const FLOAT_Y = 0.07;
/** bundle `bb` */
const FLOAT_ROT = 0.06;

/** bundle `Wl` / `S0` (L50229–50652) — used by: boot, scroll/navigation */
export class AwkFooterEmblem {
  static #instance: AwkFooterEmblem | null = null; // eh

  static getInstance(): AwkFooterEmblem {
    if (!AwkFooterEmblem.#instance) AwkFooterEmblem.#instance = new AwkFooterEmblem();
    return AwkFooterEmblem.#instance;
  }

  init() {
    if (this.observer) return this;
    this.pointer = new Vector2(0.5, 0.5);
    this.target = { x: 0.5, y: 0.5 };
    this.pointerPresent = false;
    this.lastTarget = { x: 0.5, y: 0.5 };
    this.tilt = { x: 0, y: 0, vx: 0, vy: 0 };
    this.floatTime = Math.random() * 20;
    window.addEventListener(
      "pointermove",
      (e) => {
        this.pointerPresent = true;
        this.target.x = e.clientX / window.innerWidth;
        this.target.y = 1 - e.clientY / window.innerHeight;
        this.client = { x: e.clientX, y: e.clientY };
      },
      { passive: true },
    );
    document.documentElement.addEventListener("pointerleave", () => {
      this.pointerPresent = false;
      this.target.x = this.target.y = 0.5;
      this.client = null;
    });
    this.observer = onDomAdded(() => this.mount());
    deferUntilRevealed(
      () => {
        this.ready = true;
        this.mount();
      },
      { idleWait: IDLE_WAIT },
    );
    return this;
  }

  mount() {
    const host = document.querySelector(".footer__middle");
    if (!this.ready || this.failed || !host || host === this.host) return;
    if (this.renderer) {
      this.attach(host);
      return;
    }
    this.unmount();
    this.host = host;
    try {
      this.build(host);
    } catch (error) {
      console.error("Chrome emblem unavailable:", error);
      this.failed = true;
      this.unmount();
    }
  }

  build(host) {
    const shared = getRenderer();
    this.layered = !!shared;
    const slot = document.createElement(this.layered ? "div" : "canvas");
    slot.className = "footer__chrome-emblem";
    slot.setAttribute("aria-hidden", "true");
    slot.hidden = true;
    document.body.append(slot);
    this.slot = slot;
    let renderer = shared;
    if (this.layered)
      this.removeView = onFrame({
        area: () => {
          if (
            this.slot !== slot ||
            slot.hidden ||
            !this.rig ||
            (!this.visible && this.entrance <= 0) ||
            ((this.fade = parseFloat(getComputedStyle(slot).opacity) || 0), this.fade <= 0)
          )
            return null;
          const rect = rectInCanvas(slot);
          return rect.y + rect.h > 0 && rect.y < window.innerHeight ? rect : null;
        },
        draw: (gl, origin) => {
          this.effects.uniforms.uOrigin.value.set(origin.x, origin.y);
          const toneMapping = gl.toneMapping,
            exposure = gl.toneMappingExposure,
            opacity = this.material.opacity;
          gl.toneMapping = ACESFilmicToneMapping;
          gl.toneMappingExposure = 1;
          this.material.opacity = opacity * this.fade;
          gl.render(this.scene, this.camera);
          this.material.opacity = opacity;
          gl.toneMapping = toneMapping;
          gl.toneMappingExposure = exposure;
        },
      });
    else {
      renderer = new WebGLRenderer({ canvas: slot, antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setClearColor(0, 0);
      renderer.outputColorSpace = SRGBColorSpace;
      renderer.toneMapping = ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    }
    this.renderer = renderer;
    this.camera = new PerspectiveCamera(31, 1, 0.1, 100);
    this.scene = new Scene();
    // A studio environment: one bright soft box above the emblem, prefiltered once.
    const pmrem = new PMREMGenerator(renderer),
      studio = new ChromeScene(),
      softbox = new Mesh(new BoxGeometry(7, 0.08, 5), new MeshBasicMaterial({ color: new Color(2, 2, 2), toneMapped: false }));
    softbox.position.set(0, 7, 1);
    studio.add(softbox);
    this.studioTarget = pmrem.fromScene(studio, 0.009, 0.1, 100, { size: 1024 });
    studio.dispose();
    pmrem.dispose();
    this.material = new MeshPhysicalMaterial({
      color: 13619666,
      roughness: 0,
      metalness: 1,
      transparent: true,
      transmission: 0,
      ior: 1.5,
      thickness: 0,
      clearcoat: 0,
      clearcoatRoughness: 0,
      envMap: this.studioTarget.texture,
      envMapIntensity: 0.7,
    });
    this.effects = new ModelReveal(this.material);
    this.onCanvas = null;
    this.raycaster = new Raycaster();
    this.meshes = [];
    this.modelSize = new Vector3(4, 4, 1);
    this.proximity = new Vector3();
    this.pushOffset = new Vector3();
    this.pushVelocity = new Vector3();
    this.reflectionTime = 0;
    this.entrance = 0;
    this.visible = false;
    this.frame = 0;
    this.last = performance.now();
    this.onPress = (e) => this.press(e);
    window.addEventListener("pointerdown", this.onPress);
    this.onResize = () => this.resize();
    window.addEventListener("resize", this.onResize);
    // The observer can miss the footer when a long jump lands at the page end: re-observe near the bottom.
    this.onScroll = () => {
      if (
        this.visible ||
        this.frame ||
        this.recheck ||
        !this.host ||
        document.documentElement.scrollHeight - window.innerHeight - window.scrollY > window.innerHeight * 2
      )
        return;
      this.recheck = setTimeout(() => {
        this.recheck = 0;
        if (this.host && !this.visible && !this.frame) this.observe(this.host);
      }, 150);
    };
    window.addEventListener("scroll", this.onScroll, { passive: true });
    this.observe(host);
    loadGlbModel(MODEL_URL)
      .then(({ parts, size }) => {
        if (this.slot !== slot) {
          parts.forEach((p) => p.dispose());
          return;
        }
        const model = new Group();
        this.modelSize = size;
        for (const geometry of parts) {
          const mesh = new Mesh(geometry, this.material);
          model.add(mesh);
          this.meshes.push(mesh);
        }
        this.model = model;
        this.rig = new Group();
        this.rig.scale.setScalar(0.66);
        this.rig.position.z = -1.15;
        this.rig.rotation.z = 0.065;
        this.rig.add(model);
        this.scene.add(this.rig);
        if (this.removeView) precompile(this.scene, this.camera, { toneMapping: ACESFilmicToneMapping });
        slot.hidden = false;
        host.classList.add("footer__middle--chrome");
        this.resize();
        this.sync();
      })
      .catch((error) => {
        if (this.slot === slot) {
          console.error("Chrome emblem model failed to load:", error);
          this.failed = true;
          this.unmount();
        }
      });
  }

  observe(host) {
    this.visibility?.disconnect();
    this.visibility = new IntersectionObserver(
      ([entry]) => {
        this.visible = entry.isIntersecting;
        this.sync();
      },
      { rootMargin: "0px 0px 100% 0px" },
    );
    this.visibility.observe(host);
  }

  /** A new page's footer: move the built emblem onto it and replay the entrance. */
  attach(host) {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.host?.classList.remove("footer__middle--chrome");
    this.host = host;
    this.frozen = false;
    this.visible = false;
    this.entrance = 0;
    this.entranceComplete = false;
    this.effects.reveal = 0;
    this.pushOffset.set(0, 0, 0);
    this.pushVelocity.set(0, 0, 0);
    this.proximity.set(0, 0, 0);
    Object.assign(this.tilt, { x: 0, y: 0, vx: 0, vy: 0 });
    this.slot.style.transition = "none";
    this.slot.style.opacity = "";
    this.slot.style.transform = "";
    if (this.rig) host.classList.add("footer__middle--chrome");
    this.observe(host);
    this.resize();
    this.sync();
  }

  /** Sizes and places the fixed slot over the footer image, as it will sit when the page is scrolled to the end. */
  place() {
    const rect = (this.host.querySelector("img") || this.host).getBoundingClientRect(),
      toEnd = Math.max(0, document.documentElement.scrollHeight - window.innerHeight - window.scrollY),
      size = Math.max(1, Math.round(rect.width * SLOT_SCALE));
    this.slot.style.width = `${size}px`;
    this.slot.style.height = `${size}px`;
    this.slot.style.left = `${(rect.left + (rect.width - size) / 2).toFixed(2)}px`;
    this.slot.style.top = `${(rect.top - toEnd + (rect.height - size) / 2).toFixed(2)}px`;
    return size;
  }

  resize() {
    if (!this.renderer || !this.slot) return;
    const width = this.place(),
      height = width;
    if (!this.layered) this.renderer.setSize(width, height, false);
    this.effects.resize(width, height);
    this.camera.aspect = width / height;
    const tanHalf = Math.tan(MathUtils.degToRad(this.camera.fov * 0.5)),
      fitH = this.modelSize.y * 0.78 * 1.14 * SLOT_SCALE,
      fitW = (this.modelSize.x * 0.78 * 1.14 * SLOT_SCALE) / this.camera.aspect;
    this.camera.position.set(0, 0, Math.max(fitH, fitW) / (2 * tanHalf) + this.modelSize.z * 0.39);
    this.camera.updateProjectionMatrix();
    this.draw();
  }

  /** Page leave: fade out and freeze. */
  leave(seconds = 0.3) {
    if (!this.slot) return;
    this.frozen = true;
    this.slot.style.transition = `opacity ${seconds}s ${CSS_EASE_IN}`;
    this.slot.style.opacity = "0";
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  sync() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    if (!this.frozen && (this.visible || this.entrance > 0) && this.rig && !document.hidden) {
      this.last = performance.now();
      this.frame = requestAnimationFrame((t) => this.tick(t));
    }
  }

  tick(now) {
    this.frame = 0;
    if (!this.slot || !this.slot.isConnected) return this.unmount();
    if (this.frozen) return;
    const dt = Math.min((now - this.last) / 1e3, 0.05);
    this.last = now;
    const follow = 1 - Math.exp(-dt * 3.2);
    this.pointer.x += (this.target.x - this.pointer.x) * follow;
    this.pointer.y += (this.target.y - this.pointer.y) * follow;
    this.reflectionTime += dt;
    this.floatTime += dt;
    this.material.envMapRotation.set(
      Math.sin(this.reflectionTime * 0.11) * MathUtils.degToRad(6) + (this.pointer.y - 0.5) * ENV_TILT_X,
      Math.sin(this.reflectionTime * 0.075) * MathUtils.degToRad(18) + (this.pointer.x - 0.5) * ENV_TILT_Y,
      0,
    );
    this.updateProximity(dt);
    this.place();
    this.updatePush(dt);
    this.updateEntrance(dt);
    this.updateTilt(dt);
    this.updateRig();
    this.updateEffects(now, dt);
    this.draw();
    if ((this.visible || this.entrance > 0) && !document.hidden) this.frame = requestAnimationFrame((t) => this.tick(t));
  }

  updateProximity(dt) {
    const rect = this.slot.getBoundingClientRect(),
      half = Math.max((rect.width / SLOT_SCALE) * 0.5, 1),
      dx = (this.pointer.x * window.innerWidth - (rect.left + rect.width * 0.5)) / half,
      dy = ((1 - this.pointer.y) * window.innerHeight - (rect.top + rect.height * 0.5)) / half,
      d = MathUtils.clamp(Math.hypot(dx, dy) / PROXIMITY_REACH, 0, 1),
      near = 1 - d * d * (3 - 2 * d),
      amount = this.pointerPresent && this.entranceComplete ? near : 0,
      k = 1 - Math.exp(-dt * 3.5);
    this.proximity.x += (-MathUtils.clamp(-dy, -1, 1) * LEAN_X * amount - this.proximity.x) * k;
    this.proximity.y += (MathUtils.clamp(dx, -1, 1) * LEAN_Y * amount - this.proximity.y) * k;
    this.proximity.z += (-0.65 * amount - this.proximity.z) * k;
  }

  updateTilt(dt) {
    const on = this.entranceComplete ? 1 : 0,
      goalX = ((this.pointer.y - 0.5) * TILT_X + this.proximity.x) * on,
      goalY = ((this.pointer.x - 0.5) * TILT_Y + this.proximity.y) * on,
      moveX = this.target.x - this.lastTarget.x,
      moveY = this.target.y - this.lastTarget.y;
    this.lastTarget.x = this.target.x;
    this.lastTarget.y = this.target.y;
    if (on && this.pointerPresent) {
      this.tilt.vy = MathUtils.clamp(this.tilt.vy + moveX * FLICK, -3, 3);
      this.tilt.vx = MathUtils.clamp(this.tilt.vx + moveY * FLICK * 0.8, -3, 3);
    }
    const w = TILT_FREQ;
    for (const [axis, velocity, goal] of [
      ["x", "vx", goalX],
      ["y", "vy", goalY],
    ]) {
      const accel = w * w * (goal - this.tilt[axis]) - 2 * TILT_DAMPING * w * this.tilt[velocity];
      this.tilt[velocity] += accel * dt;
      this.tilt[axis] += this.tilt[velocity] * dt;
    }
  }

  updatePush(dt) {
    const w = PUSH_SPRING,
      decay = Math.exp(-w * dt);
    for (const axis of ["x", "y", "z"]) {
      const x = this.pushOffset[axis],
        v = this.pushVelocity[axis],
        a = v + w * x;
      this.pushOffset[axis] = (x + a * dt) * decay;
      this.pushVelocity[axis] = (v - w * a * dt) * decay;
    }
  }

  updateEntrance(dt) {
    const row = this.host.closest(".footer__row") || this.host,
      vh = window.innerHeight,
      toEnd = Math.max(0, document.documentElement.scrollHeight - vh - window.scrollY),
      start = toEnd - row.getBoundingClientRect().top + vh * (1 + ENTRANCE_START_SCREENS),
      end = vh * ENTRANCE_END_SCREENS,
      goal = start <= end ? 1 : MathUtils.clamp((start - toEnd) / (start - end), 0, 1);
    this.entrance += (goal - this.entrance) * (1 - Math.exp(-dt * ENTRANCE_FOLLOW));
    if (Math.abs(goal - this.entrance) < 5e-4) this.entrance = goal;
  }

  updateRig() {
    const e = this.entrance,
      easeCubic = 1 - Math.pow(1 - e, 3),
      easeShift = 1 - Math.pow(1 - e, 1.6),
      easeTurn = 1 - Math.pow(1 - e, 2.2),
      px = this.pointer.x - 0.5,
      py = this.pointer.y - 0.5,
      t = this.floatTime,
      settled = MathUtils.smoothstep(e, 0.85, 1),
      floatY = (Math.sin(t * 0.9) * 0.65 + Math.sin(t * 0.53 + 1.3) * 0.35) * FLOAT_Y * settled,
      floatYaw = (Math.sin(t * 0.47 + 0.7) * 0.7 + Math.sin(t * 0.29 + 2.1) * 0.3) * FLOAT_ROT * settled,
      floatPitch = Math.sin(t * 0.61 + 0.4) * FLOAT_ROT * 0.6 * settled,
      floatRoll = Math.sin(t * 0.37 + 1.7) * FLOAT_ROT * 0.4 * settled;
    this.rig.scale.setScalar(0.78);
    this.rig.position.set(px * 0.2 * easeCubic, py * 0.12 * easeCubic + floatY, this.pushOffset.z + this.proximity.z);
    this.rig.rotation.set(
      this.tilt.x + floatPitch + this.pushOffset.x,
      ENTRANCE_YAW * (1 - easeTurn) + this.tilt.y + floatYaw + this.pushOffset.y,
      ENTRANCE_ROLL * (1 - easeTurn) + floatRoll,
    );
    const rect = this.slot.getBoundingClientRect(),
      centreY = parseFloat(this.slot.style.top) + rect.height * 0.5,
      rise = window.innerHeight - centreY + (rect.height * 0.5) / SLOT_SCALE,
      shiftX = window.innerWidth * ENTRANCE_SHIFT_X * (1 - easeShift),
      shiftY = rise * (1 - easeCubic);
    this.slot.style.transform = e < 1 ? `translate3d(${shiftX.toFixed(2)}px, ${shiftY.toFixed(2)}px, 0)` : "";
    this.entranceComplete = e > 0.97;
  }

  updateEffects(now, dt) {
    const goal = MathUtils.clamp(this.entrance / REVEAL_AT, 0, 1),
      step = MathUtils.clamp(goal - this.effects.reveal, -dt / (REVEAL_SECONDS * 0.4), dt / REVEAL_SECONDS);
    this.effects.reveal = this.entrance <= 0 ? 0 : MathUtils.clamp(this.effects.reveal + step, 0, 1);
    const rect = this.slot.getBoundingClientRect(),
      point = this.client && { x: this.client.x - rect.left, y: this.client.y - rect.top };
    if (!point != !this.onCanvas || (point && Math.hypot(point.x - this.onCanvas.x, point.y - this.onCanvas.y) > 0.5)) {
      this.onCanvas = point;
      this.effects.point(point);
    }
    this.scene.updateMatrixWorld();
    const size = parseFloat(this.slot.style.width) || 1;
    this.effects.update({
      now,
      camera: this.camera,
      model: this.model,
      size: this.modelSize,
      width: size,
      height: size,
      dpr: this.renderer.getPixelRatio(),
    });
  }

  /** A click on the emblem pushes it in where it was hit (a click beside it, inside its bounds, too). */
  press(e) {
    if (!this.rig || !this.entranceComplete || e.button > 0) return;
    const rect = this.slot.getBoundingClientRect();
    this.scene.updateMatrixWorld(true);
    this.raycaster.setFromCamera(
      new Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, 1 - ((e.clientY - rect.top) / rect.height) * 2),
      this.camera,
    );
    let hit = this.raycaster.intersectObjects(this.meshes, false)[0]?.point;
    if (!hit) {
      const plane = new Plane(new Vector3(0, 0, 1), -this.rig.position.z),
        onPlane = this.raycaster.ray.intersectPlane(plane, new Vector3()),
        box = new Box3().setFromObject(this.rig);
      if (!onPlane || onPlane.x < box.min.x || onPlane.x > box.max.x || onPlane.y < box.min.y || onPlane.y > box.max.y) return;
      hit = onPlane;
    }
    const local = this.rig.worldToLocal(hit.clone()),
      extent = new Box3().setFromObject(this.rig).getSize(new Vector3()),
      nx = MathUtils.clamp(local.x / Math.max((extent.x / this.rig.scale.x) * 0.5, 0.001), -1, 1),
      ny = MathUtils.clamp(local.y / Math.max((extent.y / this.rig.scale.y) * 0.5, 0.001), -1, 1);
    this.pushVelocity.z = Math.max(-70, this.pushVelocity.z - PUSH_DEPTH);
    this.pushVelocity.x = MathUtils.clamp(this.pushVelocity.x - ny * PUSH_TILT_X, -PUSH_TILT_MAX, PUSH_TILT_MAX);
    this.pushVelocity.y = MathUtils.clamp(this.pushVelocity.y + nx * PUSH_TILT_Y, -PUSH_TILT_MAX, PUSH_TILT_MAX);
  }

  draw() {
    if (!this.layered && this.renderer && this.rig) this.renderer.render(this.scene, this.camera);
  }

  unmount() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.visibility?.disconnect();
    if (this.onResize) window.removeEventListener("resize", this.onResize);
    if (this.onPress) window.removeEventListener("pointerdown", this.onPress);
    if (this.onScroll) window.removeEventListener("scroll", this.onScroll);
    clearTimeout(this.recheck);
    this.recheck = 0;
    this.host?.classList.remove("footer__middle--chrome");
    this.meshes?.forEach((m) => m.geometry.dispose());
    this.material?.dispose();
    this.effects?.dispose();
    this.studioTarget?.dispose();
    if (this.layered) this.removeView?.();
    else this.renderer?.dispose();
    this.removeView = null;
    this.slot?.remove();
    this.slot = this.renderer = this.rig = this.model = this.material = this.effects = this.studioTarget = this.visibility = null;
    this.entranceComplete = false;
    this.frozen = false;
    this.host = null;
  }
}
