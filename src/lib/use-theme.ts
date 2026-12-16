"use client";

import { useSyncExternalStore } from "react";
import { THEME_KEY, type Theme } from "./theme";

const root = () => document.documentElement;
const readTheme = (): Theme => (root().classList.contains("dark") ? "dark" : "light");

function savedTheme(): string | null {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(root(), { attributeFilter: ["class"] });

  const system = matchMedia("(prefers-color-scheme: dark)");
  const followSystem = () => {
    if (!savedTheme()) root().classList.toggle("dark", system.matches);
  };
  system.addEventListener("change", followSystem);

  return () => {
    observer.disconnect();
    system.removeEventListener("change", followSystem);
  };
}

export function toggleTheme(): void {
  const next: Theme = readTheme() === "dark" ? "light" : "dark";
  root().classList.toggle("dark", next === "dark");
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Private windows can block storage. The choice still holds for this page.
  }
}

/** The theme on screen, or null while the server renders and can't know it. */
export function useTheme(): Theme | null {
  return useSyncExternalStore<Theme | null>(subscribe, readTheme, () => null);
}
