import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signInWithGoogle } from "@/actions/auth";
import { CharacterTrio } from "@/components/art/character-trio";
import { LightString } from "@/components/art/light-string";
import { Village } from "@/components/art/village";
import { SiteHeader } from "@/components/site-header";
import { SubmitButton } from "@/components/ui/submit-button";
import { Notice } from "@/components/ui/notice";
import { getOrganizer } from "@/server/organizer";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (await getOrganizer()) redirect("/events");
  const { problem } = await searchParams;

  return (
    <>
      <SiteHeader />
      <LightString />
      <main className="mx-auto grid w-full max-w-md gap-6 px-4 py-8 sm:py-16">
        <CharacterTrio avatars={["elf", "santa", "reindeer"]} />
        <div className="grid gap-2">
          <h1 className="text-3xl font-semibold leading-tight">Sign in to run a circle</h1>
          <p className="text-muted">Only the organizer needs an account. Everyone else joins with the group link.</p>
        </div>
        {problem && <Notice tone="error">Google didn&apos;t finish signing you in. Try again.</Notice>}
        <form action={signInWithGoogle}>
          <SubmitButton className="min-h-12 w-full text-lg">Continue with Google</SubmitButton>
        </form>
        <p className="text-sm text-muted">
          Opened this inside Messenger? Google blocks sign-in there, so open the page in Safari or Chrome first. Here&apos;s{" "}
          <Link href="/privacy" className="underline underline-offset-4 hover:text-ink">
            what we store
          </Link>
          .
        </p>
      </main>
      <Village />
    </>
  );
}
