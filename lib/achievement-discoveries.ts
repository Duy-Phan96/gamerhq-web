/** Server-only: which hidden achievements members have found. Never how to get one. */
import { apiLoader, cached, CONSENT_STALE_MS } from "./public-data.ts";

/** Without a name the member did not agree to appear, or left the server. */
export type Finder = { name: string | null; date: string };
export type Discovery = { name: string; xp: number; members: number; finders: [Finder, ...Finder[]] };
export type Discoveries = { total: number; hidden: number; discovered: number; discoveries: Discovery[] };

const count = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;
const isDay = (value: unknown) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

export function parseDiscoveries(body: unknown): Discoveries | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
  const data = body as any;
  if (![data?.total, data?.hidden, data?.discovered].every(count) || !Array.isArray(data.discoveries)) return null;
  return {
    total: data.total, hidden: data.hidden, discovered: data.discovered,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
    discoveries: data.discoveries.flatMap((item: any): Discovery[] => {
      if (typeof item?.name !== "string" || !count(item.xp) || !count(item.members) || !Array.isArray(item.finders)) return [];
      const [first, ...others]: Finder[] = item.finders.filter((finder: Partial<Finder> | null) => isDay(finder?.date))
        .map(({ name, date }: Finder) => ({ name: typeof name === "string" ? name : null, date }));
      return first ? [{ name: item.name, xp: item.xp, members: item.members, finders: [first, ...others] }] : [];
    }),
  };
}

/** null while the bot is older or does not answer. Expires early, because a member can take the name back. */
export const getDiscoveries = cached(async () => {
  const load = apiLoader({ url: process.env.GAMERHQ_PUBLIC_API_URL, secret: process.env.GAMERHQ_PUBLIC_API_SECRET });
  return load ? parseDiscoveries(await load("/public/v1/achievements")) : null;
}, undefined, CONSENT_STALE_MS);
