import "server-only";

import { notFound } from "next/navigation";
import { cache } from "react";
import { idSchema } from "@/lib/validation";
import { fingerprint } from "./fingerprint";
import { requireOrganizer } from "./organizer";

/** One event as its organizer sees it. Anyone else gets the not-found page. */
export const loadEvent = cache(async (rawId: string) => {
  const { supabase } = await requireOrganizer();
  const id = idSchema.safeParse(rawId);
  if (!id.success) notFound();

  const [event, people, rules] = await Promise.all([
    supabase
      .from("events")
      .select("id, name, note, exchange_date, budget_min, budget_max, currency, join_code, status, use_codenames")
      .eq("id", id.data)
      .maybeSingle(),
    supabase.rpc("event_people", { p_event_id: id.data }),
    supabase.from("exclusions").select("a_id, b_id").eq("event_id", id.data),
  ]);
  const error = event.error ?? people.error ?? rules.error;
  if (error) throw new Error("Could not load the event", { cause: error });
  if (!event.data) notFound();
  return { event: event.data, people: people.data ?? [], rules: rules.data ?? [] };
});

type LoadedEvent = Awaited<ReturnType<typeof loadEvent>>;

/** Changes whenever the organizer's page would. Rules come back in no set order, so they're sorted. */
export function eventVersion({ event, people, rules }: LoadedEvent): string {
  return fingerprint([event, people, rules.map(({ a_id, b_id }) => `${a_id} ${b_id}`).sort()]);
}
