/** Shared by server and browser: looking for players, and who hears about it. */
import type { CardList, OwnGame } from "./member-cards.ts";

export const HOURS = [1, 2, 4] as const;
const LANGUAGES = ["en", "de", "fr", "es", "pt", "it", "pl", "tr", "vi"];
const NOTHING = { game: null, hours: null };

/** The search that the member runs right now. */
export const ownSearch = (list: CardList) => list.looking ?? list.cards.find((card) => card.id === list.own)?.now ?? null;

/** A game from Steam is not in our own list, so no role tells who plays it. */
const fromSteam = (id: string) => id.startsWith("steam:");

/** What a member has to read before a search in this game starts. */
export function audienceOf({ alerts }: Pick<CardList, "alerts">, { id, name, discord }: OwnGame): string[] {
  return [
    "Signed-in members see your name, the game and the end time.",
    discord && fromSteam(id) && "They also appear in #gaming-chat in our Discord, and members who picked “Other Games” can get a ping there.",
    discord && !fromSteam(id) && `They also appear in the ${name} channel in our Discord, and members who picked the game can get a ping there.`,
    alerts && !fromSteam(id) && "Members who asked for it can get a message on their phone. It names the game, not you.",
  ].filter((line) => typeof line === "string");
}

/** The bot tells others only what the member was told before, and older bots refuse unknown fields. */
export const startSearch = ({ alerts }: Pick<CardList, "alerts">, { id, discord }: OwnGame, hours: number) =>
  ({ game: id, hours, ...(discord && { discord }), ...(alerts && !fromSteam(id) && { informed: true }) });

/** The answer of `/api/app/v1/me/looking`. */
export function searchState(list: CardList) {
  return {
    games: list.games, hours: HOURS, now: ownSearch(list),
    card: !list.own ? "missing" : list.visible ? "shown" : "hidden",
    inDiscord: list.games.some(({ discord }) => discord),
  };
}

/** The app's change of a search as the bot expects it, or the reason why it cannot be. */
export function searchChange(list: CardList, body: Record<string, unknown> | null): { body: string } | { code: string } {
  if (body?.game === null && body.hours === null) return { body: JSON.stringify(NOTHING) };
  const hours = HOURS.find((length) => length === body?.hours);
  if (typeof body?.game !== "string" || !hours) return { code: "invalid" };
  if (!list.own || !list.visible) return { code: "no_card" };
  const game = list.games.find(({ id }) => id === body.game);
  if (!game) return { code: "changed" };
  return { body: JSON.stringify(body.informed === true ? startSearch(list, game, hours) : { game: game.id, hours }) };
}

/** One phone that wants messages or no longer wants them, as the bot expects it, or null. */
export function alertsChange(body: Record<string, unknown> | null): string | null {
  const { token, on, language, platform } = body ?? {};
  // The delivery service decides what an address looks like, so only its size and characters are checked here.
  if (typeof token !== "string" || !/^[\x21-\x7e]{1,2000}$/.test(token)) return null;
  if (typeof on !== "boolean" || typeof language !== "string" || typeof platform !== "string") return null;
  return JSON.stringify({ token, on, language: LANGUAGES.includes(language) ? language : "en", platform });
}
