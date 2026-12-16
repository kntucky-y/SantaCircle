"use client";

import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useState } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

/** A whole forearm, so lowering the hand brings its sleeve down with it. */
function Arm({ side }: { side: "left" | "right" }) {
  return (
    <g transform={side === "right" ? "translate(200 0) scale(-1 1)" : undefined}>
      <path d="M55 146h38c2 34-8 72-26 118H-14C14 226 46 186 55 146Z" fill="var(--art-red)" />
      <path d="M78 146h15c2 34-8 72-26 118H44c22-44 34-84 34-118Z" fill="var(--art-red-deep)" opacity=".35" />
      <path d="M55 150C46 186 18 222-10 258" fill="none" stroke="var(--art-red-deep)" strokeWidth="2.5" strokeLinecap="round" opacity=".5" />
      <path d="M60 134c-11-1-19-9-17-18 2-7 11-8 17 0Z" fill="var(--art-green-deep)" />
      <path d="M60 148c-6-12-10-28-8-42 1-12 11-19 22-18 12 1 21 9 21 21l-4 39Z" fill="var(--art-green)" />
      <rect x="50" y="138" width="48" height="19" rx="9.5" fill="var(--art-snow)" stroke="var(--art-snow-shade)" strokeWidth="1.5" />
    </g>
  );
}

/** Santa covering his eyes. Tap him and he peeks for a second, then thinks better of it. */
export function ShySanta() {
  const still = useReducedMotion() ?? false;
  const [peeking, setPeeking] = useState(false);

  useEffect(() => {
    if (!peeking) return;
    const timer = setTimeout(() => setPeeking(false), 1600);
    return () => clearTimeout(timer);
  }, [peeking]);

  const move = { duration: still ? 0 : 0.5, ease: EASE };

  return (
    <button
      type="button"
      onClick={() => setPeeking(true)}
      className="group relative mx-auto block w-full max-w-64 overflow-hidden rounded-tag bg-accent-soft transition-transform duration-200 ease-soft active:scale-[0.98]"
    >
      <span className="sr-only">Ask Santa to peek</span>
      <svg viewBox="0 0 200 240" className="block w-full" aria-hidden="true">
        <ellipse cx="100" cy="238" rx="98" ry="76" fill="var(--art-red)" />
        <path d="M44 92c-12 56 24 92 56 92s68-36 56-92Z" fill="var(--art-snow)" />
        <ellipse cx="100" cy="102" rx="44" ry="35" fill="var(--art-skin)" />
        <m.g animate={{ x: peeking ? [0, -3, 3, 0] : 0 }} transition={{ duration: still ? 0 : 0.9, delay: 0.3 }} fill="var(--art-ink)">
          <circle cx="84" cy="104" r="5" />
          <circle cx="116" cy="104" r="5" />
        </m.g>
        <m.path
          d="M76 92q8-6 16-1M108 91q8-5 16 1"
          stroke="var(--art-snow)"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
          animate={{ y: peeking ? -5 : 0 }}
          transition={move}
        />
        <circle cx="70" cy="119" r="8" fill="var(--art-cheek)" />
        <circle cx="130" cy="119" r="8" fill="var(--art-cheek)" />
        <path d="M100 130c-12-10-30-6-38 6 12 10 30 10 38 0 8 10 26 10 38 0-8-12-26-16-38-6Z" fill="var(--art-snow)" stroke="var(--art-snow-shade)" strokeWidth="2.5" />
        <circle cx="100" cy="119" r="8.5" fill="var(--art-skin-deep)" />
        <m.ellipse cx="100" cy="150" fill="var(--art-red-deep)" initial={false} animate={{ rx: peeking ? 5 : 8, ry: peeking ? 6 : 2.5 }} transition={move} />
        <path d="M48 78c0-46 34-72 70-64 34 8 54 36 56 66-10-13-22-18-28-2Z" fill="var(--art-red)" />
        <path d="M146 78c2-22-10-44-28-56 32 8 54 28 56 58-10-13-22-18-28-2Z" fill="var(--art-red-deep)" opacity=".4" />
        <circle cx="175" cy="88" r="13" fill="var(--art-snow)" />
        <rect x="38" y="66" width="124" height="24" rx="12" fill="var(--art-snow)" />
        {(["left", "right"] as const).map((side) => (
          <m.g key={side} initial={false} animate={peeking ? { x: side === "left" ? -10 : 10, y: side === "left" ? 28 : 36 } : { x: 0, y: 0 }} transition={move}>
            <Arm side={side} />
          </m.g>
        ))}
      </svg>
      <span aria-live="polite" className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-chip bg-surface px-3 py-1 text-sm whitespace-nowrap text-ink">
        {peeking ? "Oops, no peeking" : "Not looking"}
      </span>
    </button>
  );
}
