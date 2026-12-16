import { useSyncExternalStore } from "react";
import type { Seat } from "@/components/circle/circle";
import type { Avatar } from "@/lib/avatars";

const NAMES = ["Matty", "Cycy", "Pogs", "Sam", "Anya", "Adie", "Ren", "Katie"];
/** Around the circle after Larrah, ordered so the backdrops alternate. */
const CHARACTERS: Avatar[] = ["santa", "elf", "parol", "reindeer", "mrs-claus", "penguin", "gingerbread", "snowman"];

/** At the head of the circle, and the only one who is herself on every visit. */
const LARRAH: Seat = { id: "goddess", name: "Larrah", avatar: "goddess" };

const seat = (names: readonly string[]): Seat[] => [
  LARRAH,
  ...CHARACTERS.map((avatar, index) => ({ id: avatar, name: names[index]!, avatar })),
];

function shuffle(): Seat[] {
  const names = [...NAMES];
  for (let i = names.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [names[i], names[j]] = [names[j]!, names[i]!];
  }
  return seat(names);
}

const unshuffled = seat(NAMES);
let friends = typeof window === "undefined" ? unshuffled : shuffle();
let watching = 0;

/** Nobody is looking once the last scene unmounts, so that's when the next visit's names are dealt. */
function subscribe(): () => void {
  watching++;
  return () => {
    watching--;
    if (watching === 0) friends = shuffle();
  };
}

/**
 * Who is playing which character, dealt again on every visit and the same in every scene. The page
 * itself is prebuilt with one order, and the swap happens before anyone has faded in.
 */
export function useFriends(): Seat[] {
  return useSyncExternalStore(subscribe, () => friends, () => unshuffled);
}

/** Anyone but the person shown last, so a second try always changes something. */
export function pickAnother(previous?: number): number {
  const others = unshuffled.map((_, index) => index).filter((index) => index !== previous);
  return others[Math.floor(Math.random() * others.length)]!;
}
