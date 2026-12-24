/** Top 100 Legends, for signed-in members only. `name` is null for a member who hid their card on the website. */
export type Legends = {
  rank: { name: string; level: number } | null;
  /** The member's own level and place. */
  level: number | null;
  place: number | null;
  entries: { place: number; name: string | null; level: number; isMe: boolean }[];
};

const count = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

export function parseLegends(body: unknown): Legends | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
  const data = body as any;
  if (!Array.isArray(data?.entries)) return null;
  const { rank, level, place } = data;
  return {
    rank: typeof rank?.name === "string" && count(rank.level) ? { name: rank.name, level: rank.level } : null,
    level: count(level) ? level : null,
    place: count(place) ? place : null,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
    entries: data.entries.filter((item: any) => count(item?.place) && count(item.level))
      .map((item: Legends["entries"][number]) => ({
        place: item.place, name: typeof item.name === "string" ? item.name : null, level: item.level, isMe: item.isMe === true,
      })),
  };
}

/** What the list means for this member, in one sentence. */
export function legendsLine({ rank, place, entries }: Omit<Legends, "level">): string {
  if (place) return `You are number ${place} of the Top 100 Legends.`;
  const goal = rank ? `Reach ${rank.name} at level ${rank.level}` : "Reach the highest rank";
  return entries.length ? `${goal} to join the list.` : `${goal} to be the first on the list.`;
}
