import "server-only";

import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { env } from "@/lib/env";
import { createServiceClient } from "@/lib/supabase/service";

/**
 * Counts one request and says whether it is within the limit. Fails closed: if the counter can't be
 * reached, the request is refused.
 */
export async function withinLimit(key: string, max: number, windowSeconds: number): Promise<boolean> {
  const { data, error } = await createServiceClient().rpc("hit_rate_limit", {
    p_key: key,
    p_max: max,
    p_window_seconds: windowSeconds,
  });
  return !error && data === true;
}

/** A stand-in for the visitor's address that can't be turned back into it. Nothing stores the IP. */
export async function visitorKey(): Promise<string> {
  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-real-ip") ?? requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  return createHmac("sha256", env.supabaseSecretKey()).update(ip).digest("base64url").slice(0, 22);
}
