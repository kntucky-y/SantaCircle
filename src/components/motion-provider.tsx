"use client";

import { domAnimation, LazyMotion, MotionConfig, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

/**
 * Gives the `m` elements only the animation features this site uses. `strict` makes a stray
 * `motion.div` fail loudly in development, since it would pull the whole library back in.
 *
 * With reduced motion, everything jumps to where it ends up. Entrances start before `useStill` has its
 * answer, so this needs the early one. That's safe here only because it changes no HTML.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  const still = useReducedMotion() ?? false;
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig skipAnimations={still}>{children}</MotionConfig>
    </LazyMotion>
  );
}
