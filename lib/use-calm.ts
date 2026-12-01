"use client";

import { useSyncExternalStore } from "react";

// Calm mode is shared by the header, the hero and the effects.
const KEY = "avystrix-calm";
const EVENT = "avystrix-calm-change";
let memory = false; // used if the browser blocks storage

function read(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return memory;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function setCalm(value: boolean) {
  memory = value;
  try { localStorage.setItem(KEY, value ? "1" : "0"); } catch {}
  window.dispatchEvent(new Event(EVENT));
}

export function useCalm(): boolean {
  return useSyncExternalStore(subscribe, read, () => false);
}
