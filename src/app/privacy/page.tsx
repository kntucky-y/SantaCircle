import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { LightString } from "@/components/art/light-string";
import { Village } from "@/components/art/village";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "Privacy", description: "What SantaCircle stores, who can see it, and how to delete it." };

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-2">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="grid gap-2 text-muted">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <LightString />
      <main className="mx-auto grid w-full max-w-2xl gap-8 px-4 py-12">
        <div className="grid gap-2">
          <h1 className="text-3xl leading-tight font-semibold sm:text-4xl">Privacy</h1>
          <p className="text-muted">Last updated December 16, 2026</p>
        </div>
        <Part title="What we store">
          <p>If you organize: your Google name, email address and profile picture link, and the circles you create.</p>
          <p>If you join: the name you type, the character you pick, your wishlist, and a scrambled copy of your PIN that can&apos;t be read back.</p>
          <p>We don&apos;t use advertising or analytics.</p>
        </Part>
        <Part title="Who can see it">
          <p>Anyone with a circle&apos;s link can see the names of people in it, so only share the link with your group.</p>
          <p>Your match is shown only to you. Your wishlist is shown only to you and the person who drew you.</p>
          <p>The app hides matches from organizers. The person who runs this site looks after the database and could technically read it.</p>
        </Part>
        <Part title="Cookies">
          <p>One cookie keeps you signed in. It lasts 60 days for participants and is removed when you sign out. Your light or dark choice is saved on your device.</p>
        </Part>
        <Part title="Services we rely on">
          <p>Google handles organizer sign-in, Supabase stores the data, and Vercel hosts the site.</p>
        </Part>
        <Part title="Deleting your data">
          <p>You can remove wishlist items yourself. Ask your organizer to remove you, or to delete the circle, which erases everything in it for good.</p>
        </Part>
      </main>
      <Village />
      <SiteFooter />
    </>
  );
}
