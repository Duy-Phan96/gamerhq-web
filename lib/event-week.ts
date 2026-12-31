/** The public events of the running week, Monday to Sunday in Berlin. */
import { SERVER_ZONE } from "./event-pages.ts";

const DAY = 86_400_000;
const berlinDay = new Intl.DateTimeFormat("en-CA", { timeZone: SERVER_ZONE, dateStyle: "short" });
const written = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "long" });
const short = new Intl.DateTimeFormat("en-GB", { timeZone: SERVER_ZONE, weekday: "short", day: "numeric", month: "short" });
const clock = new Intl.DateTimeFormat("en-GB", { timeZone: SERVER_ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

export type Week<Event> = { monday: string; label: string; events: Event[] };

/** The bot only names events that are not over, so the list gets shorter during the week. */
export function weekOf<Event extends { startsAt: string }>(events: Event[], now: number): Week<Event> {
  // Dates without a time are counted in UTC, so that a change to summer time does not move a day.
  const today = Date.parse(berlinDay.format(now));
  const monday = today - ((new Date(today).getUTCDay() + 6) % 7) * DAY;
  const [first, last] = [monday, monday + 6 * DAY].map((day) => new Date(day).toISOString().slice(0, 10));
  return {
    monday: first,
    label: `${written.format(monday)} to ${written.format(monday + 6 * DAY)}`,
    events: events.filter(({ startsAt }) => { const day = berlinDay.format(Date.parse(startsAt)); return day >= first && day <= last; })
      .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt)),
  };
}

export type WeekRow = { day: string; time: string; title: string; game: string | null };

/** What the picture of the week lists: at most `most` events, and how many are left out. */
export function weekRows(events: { startsAt: string; title: string; game: string | null }[], most = 6): { rows: WeekRow[]; more: number } {
  const shown = events.length > most ? most - 1 : events.length;
  return {
    rows: events.slice(0, shown).map(({ startsAt, title, game }) => ({ day: short.format(Date.parse(startsAt)).replace(",", ""), time: clock.format(Date.parse(startsAt)), title, game })),
    more: events.length - shown,
  };
}
