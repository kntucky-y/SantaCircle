import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { toAvatar, type Avatar } from "@/lib/avatars";
import { createServiceClient } from "@/lib/supabase/service";
import { fingerprint } from "./fingerprint";
import { toGender } from "@/lib/genders";

const COOKIE = "santacircle_person";
const SIXTY_DAYS = 60 * 60 * 24 * 60;

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

/** A join code is 20 hex characters. Anything else can skip the database. */
const looksLikeCode = (code: string) => /^[0-9a-f]{20}$/.test(code);

export type Wish = { id: string; name: string; note: string | null; url: string | null };
export type ListedPerson = { id: string; name: string; codename: string; avatar: Avatar; needsPin: boolean; pinResetAt: string | null };

export function newSessionToken(): { token: string; tokenHash: string } {
  const token = randomBytes(32).toString("base64url");
  return { token, tokenHash: hash(token) };
}

/** The cookie belongs to one event's link, so one phone can hold a place in several circles. */
export async function rememberPerson(code: string, token: string): Promise<void> {
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: `/c/${code}`,
    maxAge: SIXTY_DAYS,
  });
}

export async function forgetPerson(code: string): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE)?.value;
  if (token) await createServiceClient().from("participant_sessions").delete().eq("token_hash", hash(token));
  cookieStore.set(COOKIE, "", { path: `/c/${code}`, maxAge: 0 });
}

export async function currentTokenHash(code: string): Promise<string | null> {
  if (!looksLikeCode(code)) return null;
  const token = (await cookies()).get(COOKIE)?.value;
  return token ? hash(token) : null;
}

/** What anyone holding the group link may see: the event's details and who has joined. */
export const getCircle = cache(async (code: string) => {
  if (!looksLikeCode(code)) return null;

  const { data, error } = await createServiceClient()
    .from("events")
    .select(
      "id, name, note, exchange_date, budget_min, budget_max, currency, status, draw_count, use_codenames, participants!participants_event_id_fkey(id, name, codename, avatar, draw_avatar, draw_position, pin_hash, pin_reset_at)",
    )
    .eq("join_code", code)
    .order("draw_position", { referencedTable: "participants", ascending: true, nullsFirst: false })
    .order("joined_at", { referencedTable: "participants", ascending: true })
    .maybeSingle();
  if (error) throw new Error("Could not load the circle", { cause: error });
  if (!data) return null;

  const { participants, ...event } = data;
  const people = participants.map(
    ({ id, name, codename, avatar, draw_avatar, pin_hash, pin_reset_at }): ListedPerson => ({
      id,
      name,
      // When codename mode is off, don't serialize other participants' codenames to the browser.
      codename: data.use_codenames ? codename : "",
      avatar: toAvatar(data.status === "drawn" ? (draw_avatar ?? avatar) : avatar),
      needsPin: pin_hash === null,
      pinResetAt: pin_reset_at,
    }),
  );
  return { event, people };
});

/**
 * Who is asking, taken only from the session cookie. Every participant action starts here, so no
 * ID sent by the browser can make someone act as another person.
 */
export const getPerson = cache(async (code: string) => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || !looksLikeCode(code)) return null;

  const { data, error } = await createServiceClient()
    .from("participant_sessions")
    .select("participants!inner(id, name, codename, gender, event_id, pin_reset_at, events!participants_event_id_fkey!inner(join_code, status, use_codenames))")
    .eq("token_hash", hash(token))
    .eq("participants.events.join_code", code)
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();
  if (error) throw new Error("Could not check the session", { cause: error });
  if (!data) return null;

  const { events: event, ...person } = data.participants;
  return { ...person, gender: toGender(person.gender), eventStatus: event.status, eventUseCodenames: event.use_codenames };
});

type Circle = NonNullable<Awaited<ReturnType<typeof getCircle>>>;
type Person = Awaited<ReturnType<typeof getPerson>>;

/** Changes whenever the group link page would. Built only from what that page already shows. */
export function circleVersion(circle: Circle, visitor: Person): string {
  return fingerprint([circle, visitor?.id ?? null]);
}

export async function getWishlist(participantId: string): Promise<Wish[]> {
  const { data, error } = await createServiceClient()
    .from("wishlist_items")
    .select("id, name, note, url")
    .eq("participant_id", participantId)
    .order("position")
    .order("created_at");
  if (error) throw new Error("Could not load the wishlist", { cause: error });
  return data;
}
