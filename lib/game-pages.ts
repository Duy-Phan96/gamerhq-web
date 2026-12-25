/** Which games have a public page of their own, and what it shows. Totals only, never names. */
import type { Game } from "./public-data.ts";

/** Fewer members and there is too little to say: no page, the game stays in the library. */
export const MIN_PLAYERS = 10;
/** A page that exists stays reachable down to this, so it does not come and go with one member. */
const MIN_KEPT = 8;
/** Smaller groups are left out, so nobody can be recognised by a number. */
export const MIN_GROUP = 3;

export type GameCommunity = { players: number; platforms: { name: string; players: number }[]; alsoPlay: { name: string; players: number }[] };

export const slugOf = (name: string) => name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** The games with a page, most members first. With `kept`, also those that have just fallen below the limit. */
export function gamesWithPage(games: Game[], kept = false) {
  return games
    .flatMap(({ name, tags, community }) => community && community.players >= (kept ? MIN_KEPT : MIN_PLAYERS)
      ? [{
          name, tags, slug: slugOf(name), players: community.players,
          platforms: community.platforms.filter((group) => group.players >= MIN_GROUP),
          alsoPlay: community.alsoPlay.filter((group) => group.players >= MIN_GROUP),
        }]
      : [])
    .sort((a, b) => b.players - a.players);
}

/** Where a click on a game leads: its page, or the list of games with only this one. */
export function gameHref(name: string, games: Game[]): string {
  const page = gamesWithPage(games).find((item) => item.name === name);
  return page ? `/games/${page.slug}` : `/games?q=${encodeURIComponent(name)}`;
}
