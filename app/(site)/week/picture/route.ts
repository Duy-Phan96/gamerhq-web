import { weekPicture } from "../../../../components/week-picture";
import { weekOf, weekRows } from "../../../../lib/event-week";
import { getEvents } from "../../../../lib/public-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The picture of the week for social media. Without events there is nothing to draw. */
export async function GET() {
  const { monday, label, events } = weekOf(await getEvents() ?? [], Date.now());
  if (!events.length) return new Response("No events this week.", { status: 404 });
  return new Response(await weekPicture({ label, ...weekRows(events) }), {
    headers: { "Content-Type": "image/png", "Content-Disposition": `inline; filename="gamerhq-week-${monday}.png"`, "Cache-Control": "public, max-age=300" },
  });
}
