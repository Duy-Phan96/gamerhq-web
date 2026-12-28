/** Server-only: the achievements everyone may see, and which hidden ones have been found. Never how to get a hidden one. */
import { percentOf } from "./member-achievements.ts";
import { apiLoader, cached } from "./public-data.ts";

export type Discovery = { name: string; xp: number; percent: number };
/** Not hidden, so its description says how to get it. */
/** The bot's category for thanks. It has the name of the command here, like in the Discord list. */
const THANKS = "Appreciation";
export type OpenGroup = { title: string; honor: boolean; achievements: OpenAchievement[] };

/** By category. A group that gives no XP at all says so once and comes last. */
export function groupsOf(achievements: OpenAchievement[]): OpenGroup[] {
  return [...new Set(achievements.map((item) => item.category))].sort().map((category) => {
    const items = achievements.filter((item) => item.category === category);
    return { title: category === THANKS ? "Say Thanks" : category, honor: items.every((item) => item.xp === 0), achievements: items };
  }).sort((a, b) => Number(a.honor) - Number(b.honor));
}

export type OpenAchievement = { name: string; description: string; category: string; xp?: number; percent?: number };
export type Discoveries = { total: number; hidden: number; discovered: number; discoveries: Discovery[]; achievements: OpenAchievement[] };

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
    // Empty while the bot is older.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
    achievements: (Array.isArray(data.achievements) ? data.achievements : []).flatMap((item: any): OpenAchievement[] =>
      typeof item?.name === "string" && typeof item.description === "string" && typeof item.category === "string"
        ? [{ name: item.name, description: item.description, category: item.category, xp: count(item.xp) ? item.xp : undefined, percent: percentOf(item.percent) }] : []),
  };
}

/** null while the bot is older or does not answer. */
export const getDiscoveries = cached(async () => {
  const load = apiLoader({ url: process.env.GAMERHQ_PUBLIC_API_URL, secret: process.env.GAMERHQ_PUBLIC_API_SECRET });
  return load ? parseDiscoveries(await load("/public/v1/achievements")) : null;
});
