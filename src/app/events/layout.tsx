import type { Metadata } from "next";
import type { ReactNode } from "react";
import { signOut } from "@/actions/auth";
import { LightString } from "@/components/art/light-string";
import { Village } from "@/components/art/village";
import { SiteHeader } from "@/components/site-header";
import { SubmitButton } from "@/components/ui/submit-button";

export const metadata: Metadata = { robots: { index: false } };

export default function EventsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader homeHref="/events">
        <form action={signOut}>
          <SubmitButton variant="plain">Sign out</SubmitButton>
        </form>
      </SiteHeader>
      <LightString />
      <main className="mx-auto w-full max-w-5xl overflow-x-clip px-4 pt-6 pb-16 sm:px-6">{children}</main>
      <Village />
    </>
  );
}
