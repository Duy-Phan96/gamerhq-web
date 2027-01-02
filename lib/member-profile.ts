/** Server-only: read and change a signed-in member's own profile, events and requests, and member cards, through the bot. */
import { parseJoined, type JoinAnswer } from "./join-games.ts";
import { parseCollection, type Collection } from "./member-achievements.ts";
import { isCardId, parseCard, parseCards, type Card, type CardList } from "./member-cards.ts";
import { parseDailies, parseHistory, type Dailies, type XpHistory } from "./member-dailies.ts";
import { parseHit, parseHunt, type Hit, type Hunt } from "./member-hunt.ts";
import { parseMonth, type MonthNumbers } from "./member-month.ts";
import { parseLegends, type Legends } from "./member-legends.ts";
import { parseInvite, type Invite } from "./member-invite.ts";
import { parseMessages, type MessageSwitch } from "./member-messages.ts";
import { parseEvents, type MemberEvents } from "./member-events.ts";
import { chatLink, parseRequests, type MemberRequests } from "./member-requests.ts";
import { parseStreamerCard, type StreamerCard } from "./member-streamer.ts";
import { parseSteamGames, type SteamGame } from "./steam-games.ts";
import { SECTIONS, TEXT_NAMES, type Profile, type Section, type TextName } from "./profile-changes.ts";

export type ProfileResult = { state: "ok"; profile: Profile } | { state: "refused"; code: string };
type ChangeName = Section | "events" | "invitations" | "reminders" | "requests" | "card" | "looking" | "looking-alerts" | "streamer-card" | "streamer-card-visible" | "messages" | "invite";
const MAX_BODY = 16_000;
const CODES = new Set([
  "sign_in_required", "not_a_member", "rules_first", "timed_out", "changed", "invalid", "too_long", "too_many",
  "full", "paused", "application", "host", "events_off",
  "game_exists", "closed", "not_ready", "wait", "gone",
  "not_streamer", "missing", "link", "contact_missing",
  "resting", "no_monster", "away", "hunt_off", "no_card", "not_offered", "event_limit",
  "not_open", "links_full",
  "no_game", "steam_unavailable",
  "consent_missing", "banned", "server_limit",
]);

const STATUS: Record<string, number> = {
  sign_in_required: 401, not_a_member: 403, rules_first: 403, timed_out: 403,
  changed: 409, full: 409, paused: 409, application: 409, host: 409, events_off: 409,
  game_exists: 409, closed: 409, not_ready: 409, wait: 429, invalid: 400, too_long: 400, too_many: 429,
  not_streamer: 403, missing: 400, link: 400, contact_missing: 400, gone: 404,
  resting: 409, no_monster: 409, away: 409, hunt_off: 409, no_card: 409, not_offered: 409, event_limit: 409, not_open: 409, links_full: 409, no_game: 409,
};
/** The HTTP status for a refusal of the bot. */
export const refusalStatus = (code: string) => STATUS[code] ?? 503;

const settingsOf = (environment = process.env) => ({
  url: environment.GAMERHQ_PUBLIC_API_URL?.trim(),
  secret: environment.GAMERHQ_PUBLIC_API_SECRET?.trim(),
});

async function ask(
  path: string, accessToken: string | null, init: RequestInit, timeout: number,
  settings: { url?: string; secret?: string }, fetchImpl: typeof fetch,
): Promise<{ ok: true; body: unknown } | { ok: false; code: string }> {
  if (!settings.url || !settings.secret) return { ok: false, code: "unavailable" };
  try {
    const response = await fetchImpl(new URL(path.startsWith("/") ? path : `/public/v1/me/${path}`, settings.url), {
      ...init,
      headers: { ...init.headers, Authorization: `Bearer ${settings.secret}`, ...(accessToken && { "X-Discord-Access-Token": accessToken }) },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(timeout),
    });
    const body = await response.json();
    if (response.ok) return { ok: true, body };
    return { ok: false, code: CODES.has(body?.code) ? body.code : "unavailable" };
  } catch {
    return { ok: false, code: "unavailable" };
  }
}

const list = (value: unknown) => (Array.isArray(value) ? value : []);
const text = (value: unknown): value is string => typeof value === "string";

export function parseProfile(body: unknown): Profile | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field below
  const data = body as any;
  if (!text(data?.name) || typeof data.leaderboard !== "boolean") return null;
  const texts = {} as Record<TextName, { value: string; limit: number }>;
  for (const name of TEXT_NAMES) {
    const item = data.texts?.[name];
    if (!text(item?.value) || !Number.isSafeInteger(item.limit)) return null;
    texts[name] = { value: item.value, limit: item.limit };
  }
  return {
    name: data.name,
    leaderboard: data.leaderboard,
    texts,
    games: list(data.games).filter((game) => text(game?.id) && text(game.name)).map((game) => ({
      id: game.id, name: game.name, tags: list(game.tags).filter(text), selected: game.selected === true, url: chatLink(game.url),
    })),
    groups: list(data.groups).filter((group) => text(group?.id)).map((group) => ({
      id: group.id,
      single: group.single === true,
      options: list(group.options).filter((option) => text(option?.key) && text(option.label)).map((option) => ({
        key: option.key, label: option.label, selected: option.selected === true,
      })),
    })),
  };
}

export async function getProfile(accessToken: string, settings = settingsOf(), fetchImpl: typeof fetch = fetch): Promise<ProfileResult> {
  const answer = await ask("profile", accessToken, {}, 8_000, settings, fetchImpl);
  if (!answer.ok) return { state: "refused", code: answer.code };
  const profile = parseProfile(answer.body);
  return profile ? { state: "ok", profile } : { state: "refused", code: "unavailable" };
}

export async function getMemberEvents(
  accessToken: string, settings = settingsOf(), fetchImpl: typeof fetch = fetch,
): Promise<{ state: "ok"; events: MemberEvents } | { state: "refused"; code: string }> {
  const answer = await ask("events", accessToken, {}, 8_000, settings, fetchImpl);
  if (!answer.ok) return { state: "refused", code: answer.code };
  const events = parseEvents(answer.body);
  return events ? { state: "ok", events } : { state: "refused", code: "unavailable" };
}

/** The switches for private messages; none while the bot is older or does not answer. */
export async function getMessages(accessToken: string, settings = settingsOf(), fetchImpl: typeof fetch = fetch): Promise<MessageSwitch[]> {
  const answer = await ask("messages", accessToken, {}, 8_000, settings, fetchImpl);
  return (answer.ok && parseMessages(answer.body)) || [];
}

/** "off" while the bot is older, does not answer or has the links switched off: then nothing of it shows. */
export async function getInvite(
  accessToken: string, settings = settingsOf(), fetchImpl: typeof fetch = fetch,
): Promise<{ state: "ok"; invite: Invite } | { state: "off" } | { state: "refused"; code: string }> {
  const answer = await ask("invite", accessToken, {}, 8_000, settings, fetchImpl);
  if (!answer.ok) return answer.code === "unavailable" || answer.code === "gone" ? { state: "off" } : { state: "refused", code: answer.code };
  const invite = parseInvite(answer.body);
  return invite ? { state: "ok", invite } : { state: "off" };
}

/** Steam gets the typed text from the bot, without anything about the member. */
export async function findSteamGames(
  text: string, accessToken: string, settings = settingsOf(), fetchImpl: typeof fetch = fetch,
): Promise<{ ok: true; games: SteamGame[] } | { ok: false; code: string }> {
  const answer = await ask(`steam-games?search=${encodeURIComponent(text)}`, accessToken, {}, 12_000, settings, fetchImpl);
  if (!answer.ok) return answer;
  const games = parseSteamGames(answer.body);
  return games ? { ok: true, games } : { ok: false, code: "unavailable" };
}

export async function getMemberRequests(
  accessToken: string, settings = settingsOf(), fetchImpl: typeof fetch = fetch,
): Promise<{ state: "ok"; requests: MemberRequests } | { state: "refused"; code: string }> {
  const answer = await ask("requests", accessToken, {}, 8_000, settings, fetchImpl);
  if (!answer.ok) return { state: "refused", code: answer.code };
  const requests = parseRequests(answer.body);
  return requests ? { state: "ok", requests } : { state: "refused", code: "unavailable" };
}

export async function getCollection(
  accessToken: string, settings = settingsOf(), fetchImpl: typeof fetch = fetch,
): Promise<{ state: "ok"; collection: Collection } | { state: "refused"; code: string }> {
  const answer = await ask("achievements", accessToken, {}, 8_000, settings, fetchImpl);
  if (!answer.ok) return { state: "refused", code: answer.code };
  const collection = parseCollection(answer.body);
  return collection ? { state: "ok", collection } : { state: "refused", code: "unavailable" };
}

/** Null while the Dailies are off, or the bot is older or does not answer. */
export async function getDailies(accessToken: string, settings = settingsOf(), fetchImpl: typeof fetch = fetch): Promise<Dailies | null> {
  const answer = await ask("dailies", accessToken, {}, 8_000, settings, fetchImpl);
  return answer.ok ? parseDailies(answer.body) : null;
}

export async function getXpHistory(page: number, accessToken: string, settings = settingsOf(), fetchImpl: typeof fetch = fetch): Promise<XpHistory | null> {
  const answer = await ask(`xp-history?page=${page}`, accessToken, {}, 8_000, settings, fetchImpl);
  return answer.ok ? parseHistory(answer.body) : null;
}

/** Null while the bot is older or does not answer. The recap then shows only what the achievements tell. */
export async function getMonth(month: string, accessToken: string, settings = settingsOf(), fetchImpl: typeof fetch = fetch): Promise<MonthNumbers | null> {
  const answer = await ask(`month?month=${month}`, accessToken, {}, 8_000, settings, fetchImpl);
  return answer.ok ? parseMonth(answer.body, month) : null;
}

export async function getLegends(
  accessToken: string, settings = settingsOf(), fetchImpl: typeof fetch = fetch,
): Promise<{ state: "ok"; legends: Legends } | { state: "refused"; code: string }> {
  const answer = await ask("legends", accessToken, {}, 8_000, settings, fetchImpl);
  if (!answer.ok) return { state: "refused", code: answer.code };
  const legends = parseLegends(answer.body);
  return legends ? { state: "ok", legends } : { state: "refused", code: "unavailable" };
}

export async function getHunt(
  accessToken: string, settings = settingsOf(), fetchImpl: typeof fetch = fetch,
): Promise<{ state: "ok"; hunt: Hunt } | { state: "refused"; code: string }> {
  const answer = await ask("hunt", accessToken, {}, 8_000, settings, fetchImpl);
  if (!answer.ok) return { state: "refused", code: answer.code };
  const hunt = parseHunt(answer.body);
  return hunt ? { state: "ok", hunt } : { state: "refused", code: "unavailable" };
}

/** One hit. After a lost answer it can be repeated: a hit that already counted is refused as `resting`. */
export async function hitMonster(
  body: string, accessToken: string, settings = settingsOf(), fetchImpl: typeof fetch = fetch,
): Promise<{ state: "ok"; hit: Hit } | { state: "refused"; code: string }> {
  const answer = await ask("hunt-hit", accessToken, {
    method: "PUT", body, headers: { "Content-Type": "application/json" },
  }, 90_000, settings, fetchImpl);
  if (!answer.ok) return { state: "refused", code: answer.code };
  const hit = parseHit(answer.body);
  return hit ? { state: "ok", hit } : { state: "refused", code: "unavailable" };
}

/** "none" for members without the Streamer role. */
export async function getStreamerCard(
  accessToken: string, settings = settingsOf(), fetchImpl: typeof fetch = fetch,
): Promise<{ state: "ok"; streamer: StreamerCard } | { state: "none" } | { state: "refused"; code: string }> {
  const answer = await ask("streamer-card", accessToken, {}, 8_000, settings, fetchImpl);
  if (!answer.ok) return { state: "refused", code: answer.code };
  const streamer = parseStreamerCard(answer.body);
  if (streamer === "none") return { state: "none" };
  return streamer ? { state: "ok", streamer } : { state: "refused", code: "unavailable" };
}

export async function getMemberCards(
  accessToken: string, settings = settingsOf(), fetchImpl: typeof fetch = fetch,
): Promise<{ state: "ok"; list: CardList } | { state: "refused"; code: string }> {
  const answer = await ask("members", accessToken, {}, 8_000, settings, fetchImpl);
  if (!answer.ok) return { state: "refused", code: answer.code };
  const list = parseCards(answer.body);
  return list ? { state: "ok", list } : { state: "refused", code: "unavailable" };
}

export async function getMemberCard(
  id: string, accessToken: string, settings = settingsOf(), fetchImpl: typeof fetch = fetch,
): Promise<{ state: "ok"; card: Card } | { state: "refused"; code: string }> {
  if (!isCardId(id)) return { state: "refused", code: "gone" };
  const answer = await ask(`members/${id}`, accessToken, {}, 8_000, settings, fetchImpl);
  if (!answer.ok) return { state: "refused", code: answer.code };
  const card = parseCard(answer.body);
  return card ? { state: "ok", card } : { state: "refused", code: "unavailable" };
}

/** What the browser may know about a saved change. */
export type Saved = { pending: boolean; existing: boolean; url: string | null };

/** Discord takes one step per role, so a large change can need a while. */
export async function saveSection(
  section: ChangeName, body: string, accessToken: string, settings = settingsOf(), fetchImpl: typeof fetch = fetch,
): Promise<({ ok: true } & Saved) | { ok: false; code: string }> {
  const answer = await ask(section, accessToken, {
    method: "PUT", body, headers: { "Content-Type": "application/json" },
  }, 90_000, settings, fetchImpl);
  if (!answer.ok) return answer;
  const { pending, existing, url } = answer.body as Record<string, unknown>;
  return { ok: true, pending: pending === true, existing: existing === true, url: chatLink(url) };
}

/** An application of somebody who is not a member. `accessToken` is null without a Discord sign-in. */
export async function sendOpenApplication(
  body: string, accessToken: string | null, settings = settingsOf(), fetchImpl: typeof fetch = fetch,
): Promise<{ ok: true } | { ok: false; code: string }> {
  const answer = await ask("/public/v1/applications", accessToken, {
    method: "PUT", body, headers: { "Content-Type": "application/json" },
  }, 90_000, settings, fetchImpl);
  return answer.ok ? { ok: true } : answer;
}

const CHANGES: readonly string[] = [...SECTIONS, "events", "invitations", "reminders", "requests", "card", "looking", "streamer-card", "streamer-card-visible", "messages", "invite"];
/** Adds the owner of the token to our server and gives them these games. The token is used for this one request only. */
export async function joinWithGames(
  games: string[], accessToken: string, settings = settingsOf(), fetchImpl: typeof fetch = fetch,
): Promise<JoinAnswer> {
  const answer = await ask("/public/v1/join", accessToken, {
    method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ games }),
  }, 20_000, settings, fetchImpl);
  const joined = answer.ok ? parseJoined(answer.body) : null;
  return joined ? { games, joined } : { games, problem: answer.ok ? "unavailable" : answer.code };
}

export const isSection = (value: string): value is ChangeName => CHANGES.includes(value);

/** Only our own pages may send changes. The public address is the one Discord sends members back to. */
export function fromOurSite(headers: Headers, redirectUri = process.env.DISCORD_REDIRECT_URI): boolean {
  const site = headers.get("sec-fetch-site");
  if (site !== null && site !== "same-origin") return false;
  try {
    return headers.get("origin") === new URL(redirectUri?.trim() ?? "").origin;
  } catch {
    return false;
  }
}

/** The request body as text, or null when it is not a small JSON body. */
export async function readBody(request: Request): Promise<string | null> {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json" || !request.body) return null;
  const decoder = new TextDecoder();
  let body = "";
  let size = 0;
  for await (const chunk of request.body as unknown as AsyncIterable<Uint8Array>) {
    size += chunk.byteLength;
    if (size > MAX_BODY) return null;
    body += decoder.decode(chunk, { stream: true });
  }
  return body + decoder.decode();
}
