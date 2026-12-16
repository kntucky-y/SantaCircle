"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";

const never = () => () => {};

export function ShareLink({ url, name }: { url: string; name: string }) {
  const field = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(false);
  const canShare = useSyncExternalStore(never, () => "share" in navigator, () => false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Some in-app browsers block the clipboard, so leave the link selected for a manual copy.
      field.current?.select();
    }
  }

  async function share() {
    try {
      await navigator.share({ title: name, text: `Join ${name} on SantaCircle`, url });
    } catch {
      // Closing the share sheet counts as an error, but nothing went wrong.
    }
  }

  return (
    <div className="grid gap-3">
      <input
        ref={field}
        readOnly
        value={url}
        aria-label="Group link"
        onFocus={(event) => event.currentTarget.select()}
        className="h-12 w-full truncate rounded-control border border-line bg-canvas px-3 text-muted"
      />
      <div className="flex flex-wrap gap-2">
        <Button onClick={copy}>{copied ? "Copied" : "Copy link"}</Button>
        {canShare && (
          <Button variant="quiet" onClick={share}>
            Share
          </Button>
        )}
      </div>
      <p aria-live="polite" className="sr-only">
        {copied ? "Link copied" : ""}
      </p>
    </div>
  );
}
