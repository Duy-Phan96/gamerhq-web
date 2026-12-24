/** Which games have a public page of their own, and what it shows. Totals only, never names. */
import type { Game } from "./public-data.ts";

/** Fewer members and there is too little to say: no page, the game stays in the library. */
export const MIN_PLAYERS = 10;
/** Smaller groups are left out, so nobody can be recognised by a number. */
export const MIN_GROUP = 3;

export type GameCommunity = { players: number; platforms: { name: string; players: number }[]; alsoPlay: { name: string; players: number }[] };
export type PublicGame = Game & { community?: GameCommunity };

export const slugOf = (name: string) => name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** The games with a page, most members first. */
export function gamesWithPage(games: PublicGame[]) {
  return games
    .flatMap(({ name, tags, community }) => community && community.players >= MIN_PLAYERS
      ? [{
          name, tags, slug: slugOf(name), players: community.players,
          platforms: community.platforms.filter((group) => group.players >= MIN_GROUP),
          alsoPlay: community.alsoPlay.filter((group) => group.players >= MIN_GROUP),
        }]
      : [])
    .sort((a, b) => b.players - a.players);
}
