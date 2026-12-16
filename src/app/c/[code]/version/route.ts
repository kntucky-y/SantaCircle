import { circleVersion, getCircle, getPerson } from "@/server/participant";

/** Lets an open page ask whether anything changed. It never hints at who drew whom. */
export async function GET(_: Request, { params }: RouteContext<"/c/[code]/version">) {
  const { code } = await params;
  const [circle, visitor] = await Promise.all([getCircle(code), getPerson(code)]);
  const headers = { "Cache-Control": "no-store" };
  if (!circle) return new Response(null, { status: 404, headers });
  return new Response(circleVersion(circle, visitor), { headers });
}
