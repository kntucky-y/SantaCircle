"use client";

import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid max-w-md justify-items-start gap-6 px-4 py-12 sm:py-24">
        <div className="grid gap-2">
          <h1 className="text-3xl leading-tight font-semibold">That didn&apos;t load</h1>
          <p className="text-muted">The problem is on our side and nothing you saved is lost. Try again in a moment.</p>
        </div>
        <Button onClick={reset}>Try again</Button>
      </main>
    </>
  );
}
