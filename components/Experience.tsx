"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ART, PORTRAIT_QUERY } from "@/lib/art";
import { detectMode, isTouch, type ModeResult } from "@/lib/mode";
import { measureO } from "@/lib/glyph";
import type { WaveHandle } from "@/lib/wave";
import ContactForm from "./ContactForm";

const CALM_KEY = "avystrix-calm";
// Leave unset for the mock form. Set it at build time to send to a real endpoint.
const CONTACT_ENDPOINT = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (from: number, to: number, v: number) => {
  const t = clamp((v - from) / (to - from));
  return t * t * (3 - 2 * t);
};

export default function Experience() {
  // The server always renders the Still version. Effects are added in the browser.
  const [info, setInfo] = useState<ModeResult>({ mode: "still", reason: "loading", forced: false });
  const [calm, setCalm] = useState(false);
  const [booted, setBooted] = useState(false);
  const [waveReady, setWaveReady] = useState(false);
  const [debug, setDebug] = useState(false);
  const [touch, setTouch] = useState(false);
  const [fps, setFps] = useState<number | null>(null);

  const diveRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const waveHostRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const waterRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLParagraphElement>(null);
  const oRef = useRef<HTMLSpanElement>(null);
  const baselineRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<SVGSVGElement>(null);
  const ringPathRef = useRef<SVGPathElement>(null);
  const waveRef = useRef<WaveHandle | null>(null);
  const underRef = useRef(false);

  const mode = info.mode;

  useEffect(() => {
    let saved = false;
    try { saved = localStorage.getItem(CALM_KEY) === "1"; } catch {}
    setCalm(saved);
    setDebug(new URLSearchParams(location.search).has("debug"));
    setBooted(true);
  }, []);

  useEffect(() => {
    if (!booted) return;
    const apply = () => setInfo(detectMode(calm));
    apply();
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [booted, calm]);

  const toggleCalm = () => {
    const next = !calm;
    try { localStorage.setItem(CALM_KEY, next ? "1" : "0"); } catch {}
    window.scrollTo(0, 0);
    setCalm(next);
  };

  // Particle wave (Full mode only). The 3D code is downloaded only here.
  useEffect(() => {
    if (mode !== "full" || !waveHostRef.current) return;
    const host = waveHostRef.current;
    let cancelled = false;
    let slowSeconds = 0;
    let seconds = 0;
    let orientationQuery: MediaQueryList | null = null;

    const fallBack = (reason: string) => setInfo({ mode: "lite", reason, forced: false });

    const start = async () => {
      try {
        const { createWave } = await import("@/lib/wave");
        if (cancelled) return;
        const touch = isTouch();
        setTouch(touch);
        const handle = await createWave({
          host,
          side: touch ? 200 : 300, // 40,000 dots on touch screens, 90,000 on desktop
          onReady: () => setWaveReady(true),
          onFail: () => fallBack("the graphics context was lost"),
          onFps: (value) => {
            setFps(Math.round(value));
            seconds += 1;
            if (info.forced || seconds <= 2) return; // ignore warm-up
            slowSeconds = value < 45 ? slowSeconds + 1 : 0;
            if (slowSeconds >= 2) fallBack("frame rate stayed below 45");
          },
        });
        if (cancelled) { handle.destroy(); return; }
        handle.setPaused(underRef.current);
        waveRef.current = handle;
      } catch (error) {
        console.warn("Particle wave could not start", error);
        if (!cancelled) fallBack("the particle wave could not start");
      }
    };

    // Rebuild the dots with the other image when a screen is rotated.
    const restart = () => {
      waveRef.current?.destroy();
      waveRef.current = null;
      setWaveReady(false);
      seconds = slowSeconds = 0;
      void start();
    };
    orientationQuery = matchMedia(PORTRAIT_QUERY);
    orientationQuery.addEventListener("change", restart);

    const timer = window.setTimeout(() => void start(), 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      orientationQuery?.removeEventListener("change", restart);
      waveRef.current?.destroy();
      waveRef.current = null;
      setWaveReady(false);
      setFps(null);
    };
  }, [mode, info.forced]);

  // Lite mode: a light CSS ripple where the water is tapped.
  useEffect(() => {
    const stage = stageRef.current;
    if (mode !== "lite" || !stage) return;
    const onDown = (event: PointerEvent) => {
      if ((event.target as Element).closest("a, button")) return;
      const box = stage.getBoundingClientRect();
      const ring = document.createElement("span");
      ring.className = "tap-ripple";
      ring.style.left = `${event.clientX - box.left}px`;
      ring.style.top = `${event.clientY - box.top}px`;
      ring.addEventListener("animationend", () => ring.remove());
      stage.appendChild(ring);
    };
    stage.addEventListener("pointerdown", onDown);
    return () => {
      stage.removeEventListener("pointerdown", onDown);
      stage.querySelectorAll(".tap-ripple").forEach((el) => el.remove());
    };
  }, [mode]);

  // Letter portal (Full and Lite).
  useEffect(() => {
    if (mode === "still") return;
    const dive = diveRef.current!;
    const stage = stageRef.current!;
    const surface = surfaceRef.current!;
    const water = waterRef.current!;
    const line = lineRef.current!;
    const letter = oRef.current!;
    const baseline = baselineRef.current!;
    const ring = ringRef.current!;
    const path = ringPathRef.current!;
    const fades = Array.from(stage.querySelectorAll<HTMLElement>("[data-fade]"));
    gsap.registerPlugin(ScrollTrigger);

    let shape = { x: 0, y: 0, orx: 0, ory: 0, irx: 0, iry: 0, max: 1 };
    let progress = 0;
    let alive = true;

    const measure = () => {
      const style = getComputedStyle(letter);
      const size = parseFloat(style.fontSize);
      const glyph = measureO(style.fontFamily, style.fontWeight);
      if (!glyph) return;
      const stageBox = stage.getBoundingClientRect();
      const letterBox = letter.getBoundingClientRect();
      const baseY = baseline.getBoundingClientRect().bottom;
      const x = letterBox.left - stageBox.left + glyph.cx * size;
      const y = baseY - stageBox.top + glyph.cy * size;
      const irx = glyph.innerRx * size;
      const iry = glyph.innerRy * size;
      const farX = Math.max(x, stageBox.width - x);
      const farY = Math.max(y, stageBox.height - y);
      // Zoom needed for the hole of the letter to cover the farthest corner.
      const max = Math.hypot(farX / irx, farY / iry) * 1.04;
      shape = { x, y, orx: glyph.outerRx * size, ory: glyph.outerRy * size, irx, iry, max };
      ring.setAttribute("viewBox", `0 0 ${stageBox.width} ${stageBox.height}`);
      render(progress);
    };

    const oval = (x: number, y: number, rx: number, ry: number) =>
      `M ${x - rx} ${y} a ${rx} ${ry} 0 1 0 ${rx * 2} 0 a ${rx} ${ry} 0 1 0 ${-rx * 2} 0 Z`;

    const render = (p: number) => {
      progress = p;
      if (!shape.irx) return;
      const zoom = clamp((p - 0.04) / 0.72);
      // Exponential zoom feels like a steady speed.
      const scale = Math.exp(zoom * zoom * (3 - 2 * zoom) * Math.log(shape.max));
      const open = zoom >= 1;
      water.style.clipPath = open
        ? "none"
        : `ellipse(${shape.irx * scale}px ${shape.iry * scale}px at ${shape.x}px ${shape.y}px)`;
      path.setAttribute(
        "d",
        `${oval(shape.x, shape.y, shape.orx * scale, shape.ory * scale)} ${oval(shape.x, shape.y, shape.irx * scale, shape.iry * scale)}`,
      );
      ring.style.visibility = open ? "hidden" : "visible";
      letter.style.color = "transparent"; // the vector ring stands in for the letter

      const fade = 1 - smooth(0.04, 0.24, p);
      for (const el of fades) {
        el.style.opacity = String(fade);
        el.style.visibility = fade < 0.02 ? "hidden" : "visible";
      }
      // A slight push towards the wave while diving.
      surface.style.transform = `scale(${1 + zoom * 0.12})`;
      surface.style.transformOrigin = `${shape.x}px ${shape.y}px`;

      const reveal = smooth(0.72, 0.9, p);
      line.style.opacity = String(reveal);
      line.style.transform = `translateY(${(1 - reveal) * 28}px)`;

      underRef.current = open;
      waveRef.current?.setPaused(open);
    };

    const trigger = ScrollTrigger.create({
      trigger: dive,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => render(self.progress),
    });

    const observer = new ResizeObserver(() => { measure(); ScrollTrigger.refresh(); });
    observer.observe(stage);
    void document.fonts.ready.then(() => {
      if (!alive) return;
      progress = trigger.progress;
      measure();
    });

    return () => {
      alive = false;
      observer.disconnect();
      trigger.kill();
      underRef.current = false;
      water.style.clipPath = "";
      surface.style.transform = "";
      line.style.opacity = line.style.transform = "";
      letter.style.color = "";
      ring.style.visibility = "";
      path.setAttribute("d", "");
      for (const el of fades) el.style.opacity = el.style.visibility = "";
    };
  }, [mode]);

  const diveIn = useCallback(() => {
    if (mode === "still") {
      waterRef.current?.scrollIntoView();
      return;
    }
    const dive = diveRef.current!;
    window.scrollTo({ top: dive.offsetTop + dive.offsetHeight - window.innerHeight, behavior: "smooth" });
  }, [mode]);

  const hint =
    mode === "full"
      ? touch ? "Tap the water, or swipe it sideways." : "Go on, touch the water."
      : mode === "lite" ? "Go on, tap the water." : null;

  return (
    <div className={`site mode-${mode}`}>
      <header className="top">
        <a className="brand" href="#top">Avystrix</a>
        <div className="top-actions">
          <button type="button" className="calm" aria-pressed={calm} onClick={toggleCalm}>
            <span className="dot" aria-hidden="true" />
            Calm mode
          </button>
          <a className="button primary small" href="#contact">Start a project</a>
        </div>
      </header>

      <main id="top">
        <section className="dive" ref={diveRef}>
          <div className="stage" ref={stageRef}>
            <div className="surface" ref={surfaceRef}>
              <picture>
                <source media={PORTRAIT_QUERY} srcSet={ART.portrait.src} />
                <img
                  className="poster"
                  src={ART.landscape.src}
                  alt="A large ocean wave curling in front of an orange setting sun"
                  fetchPriority="high"
                  style={{
                    "--pos-x": `${ART.landscape.posX * 100}%`,
                    "--pos-y": `${ART.landscape.posY * 100}%`,
                    "--pos-x-portrait": `${ART.portrait.posX * 100}%`,
                    "--pos-y-portrait": `${ART.portrait.posY * 100}%`,
                  } as React.CSSProperties}
                />
              </picture>
              <div className={`wave-host ${waveReady ? "ready" : ""}`} ref={waveHostRef} />
            </div>
            <div className="shade" aria-hidden="true" data-fade />

            <div className="hero">
              <p className="eyebrow" data-fade>Avystrix · Digital product and growth studio</p>
              <h1 aria-label="We build beyond the surface.">
                <span aria-hidden="true">
                  <span className="row" data-fade>We build</span>
                  <span className="row">
                    <span data-fade>bey</span>
                    <span className="portal-o" ref={oRef}>
                      <span className="baseline" ref={baselineRef} />o
                    </span>
                    <span data-fade>nd</span>
                  </span>
                  <span className="row" data-fade>the surface.</span>
                </span>
              </h1>
              <p className="sub" data-fade>
                Websites, apps, business software and AI systems. Plus the SEO, GEO and marketing that get them found.
              </p>
              <div className="actions" data-fade>
                <a className="button primary" href="#contact">Start a project</a>
                <button type="button" className="button ghost" onClick={diveIn}>Dive in</button>
              </div>
            </div>
            {hint && <p className="hint" data-fade>{hint}</p>}

            <div className="water" ref={waterRef}>
              <img src="/img/underwater.webp" alt="" />
              <p className="water-line" ref={lineRef}>The good stuff is down here.</p>
            </div>
            <svg className="ring" ref={ringRef} aria-hidden="true">
              <path ref={ringPathRef} fillRule="evenodd" />
            </svg>
          </div>
        </section>

        <section className="next" id="contact">
          <h2>Got something to build?</h2>
          <p>Tell us where you want to go.</p>
          <ContactForm endpoint={CONTACT_ENDPOINT} />
        </section>
      </main>

      {debug && (
        <p className="debug" role="status">
          {mode} mode: {info.reason}
          {fps !== null && ` · ${fps} fps`}
        </p>
      )}
    </div>
  );
}
