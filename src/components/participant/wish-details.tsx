import type { Wish } from "@/server/participant";

export function WishDetails({ wish }: { wish: Wish }) {
  return (
    <div className="min-w-0 wrap-anywhere">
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
