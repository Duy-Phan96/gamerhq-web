import { eventFile } from "../../../../../lib/event-file";
import { findEvent } from "../../../../../lib/event-pages";
import { getEvents } from "../../../../../lib/public-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ event: string }> }): Promise<Response> {
  const now = Date.now();
  const event = findEvent(await getEvents() ?? [], (await params).event, now)?.event;
  const file = event && eventFile(event, now);
  if (!file) return new Response("This event is not in the calendar.", { status: 404 });
  return new Response(file, {
    // Shown inline, an iPhone offers to add it instead of saving a file.
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `inline; filename="${event.slug}.ics"`, "Cache-Control": "no-store" },
  });
}
