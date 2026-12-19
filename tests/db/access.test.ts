import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { AVATARS } from "@/lib/avatars";
import { clients, createOrganizer, newToken, type Client } from "../local-stack";

const { server, visitor } = clients();
type Organizer = Awaited<ReturnType<typeof createOrganizer>>;

let ana: Organizer;
let ben: Organizer;
let event: { id: string; join_code: string };

async function newEvent(owner: Organizer) {
  const { data, error } = await owner.client.from("events").insert({ name: "Test party" }).select("id, join_code").single();
  if (error) throw error;
  return data;
}

async function join(name: string, pin = "123456", code = event.join_code, avatar = "elf") {
  return server.rpc("join_event", { p_code: code, p_name: name, p_codename: name, p_pin: pin, p_avatar: avatar, p_token_hash: newToken() });
}

async function joinAll(...names: string[]): Promise<string[]> {
  const ids: string[] = [];
  for (const name of names) {
    const { data, error } = await join(name);
    if (error) throw error;
    ids.push(data);
  }
  return ids;
}

/** Everyone gives to the next person in the list. */
const loop = (ids: string[]) => ids.map((id, i) => ({ giver_id: id, recipient_id: ids[(i + 1) % ids.length]! }));

const draw = (pairs: ReturnType<typeof loop>, owner = ana) =>
  server.rpc("save_draw", { p_event_id: event.id, p_owner_id: owner.id, p_pairs: pairs });

beforeAll(async () => {
  ana = await createOrganizer(server, visitor);
  ben = await createOrganizer(server, visitor);
});

beforeEach(async () => {
  event = await newEvent(ana);
});

describe("organizer isolation", () => {
  it("hides events, people and rules from other organizers", async () => {
    await joinAll("Mia", "Leo", "Kai");

    for (const other of [ben.client, visitor()]) {
      expect((await other.from("events").select("id").eq("id", event.id)).data ?? []).toEqual([]);
      expect((await other.from("participants").select("id").eq("event_id", event.id)).data ?? []).toEqual([]);
    }
    expect((await ben.client.rpc("event_people", { p_event_id: event.id })).data).toEqual([]);
  });

  it("stops another organizer changing an event", async () => {
    const [mia] = await joinAll("Mia", "Leo", "Kai");

    await ben.client.from("events").update({ name: "Taken over" }).eq("id", event.id);
    await ben.client.from("events").delete().eq("id", event.id);
    await ben.client.from("participants").delete().eq("id", mia!);
    expect((await ben.client.rpc("reset_pin", { p_participant_id: mia! })).error?.message).toBe("event_not_found");
    expect((await ben.client.rpc("cancel_event", { p_event_id: event.id })).error?.message).toBe("event_not_found");

    const { data, error } = await server.from("events").select("name, status, participants!participants_event_id_fkey(id)").eq("id", event.id).single();
    expect(error).toBeNull();
    expect(data).toMatchObject({ name: "Test party", status: "open" });
    expect(data?.participants).toHaveLength(3);
  });

  it("refuses to create an event for someone else", async () => {
    const { error } = await ben.client.from("events").insert({ name: "Forged", owner_id: ana.id });
    expect(error?.code).toBe("42501");
  });
});

describe("what an organizer can never read", () => {
  it("blocks matches, PIN hashes, sessions and wishlists", async () => {
    await draw(loop(await joinAll("Mia", "Leo", "Kai")));

    const attempts = [
      ana.client.from("assignments").select("*"),
      ana.client.from("participants").select("pin_hash"),
      ana.client.from("participant_sessions").select("*"),
      ana.client.from("wishlist_items").select("*"),
      ana.client.from("rate_limits").select("*"),
    ];
    for (const { data, error } of await Promise.all(attempts)) {
      expect(error?.code).toBe("42501");
      expect(data).toBeNull();
    }
  });

  it("blocks the server-only functions and the status column", async () => {
    const ids = await joinAll("Mia", "Leo", "Kai");
    const callers: Client[] = [ana.client, visitor()];

    for (const caller of callers) {
      const saved = await caller.rpc("save_draw", { p_event_id: event.id, p_owner_id: ana.id, p_pairs: loop(ids) });
      expect(saved.error?.code).toBe("42501");
      const signedIn = await caller.rpc("sign_in_participant", {
        p_code: event.join_code, p_participant_id: ids[0]!, p_pin: "123456", p_token_hash: newToken(),
      });
      expect(signedIn.error?.code).toBe("42501");
    }
    expect((await ana.client.from("events").update({ status: "drawn" }).eq("id", event.id)).error?.code).toBe("42501");
  });
});

describe("the draw", () => {
  it("saves one complete set of matches", async () => {
    const ids = await joinAll("Mia", "Leo", "Kai", "Noa");
    expect((await draw(loop(ids))).error).toBeNull();

    const { data } = await server.from("assignments").select("giver_id, recipient_id").eq("event_id", event.id);
    expect(new Set(data?.map((row) => row.giver_id))).toEqual(new Set(ids));
    expect(new Set(data?.map((row) => row.recipient_id))).toEqual(new Set(ids));
  });

  it("lets only one of two simultaneous draws win", async () => {
    const pairs = loop(await joinAll("Mia", "Leo", "Kai"));
    const results = await Promise.all([draw(pairs), draw(pairs)]);

    expect(results.map((result) => result.error?.message ?? "ok").sort()).toEqual(["event_closed", "ok"]);
    const { data } = await server.from("events").select("draw_count").eq("id", event.id).single();
    expect(data?.draw_count).toBe(1);
  });

  it("refuses incomplete, invalid or rule-breaking matches and saves nothing", async () => {
    const ids = await joinAll("Mia", "Leo", "Kai", "Noa");
    const pairs = loop(ids);
    const [a, b] = [ids[0]!, ids[1]!].sort() as [string, string];
    await ana.client.from("exclusions").insert({ event_id: event.id, a_id: a, b_id: b });

    expect((await draw(pairs)).error?.message).toBe("people_changed");
    expect((await draw(pairs.slice(1))).error?.message).toBe("people_changed");
    expect((await draw([{ giver_id: ids[0]!, recipient_id: ids[0]! }])).error).not.toBeNull();
    expect((await draw(pairs, ben)).error?.message).toBe("event_not_found");

    const { count } = await server.from("assignments").select("*", { count: "exact", head: true }).eq("event_id", event.id);
    expect(count).toBe(0);
  });

  it("locks people and rules afterwards, and undoing it unlocks them", async () => {
    const ids = await joinAll("Mia", "Leo", "Kai");
    await draw(loop(ids));

    expect((await join("Late")).error?.message).toBe("event_closed");
    expect((await ana.client.from("participants").delete().eq("id", ids[0]!)).error?.message).toBe("event_closed");
    const [a, b] = [ids[0]!, ids[1]!].sort() as [string, string];
    expect((await ana.client.from("exclusions").insert({ event_id: event.id, a_id: a, b_id: b })).error?.message).toBe("event_closed");

    expect((await ana.client.rpc("undo_draw", { p_event_id: event.id })).error).toBeNull();
    const { count } = await server.from("assignments").select("*", { count: "exact", head: true }).eq("event_id", event.id);
    expect(count).toBe(0);
    expect((await join("Late")).error).toBeNull();
  });

  it("can still delete the whole event", async () => {
    await draw(loop(await joinAll("Mia", "Leo", "Kai")));
    expect((await ana.client.from("events").delete().eq("id", event.id)).error).toBeNull();
    expect((await server.from("participants").select("id").eq("event_id", event.id)).data).toEqual([]);
  });
});

describe("joining and PINs", () => {
  const signIn = async (id: string, pin: string, code = event.join_code) =>
    (await server.rpc("sign_in_participant", { p_code: code, p_participant_id: id, p_pin: pin, p_token_hash: newToken() })).data;

  it("treats names as the same regardless of case and spacing", async () => {
    await joinAll("Mia");
    expect((await join("  mIA ")).error?.message).toBe("name_taken");
  });

  it("accepts every character people can pick and no others", async () => {
    for (const avatar of AVATARS) expect((await join(`Friend ${avatar}`, undefined, undefined, avatar)).error).toBeNull();
    expect((await join("Grinch", undefined, undefined, "grinch")).error?.code).toBe("23514");
  });

  it("rejects bad PINs and unknown links", async () => {
    expect((await join("Mia", "12345")).error?.message).toBe("invalid_pin");
    expect((await join("Mia", "123456", "nope")).error?.message).toBe("event_not_found");
  });

  it("locks a name after five wrong PINs, even for the right one", async () => {
    const [mia] = await joinAll("Mia");
    for (let i = 0; i < 4; i++) expect(await signIn(mia!, "000000")).toBe("wrong");
    expect(await signIn(mia!, "000000")).toBe("locked");
    expect(await signIn(mia!, "123456")).toBe("locked");
  });

  it("only accepts a person through their own event's link", async () => {
    const [mia] = await joinAll("Mia");
    const other = await newEvent(ben);
    expect(await signIn(mia!, "123456", other.join_code)).toBe("wrong");
    expect(await signIn(mia!, "123456")).toBe("ok");
  });

  it("ends old sessions on a PIN reset and takes the next PIN as the new one", async () => {
    const [mia] = await joinAll("Mia");
    expect((await ana.client.rpc("reset_pin", { p_participant_id: mia! })).error).toBeNull();

    const sessions = await server.from("participant_sessions").select("token_hash").eq("participant_id", mia!);
    expect(sessions.data).toEqual([]);
    expect(await signIn(mia!, "654321")).toBe("ok");
    expect(await signIn(mia!, "123456")).toBe("wrong");
    const { data } = await ana.client.from("participants").select("pin_reset_at").eq("id", mia!).single();
    expect(data?.pin_reset_at).not.toBeNull();
  });
});

describe("rate limiting", () => {
  it("allows the limit and refuses the next hit", async () => {
    const hit = async () =>
      (await server.rpc("hit_rate_limit", { p_key: `test:${event.id}`, p_max: 2, p_window_seconds: 60 })).data;
    expect([await hit(), await hit(), await hit()]).toEqual([true, true, false]);
  });
});
