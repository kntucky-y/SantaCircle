"use client";

import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const EASE = [0.22, 1, 0.36, 1] as const;

const WRAPS = {
  pine: { box: "var(--art-green)", side: "var(--art-green-deep)", ribbon: "var(--art-gold)", ribbonDark: "var(--art-gold-deep)" },
  berry: { box: "var(--art-red)", side: "var(--art-red-deep)", ribbon: "var(--art-snow)", ribbonDark: "var(--art-snow-shade)" },
  gold: { box: "var(--art-gold)", side: "var(--art-gold-deep)", ribbon: "var(--art-red)", ribbonDark: "var(--art-red-deep)" },
} as const;

export type Wrap = keyof typeof WRAPS;
export const WRAP_NAMES = Object.keys(WRAPS) as Wrap[];

/** Paper that flies out with the lid. Fixed numbers, so the server and browser agree. */
const CONFETTI = Array.from({ length: 18 }, (_, i) => {
  const spread = (i / 17) * 2 - 1;
  return {
    x: Math.round(spread * 150 + ((i * 37) % 30) - 15),
    y: -Math.round(110 + ((i * 53) % 90) - Math.abs(spread) * 50),
    turn: ((i * 97) % 360) - 180,
    color: ["var(--art-red)", "var(--art-gold)", "var(--art-green)", "var(--ribbon-soft)"][i % 4],
    round: i % 3 === 0,
  };
});

function Bow({ ribbon, dark }: { ribbon: string; dark: string }) {
  return (
    <>
      <path d="M100 62C84 34 56 34 56 50s26 16 44 12ZM100 62c16-28 44-28 44-12s-26 16-44 12Z" fill={ribbon} />
      <path d="M96 59C84 46 68 43 66 50s16 11 30 9ZM104 59c12-13 28-16 30-9s-16 11-30 9Z" fill={dark} opacity=".5" />
      <rect x="91" y="52" width="18" height="14" rx="6" fill={ribbon} />
    </>
  );
}

type Props = {
  open: boolean;
  wrap?: Wrap;
  /** Rattles the box while something is on its way. */
  shaking?: boolean;
  /** Rises out of the box once the lid is off. Its bottom edge stays tucked behind the front. */
  children?: ReactNode;
  confetti?: boolean;
  className?: string;
};

export function GiftBox({ open, wrap = "berry", shaking = false, children, confetti = false, className }: Props) {
  const still = useReducedMotion() ?? false;
  const { box, side, ribbon, ribbonDark } = WRAPS[wrap];
  const timing = still ? { duration: 0 } : { duration: 0.8, ease: EASE };

  return (
    <m.div
      className={cn("relative", shaking && "will-change-transform", className)}
      animate={shaking && !still ? { rotate: [0, -4, 4, -3, 3, 0], y: [0, -4, 0, -3, 0, 0] } : { rotate: 0, y: 0 }}
      transition={shaking ? { duration: 0.5, repeat: Infinity } : { duration: 0.2 }}
    >
      <svg viewBox="0 0 200 190" className="block w-full overflow-visible" aria-hidden="true">
        <ellipse cx="100" cy="184" rx="82" ry="6" fill="var(--art-ink)" opacity=".1" />
        <path d="M28 92h144v16H28Z" fill={side} />
        <m.g
          initial={false}
          style={{ transformBox: "fill-box", transformOrigin: "100% 100%" }}
          animate={open ? { x: 62, y: 4, rotate: 54 } : { x: 0, y: 0, rotate: 0 }}
          transition={timing}
        >
          <Bow ribbon={ribbon} dark={ribbonDark} />
          <rect x="18" y="66" width="164" height="36" rx="8" fill={box} />
          <path d="M134 66h40q8 0 8 8v20q0 8-8 8h-40Z" fill={side} opacity=".28" />
          <rect x="87" y="66" width="26" height="36" fill={ribbon} />
          <path d="M18 96h164" stroke={side} strokeWidth="2" opacity=".35" />
        </m.g>
      </svg>

      {confetti && open && !still && (
        <div aria-hidden="true" className="absolute top-1/2 left-1/2">
          {CONFETTI.map((piece, index) => (
            <m.span
              key={index}
              className={cn("absolute", piece.round ? "size-2.5 rounded-full" : "h-3.5 w-2 rounded-[2px]")}
              style={{ background: piece.color }}
              initial={{ x: 0, y: 0, opacity: 1, scale: 0.4, rotate: 0 }}
              animate={{ x: [0, piece.x, piece.x * 1.1], y: [0, piece.y, piece.y + 190], opacity: [1, 1, 0], scale: 1, rotate: piece.turn * 2 }}
              transition={{ duration: 1.9, times: [0, 0.35, 1], ease: "easeOut" }}
            />
          ))}
        </div>
      )}

      <div className="absolute inset-x-0 bottom-[44%] flex justify-center">
        <m.div
          className="origin-bottom"
          initial={false}
          animate={open ? { y: 0, scale: 1, opacity: 1 } : { y: "45%", scale: 0.3, opacity: 0 }}
          transition={still ? { duration: 0 } : open ? { duration: 0.8, delay: 0.15, ease: EASE } : { duration: 0.25 }}
        >
          {children}
        </m.div>
      </div>

      <svg viewBox="0 0 200 190" className="absolute inset-0 w-full overflow-visible" aria-hidden="true">
        <path d="M28 100h144v74q0 10-10 10H38q-10 0-10-10Z" fill={box} />
        <path d="M134 100h38v74q0 10-10 10h-28Z" fill={side} opacity=".28" />
        <rect x="89" y="100" width="22" height="84" fill={ribbon} />
      </svg>
    </m.div>
  );
}

/** A small wrapped present for lists. */
export function GiftIcon({ wrap, className }: { wrap: Wrap; className?: string }) {
  const { box, side, ribbon, ribbonDark } = WRAPS[wrap];
  return (
    <svg viewBox="10 26 180 162" className={cn("shrink-0", className)} aria-hidden="true">
      <path d="M28 100h144v74q0 10-10 10H38q-10 0-10-10Z" fill={box} />
      <path d="M134 100h38v74q0 10-10 10h-28Z" fill={side} opacity=".28" />
      <rect x="89" y="100" width="22" height="84" fill={ribbon} />
      <Bow ribbon={ribbon} dark={ribbonDark} />
      <rect x="18" y="66" width="164" height="36" rx="8" fill={box} />
      <rect x="87" y="66" width="26" height="36" fill={ribbon} />
    </svg>
  );
}
