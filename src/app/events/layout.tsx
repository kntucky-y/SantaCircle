import type { Metadata } from "next";
import type { ReactNode } from "react";
import { signOut } from "@/actions/auth";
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
      <main className="mx-auto max-w-5xl px-4 pt-6 pb-24 sm:px-6">{children}</main>
    </>
  );
}
