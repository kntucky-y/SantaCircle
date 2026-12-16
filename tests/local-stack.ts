import { execFileSync } from "node:child_process";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

export type Client = SupabaseClient<Database>;

/** Asks the Supabase CLI for the local stack's address and keys, so no test needs an .env file. */
export function localStack(): { url: string; publishableKey: string; secretKey: string } {
  const output = execFileSync("npx", ["supabase", "status", "-o", "env"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });
  const read = (key: string): string => {
    const value = output.match(new RegExp(`^${key}="?([^"\\n]+)"?$`, "m"))?.[1];
    if (!value) throw new Error(`The local Supabase stack did not report ${key}. Is it running?`);
    return value;
  };
  const url = read("API_URL");
  if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(url)) throw new Error("Tests only run against a local stack.");
  return { url, publishableKey: read("PUBLISHABLE_KEY"), secretKey: read("SECRET_KEY") };
}

const options = { auth: { persistSession: false, autoRefreshToken: false } };

export function clients() {
  const stack = localStack();
  const server: Client = createClient<Database>(stack.url, stack.secretKey, options);
  const visitor = (): Client => createClient<Database>(stack.url, stack.publishableKey, options);
  return { server, visitor };
}

export async function createOrganizer(server: Client, visitor: () => Client) {
  const email = `organizer-${randomUUID()}@example.test`;
  const password = randomBytes(18).toString("base64url");
  const created = await server.auth.admin.createUser({ email, password, email_confirm: true });
  if (created.error) throw created.error;
  const client = visitor();
  const signedIn = await client.auth.signInWithPassword({ email, password });
  if (signedIn.error) throw signedIn.error;
  return { id: created.data.user.id, email, password, client };
}

export const newToken = () => createHash("sha256").update(randomBytes(32)).digest("hex");
