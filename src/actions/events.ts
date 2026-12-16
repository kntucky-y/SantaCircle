"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { done, failed, fromDatabase, invalid, type ActionResult } from "@/lib/action-result";
import { formatNames } from "@/lib/format";
import { findBlockedGroup } from "@/lib/matching/explain";
import { generateMatching, type Pair } from "@/lib/matching/generate";
import { createServiceClient } from "@/lib/supabase/service";
import { eventSchema, idSchema } from "@/lib/validation";
import { requireOrganizer } from "@/server/organizer";
import { withinLimit } from "@/server/rate-limit";

const badRequest = failed("That request didn't look right. Refresh the page and try again.");

export async function createEvent(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { supabase, user } = await requireOrganizer();
  const parsed = eventSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  if (!(await withinLimit(`create:${user.id}`, 20, 86_400))) {
    return failed("You've made a lot of circles today. Try again tomorrow.");
  }

  const { data, error } = await supabase.from("events").insert(parsed.data).select("id").single();
  if (error) return fromDatabase(error);
  redirect(`/events/${data.id}`);
}

export async function updateEvent(eventId: string, _: ActionResult, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireOrganizer();
  const id = idSchema.safeParse(eventId);
  if (!id.success) return badRequest;
  const parsed = eventSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);

  const { data, error } = await supabase.from("events").update(parsed.data).eq("id", id.data).select("id");
  if (error) return fromDatabase(error);
  if (data.length === 0) return fromDatabase({ message: "event_not_found" });
  revalidatePath(`/events/${id.data}`);
  return { ok: true, message: "Details saved." };
}

export async function addRule(eventId: string, _: ActionResult, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireOrganizer();
  const event = idSchema.safeParse(eventId);
  if (!event.success) return badRequest;
  const first = idSchema.safeParse(form.get("first"));
  const second = idSchema.safeParse(form.get("second"));
  if (!first.success || !second.success) return failed("Pick two people.");
  if (first.data === second.data) return failed("Pick two different people. Nobody can draw themselves anyway.");

  const [a_id, b_id] = first.data < second.data ? [first.data, second.data] : [second.data, first.data];
  const { error } = await supabase.from("exclusions").insert({ event_id: event.data, a_id, b_id });
  if (error?.code === "23505") return failed("That rule is already there.");
  if (error) return fromDatabase(error);
  revalidatePath(`/events/${event.data}`);
  return done;
}

export async function removeRule(eventId: string, aId: string, bId: string): Promise<ActionResult> {
  const { supabase } = await requireOrganizer();
  const ids = idSchema.array().length(3).safeParse([eventId, aId, bId]);
  if (!ids.success) return badRequest;

  const { error } = await supabase.from("exclusions").delete().match({ event_id: eventId, a_id: aId, b_id: bId });
  if (error) return fromDatabase(error);
  revalidatePath(`/events/${eventId}`);
  return done;
}

export async function removePerson(eventId: string, personId: string): Promise<ActionResult> {
  const { supabase } = await requireOrganizer();
  const ids = idSchema.array().length(2).safeParse([eventId, personId]);
  if (!ids.success) return badRequest;

  const { error } = await supabase.from("participants").delete().match({ event_id: eventId, id: personId });
  if (error) return fromDatabase(error);
  revalidatePath(`/events/${eventId}`);
  return done;
}

export async function resetPin(eventId: string, personId: string): Promise<ActionResult> {
  const { supabase } = await requireOrganizer();
  const ids = idSchema.array().length(2).safeParse([eventId, personId]);
  if (!ids.success) return badRequest;

  const { error } = await supabase.rpc("reset_pin", { p_participant_id: personId });
  if (error) return fromDatabase(error);
  revalidatePath(`/events/${eventId}`);
  return done;
}

/** Matches people on the server and saves the result. Who drew whom is never returned. */
export async function drawNames(eventId: string): Promise<ActionResult> {
  const { supabase, user } = await requireOrganizer();
  const id = idSchema.safeParse(eventId);
  if (!id.success) return badRequest;

  // These reads use the organizer's own session, so another organizer's event comes back empty.
  const [people, rules] = await Promise.all([
    supabase.from("participants").select("id, name").eq("event_id", id.data),
    supabase.from("exclusions").select("a_id, b_id").eq("event_id", id.data),
  ]);
  if (people.error) return fromDatabase(people.error);
  if (rules.error) return fromDatabase(rules.error);
  if (people.data.length < 3) return fromDatabase({ message: "too_few_people" });

  const ids = people.data.map((person) => person.id);
  const pairs = rules.data.map((rule): Pair => [rule.a_id, rule.b_id]);
  const matching = generateMatching(ids, pairs);
  if (!matching) {
    const names = new Map(people.data.map((person) => [person.id, person.name]));
    const blocked = findBlockedGroup(ids, pairs)?.givers.map((giver) => names.get(giver) ?? "") ?? [];
    return failed(`The don't-pair rules leave too few choices for ${formatNames(blocked)}. Remove one of their rules.`);
  }

  const { error } = await createServiceClient().rpc("save_draw", {
    p_event_id: id.data,
    p_owner_id: user.id,
    p_pairs: [...matching].map(([giver_id, recipient_id]) => ({ giver_id, recipient_id })),
  });
  // 23503 means someone was removed between reading the list and saving the draw.
  if (error) return fromDatabase(error.code === "23503" ? { message: "people_changed" } : error);
  revalidatePath(`/events/${id.data}`);
  return done;
}

export async function undoDraw(eventId: string): Promise<ActionResult> {
  const { supabase } = await requireOrganizer();
  const id = idSchema.safeParse(eventId);
  if (!id.success) return badRequest;

  const { error } = await supabase.rpc("undo_draw", { p_event_id: id.data });
  if (error) return fromDatabase(error);
  revalidatePath(`/events/${id.data}`);
  return done;
}

export async function cancelEvent(eventId: string): Promise<ActionResult> {
  const { supabase } = await requireOrganizer();
  const id = idSchema.safeParse(eventId);
  if (!id.success) return badRequest;

  const { error } = await supabase.rpc("cancel_event", { p_event_id: id.data });
  if (error) return fromDatabase(error);
  revalidatePath(`/events/${id.data}`);
  return done;
}

export async function deleteEvent(eventId: string): Promise<ActionResult> {
  const { supabase } = await requireOrganizer();
  const id = idSchema.safeParse(eventId);
  if (!id.success) return badRequest;

  const { error } = await supabase.from("events").delete().eq("id", id.data);
  if (error) return fromDatabase(error);
  redirect("/events");
}
