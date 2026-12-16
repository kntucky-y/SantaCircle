"use client";

import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";
import { CharacterFace } from "@/components/art/characters";
import { GiftBox } from "@/components/art/gift-box";
import { RevealTag } from "@/components/art/reveal-tag";
import { UpturnedHat } from "@/components/art/santa-hat";
import { pickAnother, useFriends } from "./friends";

const EASE = [0.22, 1, 0.36, 1] as const;
const hint = "rounded-chip bg-surface px-3 py-1 text-sm font-medium text-ink";

/** A group chat where every tap on the link brings in another friend. */
export function ChatScene() {
  const still = useReducedMotion() ?? false;
  const friends = useFriends();
  const [joined, setJoined] = useState(2);
  const full = joined === friends.length;

  return (
    <div className="grid gap-3 rounded-tag bg-accent-soft p-4 sm:p-6">
      <div className="flex items-end gap-2">
        <CharacterFace avatar="snowman" className="w-9 bg-surface" />
        <p className="rounded-card rounded-bl-chip bg-surface px-4 py-2">Who&apos;s in for this year?</p>
      </div>
      <button
        type="button"
        onClick={() => setJoined((count) => (full ? 1 : count + 1))}
        className="ml-auto grid gap-1 rounded-card rounded-br-chip bg-accent px-4 py-2 text-left text-on-accent transition-transform duration-200 ease-soft hover:-translate-y-0.5 active:scale-[0.98]"
      >
        <span>Take a seat here</span>
        <span className="font-medium underline underline-offset-4">Barkada Christmas</span>
      </button>
      <div className="flex min-h-11 flex-wrap items-center gap-1.5" aria-hidden="true">
        <AnimatePresence initial={false}>
          {friends.slice(0, joined).map((friend) => (
            <m.span
              key={friend.id}
              initial={still ? false : { opacity: 0, scale: 0.3, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.3, transition: { duration: 0.15 } }}
              transition={{ type: "spring", stiffness: 300, damping: 16 }}
            >
              <CharacterFace avatar={friend.avatar} className="w-10 ring-2 ring-surface" />
            </m.span>
          ))}
        </AnimatePresence>
      </div>
      <p role="status" className={`${hint} justify-self-start`}>
        {full ? "Everyone's in" : `${friends[joined - 1]!.name} joined. Tap the link again`}
      </p>
    </div>
  );
}

/** Names on paper slips, pulled out of Santa's hat one at a time. */
export function HatScene() {
  const still = useReducedMotion() ?? false;
  const friends = useFriends();
  const [slip, setSlip] = useState({ index: 1, pull: 0 });
  const friend = friends[slip.index]!;

  return (
    <button
      type="button"
      onClick={() => setSlip((current) => ({ index: pickAnother(current.index), pull: current.pull + 1 }))}
      className="grid w-full justify-items-center gap-4 rounded-tag bg-gold px-6 pt-20 pb-6 transition-transform duration-200 ease-soft active:scale-[0.99]"
    >
      <span className="sr-only">Pull a name out of the hat</span>
      <UpturnedHat>
        <m.span
          key={slip.pull}
          className="grid h-28 w-24 origin-bottom content-start justify-items-center gap-1 rounded-chip bg-surface pt-3 text-ink shadow-lift"
          initial={still || slip.pull === 0 ? false : { y: 90, rotate: 0 }}
          animate={{ y: 0, rotate: slip.pull % 2 === 0 ? -6 : 6 }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <CharacterFace avatar={friend.avatar} className="w-11" />
          <span className="text-lg font-semibold">{friend.name}</span>
        </m.span>
      </UpturnedHat>
      <span className={hint}>Tap to pull a name</span>
    </button>
  );
}

/** The moment everyone waits for, with one of the friends inside. */
export function GiftScene() {
  const still = useReducedMotion() ?? false;
  const [open, setOpen] = useState(false);
  const match = useFriends()[6]!;

  return (
    <button
      type="button"
      onClick={() => setOpen((current) => !current)}
      className="grid w-full justify-items-center gap-4 rounded-tag bg-ribbon-soft px-6 pt-28 pb-6 transition-transform duration-200 ease-soft active:scale-[0.99]"
    >
      <m.span className="block w-52" initial={false} animate={{ y: open ? 0 : -40 }} transition={{ duration: still ? 0 : 0.6, ease: EASE }}>
        <GiftBox open={open} wrap="pine" confetti>
          <RevealTag name={match.name} avatar={match.avatar} intro="You got" />
        </GiftBox>
      </m.span>
      <span className={hint}>{open ? "Tap to wrap it up" : "Tap to unwrap"}</span>
    </button>
  );
}
