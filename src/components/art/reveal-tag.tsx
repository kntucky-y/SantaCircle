import { CharacterFace } from "@/components/art/characters";
import type { Avatar } from "@/lib/avatars";
import { cn } from "@/lib/cn";

/** The card that comes out of a present with someone's name on it. */
export function RevealTag({ name, avatar, intro, large = false }: { name: string; avatar: Avatar; intro: string; large?: boolean }) {
  return (
    <div
      className={cn(
        "grid justify-items-center rounded-card border border-line bg-surface text-center text-ink shadow-lift",
        large ? "w-48 gap-1 px-4 pt-5 pb-8" : "w-20 px-1.5 pt-1.5 pb-3 sm:w-28 sm:px-2 sm:pt-2 sm:pb-5",
      )}
    >
      <CharacterFace avatar={avatar} className={large ? "w-24" : "w-9 sm:w-12"} />
      <p className={cn("text-muted", large ? "mt-1" : "text-xs sm:leading-5")}>{intro}</p>
      <p className={cn("max-w-full font-semibold text-ribbon wrap-anywhere", large ? cn("leading-tight", name.length > 14 ? "text-2xl" : "text-4xl") : "leading-tight sm:text-lg")}>
        {name}
      </p>
    </div>
  );
}
