import { eventVersion, loadEvent } from "@/server/event";

/** Lets the organizer's open page ask whether anything changed. */
export async function GET(_: Request, { params }: RouteContext<"/events/[id]/version">) {
  const event = await loadEvent((await params).id);
  return new Response(eventVersion(event), { headers: { "Cache-Control": "no-store" } });
}
