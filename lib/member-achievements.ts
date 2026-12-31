/** Shared by server and browser: a member's own achievement collection. */
export type Achievement = {
  name: string;
  description: string;
  category: string;
  /** A secret one. The bot names it only once it is unlocked. */
  secret: boolean;
  unlocked: boolean;
  times: number;
  progress: { current: number; target: number } | null;
  unlockedAt?: string;
  /** Share of members who have it. Missing while the bot is older. */
  percent?: number;
};

/** The place of an achievement in the lists: every achievement on the website links to its own entry. */
export const anchorOf = (name: string) =>
  `achievement-${name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "")}`;
export const ownEntry = (name: string) => `/me/progress#${anchorOf(name)}`;
export const publicEntry = (name: string) => `/achievements#${anchorOf(name)}`;

export type Collection = { total: number; earned: number; hidden: number; achievements: Achievement[] };

const count = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

/** A share of members from 0 to 100, or undefined. */
export const percentOf = (value: unknown) => (typeof value === "number" && value >= 0 && value <= 100 ? value : undefined);
const oneDecimal = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 });
export const shareText = (percent: number) => (percent > 0 && percent < 0.1 ? "Less than 0.1%" : `${oneDecimal.format(percent)}%`);

/** "0% of members have it" reads like nobody wants it; an open place is an invitation (owner 2026-12-30). */
export const rarityText = (percent: number) => (percent === 0 ? "Be the first" : `${shareText(percent)} of members have it`);

export function parseCollection(body: unknown): Collection | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
  const data = body as any;
  if (![data?.total, data?.earned, data?.hidden].every(count) || !Array.isArray(data.achievements)) return null;
  return {
    total: data.total, earned: data.earned, hidden: data.hidden,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
    achievements: data.achievements.filter((item: any) => typeof item?.name === "string" && typeof item.unlocked === "boolean")
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
      .map((item: any): Achievement => ({
        name: item.name, unlocked: item.unlocked,
        description: typeof item.description === "string" ? item.description : "",
        category: typeof item.category === "string" ? item.category : "General",
        secret: item.kind === "hidden",
        times: count(item.times) ? item.times : 0,
        unlockedAt: typeof item.unlockedAt === "string" && !Number.isNaN(Date.parse(item.unlockedAt)) ? item.unlockedAt : undefined,
        percent: percentOf(item.percent),
        progress: count(item.progress?.current) && count(item.progress?.target) && item.progress.target > 0
          ? { current: item.progress.current, target: item.progress.target } : null,
      })),
  };
}

/**
 * How far a locked achievement is, ready to show. Without a count from the bot it is a single
 * step that is still open. Voice time is counted in minutes but described in hours.
 */
export function stepsOf({ description, progress }: Pick<Achievement, "description" | "progress">): { current: number; target: number; unit: string } {
  if (!progress) return { current: 0, target: 1, unit: "" };
  const hours = Number(description.match(/([\d,]+) active hours/)?.[1].replaceAll(",", ""));
  return hours * 60 === progress.target
    ? { current: Math.floor(progress.current / 60), target: hours, unit: " hours" }
    : { ...progress, unit: "" };
}

const share = ({ progress }: Achievement) => (progress ? progress.current / progress.target : 0);

/** Locked ones first, the closest to done on top; then the unlocked ones. */
export const closestFirst = (items: Achievement[]) =>
  [...items].sort((a, b) => Number(a.unlocked) - Number(b.unlocked) || share(b) - share(a) || a.name.localeCompare(b.name));

const day = ({ unlockedAt }: Achievement) => (unlockedAt ? Date.parse(unlockedAt) : 0);

export const lastUnlocked = (items: Achievement[], most: number) =>
  items.filter((item) => item.unlocked).sort((a, b) => day(b) - day(a)).slice(0, most);

/** Started ones only: a bar at zero says nothing. */
export const nearlyDone = (items: Achievement[], most: number) =>
  closestFirst(items.filter((item) => !item.unlocked && share(item) > 0)).slice(0, most);
