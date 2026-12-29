import { SHARE_SIZE, sharePicture } from "../../../../components/share-picture";
import { findEvent, serverTime } from "../../../../lib/event-pages";
import { getEvents } from "../../../../lib/public-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = "An event at GamerHQ, a gaming community on Discord";

export default async function EventPicture({ params }: { params: Promise<{ event: string }> }) {
  const event = findEvent(await getEvents() ?? [], (await params).event, Date.now())?.event;
  return event
    ? sharePicture({ title: event.title, lines: [serverTime(event.startsAt), event.game ?? "Play with us on Discord"] })
    : sharePicture({ title: "Events at GamerHQ", lines: ["See what is on in our calendar"] });
}
