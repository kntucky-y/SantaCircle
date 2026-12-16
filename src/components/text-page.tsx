import type { ReactNode } from "react";
import { LightString } from "@/components/art/light-string";
import { Village } from "@/components/art/village";
import { SiteHeader } from "@/components/site-header";

/** A page that is only there to be read, like the privacy notes and the terms. */
export function TextPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <LightString />
      <main className="mx-auto grid w-full max-w-2xl gap-8 px-4 py-12">
        <div className="grid gap-2">
          <h1 className="text-3xl leading-tight font-semibold sm:text-4xl">{title}</h1>
          <p className="text-muted">Last updated {updated}</p>
        </div>
        {children}
      </main>
      <Village />
    </>
  );
}

export function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-2">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="grid gap-2 text-muted">{children}</div>
    </section>
  );
}
