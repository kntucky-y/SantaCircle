"use client";

import { useState } from "react";
import { Circle } from "@/components/circle/circle";
import { LockedGift } from "@/components/circle/locked-gift";
import { formatCount } from "@/lib/format";
import type { ListedPerson } from "@/server/participant";
import { JoinPanel } from "./join-panel";

/** What the group link shows before you're recognised. Your seat and your name both take you to your PIN. */
export function FrontDoor({ code, people, drawn, useCodenames }: { code: string; people: ListedPerson[]; drawn: boolean; useCodenames: boolean }) {
  const [personId, setPersonId] = useState<string>();

  return (
    <div className="grid grid-cols-1 items-start gap-12 md:grid-cols-2">
      <JoinPanel code={code} people={people} canJoin={!drawn} personId={personId} onPick={setPersonId} useCodenames={useCodenames} />
      <div className="grid gap-10 text-center md:order-first">
        <Circle seats={people.map((person) => ({ ...person, name: useCodenames ? person.codename : person.name }))} state={drawn ? "tied" : "gather"} seatLabel={(name) => `I'm ${name}`} onSeatTap={setPersonId}>
          {drawn ? (
            <LockedGift reply="Tap yourself first" />
          ) : (
            people.length === 0 && <p className="text-muted">This could be you</p>
          )}
        </Circle>
        <p className="text-muted">
          {drawn
            ? "Names are drawn. Tap yourself to open your gift."
            : people.length === 0
              ? "Be the first one in."
              : `${formatCount(people.length, "person", "people")} in so far. Already joined? Tap your name in the circle to sign in.`}
        </p>
      </div>
    </div>
  );
}
