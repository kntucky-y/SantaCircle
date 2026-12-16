import { NextResponse, type NextRequest } from "next/server";
import { siteUrl } from "@/lib/site";
import { createOrganizerClient } from "@/lib/supabase/organizer";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const supabase = await createOrganizerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${siteUrl}/events`);
  }
  return NextResponse.redirect(`${siteUrl}/login?problem=google`);
}
