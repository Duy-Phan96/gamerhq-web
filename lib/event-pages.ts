/** Which public events have a page of their own, and what an old link still finds. */
import { slugOf } from "./game-pages.ts";
import type { PublicEvent } from "./public-data.ts";

export const SERVER_ZONE = "Europe/Berlin";
export type EventWithPage = PublicEvent & { slug: string };

/** For previews of a link, which cannot know the zone of the reader. */
export const serverTime = (at: string) => `${new Intl.DateTimeFormat("en-GB", {
  timeZone: SERVER_ZONE, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit",
}).format(Date.parse(at))} Berlin time`;

const dayOf = (at: number) => new Intl.DateTimeFormat("en-CA", { timeZone: SERVER_ZONE, dateStyle: "short" }).format(at);
/** The bot names no IDs in public, so title and day are the address. A new time on the same day keeps the link. */
const addressOf = (event: PublicEvent) => `${slugOf(event.title) || "event"}-${dayOf(Date.parse(event.startsAt))}`;

export function withPages(events: PublicEvent[]): EventWithPage[] {
  const taken = new Map<string, number>();
  return [...events].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt)).map((event) => {
    const address = addressOf(event);
    const count = (taken.get(address) ?? 0) + 1;
    taken.set(address, count);
    return { ...event, slug: count === 1 ? address : `${address}-${count}` };
  });
}

export const eventHref = (event: EventWithPage) => `/calendar/${event.slug}`;

export type FoundEvent = { event: EventWithPage } | { event: null; past: boolean; next: EventWithPage | null };

/**
 * The event behind a link. A shared link outlives its event, so an address with a date that is not in the
 * calendar says so and offers the next session with the same title. Never whether such an event exists:
 * it can also be private. null: not an address of an event at all.
 */
export function findEvent(events: PublicEvent[], slug: string, now: number): FoundEvent | null {
  const pages = withPages(events);
  const event = pages.find((item) => item.slug === slug);
  if (event) return { event };
  const [, title, day] = /^([a-z0-9-]+)-(\d{4}-\d{2}-\d{2})(?:-\d{1,2})?$/.exec(slug) ?? [];
  if (!day || Number.isNaN(Date.parse(day))) return null;
  return { event: null, past: day <= dayOf(now), next: pages.find((item) => (slugOf(item.title) || "event") === title) ?? null };
}
