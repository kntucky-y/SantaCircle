import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";
import { createOrganizerClient } from "@/lib/supabase/organizer";

export const getOrganizer = cache(async () => {
  const supabase = await createOrganizerClient();
  const { data } = await supabase.auth.getUser();
  return data.user ? { supabase, user: data.user } : null;
});

export async function requireOrganizer() {
  const organizer = await getOrganizer();
  if (!organizer) redirect("/login");
  return organizer;
}
