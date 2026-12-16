import type { Metadata } from "next";
import { Part, TextPage } from "@/components/text-page";

export const metadata: Metadata = { title: "Privacy", description: "What SantaCircle stores, who can see it, and how to delete it." };

export default function PrivacyPage() {
  return (
    <TextPage title="Privacy" updated="December 16, 2026">
      <Part title="What we store">
        <p>If you organize: your Google name, email address and profile picture link, and the circles you create.</p>
        <p>If you join: the name you type, the character you pick, your wishlist, and a scrambled copy of your PIN that can&apos;t be read back.</p>
        <p>We don&apos;t use advertising or analytics.</p>
      </Part>
      <Part title="What we use it for">
        <p>Your Google details are used only to sign you in and to know which circles are yours. We never sell them, post for you or read anything else in your Google account.</p>
        <p>Everything else is used only to run your gift exchange.</p>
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
      <Part title="Deleting your data and getting in touch">
        <p>You can remove wishlist items yourself. Ask your organizer to remove you, or to delete the circle, which erases everything in it for good.</p>
        <p>
          If you organize and want your account and circles deleted, email the address on{" "}
          <a href="https://github.com/kntucky-y" target="_blank" rel="noopener noreferrer" className="font-medium text-ink underline underline-offset-4 hover:text-accent">
            kntucky-y&apos;s GitHub profile<span className="sr-only"> (opens in a new tab)</span>
          </a>
          . GitHub only shows it when you&apos;re signed in there.
        </p>
      </Part>
    </TextPage>
  );
}
