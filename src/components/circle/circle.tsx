"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { MAX_SEATS, SIZE, seatPosition, seatRadius, threadPath } from "./geometry";

export type Seat = { id: string; name: string };

const EASE = [0.22, 1, 0.36, 1] as const;
const TONES = [
  { fill: "var(--accent-soft)", text: "var(--accent)" },
  { fill: "var(--ribbon-soft)", text: "var(--ribbon)" },
  { fill: "var(--gold)", text: "var(--on-gold)" },
];

type Props = {
  seats: readonly Seat[];
  /** "gather" shows seats only, "tied" adds the thread, "drawing" spins and re-ties it. */
  state: "gather" | "tied" | "drawing";
  /** Re-ties the thread every few seconds. For the landing page. */
  ambient?: boolean;
  children?: ReactNode;
  className?: string;
};

export function Circle({ seats, state, ambient = false, children, className }: Props) {
  const still = useReducedMotion() ?? false;
  const [pattern, setPattern] = useState(0);
  const shown = seats.slice(0, MAX_SEATS);
  const count = shown.length;
  const radius = seatRadius(count);
  const drawing = state === "drawing";
  const path = threadPath(count, pattern);

  useEffect(() => {
    if (still || !(ambient || drawing)) return;
    const timer = setInterval(() => setPattern((current) => current + 1), drawing ? 700 : 5200);
    return () => clearInterval(timer);
  }, [ambient, drawing, still]);

  return (
    <div className={cn("relative mx-auto aspect-square w-full max-w-80", className)}>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="size-full overflow-visible" aria-hidden="true">
        <motion.g
          style={{ transformOrigin: "50% 50%", transformBox: "view-box" }}
          animate={still ? undefined : { rotate: drawing ? 360 : ambient ? pattern * (360 / Math.max(count, 1)) : 0 }}
          transition={drawing ? { duration: 2.1, ease: EASE } : { duration: 1.2, ease: EASE }}
        >
          <AnimatePresence mode="wait">
            {state !== "gather" && path && (
              <motion.path
                key={path}
                d={path}
                fill="none"
                stroke="var(--ribbon)"
                strokeWidth="1.75"
                strokeLinejoin="round"
                // A server-rendered thread starts hidden, then ties itself once the page is ready.
                initial={still ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                exit={still ? undefined : { opacity: 0, transition: { duration: 0.2 } }}
                transition={{ duration: drawing ? 0.45 : 1.6, delay: drawing || pattern > 0 ? 0 : 0.6, ease: EASE }}
              />
            )}
          </AnimatePresence>
          {shown.map((seat, index) => {
            const { x, y } = seatPosition(index, count);
            const tone = TONES[index % TONES.length]!;
            return (
              <motion.g
                key={seat.id}
                initial={still ? false : { opacity: 0, scale: 0.4, x, y }}
                animate={{ opacity: 1, scale: 1, x, y }}
                transition={{ duration: 0.6, delay: Math.min(index * 0.06, 0.6), ease: EASE }}
              >
                <circle r={radius} fill={tone.fill} stroke="var(--bg)" strokeWidth="4" />
                <motion.text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={radius * 0.8}
                  fontWeight="600"
                  fill={tone.text}
                  // Turns against the ring, so initials stay upright while it moves.
                  animate={still ? undefined : { rotate: drawing ? -360 : ambient ? -pattern * (360 / Math.max(count, 1)) : 0 }}
                  transition={drawing ? { duration: 2.1, ease: EASE } : { duration: 1.2, ease: EASE }}
                >
                  {Array.from(seat.name)[0]?.toUpperCase()}
                </motion.text>
              </motion.g>
            );
          })}
          {count === 0 && (
            <circle cx={SIZE / 2} cy={SIZE / 2} r={SIZE / 2 - 32} fill="none" stroke="var(--line)" strokeWidth="2" strokeDasharray="4 10" strokeLinecap="round" />
          )}
        </motion.g>
      </svg>
      {children && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="pointer-events-auto max-w-40 rounded-card bg-canvas/90 px-4 py-2 text-center">{children}</div>
        </div>
      )}
    </div>
  );
}
