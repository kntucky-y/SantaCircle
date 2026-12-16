"use client";

import { useState } from "react";
import { CharacterFace } from "@/components/art/characters";
import { AVATAR_NAMES, AVATARS, type Avatar } from "@/lib/avatars";

export function AvatarPicker({ initial }: { initial: Avatar }) {
  const [picked, setPicked] = useState<Avatar>(initial);

  return (
    <fieldset>
      <legend className="font-medium">Pick your character</legend>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {AVATARS.map((avatar) => (
          <label key={avatar} className="grid cursor-pointer grid-cols-1 justify-items-center gap-1 rounded-card py-1">
            <input
              type="radio"
              name="avatar"
              value={avatar}
              checked={picked === avatar}
              onChange={() => setPicked(avatar)}
              className="peer sr-only"
            />
            <span className="block w-full max-w-18 rounded-full ring-accent ring-offset-3 ring-offset-canvas transition duration-200 ease-soft peer-checked:ring-3 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-8 peer-focus-visible:outline-accent hover:-translate-y-0.5">
              <span key={String(picked === avatar)} className={picked === avatar ? "hop block" : "block"}>
                <CharacterFace avatar={avatar} className="w-full" />
              </span>
            </span>
            <span className="mt-1 text-center text-sm leading-tight text-muted peer-checked:font-medium peer-checked:text-ink">
              {AVATAR_NAMES[avatar]}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
