/** A signed-in member's look back at one month, in Berlin time. */
import type { Achievement } from "./member-achievements.ts";

export type MonthNumbers = { voiceMinutes: number | null; events: number | null; xp: number | null };

const ZONE = "Europe/Berlin";
const monthOf = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE, year: "numeric", month: "2-digit" });
const written = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", month: "long", year: "numeric" });
/** How many months back the pages go, the running one included. */
const MONTHS = 12;

/** The bot counts voice time, events and XP of a month since 17 December 2026. */
export const FIRST_COUNTED = "2026-12";

/** Such as 2026-12. */
export const berlinMonth = (at: number | string) => monthOf.format(new Date(at));
export const monthLabel = (month: string) => written.format(Date.parse(`${month}-01`));

export function shiftMonth(month: string, by: number): string {
  const [year, number] = month.split("-").map(Number);
  return new Date(Date.UTC(year, number - 1 + by)).toISOString().slice(0, 7);
}

/** The month of the address. Without one, or with nonsense, it is the last whole month. */
export function chosenMonth(value: unknown, now: number): string {
  const current = berlinMonth(now);
  return typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value) && value >= shiftMonth(current, 1 - MONTHS) && value <= current ? value : shiftMonth(current, -1);
}

/** The months before and after, as far as the pages go. */
export const neighbours = (month: string, now: number) => ({
  before: month > shiftMonth(berlinMonth(now), 1 - MONTHS) ? shiftMonth(month, -1) : null,
  after: month < berlinMonth(now) ? shiftMonth(month, 1) : null,
});

const count = (value: unknown) => (Number.isSafeInteger(value) && (value as number) >= 0 ? (value as number) : null);

export function parseMonth(body: unknown, month: string): MonthNumbers | null {
  const data = body as Record<string, unknown> | null;
  return data?.month === month ? { voiceMinutes: count(data.voiceMinutes), events: count(data.events), xp: count(data.xp) } : null;
}

export const unlockedIn = (achievements: Achievement[], month: string) => achievements
  .filter(({ unlocked, unlockedAt }) => unlocked && unlockedAt && berlinMonth(unlockedAt) === month)
  .sort((a, b) => Date.parse(a.unlockedAt!) - Date.parse(b.unlockedAt!));

const number = new Intl.NumberFormat("en-GB");
const some = (value: number, one: string, many: string) => ({ value: number.format(value), label: value === 1 ? one : many });

/** What there is to tell, the largest things first. Unknown numbers and zeros are left out; a quiet month has none. */
export function monthFacts({ voiceMinutes, events, xp }: MonthNumbers, achievements: number) {
  return [
    voiceMinutes === null ? null : voiceMinutes < 60 ? some(voiceMinutes, "minute in voice", "minutes in voice") : some(Math.floor(voiceMinutes / 60), "hour in voice", "hours in voice"),
    events === null ? null : some(events, "event", "events"),
    some(achievements, "new achievement", "new achievements"),
    xp === null ? null : { value: number.format(xp), label: "XP" },
  ].filter((fact): fact is { value: string; label: string } => fact !== null && fact.value !== "0");
}
