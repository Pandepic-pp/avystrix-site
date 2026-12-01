import * as THREE from "three";
import { GPUComputationRenderer } from "three/examples/jsm/misc/GPUComputationRenderer.js";
import { ART, PORTRAIT_QUERY } from "./art";

export type WaveOptions = {
  host: HTMLElement;
  /** Particles per side. 300 gives 90,000 dots. */
  side: number;
  onReady?: () => void;
  /** Called with the average frames per second, about once every second. */
  onFps?: (fps: number) => void;
  /** Called if the graphics context is lost. */
  onFail?: () => void;
};

export type WaveHandle = {
  setPaused: (paused: boolean) => void;
  destroy: () => void;
};

type Art = { posX: number; posY: number; src: string };

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src}`));
    img.src = src;
  });
}

/** Small seeded random generator, so the dots look the same on every visit. */
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Splits the image into a plain background (sky and sea, taken from the left edge)
 * and dots placed where the picture differs from it: wave, sun, spray, reflections.
 */
function sampleImage(img: HTMLImageElement, count: number) {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  const px = ctx.getImageData(0, 0, w, h).data;

  // Background colour for each row: the average of a strip on the left edge.
  const strip = Math.round(w * 0.06);
  const raw = new Float32Array(h * 3);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < strip; x++) {
      const i = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) raw[y * 3 + c] += px[i + c] / strip;
    }
  }
  const backdrop = new Uint8Array(h * 4);
  for (let y = 0; y < h; y++) {
    for (let c = 0; c < 3; c++) {
      let sum = 0, n = 0;
      for (let k = -2; k <= 2; k++) {
        const yy = y + k;
        if (yy < 0 || yy >= h) continue;
        sum += raw[yy * 3 + c];
        n++;
      }
      backdrop[y * 4 + c] = Math.round(sum / n);
    }
    backdrop[y * 4 + 3] = 255;
  }

  // How much each pixel stands out from the background.
  const step = 2;
  const cols = Math.floor(w / step);
  const rows = Math.floor(h / step);
  const weight = new Float32Array(cols * rows);
  let total = 0;
  for (let r = 0; r < rows; r++) {
    for (let q = 0; q < cols; q++) {
      const x = q * step, y = r * step;
      const i = (y * w + x) * 4;
      const diff = Math.hypot(
        px[i] - backdrop[y * 4],
        px[i + 1] - backdrop[y * 4 + 1],
        px[i + 2] - backdrop[y * 4 + 2],
      );
      const t = Math.min(1, Math.max(0, (diff - 7) / 30));
      const v = t * t * (3 - 2 * t);
      weight[r * cols + q] = v;
      total += v;
    }
  }

  const home = new Float32Array(count * 4);
  const colour = new Uint8Array(count * 3);
  const random = mulberry32(7);
  const gap = total / count;
  let acc = 0, next = gap * 0.5, made = 0;
  for (let n = 0; n < weight.length && made < count; n++) {
    acc += weight[n];
    while (acc >= next && made < count) {
      const x = Math.min(w - 1, Math.max(0, (n % cols) * step + (random() - 0.5) * step * 2));
      const y = Math.min(h - 1, Math.max(0, Math.floor(n / cols) * step + (random() - 0.5) * step * 2));
      home.set([x, y, random(), random()], made * 4);
      const i = (Math.round(y) * w + Math.round(x)) * 4;
      colour.set([px[i], px[i + 1], px[i + 2]], made * 3);
      made++;
      next += gap;
    }
  }

  // Dot diameter in image pixels: large enough to leave no holes in the wave.
  const dotSize = Math.max(2.6, Math.sqrt((total * step * step) / count) * 2.15);
  return { w, h, home, colour, backdrop, dotSize };
}

const physics = /* glsl */ `
uniform sampler2D uHome;
uniform vec2 uPointer;
uniform vec2 uPointerVel;
uniform float uPointerOn;
uniform float uRadius;
uniform float uPxScale;   // image pixels per screen pixel
uniform vec3 uRipple;     // x, y, age in seconds
uniform float uDt;

void main() {
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec4 state = texture2D(textureState, uv);   // offset.xy, velocity.xy
  vec4 home = texture2D(uHome, uv);
  vec2 offset = state.xy;
  vec2 vel = state.zw;
  vec2 pos = home.xy + offset;

  // Spring back home. Each dot has a slightly different stiffness.
  vec2 force = -offset * (34.0 + 26.0 * home.z) - vel * (6.0 + 2.0 * home.w);

  vec2 away = pos - uPointer;
  float d = length(away);
  if (uPointerOn > 0.5 && d < uRadius) {
    float f = 1.0 - d / uRadius;
    vec2 dir = d > 0.001 ? away / d : vec2(0.0, -1.0);
    force += dir * f * f * 11000.0 * uPxScale * (0.6 + 0.8 * home.w);
    force += uPointerVel * f * 5.0;
  }

  if (uRipple.z >= 0.0) {
    vec2 fromRipple = pos - uRipple.xy;
    float rd = length(fromRipple);
    float band = (rd - uRipple.z * 900.0 * uPxScale) / (36.0 * uPxScale);
    float push = exp(-band * band) * exp(-uRipple.z * 2.6);
    force += (rd > 0.001 ? fromRipple / rd : vec2(0.0)) * push * 6500.0 * uPxScale;
  }

  vel += force * uDt;
  offset += vel * uDt;
  gl_FragColor = vec4(offset, vel);
}
`;

const dotVertex = /* glsl */ `
uniform sampler2D uState;
uniform sampler2D uHome;
uniform vec2 uView;     // canvas size in CSS pixels
uniform vec3 uCover;    // offset.x, offset.y, scale
uniform float uPointSize;
uniform float uTime;
attribute vec2 aRef;
attribute vec3 aColour;
varying vec3 vColour;

void main() {
  vec4 home = texture2D(uHome, aRef);
  vec4 state = texture2D(uState, aRef);
  float phase = home.z * 6.2831;
  vec2 drift = vec2(sin(uTime * 0.9 + phase), cos(uTime * 0.7 + phase)) * 0.55;
  vec2 screen = (home.xy + state.xy + drift) * uCover.z + uCover.xy;
  vec2 clip = screen / uView * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = uPointSize * (0.82 + 0.36 * home.w);
  // Moving dots catch a little more light.
  vColour = aColour * (1.0 + min(length(state.zw) / 1400.0, 0.35));
}
`;

const dotFragment = /* glsl */ `
varying vec3 vColour;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float alpha = 1.0 - smoothstep(0.36, 0.5, d);
  if (alpha < 0.02) discard;
  gl_FragColor = vec4(vColour, alpha);
}
`;

const backVertex = /* glsl */ `
void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const backFragment = /* glsl */ `
uniform sampler2D uBack;
uniform vec3 uCover;
uniform vec2 uView;
uniform float uImageHeight;
uniform float uDpr;
void main() {
  float screenY = uView.y - gl_FragCoord.y / uDpr;
  float v = clamp((screenY - uCover.y) / uCover.z / uImageHeight, 0.0, 1.0);
  gl_FragColor = vec4(texture2D(uBack, vec2(0.5, v)).rgb, 1.0);
}
`;

export async function createWave(options: WaveOptions): Promise<WaveHandle> {
  const { host, side } = options;
  const art: Art = matchMedia(PORTRAIT_QUERY).matches ? ART.portrait : ART.landscape;
  const count = side * side;
  const img = await loadImage(art.src);
  const sample = sampleImage(img, count);

  const renderer = new THREE.WebGLRenderer({
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
  });
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(dpr);

  const gpu = new GPUComputationRenderer(side, side, renderer);
  gpu.setDataType(THREE.HalfFloatType);

  const homeTexture = new THREE.DataTexture(sample.home, side, side, THREE.RGBAFormat, THREE.FloatType);
  homeTexture.needsUpdate = true;

  const start = gpu.createTexture(); // all zeros: every dot starts at home, not moving
  const variable = gpu.addVariable("textureState", physics, start);
  gpu.setVariableDependencies(variable, [variable]);
  const u = variable.material.uniforms;
  u.uHome = { value: homeTexture };
  u.uPointer = { value: new THREE.Vector2(-1e5, -1e5) };
  u.uPointerVel = { value: new THREE.Vector2() };
  u.uPointerOn = { value: 0 };
  u.uRadius = { value: 100 };
  u.uPxScale = { value: 1 };
  u.uRipple = { value: new THREE.Vector3(0, 0, -1) };
  u.uDt = { value: 1 / 60 };

  const error = gpu.init();
  if (error) {
    gpu.dispose();
    renderer.dispose();
    throw new Error(error);
  }

  const geometry = new THREE.BufferGeometry();
  const refs = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    refs[i * 2] = ((i % side) + 0.5) / side;
    refs[i * 2 + 1] = (Math.floor(i / side) + 0.5) / side;
  }
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute("aRef", new THREE.BufferAttribute(refs, 2));
  geometry.setAttribute("aColour", new THREE.BufferAttribute(sample.colour, 3, true));

  const view = new THREE.Vector2(1, 1);
  const cover = new THREE.Vector3(0, 0, 1);

  const dots = new THREE.ShaderMaterial({
    vertexShader: dotVertex,
    fragmentShader: dotFragment,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uState: { value: null },
      uHome: { value: homeTexture },
      uView: { value: view },
      uCover: { value: cover },
      uPointSize: { value: 3 },
      uTime: { value: 0 },
    },
  });

  const backTexture = new THREE.DataTexture(sample.backdrop, 1, sample.h);
  backTexture.magFilter = THREE.LinearFilter;
  backTexture.minFilter = THREE.LinearFilter;
  backTexture.needsUpdate = true;
  const back = new THREE.ShaderMaterial({
    vertexShader: backVertex,
    fragmentShader: backFragment,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uBack: { value: backTexture },
      uCover: { value: cover },
      uView: { value: view },
      uImageHeight: { value: sample.h },
      uDpr: { value: dpr },
    },
  });

  const quad = new THREE.PlaneGeometry(2, 2);
  const backMesh = new THREE.Mesh(quad, back);
  backMesh.renderOrder = 0;
  const points = new THREE.Points(geometry, dots);
  points.renderOrder = 1;
  backMesh.frustumCulled = points.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(backMesh, points);
  const camera = new THREE.Camera();

  const canvas = renderer.domElement;
  canvas.className = "wave-canvas";
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);

  const resize = () => {
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    view.set(width, height);
    // Same maths as CSS object-fit: cover, so the canvas lines up with the still image.
    const scale = Math.max(width / sample.w, height / sample.h);
    cover.set((width - sample.w * scale) * art.posX, (height - sample.h * scale) * art.posY, scale);
    dots.uniforms.uPointSize.value = sample.dotSize * scale * dpr;
    u.uPxScale.value = 1 / scale;
    u.uRadius.value = Math.min(120, width * 0.16) / scale;
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  // Pointer input, converted from screen pixels to image pixels.
  const pointer = new THREE.Vector2(-1e5, -1e5);
  const previous = new THREE.Vector2(-1e5, -1e5);
  let pointerOn = false;
  let rippleAge = -1;
  const toImage = (event: PointerEvent) => {
    const box = host.getBoundingClientRect();
    return new THREE.Vector2(
      (event.clientX - box.left - cover.x) / cover.z,
      (event.clientY - box.top - cover.y) / cover.z,
    );
  };
  const ripple = (at: THREE.Vector2) => {
    rippleAge = 0;
    u.uRipple.value.set(at.x, at.y, 0);
  };
  const push = (event: PointerEvent) => {
    const p = toImage(event);
    if (!pointerOn) previous.copy(p);
    pointer.copy(p);
    pointerOn = true;
  };
  const release = () => { pointerOn = false; };

  // Fingers: a tap makes a ripple, a sideways drag pushes the dots,
  // and an up or down swipe is left to the browser so the page scrolls.
  let touch: { id: number; x: number; y: number; at: number; kind: "unknown" | "drag" | "scroll" } | null = null;

  const onDown = (event: PointerEvent) => {
    if ((event.target as Element).closest("a, button")) return;
    if (event.pointerType === "mouse") {
      push(event);
      ripple(pointer);
    } else if (event.isPrimary) {
      touch = { id: event.pointerId, x: event.clientX, y: event.clientY, at: event.timeStamp, kind: "unknown" };
    }
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerType === "mouse") {
      push(event);
      return;
    }
    if (!touch || touch.id !== event.pointerId) return;
    if (touch.kind === "unknown") {
      const dx = Math.abs(event.clientX - touch.x);
      const dy = Math.abs(event.clientY - touch.y);
      if (Math.max(dx, dy) < 8) return;
      touch.kind = dx > dy ? "drag" : "scroll";
    }
    if (touch.kind === "drag") push(event);
  };
  const onUp = (event: PointerEvent) => {
    if (event.pointerType === "mouse") return;
    if (!touch || touch.id !== event.pointerId) return;
    if (touch.kind === "unknown" && event.timeStamp - touch.at < 600) ripple(toImage(event));
    touch = null;
    release();
  };
  // The browser cancels the pointer when it starts scrolling the page.
  const onCancel = (event: PointerEvent) => {
    if (touch?.id === event.pointerId) touch = null;
    release();
  };
  const onLeave = (event: PointerEvent) => {
    if (event.pointerType === "mouse") release();
  };

  // Listen on the whole stage, because the headline sits on top of the canvas.
  const stage = host.parentElement?.closest<HTMLElement>(".stage") ?? host;
  stage.addEventListener("pointermove", onMove, { passive: true });
  stage.addEventListener("pointerdown", onDown, { passive: true });
  stage.addEventListener("pointerleave", onLeave);
  stage.addEventListener("pointerup", onUp);
  stage.addEventListener("pointercancel", onCancel);

  const onLost = (event: Event) => {
    event.preventDefault();
    options.onFail?.();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  let paused = false;
  let frame = 0;
  let last = 0;
  let owed = 0;
  let time = 0;
  let frames = 0;
  let windowStart = 0;
  let ready = false;
  const STEP = 1 / 60;

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const delta = last ? Math.min((now - last) / 1000, 0.1) : STEP;
    last = now;
    time += delta;
    owed += delta;

    // Fixed physics steps, so the spring feels the same on 60 Hz and 144 Hz screens.
    let steps = 0;
    while (owed >= STEP && steps < 3) {
      if (pointerOn) {
        u.uPointerVel.value.subVectors(pointer, previous).divideScalar(STEP).clampLength(0, 2600);
        previous.copy(pointer);
      }
      u.uPointer.value.copy(pointer);
      u.uPointerOn.value = pointerOn ? 1 : 0;
      if (rippleAge >= 0) {
        rippleAge += STEP;
        if (rippleAge > 1.6) rippleAge = -1;
      }
      u.uRipple.value.z = rippleAge;
      gpu.compute();
      owed -= STEP;
      steps++;
    }
    if (steps === 3) owed = 0;

    dots.uniforms.uState.value = gpu.getCurrentRenderTarget(variable).texture;
    dots.uniforms.uTime.value = time;
    renderer.render(scene, camera);

    if (!ready) {
      ready = true;
      options.onReady?.();
      // One small ripple from the sun when the picture turns into dots.
      ripple(new THREE.Vector2(sample.w * (art === ART.portrait ? 0.35 : 0.5), sample.h * (art === ART.portrait ? 0.75 : 0.65)));
    }

    frames++;
    if (!windowStart) windowStart = now;
    if (now - windowStart >= 1000) {
      options.onFps?.((frames * 1000) / (now - windowStart));
      frames = 0;
      windowStart = now;
    }
  };

  const run = () => {
    cancelAnimationFrame(frame);
    last = owed = frames = windowStart = 0;
    if (!paused && !document.hidden) frame = requestAnimationFrame(tick);
  };
  document.addEventListener("visibilitychange", run);
  run();

  return {
    setPaused(value) {
      if (value === paused) return;
      paused = value;
      run();
    },
    destroy() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", run);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointerleave", onLeave);
      stage.removeEventListener("pointerup", onUp);
      stage.removeEventListener("pointercancel", onCancel);
      canvas.removeEventListener("webglcontextlost", onLost);
      geometry.dispose();
      quad.dispose();
      dots.dispose();
      back.dispose();
      homeTexture.dispose();
      backTexture.dispose();
      gpu.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
