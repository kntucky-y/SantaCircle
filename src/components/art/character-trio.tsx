"use client";

import { useState } from "react";
import type { Avatar } from "@/lib/avatars";
import { cn } from "@/lib/cn";
import { CharacterFace } from "./characters";

/** Three friends who hop when tapped. Pure decoration, so assistive tech skips them. */
export function CharacterTrio({ avatars, className }: { avatars: readonly [Avatar, Avatar, Avatar]; className?: string }) {
  const [hops, setHops] = useState([0, 0, 0]);

  return (
    <div aria-hidden="true" className={cn("flex items-end", className)}>
      {avatars.map((avatar, index) => (
        <button
          key={avatar}
          type="button"
          tabIndex={-1}
          onClick={() => setHops((current) => current.map((count, i) => (i === index ? count + 1 : count)))}
          className={cn("rounded-full ring-4 ring-canvas", index === 1 ? "z-10 w-28" : "w-20", index !== 1 && (index === 0 ? "-mr-4" : "-ml-4"))}
        >
          <span key={hops[index]} className="hop block" style={{ animationDelay: hops[index] === 0 ? `${index * 120}ms` : undefined }}>
            <CharacterFace avatar={avatar} className="w-full" />
          </span>
        </button>
      ))}
    </div>
  );
}
