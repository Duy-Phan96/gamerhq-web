/** The public page of a game: every game in the bot's list has one. */
import { describedGames } from "./game-info.ts";
import type { Game } from "./public-data.ts";

export const slugOf = (name: string) => name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** While the bot is away its list comes from this website and lacks a few games. Those we describe keep their page then. */
export function findGame(slug: string, games: Game[]): Game | undefined {
  const described = () => describedGames.find((name) => slugOf(name) === slug);
  const name = games.some((game) => slugOf(game.name) === slug) ? null : described();
  return name ? { name, tags: [] } : games.find((game) => slugOf(game.name) === slug);
}

/** Where a click on a game leads: its page, or the list of games when we do not have it. */
export function gameHref(name: string, games: Game[]): string {
  return games.some((game) => game.name === name) ? `/games/${slugOf(name)}` : `/games?q=${encodeURIComponent(name)}`;
}
