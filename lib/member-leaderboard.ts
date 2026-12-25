/**
 * The leaderboard for signed-in members: the 100 with the most XP. Members who hid themselves are
 * not on it, and places count only the listed ones. The bot sends no member IDs.
 */
export type MemberBoard = {
  /** False once the member hid their name and card from other members. */
  visible: boolean;
  /** Also given outside the first 100; null while hidden or without XP. */
  place: number | null;
  entries: BoardRow[];
};
export type BoardRow = { place: number; name: string; rank: string | null; level: number; isMe: boolean };

const count = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

/** Rows of the public or the members' list. Anything the page does not show is left out. */
export function parseRows(value: unknown): BoardRow[] | null {
  if (!Array.isArray(value)) return null;
  return value.flatMap((item, index) => (typeof item?.name === "string" && count(item.level) ? [{
    // Older bots send no place; their list is sorted already.
    place: count(item.place) ? item.place : index + 1,
    name: item.name,
    rank: typeof item.rank === "string" ? item.rank : null,
    level: item.level,
    isMe: item.isMe === true,
  }] : []));
}

export function parseMemberBoard(body: unknown): MemberBoard | null {
  const data = body as { visible?: unknown; place?: unknown; entries?: unknown } | null;
  const entries = parseRows(data?.entries);
  if (!entries || typeof data?.visible !== "boolean") return null;
  return { visible: data.visible, place: count(data.place) ? data.place : null, entries };
}
