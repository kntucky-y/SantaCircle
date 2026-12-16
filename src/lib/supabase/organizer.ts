import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { env } from "@/lib/env";
import { sessionCookieOptions } from "./cookies";
import type { Database } from "./database.types";

/** Acts as the signed-in organizer, so row-level security limits it to their own events. */
export async function createOrganizerClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(env.supabaseUrl(), env.supabasePublishableKey(), {
    cookieOptions: sessionCookieOptions,
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (changes) => {
        try {
          for (const { name, value, options } of changes) cookieStore.set(name, value, options);
        } catch {
          // Server Components can't set cookies. The proxy has already refreshed the session.
        }
      },
    },
  });
}
