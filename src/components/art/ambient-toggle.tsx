"use client";

import { cn } from "@/lib/cn";
import { toggleAmbient, useAmbient } from "@/lib/use-ambient";

/** Hidden by CSS when motion is reduced, since the server can't know that and there is nothing to pause. */
export function AmbientToggle({ className }: { className?: string }) {
  const playing = useAmbient();

  return (
    <button
      type="button"
      onClick={toggleAmbient}
      aria-label={playing ? "Pause background motion" : "Play background motion"}
      className={cn("grid size-11 place-items-center rounded-control transition duration-200 active:scale-95 motion-reduce:hidden", className)}
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
        {playing ? <path d="M8 6h3v12H8zM13 6h3v12h-3z" /> : <path d="M9 6v12l9-6z" />}
      </svg>
    </button>
  );
}
