/** Covers of games from IGDB, the game database of Twitch. Which games have one: docs/WEBSITE.md, "Pictures and links of games". */
import covers from "./game-covers.json" with { type: "json" };

const byName = new Map(Object.entries(covers as Record<string, string>).map(([name, id]) => [name.toLowerCase(), id]));

/** The pictures of all covers, by their number at IGDB. */
export const coverIds: ReadonlySet<string> = new Set(byName.values());

/** Addresses on this website: visitors never load anything from IGDB themselves. */
export function coverOf(name: string | null | undefined): { small: string; big: string } | null {
  const id = byName.get(name?.toLowerCase() ?? "");
  return id ? { small: `/covers/small/${id}`, big: `/covers/big/${id}` } : null;
}

/** Games whose publisher wants a written yes first and was asked for it. Who was asked and why: docs/WEBSITE.md. */
export const ASKED = [
  "League of Legends", "Valorant", "Teamfight Tactics", "Baldur's Gate 3", "Elden Ring", "ARMORED CORE VI: Fires of Rubicon", "Formula 1",
  "Wuthering Waves", "Fallout 76", "Starfield", "The Elder Scrolls Online", "Warframe", "Warhammer 40,000", "Vermintide 2",
  "Total War: Warhammer III", "BeamNG.drive", "PUBG: Battlegrounds", "Hunt: Showdown 1896", "Tekken 8", "Path of Exile 2", "Star Citizen",
  "RuneScape", "SCUM", "Genshin Impact", "Honkai: Star Rail", "Zenless Zone Zero",
];
/** Games whose publisher does not allow it and wants or answers no requests. */
export const NOT_ALLOWED = ["Roblox", "Monster Hunter Wilds"];

const has = (games: string[], name: string) => games.some((game) => game.toLowerCase() === name.toLowerCase());

/** Why a game has no cover, null if it has one. */
export function noCover(name: string): string | null {
  if (coverOf(name)) return null;
  if (has(ASKED, name)) return "Cover not shown: waiting for the publisher's permission";
  return has(NOT_ALLOWED, name) ? "Cover not shown: the publisher's rules do not allow it" : "No cover yet";
}
