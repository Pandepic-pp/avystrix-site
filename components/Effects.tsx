"use client";

import { useEffect } from "react";
import { useCalm } from "@/lib/use-calm";

const MAX_BEND = 6; // degrees

/** Jelly cards and the cursor ripple. Both are off in Calm mode and with reduced motion. */
export default function Effects() {
  const calm = useCalm();

  useEffect(() => {
    document.documentElement.toggleAttribute("data-calm", calm);
    if (calm) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    let stopJelly = () => {};
    let stopCursor = () => {};

    const startJelly = () => {
      const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-jelly]"));
      if (!cards.length) return () => {};
      let lastY = window.scrollY;
      let lastTime = performance.now();
      let target = 0;
      let bend = 0;
      let speed = 0;
      let frame = 0;
      const step = (now: number) => {
        const dt = Math.min((now - lastTime) / 1000, 1 / 30);
        lastTime = now;
        // A spring pulls the bend towards the scroll speed, so it wobbles as it settles.
        speed += ((target - bend) * 170 - speed * 13) * dt;
        bend += speed * dt;
        target *= Math.exp(-dt * 9);
        const resting = Math.abs(bend) < 0.02 && Math.abs(speed) < 0.1 && Math.abs(target) < 0.02;
        const value = resting ? 0 : Math.max(-MAX_BEND, Math.min(MAX_BEND, bend));
        for (const card of cards) {
          card.style.transform = value
            ? `skewY(${value * 0.6}deg) scaleY(${1 + Math.abs(value) * 0.008})`
            : "";
        }
        frame = resting ? 0 : requestAnimationFrame(step);
      };
      const onScroll = () => {
        const delta = window.scrollY - lastY;
        lastY = window.scrollY;
        // A very large jump is a link click, not a scroll.
        if (Math.abs(delta) > window.innerHeight * 0.6) return;
        target = Math.max(-MAX_BEND, Math.min(MAX_BEND, delta * 0.14));
        if (!frame) {
          lastTime = performance.now();
          frame = requestAnimationFrame(step);
        }
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => {
        window.removeEventListener("scroll", onScroll);
        cancelAnimationFrame(frame);
        for (const card of cards) card.style.transform = "";
      };
    };

    // A small ring that follows the mouse. The normal cursor stays visible.
    const startCursor = () => {
      const ring = document.createElement("span");
      ring.className = "cursor-ring";
      ring.setAttribute("aria-hidden", "true");
      document.body.appendChild(ring);
      let x = 0, y = 0, rx = 0, ry = 0, frame = 0;
      const step = () => {
        rx += (x - rx) * 0.22;
        ry += (y - ry) * 0.22;
        ring.style.translate = `${rx}px ${ry}px`;
        frame = Math.hypot(x - rx, y - ry) > 0.3 ? requestAnimationFrame(step) : 0;
      };
      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        x = event.clientX;
        y = event.clientY;
        if (!ring.classList.contains("on")) { rx = x; ry = y; ring.classList.add("on"); }
        if (!frame) frame = requestAnimationFrame(step);
      };
      const onDown = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        ring.classList.remove("pulse");
        void ring.offsetWidth; // restart the animation
        ring.classList.add("pulse");
      };
      const onLeave = () => ring.classList.remove("on");
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      return () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerdown", onDown);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        cancelAnimationFrame(frame);
        ring.remove();
      };
    };

    const apply = () => {
      stopJelly();
      stopCursor();
      stopJelly = reduced.matches ? () => {} : startJelly();
      stopCursor = !reduced.matches && fine.matches ? startCursor() : () => {};
    };
    apply();
    reduced.addEventListener("change", apply);
    return () => {
      reduced.removeEventListener("change", apply);
      stopJelly();
      stopCursor();
    };
  }, [calm]);

  return null;
}
