"use client";

import { useEffect, useState } from "react";
import { GiftBox } from "@/components/art/gift-box";

/** The present in the middle of a drawn circle. It rattles when tapped, but it isn't this person's to open. */
export function LockedGift({ reply }: { reply: string }) {
  const [tapped, setTapped] = useState(false);

  useEffect(() => {
    if (!tapped) return;
    const timer = setTimeout(() => setTapped(false), 1800);
    return () => clearTimeout(timer);
  }, [tapped]);

  return (
    <button
      type="button"
      onClick={() => setTapped(true)}
      className="relative grid w-4/5 justify-items-center rounded-card transition-transform duration-200 ease-soft hover:scale-105 active:scale-95"
    >
      <span className="sr-only">Shake the present</span>
      <GiftBox open={false} shaking={tapped} className="w-3/4" />
      <span role="status" className="absolute top-full mt-1 rounded-chip bg-canvas/85 px-2 text-sm whitespace-nowrap text-ink">
        {tapped ? reply : ""}
      </span>
    </button>
  );
}
