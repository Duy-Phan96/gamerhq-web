import type { PublicEvent } from "./public-data.ts";

export type EventDay = { key: string; label: string; events: PublicEvent[] };

/** Groups events by calendar day in the given time zone, earliest first. */
export function groupByDay(events: PublicEvent[], timeZone: string, now: number): EventDay[] {
  const keyOf = new Intl.DateTimeFormat("en-CA", { timeZone, dateStyle: "short" });
  const label = new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "long", day: "numeric", month: "long" });
  const today = keyOf.format(now);
  const days = new Map<string, EventDay>();
  for (const event of [...events].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))) {
    const start = Date.parse(event.startsAt);
    const key = keyOf.format(start);
    if (!days.has(key)) {
      days.set(key, { key, label: key === today ? `Today, ${label.format(start)}` : label.format(start), events: [] });
    }
    days.get(key)!.events.push(event);
  }
  return [...days.values()];
}

export function timeOf(event: PublicEvent, timeZone: string): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit" }).format(Date.parse(event.startsAt));
}
