/**
 * Every achievement that is not hidden, for the public page. Names, categories and descriptions are
 * those of the catalogue in gamerhq-skill-xp-progression and of the bot's minigame achievements.
 * A hidden one never belongs here: the bot names it once somebody has found it.
 */
import { achievementSlug } from "./achievement-pictures.ts";

export type ListedAchievement = { name: string; description: string };
export type AchievementGroup = { category: string; achievements: ListedAchievement[] };

const group = (category: string, ...rows: [name: string, description: string][]): AchievementGroup =>
  ({ category, achievements: rows.map(([name, description]) => ({ name, description })) });

export const achievementGroups: AchievementGroup[] = [
  group("Getting started",
    ["First Game", "Add your first game to your GamerHQ profile."],
    ["Collector", "Add 10 games to your GamerHQ profile."],
    ["Server Booster", "Boost the Discord server."]),
  group("Events",
    ["First Mate", "Take part in your first completed event."],
    ["Event Regular", "Attend 10 completed events."],
    ["Squad Goals", "Take part in 25 completed events."],
    ["Event Legend", "Take part in 50 completed events."],
    ["Party Starter", "Host your first completed event."],
    ["Community Host", "Host 10 completed events."],
    ["Host Legend", "Host 50 completed events."]),
  group("Voice",
    ["Voice Rookie", "Spend 5 active hours in voice with other members."],
    ["Voice Regular", "Spend 25 active hours in voice with other members."],
    ["Voice Veteran", "Spend 100 active hours in voice with other members."],
    ["Voice Legend", "Spend 500 active hours in voice with other members."]),
  group("Community",
    ["Chatterbox", "Earn chat XP 1,000 times."],
    ["Human Calculator", "Count 100 right numbers in #counting."],
    ["Monster Hunter", "Help beat 100 monsters."],
    ["The Last Word", "Land the last hit on 100 monsters."]),
  group("Thanks",
    ["Thank You", "Receive your first thanks."],
    ["Much Appreciated", "Receive 10 thanks."],
    ["Community Favorite", "Receive 100 thanks."],
    ["Helping Hand", "Be thanked by 5 different members."],
    ["Community Hero", "Be thanked by 25 different members."],
    ["Grateful Gamer", "Say thanks 10 times."],
    ["Social Butterfly", "Thank 25 different members."]),
  group("The whole collection",
    ["GamerHQ Legend", "Unlock every other achievement, hidden ones included."]),
];

const LISTED = new Set(achievementGroups.flatMap(({ achievements }) => achievements.map(({ name }) => achievementSlug(name))));

/** The place of an achievement in the list, or undefined for a hidden, renamed or new one. */
export function achievementHref(name: string) {
  const slug = achievementSlug(name);
  return LISTED.has(slug) ? `/achievements#${slug}` : undefined;
}
