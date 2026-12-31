/**
 * Ranks, their steps and what they bring. This mirrors the GamerHQ bot (Duy-Phan96/GamerHQ):
 * levels: services/progression_structure.py (RANKS), XP per level: NEW_CURVE there,
 * perks: services/rank_perks.py, damage: services/monster_hunt.py (damage_range), XP per activity: docs/skills/progression.md.
 * Only what the bot really gives belongs here.
 */
export type RankName = "Bronze" | "Silver" | "Gold" | "Platinum" | "Diamond" | "Master" | "Grandmaster" | "Legend";
export type RankStep = { name: string; lit: number; level: number; xp: number };
export type RankInfo = { name: RankName; color: string; level: number; lastLevel: number | null; xp: number; steps: RankStep[]; benefits: string[] };

const LEVELS: [RankName, number[]][] = [
  ["Bronze", [1, 2, 3, 4]], ["Silver", [5, 6, 7, 8]], ["Gold", [10, 12, 15, 17]],
  ["Platinum", [20, 23, 27, 31]], ["Diamond", [35, 38, 42, 46]],
  ["Master", [50]], ["Grandmaster", [75]], ["Legend", [100]],
];
const STEPS = ["IV", "III", "II", "I"];

/** All XP a member needs for a level: level 2 takes 100 XP, every further level 25 more. */
export const xpForLevel = (level: number) => 75 * (level - 1) + (25 * level * (level - 1)) / 2;

/** What a rank adds: `LINES` and `EVENTS` in services/rank_perks.py. Grandmaster adds nothing yet.
 * The Top 100 Legends are paused in Discord, but stay on `/me/legends` (owner 2026-12-30). */
const PERKS: Partial<Record<RankName, string[]>> = {
  Silver: ["Host your own event, one at a time. Our event team confirms it"],
  Gold: ["Host 2 events at a time", "Hit the monster in Monster Hunt twice an hour instead of once"],
  Platinum: ["Host 3 events at a time", "Call a boss in Monster Hunt once a week, for everyone to fight"],
  Diamond: ["Design your own monster for Monster Hunt. It appears without your name"],
  Master: ["Your own colour and title on your member card in Discord"],
  Legend: ["A place in the Top 100 Legends on our website, by XP"],
};

const benefitsOf = (name: RankName, index: number) => [
  ...(PERKS[name] ?? []),
  ...(index > 1 ? ["All perks of the ranks below"] : []),
  `Your name in the colour of ${name}, in the ${name} group of the member list`,
  ...(index < 5 ? ["Your exact step in your Discord profile"] : []),
  `${1 + index} to ${6 + index} damage per hit in Monster Hunt, a game on our Discord`,
];

export const ranks: RankInfo[] = LEVELS.map(([name, levels], index) => ({
  name,
  color: `var(--rank-${name.toLowerCase()})`,
  level: levels[0],
  lastLevel: index + 1 < LEVELS.length ? LEVELS[index + 1][1][0] - 1 : null,
  xp: xpForLevel(levels[0]),
  steps: levels.length < 2 ? [] : levels.map((level, i) => ({ name: `${name} ${STEPS[i]}`, lit: i + 1, level, xp: xpForLevel(level) })),
  benefits: benefitsOf(name, index),
}));

/** "Gold III" is Gold with two lit windows. Unknown names have no badge. */
export function rankOf(name: string | null | undefined): { rank: RankInfo; lit: number } | null {
  const [family, step] = (name ?? "").split(" ");
  const rank = ranks.find((item) => item.name === family);
  return rank ? { rank, lit: STEPS.indexOf(step) + 1 } : null;
}

/** How XP is earned. `picture` is the name of an achievement picture. */
export const xpWays = [
  { title: "Talk in voice", xp: "5 XP", per: "every 10 minutes, with at least one other person", symbol: "voice" },
  { title: "Join an event", xp: "50 XP", per: "per event with two or more players", symbol: "events" },
  { title: "Do your Dailies", xp: "up to 50 XP", per: "a day: 10 for each task, 10 more for all four", symbol: "dailies" },
  { title: "Chat", xp: "3 XP", per: "at most every 10 minutes", symbol: "chat" },
  { title: "Say Thanks", xp: "5 XP", per: "when you thank someone, once a day per member", symbol: "thanks" },
  { title: "Unlock achievements", xp: "Extra XP", per: "for most of the ones you unlock", symbol: "trophy" },
] as const;
