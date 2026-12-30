/** An event for the visitor's own calendar: as a file (RFC 5545) and as a link to Google Calendar. */
import { eventHref, SERVER_ZONE, type EventWithPage } from "./event-pages.ts";

const SITE = "https://gamerhq.app";
const DAYS = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];
const PLACE = "GamerHQ on Discord";

/** Central European rules since 1996. A calendar needs them to keep a weekly event at the same time in summer. */
const BERLIN = [
  "BEGIN:VTIMEZONE", `TZID:${SERVER_ZONE}`,
  "BEGIN:DAYLIGHT", "TZOFFSETFROM:+0100", "TZOFFSETTO:+0200", "TZNAME:CEST", "DTSTART:19700329T020000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU", "END:DAYLIGHT",
  "BEGIN:STANDARD", "TZOFFSETFROM:+0200", "TZOFFSETTO:+0100", "TZNAME:CET", "DTSTART:19701025T030000", "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU", "END:STANDARD",
  "END:VTIMEZONE",
];

const compact = (iso: string) => iso.replace(/[-:]|\.\d{3}/g, "");
const inUtc = (at: number) => compact(new Date(at).toISOString());
/** The clock in Berlin, as if it were UTC. */
const berlinClock = (at: number) => new Date(`${new Intl.DateTimeFormat("sv-SE", { timeZone: SERVER_ZONE, dateStyle: "short", timeStyle: "medium" }).format(at).replace(" ", "T")}Z`);
const inBerlin = (at: number) => inUtc(berlinClock(at).getTime()).slice(0, -1);

/** The end of a day in Berlin. UNTIL has to be in UTC. */
function endOfDay(day: string) {
  const clock = Date.parse(`${day}T23:59:59Z`);
  return clock - (berlinClock(clock).getTime() - clock);
}

/** null for a single event, and for a series in another zone: then only the next session is right for sure. */
function rule({ repeat }: EventWithPage): string | null {
  if (!repeat || repeat.timezone !== SERVER_ZONE) return null;
  const until = repeat.lastDate ? `;UNTIL=${inUtc(endOfDay(repeat.lastDate))}` : "";
  return `RRULE:FREQ=WEEKLY;BYDAY=${repeat.weekdays.map((day) => DAYS[day]).join()}${until}`;
}

/** Whether the calendar gets the whole series. */
export const isSeries = (event: EventWithPage) => rule(event) !== null;

const details = (event: EventWithPage) => `${event.game ? `Game: ${event.game}\n` : ""}Join on our Discord: ${SITE}/join\nDetails: ${SITE}${eventHref(event)}`;
const escaped = (text: string) => text.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");

/** Lines hold at most 75 bytes, and a letter must not be cut in half. */
function folded(line: string): string {
  const parts = [""];
  let bytes = 0;
  for (const letter of line) {
    const size = Buffer.byteLength(letter);
    if (bytes + size > 74) { parts.push(""); bytes = 0; }
    parts[parts.length - 1] += letter;
    bytes += size;
  }
  return parts.join("\r\n ");
}

/** null while the bot does not say how long the event takes. */
export function eventFile(event: EventWithPage, now: number): string | null {
  if (!event.minutes) return null;
  const start = Date.parse(event.startsAt);
  const end = start + event.minutes * 60_000;
  const repeat = rule(event);
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//GamerHQ//gamerhq.app//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", ...(repeat ? BERLIN : []),
    "BEGIN:VEVENT", `UID:${event.slug}@gamerhq.app`, `DTSTAMP:${inUtc(now)}`,
    ...(repeat ? [`DTSTART;TZID=${SERVER_ZONE}:${inBerlin(start)}`, `DTEND;TZID=${SERVER_ZONE}:${inBerlin(end)}`, repeat] : [`DTSTART:${inUtc(start)}`, `DTEND:${inUtc(end)}`]),
    `SUMMARY:${escaped(event.title)}`, `DESCRIPTION:${escaped(details(event))}`, `LOCATION:${escaped(PLACE)}`, `URL:${SITE}${eventHref(event)}`,
    "END:VEVENT", "END:VCALENDAR", "",
  ].map(folded).join("\r\n");
}

export function googleCalendarLink(event: EventWithPage): string | null {
  if (!event.minutes) return null;
  const start = Date.parse(event.startsAt);
  const end = start + event.minutes * 60_000;
  const repeat = rule(event);
  const time = repeat ? inBerlin : inUtc;
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: "TEMPLATE", text: event.title, dates: `${time(start)}/${time(end)}`, details: details(event), location: PLACE,
    ...(repeat ? { ctz: SERVER_ZONE, recur: repeat } : {}),
  })}`;
}
