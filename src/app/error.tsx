"use client";

import { CharacterTrio } from "@/components/art/character-trio";
import { LightString } from "@/components/art/light-string";
import { Village } from "@/components/art/village";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <>
      <SiteHeader />
      <LightString />
      <main className="mx-auto grid w-full max-w-md justify-items-start gap-6 px-4 py-8 sm:py-16">
        <CharacterTrio avatars={["elf", "gingerbread", "penguin"]} />
        <div className="grid gap-2">
          <h1 className="text-3xl leading-tight font-semibold">That didn&apos;t load</h1>
          <p className="text-muted">The problem is on our side and nothing you saved is lost. Try again in a moment.</p>
        </div>
        <Button onClick={reset}>Try again</Button>
      </main>
      <Village />
    </>
  );
}
