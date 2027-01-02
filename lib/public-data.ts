/** Server-only client for the bot's read-only public API. Never import it in client components. */
import library from "./game-library.json" with { type: "json" };
import { isGameId } from "./join-games.ts";
import { plainLabel } from "./member-progress.ts";
import { parseOpenPositions } from "./member-requests.ts";

export type PublicEvent = {
  title: string;
  game: string | null;
  languages: string[];
  startsAt: string;
  players: number;
  capacity: number | null;
  recurring: boolean;
  official: boolean;
  streamer: boolean;
  /** How long it takes. Missing while the bot is older. */
  minutes?: number;
  repeat?: EventRepeat;
};
/** Every week on these days, 0 is Monday, in the time zone of the event. `lastDate` is a day such as 2027-03-29. */
export type EventRepeat = { weekdays: number[]; timezone: string; lastDate: string | null };
export type LeaderboardEntry = { name: string; rank: string | null; level: number; totalXp: number };
export type Streamer = { name: string; link: string; platform: string; games: string; when: string; about: string; languages: string[]; events?: StreamerEvent[];
  /** Their other channels, without `link`. */
  channels?: StreamerChannel[]; nextStreams?: PlannedStream[] };
export type StreamerChannel = { name: string; link: string };
/** Entered by the streamer, not an event in our calendar. */
export type PlannedStream = { title: string | null; startsAt: string };
/** A public event this streamer hosts. Title and time find it in the calendar. */
export type StreamerEvent = { title: string; startsAt: string };
export type News = { id: string; title: string; text: string; publishedAt: string };
/** Advertising: every place that shows `url` must label it. The bot's `image` is left out, because phones would load it from the shop. */
export type Deal = {
  id: string; title: string; category: string; partner: string; price: number | null; regularPrice: number | null;
  currency: string; discount: number | null; note: string | null; url: string; postedAt: string; endsAt: string | null;
};
export type Game = { name: string; tags: string[]; /** Missing while the bot cannot add new members with their games. */ id?: string; /** Only for the order of the list, never shown. */ players?: number };

const FRESH_MS = 60_000;
const STALE_MS = 60 * 60_000;
/** Short, so someone who withdraws disappears even while the bot is unreachable. */
const CONSENT_STALE_MS = 5 * 60_000;
/** An answer younger than this is shown at once and refreshed for the next visitor. */
const AT_ONCE_MS = 10 * 60_000;
const TIMEOUT_MS = 4_000;

type Settings = { url?: string; secret?: string };
type Loader = (path: string) => Promise<unknown>;

/** Language codes such as "en", the main one first. Empty while none is set or the bot is older. */
export function parseLanguages(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((code) => typeof code === "string") : [];
}

/** Nothing when a part is not understood: one right date is better than a wrong series. */
function parseRepeat(value: unknown): { repeat?: EventRepeat } {
  const { weekdays, timezone, lastDate = null } = (value ?? {}) as Partial<EventRepeat>;
  if (!Array.isArray(weekdays) || !weekdays.length || !weekdays.every((day) => Number.isInteger(day) && day >= 0 && day <= 6)) return {};
  if (typeof timezone !== "string" || (lastDate !== null && !/^\d{4}-\d{2}-\d{2}$/.test(lastDate))) return {};
  return { repeat: { weekdays, timezone, lastDate } };
}

export function parseEvents(body: unknown): PublicEvent[] | null {
  const data = body as { available?: unknown; events?: unknown } | null;
  if (data?.available !== true || !Array.isArray(data.events)) return null;
  return data.events.flatMap((item) => {
    if (typeof item?.title !== "string" || Number.isNaN(Date.parse(item.startsAt))) return [];
    return [{
      title: item.title,
      game: typeof item.game === "string" ? item.game : null,
      languages: parseLanguages(item.languages),
      startsAt: item.startsAt,
      players: Number.isInteger(item.players) ? item.players : 0,
      capacity: Number.isInteger(item.capacity) ? item.capacity : null,
      recurring: item.recurring === true,
      official: item.official === true,
      streamer: item.streamer === true,
      ...(Number.isInteger(item.minutes) && item.minutes > 0 ? { minutes: item.minutes } : {}),
      ...parseRepeat(item.repeat),
    }];
  });
}

const isCount = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

export function parseGames(body: unknown): Game[] | null {
  const data = body as { games?: unknown } | null;
  if (!Array.isArray(data?.games)) return null;
  const games = data.games.flatMap((item) => typeof item?.name === "string"
    ? [{ name: item.name, tags: Array.isArray(item.tags) ? item.tags.filter((tag: unknown) => typeof tag === "string") : [],
        ...(isGameId(item.id) && { id: item.id }), ...(isCount(item.players) ? { players: item.players } : {}) }]
    : []);
  return games.length ? games : null;
}

export function parseLeaderboard(body: unknown): LeaderboardEntry[] | null {
  const data = body as { entries?: unknown } | null;
  if (!Array.isArray(data?.entries)) return null;
  return data.entries.flatMap((item) =>
    typeof item?.name === "string" && Number.isInteger(item.level) && Number.isInteger(item.totalXp)
      ? [{ name: item.name, rank: typeof item.rank === "string" ? item.rank : null, level: item.level, totalXp: item.totalXp }]
      : []);
}

const PLATFORMS = { "twitch.tv": "Twitch", "youtube.com": "YouTube", "youtu.be": "YouTube", "kick.com": "Kick", "tiktok.com": "TikTok" };

const NETWORKS = { ...PLATFORMS, "instagram.com": "Instagram", "x.com": "X", "twitter.com": "X", "facebook.com": "Facebook", "fb.gg": "Facebook",
  "threads.net": "Threads", "threads.com": "Threads", "bsky.app": "Bluesky", "snapchat.com": "Snapchat", "reddit.com": "Reddit", "discord.gg": "Discord", "discord.com": "Discord" };

/** The stream platform of a safe https link, or null for any other address. */
export const streamPlatform = (link: unknown) => platformOf(link, PLATFORMS);

function platformOf(link: unknown, known: Record<string, string>): string | null {
  if (typeof link !== "string" || !URL.canParse(link)) return null;
  const { protocol, hostname, username, password, port } = new URL(link);
  if (protocol !== "https:" || username || password || port) return null;
  return Object.entries(known).find(([host]) => hostname === host || hostname.endsWith(`.${host}`))?.[1] ?? null;
}

function parseStreamerEvents(events: unknown[]): StreamerEvent[] {
  return (events as Partial<StreamerEvent>[]).flatMap((item) =>
    typeof item?.title === "string" && typeof item.startsAt === "string" ? [{ title: item.title, startsAt: item.startsAt }] : []);
}

function parseChannels(links: unknown[], main: string): StreamerChannel[] {
  return (links as { url?: unknown }[]).flatMap((item) => {
    const name = platformOf(item?.url, NETWORKS);
    return name && item.url !== main ? [{ name, link: item.url as string }] : [];
  });
}

function parsePlanned(streams: unknown[]): PlannedStream[] {
  return (streams as Partial<PlannedStream>[]).flatMap((item) => typeof item?.startsAt === "string" && !Number.isNaN(Date.parse(item.startsAt))
    ? [{ title: typeof item.title === "string" ? item.title : null, startsAt: item.startsAt }] : []);
}

export function parseStreamers(body: unknown): Streamer[] | null {
  const data = body as { streamers?: unknown } | null;
  if (!Array.isArray(data?.streamers)) return null;
  return data.streamers.flatMap((item) => {
    const platform = streamPlatform(item?.link);
    if (!platform || [item.name, item.games, item.when, item.about].some((value) => typeof value !== "string")) return [];
    return [{ name: item.name, link: item.link, platform, games: item.games, when: item.when, about: item.about, languages: parseLanguages(item.languages),
      ...(Array.isArray(item.events) ? { events: parseStreamerEvents(item.events) } : {}),
      ...(Array.isArray(item.links) ? { channels: parseChannels(item.links, item.link) } : {}),
      ...(Array.isArray(item.nextStreams) ? { nextStreams: parsePlanned(item.nextStreams) } : {}) }];
  });
}

export function parseNews(body: unknown): News[] | null {
  const data = body as { news?: unknown } | null;
  if (!Array.isArray(data?.news)) return null;
  return data.news.flatMap((item) =>
    [item?.id, item?.title, item?.text].every((value) => typeof value === "string") && !Number.isNaN(Date.parse(item.publishedAt))
      ? [{ id: item.id, title: plainLabel(item.title), text: item.text, publishedAt: item.publishedAt }]
      : []);
}

function isShopLink(value: unknown): value is string {
  if (typeof value !== "string" || !URL.canParse(value)) return false;
  const { protocol, username, password } = new URL(value);
  return protocol === "https:" && !username && !password;
}

export function parseDeals(body: unknown): Deal[] | null {
  const data = body as { deals?: unknown } | null;
  if (!Array.isArray(data?.deals)) return null;
  const amount = (value: unknown) => (typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null);
  return data.deals.flatMap((item) => {
    const texts = [item?.id, item?.title, item?.category, item?.partner, item?.currency];
    if (!texts.every((value) => typeof value === "string") || !isShopLink(item.url) || Number.isNaN(Date.parse(item.postedAt))) return [];
    return [{
      id: item.id, title: item.title, category: item.category, partner: item.partner,
      price: amount(item.price), regularPrice: amount(item.regularPrice), currency: item.currency, discount: amount(item.discount),
      note: typeof item.note === "string" ? item.note : null, url: item.url, postedAt: item.postedAt,
      endsAt: Number.isNaN(Date.parse(item.endsAt)) ? null : item.endsAt,
    }];
  });
}

/** Deals that have not ended since the bot was asked, of one category if there is one. */
export function runningDeals(deals: Deal[], category: string | null, now = Date.now()): Deal[] {
  return deals.filter((deal) => (!category || deal.category === category) && (!deal.endsAt || Date.parse(deal.endsAt) > now));
}

export function apiLoader({ url, secret }: Settings): Loader | null {
  if (!url?.trim() || !secret?.trim()) return null;
  const base = url.trim();
  return async (path) => {
    const response = await fetch(new URL(path, base), {
      headers: { Authorization: `Bearer ${secret.trim()}` },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`Public API answered ${response.status}`);
    return response.json();
  };
}

/**
 * Keeps one answer per source. A failed refresh keeps the last good answer for up
 * to an hour by default, so a bot restart does not empty the website. A visitor waits
 * for the bot only for a first or an old answer, and always where a withdrawal counts.
 */
export function cached<T>(
  load: () => Promise<T | null>, now: () => number = Date.now, staleMs = STALE_MS,
  atOnceMs = staleMs <= CONSENT_STALE_MS ? 0 : AT_ONCE_MS,
) {
  let value: T | null = null;
  let loadedAt = -Infinity;
  let checkedAt = -Infinity;
  let pending: Promise<void> | null = null;
  return async (): Promise<T | null> => {
    if (now() - checkedAt >= FRESH_MS) {
      pending ??= load()
        .then((next) => { value = next; loadedAt = now(); })
        .catch(() => { console.warn("Live data for the public pages is unavailable."); })
        .finally(() => { checkedAt = now(); pending = null; });
      if (value === null || now() - loadedAt >= atOnceMs) await pending;
    }
    return now() - loadedAt < staleMs ? value : null;
  };
}

function source<T>(path: string, parse: (body: unknown) => T | null, staleMs?: number, atOnceMs?: number) {
  return cached(async () => {
    const load = apiLoader({
      url: process.env.GAMERHQ_PUBLIC_API_URL,
      secret: process.env.GAMERHQ_PUBLIC_API_SECRET,
    });
    return load ? parse(await load(path)) : null;
  }, undefined, staleMs, atOnceMs);
}

const liveGames = source("/public/v1/games", parseGames);

/** null means there is no live calendar right now, which is different from no events. */
export const getEvents = source("/public/v1/events", parseEvents);
/** null means the leaderboard is unavailable, which is different from nobody taking part. */
export const getLeaderboard = source("/public/v1/leaderboard", parseLeaderboard, CONSENT_STALE_MS);
/** null means the list is unavailable, which is different from no cards yet. */
export const getStreamers = source("/public/v1/streamers", parseStreamers, CONSENT_STALE_MS);
/** Announcements of the owner. null means they are unavailable, or the bot is older. Expires early, because a deletion counts;
 * shown at once until then, because the home page and every footer ask for them. */
export const getNews = source("/public/v1/news", parseNews, CONSENT_STALE_MS, CONSENT_STALE_MS);
/** Running deals for the app. null: the bot is older or away. Expires early, because a deleted deal must go. */
export const getDeals = source("/public/v1/deals", parseDeals, CONSENT_STALE_MS);
/** Positions that also take applications without membership. null: the bot is older or away, then only the way over Discord is shown. */
export const getOpenPositions = source("/public/v1/applications", parseOpenPositions, CONSENT_STALE_MS);
export const getGames = async (): Promise<Game[]> => (await liveGames()) ?? library;
