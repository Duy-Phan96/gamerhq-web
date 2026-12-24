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

/** null while the bot is older or does not answer. The home page then leaves the numbers out. */
export const getPulse = cached(async () => {
  const load = apiLoader({ url: process.env.GAMERHQ_PUBLIC_API_URL, secret: process.env.GAMERHQ_PUBLIC_API_SECRET });
  return load ? parsePulse(await load("/public/v1/pulse")) : null;
});
