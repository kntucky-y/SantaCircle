import type { Metadata } from "next";
import { createEvent } from "@/actions/events";
import { EventForm } from "@/components/events/event-form";
import { requireOrganizer } from "@/server/organizer";

export const metadata: Metadata = { title: "New circle" };

export default async function NewEventPage() {
  await requireOrganizer();

  return (
    <div className="mx-auto grid max-w-xl gap-8">
      <div className="grid gap-2">
        <h1 className="text-3xl font-semibold leading-tight">New circle</h1>
        <p className="text-muted">You can change any of this later.</p>
      </div>
      <EventForm action={createEvent} submitLabel="Create circle" />
    </div>
  );
}
