"use client";

import { useEffect, useState } from "react";

const STOPS = [
  { id: "main", label: "Surface" },
  { id: "underwater", label: "Dive" },
  { id: "services", label: "Reef" },
  { id: "work", label: "Proof" },
  { id: "route", label: "Route" },
  { id: "contact", label: "Shore" },
];

export default function DepthMeter() {
  const [active, setActive] = useState("main");

  useEffect(() => {
    const update = () => {
      const line = window.innerHeight * 0.5;
      let current = STOPS[0].id;
      for (const stop of STOPS) {
        const el = document.getElementById(stop.id);
        if (el && el.getBoundingClientRect().top <= line) current = stop.id;
      }
      // The last section may be too short to reach the middle of the screen.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4)
        current = STOPS[STOPS.length - 1].id;
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <nav className="depth" aria-label="Page sections">
      {STOPS.map((stop) => (
        <a key={stop.id} href={`#${stop.id}`} aria-current={active === stop.id ? "true" : undefined}>
          <span className="depth-label">{stop.label}</span>
          <span className="depth-tick" aria-hidden="true" />
        </a>
      ))}
    </nav>
  );
}
