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
] as const;
export type Picture = (typeof PICTURES)[number] | "trophy";

const BY_CATEGORY = new Map<string, Picture>([
  ["Voice", "voice-rookie"], ["Events", "event-regular"], ["Community", "chatterbox"], ["Appreciation", "thank-you"],
]);

/** "Voice Legend" becomes "voice-legend": the key of its picture and its place on a page. */
export const achievementSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function pictureOf(name: string, category = ""): Picture {
  const key = achievementSlug(name);
  return PICTURES.find((picture) => picture === key) ?? BY_CATEGORY.get(category) ?? "trophy";
}
