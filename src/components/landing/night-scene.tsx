"use client";

import { useInView } from "motion/react";
import * as m from "motion/react-m";
import { useRef, useState } from "react";
import { AmbientToggle } from "@/components/art/ambient-toggle";
import { GiftIcon, WRAP_NAMES } from "@/components/art/gift-box";
import { Sleigh } from "@/components/art/sleigh";
import { House, Tree } from "@/components/art/village";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/format";
import { useAmbient } from "@/lib/use-ambient";
import { useStill } from "@/lib/use-still";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Where the sleigh stops, as a share of its track from the middle. Phones get a shorter track, so it stays in view. */
const STOPS = [0, 24, -18, 10, -28, 30, -8, 18];
const MAX_ON_GROUND = STOPS.length;

const FLAKES = Array.from({ length: 28 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 3 + ((i * 7) % 4),
  duration: 9 + ((i * 5) % 8),
  delay: -((i * 13) % 17),
}));

/** The closing scene. Tap the sleigh and Santa flies on and drops a present. */
export function NightScene() {
  const still = useStill();
  const scene = useRef<HTMLElement>(null);
  const visible = useInView(scene);
  const playing = useAmbient() && visible;
  const inView = useInView(scene, { amount: 0.5 });
  const [delivered, setDelivered] = useState(0);
  const stop = STOPS[delivered % STOPS.length]!;
  const onGround = Array.from({ length: Math.min(delivered, MAX_ON_GROUND) }, (_, i) => delivered - 1 - i).reverse();

  return (
    <section ref={scene} className="relative isolate h-[38rem] overflow-hidden rounded-tag bg-night text-center text-on-night">
      <svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 -z-10 size-full" aria-hidden="true">
        <g fill="var(--art-snow)" opacity=".7">
          {[[90, 90], [210, 180], [330, 60], [420, 150], [560, 50], [620, 200], [790, 210], [880, 80], [940, 170], [480, 260], [140, 280]].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r="2.5" />
          ))}
        </g>
        <path d="M0 500C140 430 280 440 420 486s330 40 580-40v154H0Z" fill="var(--art-snow-shade)" opacity=".35" />
        <Tree x={330} y={492} size={0.9} />
        <House x={420} y={512} />
        <Tree x={676} y={500} size={0.75} />
        <Tree x={120} y={500} size={1.1} />
        <Tree x={890} y={500} size={1.15} />
        <House x={790} y={506} flip />
        <path d="M0 540c200-60 360-40 520-18s320 24 480-22v100H0Z" fill="var(--art-snow)" />
      </svg>

      <svg viewBox="0 0 100 100" className="absolute top-36 right-[10%] -z-10 w-24 sm:right-[16%] sm:w-32" aria-hidden="true">
        <path d="M62 8a44 44 0 1 0 30 58A38 38 0 0 1 62 8Z" fill="var(--art-gold)" />
      </svg>

      <div aria-hidden="true" className={cn("snow absolute inset-0 -z-10", !playing && "paused")}>
        {FLAKES.map((flake, index) => (
          <span
            key={index}
            className="flake absolute -top-3 rounded-full bg-on-night max-sm:nth-[n+17]:hidden"
            style={{
              left: `${flake.left}%`,
              width: flake.size,
              height: flake.size,
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
            }}
          />
        ))}
      </div>

      <div className="grid justify-items-center gap-5 px-6 pt-12">
        <h2 className="text-3xl leading-tight font-semibold sm:text-4xl">Who&apos;s in this year?</h2>
        <ButtonLink href="/events/new" variant="snow" className="min-h-12 px-6 text-lg">
          Start a circle
        </ButtonLink>
      </div>

      {onGround.map((number) => (
        <m.div
          key={number}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[15%] bottom-9 flex justify-center sm:inset-x-0"
          style={{ x: `${STOPS[number % STOPS.length]}%` }}
          initial={still ? false : { y: -250, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ y: { type: "spring", stiffness: 90, damping: 11 }, opacity: { duration: 0.15 } }}
        >
          <GiftIcon wrap={WRAP_NAMES[number % WRAP_NAMES.length]!} className="w-9 sm:w-11" />
        </m.div>
      ))}

      <m.div
        className="pointer-events-none absolute inset-x-[15%] top-56 will-change-transform flex justify-center sm:inset-x-0 sm:top-48"
        initial={still ? false : { x: "-150%" }}
        animate={{ x: inView || still ? `${stop}%` : "-150%" }}
        transition={{ duration: still ? 0 : 1.6, ease: EASE }}
      >
        <button
          type="button"
          onClick={() => setDelivered((count) => count + 1)}
          className="pointer-events-auto w-48 shrink-0 rounded-card transition-transform duration-200 ease-soft hover:scale-105 active:scale-95 sm:w-80"
        >
          <span className="sr-only">Drop a present from the sleigh</span>
          <span className={cn("bob block", !playing && "paused")}>
            <Sleigh />
          </span>
        </button>
      </m.div>

      <p role="status" className="absolute inset-x-0 bottom-2 text-sm font-medium text-night">
        {delivered === 0 ? "Tap the sleigh" : `${formatCount(delivered, "present")} delivered`}
      </p>
      <AmbientToggle className="absolute top-2 right-2 hover:bg-on-night/15" />
    </section>
  );
}
