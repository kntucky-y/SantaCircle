"use client";

import { useSyncExternalStore } from "react";

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void): () => void {
  const setting = matchMedia(REDUCED);
  setting.addEventListener("change", onChange);
  return () => setting.removeEventListener("change", onChange);
}

/**
 * Whether this device asks for less motion. The server can't know, so the browser's first render says
 * no as well and corrects itself right after. Motion's `useReducedMotion` answers on that first render,
 * which no longer matches the server's HTML and makes React rebuild the page.
 */
export function useStill(): boolean {
  return useSyncExternalStore(subscribe, () => matchMedia(REDUCED).matches, () => false);
}
