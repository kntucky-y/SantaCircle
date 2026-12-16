import type { Metadata } from "next";
import Link from "next/link";
import { Part, TextPage } from "@/components/text-page";

export const metadata: Metadata = { title: "Terms", description: "What to expect from SantaCircle, and what it expects from you." };

const inline = "font-medium text-ink underline underline-offset-4 hover:text-accent";

export default function TermsPage() {
  return (
    <TextPage title="Terms" updated="December 16, 2026">
      <Part title="What SantaCircle is">
        <p>A free tool for drawing names in a gift exchange. By creating or joining a circle, you agree to these terms.</p>
      </Part>
      <Part title="What we ask of you">
        <p>Share a circle&apos;s link only with the people in it, and keep your PIN to yourself.</p>
        <p>Join as yourself, and don&apos;t post anything illegal, hateful or private about someone else.</p>
        <p>Don&apos;t try to break the site, or to see matches that aren&apos;t yours.</p>
      </Part>
      <Part title="Gifts are between you and your group">
        <p>We don&apos;t sell, deliver or pay for gifts, and the budget is only a suggestion. Wishlist links lead to other sites, which have their own terms.</p>
      </Part>
      <Part title="No guarantees">
        <p>SantaCircle is a personal project, offered as it is. It might have mistakes, go offline or close, so don&apos;t rely on it as your only record of anything important.</p>
        <p>As far as the law allows, we aren&apos;t responsible for losses that come from using it.</p>
      </Part>
      <Part title="Ending things">
        <p>Organizers can delete a circle at any time. We may remove circles or accounts that break these terms.</p>
      </Part>
      <Part title="Changes and privacy">
        <p>If these terms change, the date at the top changes too. What we store and who can see it is in our{" "}
          <Link href="/privacy" className={inline}>privacy notes</Link>.
        </p>
      </Part>
    </TextPage>
  );
}
