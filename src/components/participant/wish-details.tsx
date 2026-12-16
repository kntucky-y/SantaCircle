import type { ReactNode } from "react";
import { GiftIcon, WRAP_NAMES } from "@/components/art/gift-box";
import type { Wish } from "@/server/participant";

function WishDetails({ wish }: { wish: Wish }) {
  return (
    <div className="min-w-0 grow wrap-anywhere">
      <p className="font-medium">{wish.name}</p>
      {wish.note && <p className="whitespace-pre-line text-muted">{wish.note}</p>}
      {wish.url && (
        <a
          href={wish.url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="text-accent underline underline-offset-4 hover:no-underline"
        >
          See it on {new URL(wish.url).hostname.replace(/^www\./, "")}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
    </div>
  );
}

/** One wish beside a present. Each place in the list gets its own wrapping. */
export function WishLine({ wish, index, children }: { wish: Wish; index: number; children?: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <GiftIcon wrap={WRAP_NAMES[index % WRAP_NAMES.length]!} className="hop mt-0.5 w-9" />
      <div className="flex min-w-0 grow gap-x-3 max-sm:flex-col">
        <WishDetails wish={wish} />
        {children}
      </div>
    </div>
  );
}

export function WishList({ wishes }: { wishes: Wish[] }) {
  return (
    <ul className="divide-y divide-line">
      {wishes.map((wish, index) => (
        <li key={wish.id} className="py-4 first:pt-0 last:pb-0">
          <WishLine wish={wish} index={index} />
        </li>
      ))}
    </ul>
  );
}
