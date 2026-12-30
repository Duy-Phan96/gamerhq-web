import { SHARE_SIZE, sharePicture } from "../../../components/share-picture";
import { weekOf } from "../../../lib/event-week";
import { getEvents } from "../../../lib/public-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = "The events of this week at GamerHQ, a gaming community on Discord";

export default async function WeekShareImage() {
  const { label, events } = weekOf(await getEvents() ?? [], Date.now());
  const count = events.length;
  return sharePicture({ title: "This week at GamerHQ", lines: [label, count ? `${count} ${count === 1 ? "event" : "events"} to join on Discord` : "Play with us on Discord"] });
}
