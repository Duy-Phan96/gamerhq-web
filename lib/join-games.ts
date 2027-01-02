/** Joining the Discord server from the website with games already chosen. */
import { chatLink } from "./member-requests.ts";

export const JOIN_PAGE = "/join/games";
/** What happened, sealed for the page that shows it. Lives as long as the cookie of the sign-in. */
export const JOIN_COOKIE = "gamerhq_join";
/** Only for joining. The member area keeps asking for `identify` alone. */
export const JOIN_SCOPE = "identify guilds.join";

const MOST = 200;
const GAMES = ["saved", "after_rules", "failed"] as const;

export type Joined = { existing: boolean; games: (typeof GAMES)[number]; url: string | null };
export type JoinAnswer = { games: string[] } & ({ joined: Joined } | { problem: string });

export const isGameId = (value: unknown): value is string => typeof value === "string" && /^\d{1,20}$/.test(value);

/** The chosen games from the address, or null when it holds none or anything else. */
export function chosenGames(values: string[]): string[] | null {
  const games = [...new Set(values)];
  return games.length > 0 && games.length <= MOST && games.every(isGameId) ? games : null;
}

/** Null when the bot did not clearly say that the person is a member now. */
export function parseJoined(body: unknown): Joined | null {
  const { joined, existing, games, url } = (body ?? {}) as Record<string, unknown>;
  const state = GAMES.find((name) => name === games);
  return joined === true && state ? { existing: existing === true, games: state, url: chatLink(url) } : null;
}
