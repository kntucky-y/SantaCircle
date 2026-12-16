import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { cancelEvent, deleteEvent, updateEvent } from "@/actions/events";
import { DrawPanel } from "@/components/events/draw-panel";
import { EventFacts } from "@/components/events/event-facts";
import { EventForm } from "@/components/events/event-form";
import { PeopleList } from "@/components/events/people-list";
import { Rules } from "@/components/events/rules";
import { ShareLink } from "@/components/events/share-link";
import { LiveRefresh } from "@/components/live-refresh";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { toAvatar } from "@/lib/avatars";
import { formatNames } from "@/lib/format";
import { findBlockedGroup } from "@/lib/matching/explain";
import { siteUrl } from "@/lib/site";
import { eventVersion, loadEvent } from "@/server/event";

export async function generateMetadata({ params }: PageProps<"/events/[id]">): Promise<Metadata> {
  const { event } = await loadEvent((await params).id);
  return { title: event.name };
}

function Section({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <section className="grid grid-cols-1 gap-4 border-t border-line pt-6">
      <div>
        <h2 className="text-xl font-semibold">{title}</h2>
        {intro && <p className="text-muted">{intro}</p>}
      </div>
      {children}
    </section>
  );
}

export default async function EventPage({ params }: PageProps<"/events/[id]">) {
  const { event, people, rules } = await loadEvent((await params).id);
  const open = event.status === "open";

  const blocked =
    open && people.length >= 3
      ? findBlockedGroup(
          people.map((person) => person.id),
          rules.map((rule) => [rule.a_id, rule.b_id] as const),
        )
      : null;
  const blockedNames = blocked?.givers.map((id) => people.find((person) => person.id === id)?.name ?? "");
  const problem = blockedNames
    ? `The don't-pair rules leave too few choices for ${formatNames(blockedNames)}. Remove one of their rules or wait for more people.`
    : null;

  return (
    <>
      {event.status !== "cancelled" && (
        <LiveRefresh href={`/events/${event.id}/version`} version={eventVersion({ event, people, rules })} />
      )}
      <Link href="/events" className="link-slide inline-block text-muted hover:text-ink">
        Your circles
      </Link>
      <div className="mt-4 mb-8 grid gap-3">
        <h1 className="text-3xl leading-tight font-semibold wrap-anywhere sm:text-4xl">{event.name}</h1>
        <EventFacts {...event} />
      </div>

      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="lg:sticky lg:top-24">
          <DrawPanel
            eventId={event.id}
            status={event.status}
            people={people.map(({ id, name, avatar }) => ({ id, name, avatar: toAvatar(avatar) }))}
            problem={problem}
          />
        </div>

        <div className="grid grid-cols-1 gap-8">
          {event.status !== "cancelled" && (
            <Section
              title="Group link"
              intro={open ? "Paste it in your group chat. It's how people join and how they come back." : "The same link now shows each person their match."}
            >
              <ShareLink url={`${siteUrl}/c/${event.join_code}`} name={event.name} />
            </Section>
          )}
          <Section title="People">
            <PeopleList eventId={event.id} people={people} locked={!open} />
          </Section>
          <Section title="Don't pair" intro="These people won't draw each other, in either direction.">
            <Rules eventId={event.id} people={people.map(({ id, name }) => ({ id, name }))} rules={rules} locked={!open} />
          </Section>
          <Section title="Details">
            <details className="group">
              <summary className="w-fit cursor-pointer rounded-chip text-accent underline-offset-4 hover:underline">
                Edit name, date, budget or note
              </summary>
              <div className="pt-6">
                <EventForm action={updateEvent.bind(null, event.id)} submitLabel="Save details" initial={event} />
              </div>
            </details>
          </Section>
          <div className="flex flex-wrap gap-2 border-t border-line pt-6">
            {event.status !== "cancelled" && (
              <ConfirmButton
                label="Cancel this circle"
                title="Cancel this circle?"
                body="Any matches are thrown away and everyone who opens the link sees that it's cancelled. This can't be undone."
                confirmLabel="Cancel circle"
                variant="quiet"
                action={cancelEvent.bind(null, event.id)}
              />
            )}
            <ConfirmButton
              label="Delete"
              title="Delete this circle?"
              body="Every name, wishlist and match is erased and the link stops working. This can't be undone."
              confirmLabel="Delete for good"
              variant="danger"
              action={deleteEvent.bind(null, event.id)}
            />
          </div>
        </div>
      </div>
    </>
  );
}
