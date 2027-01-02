/** Shared by server and browser: member cards that signed-in members can browse. */
import { steamPage } from "./steam-games.ts";

export type CardSummary = {
  id: string;
  name: string;
  rank: string | null;
  games: string[];
  platforms: string[];
  lookingFor: string;
  /** Set while the member is looking for players right now. */
  now: Search | null;
};
/** `discord` is true when a search for this game also appears in its Discord channel. */
/**
 * Messages about player searches to phones. While this is false, the website treats every bot as one that cannot send them.
 * Turn it on only once they work on Production: the privacy page and `/delete-data` describe them from then on.
 */
export const PHONE_MESSAGES: boolean = false;

export type OwnGame = { id: string; name: string; discord: boolean };
/** `url` is the page on Steam of a game that is not in our own list. */
export type Search = { game: string; until: string; url?: string };
/**
 * `alerts` says whether the bot can send messages about a search to the phones of other members, null for an older bot.
 * `steam` is null for a bot that takes no games from Steam; its `discord` says whether such a search appears in #gaming-chat.
 * `looking` is the member's own search, also while their card is hidden.
 */
export type CardList = { visible: boolean; own: string | null; alerts: boolean | null; steam: { discord: boolean } | null; looking: Search | null; games: OwnGame[]; cards: CardSummary[] };
export type Card = CardSummary & {
  about: string;
  interests: string;
  since: string;
  level: number | null;
  achievements: { name: string; times: number }[];
  url: string;
};
export type CardFilter = { name: string; game: string; platform: string };

const text = (value: unknown): value is string => typeof value === "string";
const texts = (value: unknown): string[] => (Array.isArray(value) ? value.filter(text) : []);
export const isCardId = (value: unknown): value is string => text(value) && /^\d{1,20}$/.test(value);

function parseSummary(body: unknown): CardSummary | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
  const item = body as any;
  if (!isCardId(item?.id) || !text(item.name)) return null;
  return {
    id: item.id, name: item.name, rank: text(item.rank) ? item.rank : null,
    games: texts(item.games), platforms: texts(item.platforms), lookingFor: text(item.lookingFor) ? item.lookingFor : "",
    now: parseSearch(item.now),
  };
}

const parseSearch = (value: unknown): Search | null => {
  const { game, until, url } = (value ?? {}) as Record<string, unknown>;
  const page = steamPage(url);
  return text(game) && text(until) && !Number.isNaN(Date.parse(until)) ? { game, until, ...(page && { url: page }) } : null;
};

export function parseCards(body: unknown): CardList | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
  const data = body as any;
  if (typeof data?.visible !== "boolean" || !Array.isArray(data.cards)) return null;
  return {
    visible: data.visible,
    own: isCardId(data.own) ? data.own : null,
    alerts: PHONE_MESSAGES && typeof data.alerts === "boolean" ? data.alerts : null,
    steam: data.steam && typeof data.steam === "object" ? { discord: data.steam.discord === true } : null,
    looking: parseSearch(data.looking),
    games: (Array.isArray(data.games) ? data.games : []).filter((game: OwnGame | null) => text(game?.id) && text(game?.name))
      .map(({ id, name, discord }: OwnGame) => ({ id, name, discord: discord === true })),
    cards: data.cards.map(parseSummary).filter((card: CardSummary | null) => card !== null),
  };
}

export function parseCard(body: unknown): Card | null {
  const summary = parseSummary(body);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
  const item = body as any;
  if (!summary || !text(item.about) || !text(item.interests) || Number.isNaN(Date.parse(item.since))) return null;
  if (!text(item.url) || !/^https:\/\/discord\.com\/channels\/\d+\/\d+\/\d+$/.test(item.url)) return null;
  return {
    ...summary, about: item.about, interests: item.interests, since: item.since, url: item.url,
    level: Number.isSafeInteger(item.level) ? item.level : null,
    achievements: (Array.isArray(item.achievements) ? item.achievements : [])
      .filter((entry: { name?: unknown; times?: unknown } | null) => text(entry?.name) && Number.isSafeInteger(entry?.times))
      .map(({ name, times }: { name: string; times: number }) => ({ name, times })),
  };
}

export function filterCards(cards: CardSummary[], { name, game, platform }: CardFilter): CardSummary[] {
  const needle = name.trim().toLowerCase();
  return cards.filter((card) => card.name.toLowerCase().includes(needle)
    && (!game || card.games.includes(game)) && (!platform || card.platforms.includes(platform)));
}

/** Members who are looking for players right now come first, the soonest to end last. */
export const nowFirst = (cards: CardSummary[]) =>
  [...cards].sort((a, b) => (b.now?.until ?? "").localeCompare(a.now?.until ?? ""));

/** The choices of a filter: everything that at least one card has. */
export const choicesOf = (cards: CardSummary[], key: "games" | "platforms") =>
  [...new Set(cards.flatMap((card) => card[key]))].sort((a, b) => a.localeCompare(b));
