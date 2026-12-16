"use client";

import { useSyncExternalStore } from "react";

let playing = true;
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function toggleAmbient(): void {
  playing = !playing;
  for (const listener of listeners) listener();
}

/** Whether background motion is running. One pause button stops all of it, wherever it sits. */
export function useAmbient(): boolean {
  return useSyncExternalStore(subscribe, () => playing, () => true);
}
