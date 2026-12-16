"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState, useTransition, type ReactNode } from "react";
import { openTag, type Reveal } from "@/actions/participant";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { cn } from "@/lib/cn";
import { WishDetails } from "./wish-details";

const EASE = [0.22, 1, 0.36, 1] as const;

function Face({ back = false, children }: { back?: boolean; children: ReactNode }) {
  return (
    <div
      className={cn(
        "col-start-1 row-start-1 grid min-h-80 content-center justify-items-center gap-4 rounded-tag px-6 pt-16 pb-8 backface-hidden",
        back ? "rotate-y-180 border border-line bg-surface text-ink" : "bg-accent text-on-accent",
      )}
    >
      <span aria-hidden="true" className="absolute top-6 left-1/2 size-5 -translate-x-1/2 rounded-full bg-canvas" />
      {children}
    </div>
  );
}

/**
 * The match isn't on the page until the tag is opened, and covering it removes it again, so
 * someone looking over a shoulder or at the page source sees nothing.
 */
export function GiftTag({ code, name }: { code: string; name: string }) {
  const still = useReducedMotion() ?? false;
  const [match, setMatch] = useState<Extract<Reveal, { ok: true }>>();
  const [covered, setCovered] = useState(true);
  const [error, setError] = useState<string>();
  const [opening, startOpening] = useTransition();

  function open() {
    setError(undefined);
    startOpening(async () => {
      const result = await openTag(code);
      if (!result.ok) return setError(result.message);
      setMatch(result);
      setCovered(false);
    });
  }

  return (
    <section aria-label="Your match" className="grid gap-8">
      <div className="mx-auto w-full max-w-sm perspective-distant">
        <svg viewBox="0 0 120 64" className="mx-auto -mb-9 block h-16 w-30" aria-hidden="true">
          <motion.path
            d="M60 60C20 40 22 4 48 6s14 34 12 54C58 40 46 8 72 6s28 34-12 54"
            fill="none"
            stroke="var(--ribbon)"
            strokeWidth="2.5"
            strokeLinecap="round"
            initial={false}
            animate={{ pathLength: covered ? 1 : 0.42 }}
            transition={still ? { duration: 0 } : { duration: 0.7, ease: EASE }}
          />
        </svg>
        <motion.div
          className="origin-top"
          // Swings in like a tag that was just hung up, then rests so the button holds still.
          initial={still ? false : { rotate: -7 }}
          animate={{ rotate: opening && !still ? [0, -2, 2, 0] : 0 }}
          transition={
            opening ? { duration: 0.4, repeat: Infinity } : { type: "spring", stiffness: 60, damping: 4, restDelta: 0.1 }
          }
        >
          <motion.div
            className="relative grid transform-3d"
            initial={false}
            animate={{ rotateY: covered ? 0 : 180 }}
            transition={still ? { duration: 0 } : { duration: 0.8, ease: EASE }}
            onAnimationComplete={() => {
              if (covered) setMatch(undefined);
            }}
          >
            <Face>
              <p className="max-w-full text-center text-2xl font-semibold wrap-anywhere">For {name}</p>
              <p className="text-center">Make sure nobody&apos;s looking.</p>
              <Button
                variant="quiet"
                busy={opening}
                onClick={open}
                className={cn("min-h-12 px-6 text-lg", !covered && "invisible")}
              >
                Open your tag
              </Button>
            </Face>
            <Face back>
              {match && (
                <div role="status" className="grid max-w-full justify-items-center gap-2 text-center">
                  <p className="text-muted">You&apos;re giving to</p>
                  <p className="max-w-full text-4xl leading-tight font-semibold text-ribbon wrap-anywhere">{match.name}</p>
                </div>
              )}
              {!covered && (
                <Button variant="plain" onClick={() => setCovered(true)}>
                  Cover it again
                </Button>
              )}
            </Face>
          </motion.div>
        </motion.div>
      </div>

      {error && <Notice tone="error">{error}</Notice>}

      {match && !covered && (
        <motion.div
          initial={still ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: still ? 0 : 0.5, ease: EASE }}
          className="grid gap-4 rounded-card border border-line bg-surface p-4 sm:p-6"
        >
          <h2 className="text-xl font-semibold wrap-anywhere">What {match.name} would like</h2>
          {match.wishes.length === 0 ? (
            <p className="text-muted">Nothing yet. Check back later, or ask someone who knows them well.</p>
          ) : (
            <ul className="divide-y divide-line">
              {match.wishes.map((wish) => (
                <li key={wish.id} className="py-4 first:pt-0 last:pb-0">
                  <WishDetails wish={wish} />
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      )}
    </section>
  );
}
