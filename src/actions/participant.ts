"use server";

import { revalidatePath } from "next/cache";
import { done, failed, fromDatabase, invalid, type ActionResult } from "@/lib/action-result";
import { toAvatar, type Avatar } from "@/lib/avatars";
import { toGender, type Gender } from "@/lib/genders";
import { createServiceClient } from "@/lib/supabase/service";
import { idSchema, joinSchema, participantGenderSchema, participantNamesSchema, signInSchema, wishSchema } from "@/lib/validation";
import {
  forgetPerson,
  currentTokenHash,
  getPerson,
  getWishlist,
  newSessionToken,
  rememberPerson,
  type Wish,
} from "@/server/participant";
import { visitorKey, withinLimit } from "@/server/rate-limit";

const MAX_WISHES = 20;
const signedOut = failed("You've been signed out. Refresh the page and enter your PIN.");
const slowDown = failed("Too many tries from this connection. Wait a few minutes and try again.");

/** Mobile networks put many people behind one address, so these limits leave room for a group. */
const limits = {
  join: async () => withinLimit(`join:${await visitorKey()}`, 60, 3600),
  signIn: async () => withinLimit(`pin:${await visitorKey()}`, 60, 900),
  wish: (personId: string) => withinLimit(`wish:${personId}`, 120, 3600),
};

export async function joinCircle(code: string, _: ActionResult, form: FormData): Promise<ActionResult> {
  const parsed = joinSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  if (!(await limits.join())) return slowDown;

  const { token, tokenHash } = newSessionToken();
  const { error } = await createServiceClient().rpc("join_event", {
    p_code: code,
    p_name: parsed.data.name,
    p_codename: parsed.data.codename,
    p_pin: parsed.data.pin,
    p_avatar: parsed.data.avatar,
    p_token_hash: tokenHash,
  });
  if (error?.message === "name_taken") return { ok: false, fields: { name: fromDatabase(error).message } };
  if (error?.message === "codename_taken") return { ok: false, fields: { codename: "Someone already uses that codename. Choose another." } };
  if (error) return fromDatabase(error);

  await rememberPerson(code, token);
  revalidatePath(`/c/${code}`);
  return done;
}

export async function updateParticipantNames(code: string, _: ActionResult, form: FormData): Promise<ActionResult> {
  const person = await getPerson(code);
  if (!person) return signedOut;
  const parsed = participantNamesSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  const tokenHash = await currentTokenHash(code);
  if (!tokenHash) return signedOut;
  const { error } = await createServiceClient().rpc("update_participant_names", {
    p_token_hash: tokenHash,
    p_name: parsed.data.name,
    p_codename: parsed.data.codename,
  });
  if (error?.message === "name_taken") return { ok: false, fields: { name: "That name is already used in this circle." } };
  if (error?.message === "codename_taken") return { ok: false, fields: { codename: "That codename is already used in this circle." } };
  if (error) return fromDatabase(error);
  revalidatePath(`/c/${code}`);
  return { ok: true, message: "Your names were updated." };
}

export async function updateParticipantGender(code: string, _: ActionResult, form: FormData): Promise<ActionResult> {
  const person = await getPerson(code);
  if (!person) return signedOut;
  const parsed = participantGenderSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);

  const { data, error } = await createServiceClient()
    .from("participants")
    .update({ gender: parsed.data.gender })
    .match({ id: person.id, event_id: person.event_id })
    .select("id");
  if (error) return fromDatabase(error);
  if (data.length === 0) return signedOut;
  revalidatePath(`/c/${code}`);
  return { ok: true, message: "Your gender was saved." };
}

export async function comeBack(code: string, _: ActionResult, form: FormData): Promise<ActionResult> {
  const parsed = signInSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  if (!(await limits.signIn())) return slowDown;

  const { token, tokenHash } = newSessionToken();
  const { data, error } = await createServiceClient().rpc("sign_in_participant", {
    p_code: code,
    p_participant_id: parsed.data.participantId,
    p_pin: parsed.data.pin,
    p_token_hash: tokenHash,
  });
  if (error) return fromDatabase(error);
  if (data === "locked") return failed("Too many wrong PINs. Try again in 15 minutes, or ask your organizer to reset it.");
  if (data !== "ok") return { ok: false, fields: { pin: "That PIN doesn't match. Try again." } };

  await rememberPerson(code, token);
  revalidatePath(`/c/${code}`);
  return done;
}

export async function leaveDevice(code: string): Promise<void> {
  await forgetPerson(code);
  revalidatePath(`/c/${code}`);
}

export async function addWish(code: string, _: ActionResult, form: FormData): Promise<ActionResult> {
  const person = await getPerson(code);
  if (!person) return signedOut;
  const parsed = wishSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  if (!(await limits.wish(person.id))) return slowDown;

  const supabase = createServiceClient();
  const existing = await supabase
    .from("wishlist_items")
    .select("position")
    .eq("participant_id", person.id)
    .order("position", { ascending: false });
  if (existing.error) return fromDatabase(existing.error);
  if (existing.data.length >= MAX_WISHES) return failed(`That's the limit of ${MAX_WISHES}. Remove one to add another.`);

  const { error } = await supabase
    .from("wishlist_items")
    .insert({ ...parsed.data, participant_id: person.id, position: (existing.data[0]?.position ?? -1) + 1 });
  if (error) return fromDatabase(error);
  revalidatePath(`/c/${code}`);
  return done;
}

export async function updateWish(code: string, wishId: string, _: ActionResult, form: FormData): Promise<ActionResult> {
  const person = await getPerson(code);
  if (!person) return signedOut;
  const id = idSchema.safeParse(wishId);
  const parsed = wishSchema.safeParse(Object.fromEntries(form));
  if (!id.success) return failed("That item is gone. Refresh the page.");
  if (!parsed.success) return invalid(parsed.error);
  if (!(await limits.wish(person.id))) return slowDown;

  const { data, error } = await createServiceClient()
    .from("wishlist_items")
    .update(parsed.data)
    .match({ id: id.data, participant_id: person.id })
    .select("id");
  if (error) return fromDatabase(error);
  if (data.length === 0) return failed("That item is gone. Refresh the page.");
  revalidatePath(`/c/${code}`);
  return done;
}

export async function removeWish(code: string, wishId: string): Promise<ActionResult> {
  const person = await getPerson(code);
  if (!person) return signedOut;
  const id = idSchema.safeParse(wishId);
  if (!id.success) return done;

  const { error } = await createServiceClient()
    .from("wishlist_items")
    .delete()
    .match({ id: id.data, participant_id: person.id });
  if (error) return fromDatabase(error);
  revalidatePath(`/c/${code}`);
  return done;
}

export type Reveal = { ok: true; name: string; avatar: Avatar; gender: Gender | null; wishes: Wish[] } | { ok: false; message: string };

/** Sends one match to its owner, and only when they open the present. */
export async function openGift(code: string): Promise<Reveal> {
  const person = await getPerson(code);
  if (!person) return { ok: false, message: signedOut.message! };

  const { data, error } = await createServiceClient()
    .from("assignments")
    .select("recipient:participants!assignments_event_id_recipient_id_fkey(id, name, codename, avatar, draw_avatar, gender)")
    .match({ event_id: person.event_id, giver_id: person.id })
    .maybeSingle();
  if (error) return { ok: false, message: fromDatabase(error).message! };
  if (!data || person.eventStatus !== "drawn") {
    return { ok: false, message: "The draw was undone. Wait for your organizer to draw again." };
  }
  const { id, name, codename, avatar, draw_avatar, gender } = data.recipient;
  return {
    ok: true,
    name: person.eventUseCodenames ? codename : name,
    avatar: toAvatar(draw_avatar ?? avatar),
    gender: toGender(gender),
    wishes: await getWishlist(id),
  };
}
