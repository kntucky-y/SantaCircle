"use server";

import { redirect } from "next/navigation";
import { siteUrl } from "@/lib/site";
import { createOrganizerClient } from "@/lib/supabase/organizer";

export async function signInWithGoogle(): Promise<void> {
  const supabase = await createOrganizerClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${siteUrl}/auth/callback` },
  });
  redirect(error || !data.url ? "/login?problem=google" : data.url);
}

export async function signOut(): Promise<void> {
  const supabase = await createOrganizerClient();
  await supabase.auth.signOut();
  redirect("/");
}
