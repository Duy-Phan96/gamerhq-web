/** Server-only: what is going on in the community right now. Counts only, never names. */
import { apiLoader, cached } from "./public-data.ts";
import { DEFAULT_INVITE_URL } from "./public-site.ts";

export type Pulse = { voiceHours: number; achievements: number; events: number; games: { name: string; players: number }[] };

const count = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

/** Discord tells everyone who has the invite how many people are online. */
export function parseOnline(body: unknown): number | null {
  const online = (body as { profile?: { online_count?: unknown } } | null)?.profile?.online_count;
  return count(online) && online > 0 ? online : null;
}

export function parsePulse(body: unknown): Pulse | null {
  const data = body as Partial<Pulse> | null;
  if (![data?.voiceHours, data?.achievements, data?.events].every(count) || !Array.isArray(data?.games)) return null;
  return {
    voiceHours: data.voiceHours!, achievements: data.achievements!, events: data.events!,
    games: data.games.filter((game) => typeof game?.name === "string" && count(game.players) && game.players > 0).map(({ name, players }) => ({ name, players })),
  };
}

export const getOnline = cached(async () => {
  const code = new URL(DEFAULT_INVITE_URL).pathname.slice(1);
  const response = await fetch(`https://discord.com/api/v10/invites/${code}?with_counts=true`, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(3_000) });
  if (!response.ok) throw new Error(`Discord answered ${response.status}`);
  return parseOnline(await response.json());
}, undefined, 15 * 60_000);

/** null while the bot does not return it. */
export const getPulse = cached(async () => {
  const load = apiLoader({ url: process.env.GAMERHQ_PUBLIC_API_URL, secret: process.env.GAMERHQ_PUBLIC_API_SECRET });
  return load ? parsePulse(await load("/public/v1/pulse")) : null;
});
