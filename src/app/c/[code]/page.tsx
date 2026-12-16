import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { leaveDevice } from "@/actions/participant";
import { Circle } from "@/components/circle/circle";
import { EventFacts } from "@/components/events/event-facts";
import { LiveRefresh } from "@/components/live-refresh";
import { FrontDoor } from "@/components/participant/front-door";
import { GiftReveal } from "@/components/participant/gift-reveal";
import { WishlistEditor } from "@/components/participant/wishlist-editor";
import { SiteHeader } from "@/components/site-header";
import { Notice } from "@/components/ui/notice";
import { SubmitButton } from "@/components/ui/submit-button";
import { formatMoment } from "@/lib/format";
import { getCircle, getPerson, getWishlist } from "@/server/participant";

export async function generateMetadata({ params }: PageProps<"/c/[code]">): Promise<Metadata> {
  const circle = await getCircle((await params).code);
  if (!circle) return { title: "Circle not found", robots: { index: false } };
  return {
    title: circle.event.name,
    description: "Your group's Secret Santa. Open the link to join, add a wishlist and see who you got.",
    robots: { index: false, follow: false },
  };
}

export default async function CirclePage({ params }: PageProps<"/c/[code]">) {
  const { code } = await params;
  const circle = await getCircle(code);
  if (!circle) notFound();

  const { event, people } = circle;
  const person = event.status === "cancelled" ? null : await getPerson(code);
  const wishes = person ? await getWishlist(person.id) : [];
  const open = event.status === "open";
  const drawn = event.status === "drawn";
  const seats = people.map(({ id, name, avatar }) => ({ id, name, avatar }));

  return (
    <>
      {open && <LiveRefresh everySeconds={15} />}
      <SiteHeader>
        {person && (
          <form action={leaveDevice.bind(null, code)}>
            <SubmitButton variant="plain">Sign out</SubmitButton>
          </form>
        )}
      </SiteHeader>
      <main className="mx-auto grid max-w-5xl gap-8 px-4 pt-4 pb-24 sm:px-6">
        <div className="grid gap-3">
          <h1 className="text-3xl leading-tight font-semibold wrap-anywhere sm:text-4xl">{event.name}</h1>
          <EventFacts {...event} />
        </div>

        {event.status === "cancelled" ? (
          <Notice>This circle was cancelled by its organizer. No gifts needed.</Notice>
        ) : !person ? (
          <FrontDoor code={code} people={people} drawn={drawn} />
        ) : (
          <div className="grid items-start gap-12 md:grid-cols-2">
            <div className="grid gap-6">
              {person.pin_reset_at && (
                <Notice>
                  Your PIN was reset on {formatMoment(person.pin_reset_at)}. If you didn&apos;t ask for that, talk to your organizer.
                </Notice>
              )}
              {drawn ? (
                <>
                  {event.draw_count > 1 && <Notice>Names were drawn again, so you may have a new person.</Notice>}
                  <GiftReveal code={code} name={person.name} />
                </>
              ) : (
                <div className="grid gap-6 text-center">
                  <Circle seats={seats} state="gather">
                    <p className="text-3xl leading-tight font-semibold">{people.length}</p>
                    <p className="text-sm text-muted">{people.length === 1 ? "person in" : "people in"}</p>
                  </Circle>
                  <div className="grid gap-2">
                    <h2 className="text-2xl font-semibold wrap-anywhere">You&apos;re in, {person.name}</h2>
                    <p className="text-muted">
                      {event.draw_count > 0
                        ? "The last draw was undone, so forget that name. Come back once names are drawn again."
                        : "Come back to this same link once names are drawn. Tap your name and enter your PIN."}
                    </p>
                  </div>
                </div>
              )}
            </div>
            <WishlistEditor code={code} wishes={wishes} />
          </div>
        )}
      </main>
    </>
  );
}
