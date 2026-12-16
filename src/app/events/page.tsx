import type { Metadata } from "next";
import Link from "next/link";
import { Circle } from "@/components/circle/circle";
import { ButtonLink } from "@/components/ui/button";
import { formatCount, formatDate } from "@/lib/format";
import { requireOrganizer } from "@/server/organizer";

export const metadata: Metadata = { title: "Your circles" };

const STATUS = {
  open: { label: "Gathering people", tone: "bg-accent-soft text-ink" },
  drawn: { label: "Names drawn", tone: "bg-ribbon-soft text-ribbon" },
  cancelled: { label: "Cancelled", tone: "border border-line text-muted" },
} as const;

export default async function EventsPage() {
  const { supabase } = await requireOrganizer();
  const { data: events, error } = await supabase
    .from("events")
    .select("id, name, status, exchange_date, participants!participants_event_id_fkey(id)")
    .order("created_at", { ascending: false });
  if (error) throw new Error("Could not load events", { cause: error });

  if (events.length === 0) {
    return (
      <div className="mx-auto grid max-w-md justify-items-center gap-6 py-12 text-center">
        <Circle seats={[]} state="gather" className="max-w-56" />
        <div className="grid gap-2">
          <h1 className="text-3xl font-semibold leading-tight">Start your first circle</h1>
          <p className="text-muted">Name it, share one link, and draw when everyone&apos;s in.</p>
        </div>
        <ButtonLink href="/events/new">New circle</ButtonLink>
      </div>
    );
  }

  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold leading-tight">Your circles</h1>
        <ButtonLink href="/events/new">New circle</ButtonLink>
      </div>
      <ul className="divide-y divide-line border-y border-line">
        {events.map((event) => (
          <li key={event.id}>
            <Link
              href={`/events/${event.id}`}
              className="group flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4 transition-transform duration-200 ease-soft hover:translate-x-1"
            >
              <span className="min-w-0">
                <span className="block truncate text-xl font-medium group-hover:text-accent">{event.name}</span>
                <span className="text-muted">
                  {formatCount(event.participants.length, "person", "people")}
                  {event.exchange_date && `, swapping on ${formatDate(event.exchange_date)}`}
                </span>
              </span>
              <span className={`rounded-chip px-3 py-1 text-sm ${STATUS[event.status].tone}`}>{STATUS[event.status].label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
