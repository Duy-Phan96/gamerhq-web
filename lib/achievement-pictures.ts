/**
 * Which picture belongs to an achievement. The names are those of the catalogue in
 * gamerhq-skill-xp-progression; the bot does not send a stable key. An achievement that the
 * owner renamed or added gets the picture of its category.
 */
const PICTURES = [
  "server-booster", "first-game", "first-mate", "event-regular", "community-host",
  "voice-rookie", "voice-regular", "voice-veteran", "voice-legend",
  "thank-you", "much-appreciated", "community-favorite", "unsung-hero",
  "helping-hand", "community-hero", "grateful-gamer", "social-butterfly",
  "party-starter", "squad-goals", "event-legend", "host-legend", "chatterbox", "collector",
  "night-owl", "early-bird", "leet-timing", "blaze-it", "marathon", "hello-anyone",
  "happy-new-year", "merry-christmas", "spooky-season", "easter-egg", "gamerhq-legend",
  "human-calculator", "monster-hunter", "the-last-word",
] as const;
export type Picture = (typeof PICTURES)[number] | "trophy";

const BY_CATEGORY = new Map<string, Picture>([
  ["Voice", "voice-rookie"], ["Events", "event-regular"], ["Community", "chatterbox"], ["Appreciation", "thank-you"],
]);

const keyOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function pictureOf(name: string, category = ""): Picture {
  const key = keyOf(name);
  return PICTURES.find((picture) => picture === key) ?? BY_CATEGORY.get(category) ?? "trophy";
}

/**
 * The achievements that may have a designed picture at public/achievements/<key>.webp: only those that
 * everyone may see. Everyone can open those files, so one for a hidden achievement would give it away.
 */
export const OPEN_ACHIEVEMENTS: readonly string[] = [
  "server-booster", "first-game", "first-mate", "event-regular", "community-host",
  "voice-rookie", "voice-regular", "voice-veteran", "voice-legend",
  "thank-you", "much-appreciated", "community-favorite", "helping-hand", "community-hero", "grateful-gamer", "social-butterfly",
  "party-starter", "squad-goals", "event-legend", "host-legend", "chatterbox", "collector", "gamerhq-legend",
  "human-calculator", "monster-hunter", "the-last-word",
];

/** Those whose designed picture is there. The others keep their drawing. */
export const DESIGNED: readonly string[] = [];

/** The address of the designed picture, or null. */
export function designedPicture(name: string, designed = DESIGNED): string | null {
  const key = keyOf(name);
  return designed.includes(key) && OPEN_ACHIEVEMENTS.includes(key) ? `/achievements/${key}.webp` : null;
}
