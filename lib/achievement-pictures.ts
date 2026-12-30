/**
 * The achievements that everyone may see, by their key: the name of the catalogue in small letters with
 * hyphens; the bot does not send a stable key. Each has a drawing in components/achievement-art.tsx and may
 * get a designed picture at public/achievements/<key>.webp.
 *
 * Hidden achievements must not stand here or anywhere else in this public repository, neither by name
 * nor as a picture (owner 2026-12-29).
 */
export const OPEN_ACHIEVEMENTS = [
  "server-booster", "first-game", "first-mate", "event-regular", "community-host",
  "voice-rookie", "voice-regular", "voice-veteran", "voice-legend",
  "thank-you", "much-appreciated", "community-favorite", "helping-hand", "community-hero", "grateful-gamer", "social-butterfly",
  "party-starter", "squad-goals", "event-legend", "host-legend", "chatterbox", "collector", "gamerhq-legend",
  "human-calculator", "monster-hunter", "the-last-word",
] as const;
/** "dailies" is only a symbol, not an achievement. */
const DRAWINGS = [...OPEN_ACHIEVEMENTS, "dailies"] as const;
export type Picture = (typeof DRAWINGS)[number] | "trophy";

const BY_CATEGORY = new Map<string, Picture>([
  ["Voice", "voice-rookie"], ["Events", "event-regular"], ["Community", "chatterbox"], ["Appreciation", "thank-you"],
]);

const keyOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Adds the stable key to every open achievement, for the app. The others, hidden ones above all, get none. */
export function withKeys<T extends { name: string; secret?: boolean }>(achievements: T[]): (T & { key?: string })[] {
  return achievements.map((one) => {
    const key = one.secret ? undefined : OPEN_ACHIEVEMENTS.find((open) => open === keyOf(one.name));
    return key ? { ...one, key } : one;
  });
}

/** The drawing of an achievement. One that is hidden, new or renamed gets the drawing of its category. */
export function pictureOf(name: string, category = ""): Picture {
  const key = keyOf(name);
  return DRAWINGS.find((picture) => picture === key) ?? BY_CATEGORY.get(category) ?? "trophy";
}

/** Those whose designed picture is there: all. A new one keeps its drawing until its picture is made. */
export const DESIGNED: readonly string[] = OPEN_ACHIEVEMENTS;

/** The address of the designed picture, or null. */
export function designedPicture(name: string, designed = DESIGNED): string | null {
  const key = keyOf(name);
  return designed.includes(key) && OPEN_ACHIEVEMENTS.some((open) => open === key) ? `/achievements/${key}.webp` : null;
}

/** The picture of an achievement its owner may share, or null. Never a hidden one, not even as a hint. */
export const shareable = ({ name, unlocked, secret }: { name: string; unlocked: boolean; secret: boolean }) =>
  (unlocked && !secret ? designedPicture(name) : null);
