"use client";

import * as m from "motion/react-m";
import type { ReactNode } from "react";
import { useStill } from "@/lib/use-still";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Fades content up the first time it scrolls into view. */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const still = useStill();
  return (
    <m.div
      className={className}
      initial={still ? false : { opacity: 0, y: 20 }}
      // Shows everything at once when motion is reduced, so no gaps fill in while scrolling.
      animate={still ? { opacity: 1, y: 0 } : undefined}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </m.div>
  );
}
