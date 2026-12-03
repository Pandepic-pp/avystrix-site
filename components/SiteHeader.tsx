"use client";

import { useEffect, useState } from "react";
import { NAV } from "@/lib/site";
import { setCalm, useCalm } from "@/lib/use-calm";
import Logo from "./Logo";

export default function SiteHeader() {
  const calm = useCalm();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      document.getElementById("menu-button")?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const toggleCalm = () => {
    // The home hero changes height between modes, so go back to its start there.
    if (location.pathname === "/") window.scrollTo(0, 0);
    setOpen(false);
    setCalm(!calm);
  };

  const calmButton = (className: string) => (
    <button type="button" className={`calm ${className}`} aria-pressed={calm} onClick={toggleCalm}>
      <span className="dot" aria-hidden="true" />
      Calm mode
    </button>
  );

  return (
    <header className={`top ${solid || open ? "solid" : ""}`}>
      <a className="skip" href="#main">Skip to content</a>
      <a className="brand" href="/"><Logo variant="header" /></a>
      <nav className="nav-wide" aria-label="Main">
        {NAV.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
      </nav>
      <div className="top-actions">
        {calmButton("calm-wide")}
        <a className="button primary small" href="/#contact" onClick={() => setOpen(false)}>Start a project</a>
        <button
          type="button"
          id="menu-button"
          className="menu-button"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      <nav className="nav-panel" id="menu" aria-label="Menu" hidden={!open}>
        {NAV.map((item) => (
          <a key={item.href} href={item.href} onClick={() => setOpen(false)}>{item.label}</a>
        ))}
        <a href="/#contact" onClick={() => setOpen(false)}>Start a project</a>
        {calmButton("")}
      </nav>
      <span className="horizon-load" aria-hidden="true" />
    </header>
  );
}
