import { chatLink } from "./member-requests.ts";

/** Monster Hunt for the app. All times are Unix seconds. `name` is null for a member who hid their card or left. */
export type Hunt = {
  monster: {
    key: string; name: string; rank: string; line: string;
    health: number; maxHealth: number; reward: number; hunters: number;
    lastHits: { name: string | null; damage: number; isMe: boolean }[];
    leavesAt: number | null;
  } | null;
  nextAt: number | null;
  readyAt: number | null;
  /** Null for an older bot. */
  hitsPerHour: number | null;
  awayUntil: number | null;
  url: string | null;
};
export type Hit = { hunt: Hunt; damage: number; xp: number; defeated: boolean };

const count = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;
const countOrNull = (value: unknown) => (count(value) ? value : null);
const text = (value: unknown): value is string => typeof value === "string";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
function parseMonster(data: any): Hunt["monster"] {
  const { key, name, rank, line, health, maxHealth, reward, hunters, lastHits } = data;
  // The app finds its picture by this key.
  if (!text(key) || !/^[a-z0-9-]+$/.test(key) || ![name, rank, line].every(text) || ![health, maxHealth, reward, hunters].every(count)) return null;
  return {
    key, name, rank, line, health, maxHealth, reward, hunters,
    lastHits: (Array.isArray(lastHits) ? lastHits : []).filter((hit) => count(hit?.damage))
      .map((hit) => ({ name: text(hit.name) ? hit.name : null, damage: hit.damage, isMe: hit.isMe === true })),
    leavesAt: countOrNull(data.leavesAt),
  };
}

export function parseHunt(body: unknown): Hunt | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
  const data = body as any;
  if (data?.monster === undefined) return null;
  const monster = data.monster && parseMonster(data.monster);
  // A monster that cannot be read is an error, not the short break between two monsters.
  if (data.monster && !monster) return null;
  return { monster, nextAt: countOrNull(data.nextAt), readyAt: countOrNull(data.readyAt), hitsPerHour: countOrNull(data.hitsPerHour), awayUntil: countOrNull(data.awayUntil), url: chatLink(data.url) };
}

export function parseHit(body: unknown): Hit | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
  const data = body as any;
  const hunt = parseHunt(data?.hunt);
  return hunt && count(data.damage) && count(data.xp) ? { hunt, damage: data.damage, xp: data.xp, defeated: data.defeated === true } : null;
}
