"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useState, type ReactNode } from "react";
import { CharacterFace } from "@/components/art/characters";
import { GiftIcon } from "@/components/art/gift-box";
import type { Avatar } from "@/lib/avatars";
import { cn } from "@/lib/cn";
import { useStill } from "@/lib/use-still";
import { MAX_LABELS, MAX_SEATS, seatPosition, seatSize, threadPath } from "./geometry";

export type Seat = { id: string; name: string; avatar: Avatar };

const EASE = [0.22, 1, 0.36, 1] as const;

type Props = {
  seats: readonly Seat[];
  /** "gather" shows seats only, "tied" adds the thread, "drawing" spins and re-ties it. */
  state: "gather" | "tied" | "drawing";
  /** Turns and re-ties the thread every few seconds. */
  ambient?: boolean;
  /** Lets a tapped person throw a present to someone at random. Only for circles with made-up people. */
  playful?: boolean;
  /** Describes what tapping a seat does, when it does more than hop. Keep the name in it. */
  seatLabel?: (name: string) => string;
  onSeatTap?: (id: string) => void;
  children?: ReactNode;
  className?: string;
};

type Toss = { from: number; to: number; id: number };

function anyoneElse(index: number, count: number): number {
  return (index + 1 + Math.floor(Math.random() * (count - 1))) % count;
}

export function Circle({ seats, state, ambient = false, playful = false, seatLabel, onSeatTap, children, className = "max-w-sm" }: Props) {
  const still = useStill();
  const [pattern, setPattern] = useState(0);
  const [hops, setHops] = useState<Record<string, number>>({});
  const [toss, setToss] = useState<Toss>();
  // Layers of their own keep the spin smooth, but they blur the names if they outlast it.
  const [spinning, setSpinning] = useState(false);

  const shown = seats.slice(0, MAX_SEATS);
  const count = shown.length;
  const drawing = state === "drawing";
  const path = threadPath(count, pattern);
  const turn = still ? 0 : drawing ? 360 : ambient && count > 0 ? pattern * (360 / count) : 0;
  const turning = drawing ? { duration: 2.1, ease: EASE } : { duration: 1.2, ease: EASE };

  useEffect(() => {
    if (still || !(ambient || drawing)) return;
    const timer = setInterval(() => setPattern((current) => current + 1), drawing ? 700 : 5200);
    return () => clearInterval(timer);
  }, [ambient, drawing, still]);

  const hop = (id: string) => setHops((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }));

  function tap(index: number) {
    const { id } = shown[index]!;
    hop(id);
    onSeatTap?.(id);
    if (!playful || count < 2) return;
    setToss((last) => ({ from: index, to: anyoneElse(index, count), id: (last?.id ?? 0) + 1 }));
  }

  return (
    <div className={cn("relative mx-auto aspect-square w-full", className)}>
      <m.div
        className={cn("absolute inset-0", spinning && "will-change-transform")}
        initial={false}
        animate={{ rotate: turn }}
        transition={turning}
        onAnimationStart={() => setSpinning(true)}
        onAnimationComplete={() => setSpinning(false)}
      >
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
          {count === 0 && (
            <circle cx="50" cy="50" r="38" fill="none" stroke="var(--field-line)" strokeWidth=".6" strokeDasharray="1.5 3" strokeLinecap="round" />
          )}
          <AnimatePresence mode="wait">
            {state !== "gather" && path && (
              <m.path
                key={path}
                d={path}
                fill="none"
                stroke="var(--ribbon)"
                strokeWidth=".6"
                strokeLinejoin="round"
                initial={still ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                exit={still ? undefined : { opacity: 0, transition: { duration: 0.2 } }}
                transition={{ duration: drawing ? 0.45 : 1.6, delay: drawing || pattern > 0 ? 0 : 0.6, ease: EASE }}
              />
            )}
          </AnimatePresence>
        </svg>

        {shown.map((seat, index) => {
          const { x, y } = seatPosition(index, count);
          const hopped = hops[seat.id] ?? 0;
          return (
            <m.div
              key={seat.id}
              className="absolute"
              style={{ left: `${x}%`, top: `${y}%`, width: `${seatSize(count)}%`, x: "-50%", y: "-50%" }}
              initial={still ? false : { opacity: 0, scale: 0.3 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: Math.min(index * 0.07, 0.7), ease: EASE }}
            >
              {/* Turns against the ring, so everyone stays upright while it moves. */}
              <m.div className={spinning ? "will-change-transform" : undefined} initial={false} animate={{ rotate: -turn }} transition={turning}>
                <button
                  type="button"
                  onClick={() => tap(index)}
                  aria-label={playful ? `${seat.name}, throw a present` : (seatLabel?.(seat.name) ?? seat.name)}
                  className="group relative block w-full rounded-full"
                >
                  <m.span
                    key={hopped}
                    className="block"
                    animate={hopped > 0 && !still ? { y: [0, -16, 0, -6, 0], rotate: [0, -6, 4, 0, 0] } : undefined}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                  >
                    <CharacterFace
                      avatar={seat.avatar}
                      className="w-full ring-4 ring-canvas transition-transform duration-200 ease-soft group-hover:scale-110"
                    />
                  </m.span>
                  <span
                    className={cn(
                      "absolute top-full left-1/2 z-10 mt-0.5 max-w-20 -translate-x-1/2 truncate rounded-chip bg-canvas/85 px-1.5 text-sm leading-5 text-ink",
                      count > MAX_LABELS && "opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus:opacity-100",
                    )}
                  >
                    {seat.name}
                  </span>
                </button>
              </m.div>
            </m.div>
          );
        })}

        {toss && !still && (
          <TossedGift
            key={toss.id}
            from={seatPosition(toss.from, count)}
            to={seatPosition(toss.to, count)}
            onCaught={() => {
              hop(shown[toss.to]?.id ?? "");
              setToss((current) => (current?.id === toss.id ? undefined : current));
            }}
          />
        )}
      </m.div>

      {children && <div className="pointer-events-none absolute inset-[24%] grid place-items-center *:pointer-events-auto">{children}</div>}
    </div>
  );
}

function TossedGift({ from, to, onCaught }: { from: { x: number; y: number }; to: { x: number; y: number }; onCaught: () => void }) {
  // The wrapper fills the circle, so a percentage of its own size is a position on the ring.
  const at = (value: number) => `${value - 50}%`;
  return (
    <m.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 grid place-items-center"
      initial={{ x: at(from.x), y: at(from.y), opacity: 0 }}
      animate={{ x: at(to.x), y: at(to.y), opacity: [0, 1, 1, 0] }}
      transition={{ duration: 0.9, ease: EASE, opacity: { duration: 0.9, times: [0, 0.1, 0.85, 1] } }}
      onAnimationComplete={onCaught}
    >
      <m.div className="w-[9%]" animate={{ rotate: 360, scale: [0.6, 1.5, 1] }} transition={{ duration: 0.9 }}>
        <GiftIcon wrap="berry" className="w-full" />
      </m.div>
    </m.div>
  );
}
