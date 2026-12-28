/** Server-only: what the community did in the last days. Totals only, never names. */
import { apiLoader, cached } from "./public-data.ts";

/** null for a number the bot cannot tell right now. */
export type Pulse = {
  days: number;
  voiceHours: number | null;
  achievements: number;
  events: number | null;
  games: { name: string; players: number }[];
};

const count = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

export function parsePulse(body: unknown): Pulse | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
  const data = body as any;
  if (!count(data?.days) || !data.days || !count(data.achievements) || !Array.isArray(data.games)) return null;
  return {
    days: data.days, achievements: data.achievements,
    voiceHours: count(data.voiceHours) ? data.voiceHours : null,
    events: count(data.events) ? data.events : null,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
    games: data.games.filter((game: any) => typeof game?.name === "string" && count(game.players) && game.players > 0)
      .map(({ name, players }: Pulse["games"][number]) => ({ name, players })),
  };
}

/** Below these the numbers make the server look empty, so the home page leaves them out (owner 2026-12-25). */
const BUSY = { voice: 50, achievements: 25, events: 3 };

/** The totals worth showing, as sentences. Fewer than two are no picture of a week. */
export function busyFacts({ voiceHours, achievements, events }: Pulse) {
  const facts = [
    { key: "voice", value: voiceHours ?? 0, text: "hours of talking and playing together in voice" },
    { key: "achievements", value: achievements, text: "achievements unlocked by playing and chatting" },
    { key: "events", value: events ?? 0, text: "events where members played together" },
  ] as const;
  const busy = facts.filter(({ key, value }) => value >= BUSY[key]);
  return busy.length > 1 ? busy : [];
}

/** null while the bot is older or does not answer. The home page then leaves the numbers out. */
export const getPulse = cached(async () => {
  const load = apiLoader({ url: process.env.GAMERHQ_PUBLIC_API_URL, secret: process.env.GAMERHQ_PUBLIC_API_SECRET });
  return load ? parsePulse(await load("/public/v1/pulse")) : null;
});
