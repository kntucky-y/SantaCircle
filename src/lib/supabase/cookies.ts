import type { CookieOptionsWithName } from "@supabase/ssr";

/** Nothing in the browser talks to Supabase, so page scripts never need to read the session. */
export const sessionCookieOptions: CookieOptionsWithName = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};
