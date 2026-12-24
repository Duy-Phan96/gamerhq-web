/** Server-only: which hidden achievements have been found, and how many members have them. Never how to get one. */
import { percentOf } from "./member-achievements.ts";
import { apiLoader, cached } from "./public-data.ts";

export type Discovery = { name: string; xp: number; percent: number };
export type Discoveries = { total: number; hidden: number; discovered: number; discoveries: Discovery[] };

const count = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

/** The rarest first. */
export function parseDiscoveries(body: unknown): Discoveries | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
  const data = body as any;
  if (![data?.total, data?.hidden, data?.discovered].every(count) || !Array.isArray(data.discoveries)) return null;
  return {
    total: data.total, hidden: data.hidden, discovered: data.discovered,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
    discoveries: data.discoveries.flatMap((item: any): Discovery[] => {
      const percent = percentOf(item?.percent);
      return typeof item?.name === "string" && count(item.xp) && percent !== undefined ? [{ name: item.name, xp: item.xp, percent }] : [];
    }).sort((a: Discovery, b: Discovery) => a.percent - b.percent || a.name.localeCompare(b.name)),
  };
}

/** null while the bot is older or does not answer. */
export const getDiscoveries = cached(async () => {
  const load = apiLoader({ url: process.env.GAMERHQ_PUBLIC_API_URL, secret: process.env.GAMERHQ_PUBLIC_API_SECRET });
  return load ? parseDiscoveries(await load("/public/v1/achievements")) : null;
});
