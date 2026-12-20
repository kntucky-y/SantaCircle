import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { leaveDevice } from "@/actions/participant";
import { Circle } from "@/components/circle/circle";
import { PeopleCount } from "@/components/circle/people-count";
import { EventFacts } from "@/components/events/event-facts";
import { LiveRefresh } from "@/components/live-refresh";
import { FrontDoor } from "@/components/participant/front-door";
import { GiftReveal } from "@/components/participant/gift-reveal";
import { WishlistEditor } from "@/components/participant/wishlist-editor";
import { NameEditor } from "@/components/participant/name-editor";
import { CharacterFace } from "@/components/art/characters";
import { LightString } from "@/components/art/light-string";
import { Village } from "@/components/art/village";
import { SiteHeader } from "@/components/site-header";
import { Notice } from "@/components/ui/notice";
import { SubmitButton } from "@/components/ui/submit-button";
import { formatMoment } from "@/lib/format";
import { circleVersion, getCircle, getPerson, getWishlist } from "@/server/participant";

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
  const [circle, visitor] = await Promise.all([getCircle(code), getPerson(code)]);
  if (!circle) notFound();

  const { event, people } = circle;
  const person = event.status === "cancelled" ? null : visitor;
  const wishes = person ? await getWishlist(person.id) : [];
  const drawn = event.status === "drawn";
  const news = drawn
    ? `Names are drawn.${person ? " Your gift is ready to open." : ""}`
    : event.status === "cancelled"
      ? "The organizer cancelled this circle."
      : event.draw_count > 0
        ? "The organizer undid the draw."
        : undefined;
  const seats = people.map(({ id, name, codename, avatar }) => ({ id, name: event.use_codenames ? codename : name, avatar }));

  return (
    <>
      <LiveRefresh href={`/c/${code}/version`} version={circleVersion(circle, visitor)} news={news} />
      <SiteHeader>
        {person && (
          <form action={leaveDevice.bind(null, code)}>
            <SubmitButton variant="plain">Sign out</SubmitButton>
          </form>
        )}
      </SiteHeader>
      <LightString />
      <main className="mx-auto grid w-full max-w-5xl gap-8 overflow-x-clip px-4 pt-4 pb-16 sm:px-6">
        <div className="grid grid-cols-1 gap-3">
          <h1 className="text-3xl leading-tight font-semibold wrap-anywhere sm:text-4xl">{event.name}</h1>
          <EventFacts {...event} />
        </div>

        {event.status === "cancelled" ? (
          <div className="mx-auto grid max-w-md justify-items-center gap-4 py-6 text-center">
            <CharacterFace avatar="snowman" className="w-40" />
            <h2 className="text-2xl font-semibold">This circle was cancelled</h2>
            <p className="text-muted">The organizer called it off, so there are no gifts to buy.</p>
          </div>
        ) : !person ? (
          <FrontDoor code={code} people={people} drawn={drawn} useCodenames={event.use_codenames} />
        ) : (
          <div className="grid grid-cols-1 items-start gap-12 md:grid-cols-2">
            <div className="grid grid-cols-1 gap-6">
              {person.pin_reset_at && (
                <Notice>
                  Your PIN was reset on {formatMoment(person.pin_reset_at)}. If you didn&apos;t ask for that, talk to your organizer.
                </Notice>
              )}
              {drawn ? (
                <>
                  {event.draw_count > 1 && <Notice>Names were drawn again, so you may have a new person.</Notice>}
                  {/* A new draw starts with a wrapped gift, even if the old one was open. */}
                  <GiftReveal key={event.draw_count} code={code} name={person.name} codename={person.codename} />
                </>
              ) : (
                <div className="grid grid-cols-1 gap-10 text-center">
                  <Circle seats={seats} state="gather">
                    <PeopleCount count={people.length} />
                  </Circle>
                  <div className="grid gap-2">
                    <h2 className="text-2xl font-semibold wrap-anywhere">You&apos;re in, {person.name}</h2>
                    <p className="text-sm text-muted opacity-70">Your codename: {person.codename}</p>
                    <p className="text-muted">
                      {event.draw_count > 0
                        ? "The last draw was undone, so forget that name. Your new gift shows up here once names are drawn again."
                        : "Your gift shows up here as soon as names are drawn. You can also close this and come back to the same link with your PIN."}
                    </p>
                  </div>
                  <NameEditor key={`${person.name}:${person.codename}`} code={code} name={person.name} codename={person.codename} />
                </div>
              )}
            </div>
            <WishlistEditor code={code} wishes={wishes} gender={person.gender} />
          </div>
        )}
      </main>
      <Village />
    </>
  );
}
