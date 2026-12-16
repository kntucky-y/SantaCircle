"use client";

import { useInView } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useStill } from "@/lib/use-still";
import { CharacterDrawing } from "./characters";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Tree({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <rect x="-5" y="-14" width="10" height="18" fill="var(--art-fur-deep)" />
      <path d="M0-110 26-66H-26ZM0-84 34-36H-34ZM0-56 42-10H-42Z" fill="var(--art-green)" />
      <path d="M0-110 13-88q-13 8-26 0ZM0-74" fill="var(--art-snow)" />
      <circle cx="0" cy="-112" r="5" fill="var(--art-gold)" />
    </g>
  );
}

type HouseProps = { x: number; y: number; size?: number; flip?: boolean; children?: ReactNode };

export function House({ x, y, size = 1, flip = false, children }: HouseProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -size : size} ${size})`}>
      {children}
      <rect x="-42" y="-52" width="84" height="56" fill="var(--art-red)" />
      <path d="M18-88h22v32H18Z" fill="var(--art-red-deep)" />
      <path d="M-54-48 0-92l54 44Z" fill="var(--art-snow)" />
      <rect x="15" y="-92" width="28" height="7" rx="3.5" fill="var(--art-snow)" />
      <rect x="-28" y="-34" width="20" height="18" rx="2" fill="var(--art-gold)" />
      <path d="M8 4v-30q0-8 10-8t10 8V4Z" fill="var(--art-fur-deep)" />
      <circle cx="0" cy="-62" r="6" fill="var(--art-gold)" />
    </g>
  );
}

function ChimneySanta({ up, still }: { up: boolean; still: boolean }) {
  const clip = useId();
  return (
    <>
      <clipPath id={clip}>
        <rect x="0" y="-140" width="60" height="50" />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <m.g initial={false} animate={{ y: up ? -117 : -84 }} transition={{ duration: still ? 0 : 0.5, ease: EASE }}>
          <g transform="translate(13 0) scale(.31)">
            <CharacterDrawing avatar="santa" />
          </g>
        </m.g>
      </g>
    </>
  );
}

/** The middle three stay on screen on a phone. */
const HOUSES = [
  { x: 700, y: 178, size: 0.95 },
  { x: 930, y: 184, size: 0.85, flip: true },
  { x: 350, y: 186, size: 0.9 },
  { x: 1270, y: 182, size: 0.9, flip: true },
] as const;
const TREES = [
  [90, 190, 0.8], [190, 184, 1], [460, 184, 0.7], [540, 190, 0.95], [610, 186, 0.6], [815, 186, 1.05],
  [1010, 192, 0.6], [1075, 186, 0.9], [1150, 190, 0.65], [1390, 184, 1], [1500, 190, 0.75],
] as const;
/** Santa turns up at a house that fits on a phone first, then works his way around. */
const ROUTE = [0, 1, 0, 2, 1, 3] as const;

/** Closes a page with a snowy street. Santa pops out of a chimney now and then, and again with each tap. */
export function Village({ className }: { className?: string }) {
  const still = useStill();
  const street = useRef<HTMLButtonElement>(null);
  const seen = useInView(street, { amount: 0.6, once: true });
  const [visits, setVisits] = useState(0);
  const [out, setOut] = useState(false);
  const home = ROUTE[(visits + ROUTE.length - 1) % ROUTE.length];

  function visit() {
    setVisits((count) => count + 1);
    setOut(true);
  }

  useEffect(() => {
    if (!seen || still) return;
    const timer = setTimeout(visit, 1500);
    return () => clearTimeout(timer);
  }, [seen, still]);

  useEffect(() => {
    if (!out) return;
    const timer = setTimeout(() => setOut(false), 2200);
    return () => clearTimeout(timer);
  }, [out, visits]);

  return (
    // Only a bit of fun, so keyboards and screen readers skip it.
    <button
      ref={street}
      type="button"
      tabIndex={-1}
      aria-hidden="true"
      title="Where's Santa?"
      onClick={visit}
      className={cn("mt-auto block h-40 w-full cursor-pointer overflow-hidden sm:h-52", className)}
    >
      <svg viewBox="0 0 1600 220" preserveAspectRatio="xMidYMax slice" className="block size-full">
        <path d="M0 108c180-48 330-42 520-18s330 18 520-12 360-26 560 16v126H0Z" fill="var(--accent-soft)" />
        {TREES.map(([x, y, size]) => (
          <Tree key={x} x={x} y={y} size={size} />
        ))}
        {HOUSES.map((house, index) => (
          <House key={house.x} {...house}>
            <ChimneySanta up={out && home === index} still={still} />
          </House>
        ))}
        <path d="M0 186c210-26 400-22 620-8s400 16 600 0 260-14 380-4v46H0Z" fill="var(--surface)" />
      </svg>
    </button>
  );
}
