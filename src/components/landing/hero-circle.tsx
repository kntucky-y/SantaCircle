"use client";

import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { AmbientToggle } from "@/components/art/ambient-toggle";
import { GiftBox } from "@/components/art/gift-box";
import { RevealTag } from "@/components/art/reveal-tag";
import { Circle } from "@/components/circle/circle";
import { cn } from "@/lib/cn";
import { useAmbient } from "@/lib/use-ambient";
import { pickAnother, useFriends } from "./friends";

/** A draw to play with: tap the present and the circle spins and hands you a name. */
export function HeroCircle() {
  const frame = useRef<HTMLDivElement>(null);
  const visible = useInView(frame);
  const playing = useAmbient() && visible;
  const [drawing, setDrawing] = useState(false);
  const friends = useFriends();
  const [matched, setMatched] = useState<number>();
  const match = matched === undefined ? undefined : friends[matched];
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!drawing) return;
    const timer = setTimeout(() => {
      setMatched(pickAnother);
      setOpen(true);
      setDrawing(false);
    }, 2100);
    return () => clearTimeout(timer);
  }, [drawing]);

  function draw() {
    setOpen(false);
    setDrawing(true);
  }

  return (
    <div ref={frame} className="relative mx-auto w-full max-w-lg">
      <Circle seats={friends} state={drawing ? "drawing" : "tied"} ambient={playing && !open} playful className="max-w-lg">
        <button
          type="button"
          onClick={draw}
          disabled={drawing}
          className={cn(
            "w-full max-w-36 rounded-card transition-transform duration-500 ease-soft hover:scale-105 active:scale-95",
            open && "translate-y-[18%]",
          )}
        >
          <GiftBox open={open} shaking={drawing} confetti className="mx-auto w-[68%] sm:w-4/5">
            {match && <RevealTag name={match.name} avatar={match.avatar} intro="You got" />}
          </GiftBox>
          <span className="mt-1 inline-block rounded-chip bg-canvas/85 px-2 text-sm font-medium whitespace-nowrap">
            {drawing ? "Drawing" : open ? "Draw again" : "Tap to draw"}
          </span>
        </button>
      </Circle>
      <AmbientToggle className="absolute right-0 -bottom-2 text-muted hover:bg-accent-soft hover:text-ink" />
      <p role="status" className="sr-only">
        {open && match ? `You got ${match.name}` : ""}
      </p>
    </div>
  );
}
