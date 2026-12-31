/** Server-only: public events that already took place. Totals only, never names. */
import type { EventWithPage } from "./event-pages.ts";
import { apiLoader, cached, parseEvents, type PublicEvent } from "./public-data.ts";

export type PastEvent = Pick<PublicEvent, "title" | "game" | "startsAt" | "players"> & {
  /** How often it took place in the time the bot looks back. */
  times: number;
  /** The next date with the same title, if one is in the calendar. */
  next: EventWithPage | null;
};

/** Fewer make the server look empty, so the calendar leaves the look back out. */
const ENOUGH = 3;
const SHOWN = 8;

/** Newest first. The dates of a weekly event are one entry, so it does not fill the list. */
export function lookBack(past: PublicEvent[], upcoming: EventWithPage[], now: number): PastEvent[] {
  const over = past.filter((event) => Date.parse(event.startsAt) < now)
    .sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt));
  if (over.length < ENOUGH) return [];
  const byTitle = Map.groupBy(over, (event) => event.title);
  return [...byTitle.values()].slice(0, SHOWN).map((dates) => {
    const { title, game, startsAt, players } = dates[0];
    return { title, game, startsAt, players, times: dates.length, next: upcoming.find((event) => event.title === title) ?? null };
  });
}

/** null while the bot is older or does not answer. The calendar then leaves the look back out. */
export const getPastEvents = cached(async () => {
  const load = apiLoader({ url: process.env.GAMERHQ_PUBLIC_API_URL, secret: process.env.GAMERHQ_PUBLIC_API_SECRET });
  return load ? parseEvents(await load("/public/v1/past-events")) : null;
});
