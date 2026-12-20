"use client";

import * as m from "motion/react-m";
import { useState, useTransition } from "react";
import { openGift, type Reveal } from "@/actions/participant";
import { GiftBox } from "@/components/art/gift-box";
import { RevealTag } from "@/components/art/reveal-tag";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { useStill } from "@/lib/use-still";
import { GENDER_LABELS } from "@/lib/genders";
import { WishList } from "./wish-details";

const EASE = [0.22, 1, 0.36, 1] as const;
/** How long the match stays on the page after the lid starts closing. */
const CLOSE_MS = 400;

/**
 * The match isn't on the page until the present is opened, and closing it takes the name away
 * again, so someone looking over a shoulder or at the page source sees nothing.
 */
export function GiftReveal({ code, name, codename }: { code: string; name: string; codename: string }) {
  const still = useStill();
  const [match, setMatch] = useState<Extract<Reveal, { ok: true }>>();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [opening, startOpening] = useTransition();

  function unwrap() {
    setError(undefined);
    startOpening(async () => {
      // The rattle is half the fun, so it lasts a moment even when the answer is instant.
      const [result] = await Promise.all([openGift(code), new Promise((resolve) => setTimeout(resolve, still ? 0 : 900))]);
      if (!result.ok) return setError(result.message);
      setMatch(result);
      setOpen(true);
    });
  }

  function close() {
    setOpen(false);
    setTimeout(() => setMatch(undefined), CLOSE_MS);
  }

  return (
    <section aria-label="Your match" className="rise grid grid-cols-1 gap-8">
      <div className="relative grid justify-items-center overflow-hidden rounded-tag bg-accent-soft px-4 pt-8 pb-6">
        <m.div
          className="grid min-h-36 content-start text-center"
          initial={false}
          animate={{ opacity: open ? 0 : 1, y: open ? -12 : 0 }}
          transition={{ duration: still ? 0 : 0.3 }}
          aria-hidden={open}
        >
          <h2 className="text-3xl leading-tight font-semibold wrap-anywhere">{name}, this one&apos;s for you</h2>
          <p className="mt-1 text-sm text-muted opacity-70">Your codename: {codename}</p>
          <p className="mt-2 text-muted">Make sure nobody&apos;s looking.</p>
        </m.div>

        <button
          type="button"
          onClick={unwrap}
          disabled={open || opening}
          tabIndex={-1}
          aria-hidden="true"
          className="w-72 max-w-full rounded-card transition-transform duration-200 ease-soft enabled:hover:scale-105 enabled:active:scale-95"
        >
          <GiftBox open={open} shaking={opening} confetti>
            {match && <RevealTag large name={match.name} avatar={match.avatar} intro="You're giving to" />}
          </GiftBox>
        </button>
        <p role="status" className="sr-only">
          {open && match ? `You're giving to ${match.name}` : ""}
        </p>

        <div className="mt-4">
          {open ? (
            <Button variant="quiet" onClick={close}>
              Wrap it up again
            </Button>
          ) : (
            <Button busy={opening} onClick={unwrap} className="min-h-12 px-6 text-lg">
              Open your gift
            </Button>
          )}
        </div>
      </div>

      {error && <Notice tone="error">{error}</Notice>}

      {match && open && (
        <m.div
          initial={still ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: still ? 0 : 0.7, ease: EASE }}
          className="grid grid-cols-1 gap-4 rounded-card border border-line bg-surface p-4 sm:p-6"
        >
          {match.gender && (
            <p className="text-sm text-muted">Gender: {GENDER_LABELS[match.gender]}</p>
          )}
          <h2 className="text-xl font-semibold wrap-anywhere">What {match.name} would like</h2>
          {match.wishes.length === 0 ? (
            <p className="text-muted">Nothing yet. Check back later, or ask someone who knows them well.</p>
          ) : (
            <WishList wishes={match.wishes} />
          )}
        </m.div>
      )}
    </section>
  );
}
