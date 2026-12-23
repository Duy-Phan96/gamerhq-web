/** Shared by server and browser: a member's own achievement collection. */
export type Achievement = {
  name: string;
  description: string;
  category: string;
  unlocked: boolean;
  times: number;
  progress: { current: number; target: number } | null;
};
export type Collection = { total: number; earned: number; hidden: number; achievements: Achievement[] };

const count = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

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
        times: count(item.times) ? item.times : 0,
        progress: count(item.progress?.current) && count(item.progress?.target) && item.progress.target > 0
          ? { current: item.progress.current, target: item.progress.target } : null,
      })),
  };
}

const share = ({ progress }: Achievement) => (progress ? progress.current / progress.target : 0);

/** Locked ones first, the closest to done on top; then the unlocked ones. */
export const closestFirst = (items: Achievement[]) =>
  [...items].sort((a, b) => Number(a.unlocked) - Number(b.unlocked) || share(b) - share(a) || a.name.localeCompare(b.name));
