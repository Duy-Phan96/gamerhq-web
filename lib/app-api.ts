/** Server-only: what the GamerHQ mobile app needs from this server. See docs/app-api.md. */
import { withKeys } from "./achievement-pictures.ts";
import { safeEqual, sealJson, sha256Base64Url, unsealJson } from "./auth/crypto.ts";
import type { DiscordUser } from "./auth/session";
import type { Card } from "./member-cards.ts";
import type { MemberEvents } from "./member-events.ts";
import { refusalStatus } from "./member-profile.ts";
import type { Profile } from "./profile-changes.ts";

/** Only the GamerHQ app opens this address, so a sign-in can never be sent to another place. */
const APP_LOGIN_URL = "gamerhq://login";
const CODE_LIFETIME_MS = 60_000;
const MAX_BODY = 4096;

export type AppSession = { user: DiscordUser; accessToken: string; expiresAt: number };
// `kind` keeps the two apart: both are sealed with the same key as the website's cookies.
type SealedCode = { kind: "app-code"; challenge: string; createdAt: number; session: AppSession };
type SealedSession = AppSession & { kind: "app-session" };

/** Off unless exactly "true". */
export function appApiEnabled(value = process.env.GAMERHQ_APP_API_ENABLED): boolean {
  return value?.trim().toLowerCase() === "true";
}

/** The app keeps a random verifier and sends only its SHA-256 hash. */
export function validChallenge(value: string | null): value is string {
  return value !== null && /^[\w-]{43}$/.test(value);
}

export function appLoginUrl(result: { code: string } | { error: string }): string {
  return `${APP_LOGIN_URL}?${new URLSearchParams(result)}`;
}

/** The code travels through the phone's browser. It is useless without the app's verifier. */
export function createAppCode(session: AppSession, challenge: string, secret: string, now = Date.now()): string {
  return sealJson({ kind: "app-code", challenge, createdAt: now, session } satisfies SealedCode, secret);
}

/** Returns the token for later requests, or null when code and verifier do not match. */
export function redeemAppCode(code: unknown, verifier: unknown, secret: string, now = Date.now()) {
  if (typeof code !== "string" || typeof verifier !== "string" || !/^[\w-]{43,128}$/.test(verifier)) return null;
  const sealed = unsealJson<SealedCode>(code, secret);
  if (sealed?.kind !== "app-code" || now - sealed.createdAt > CODE_LIFETIME_MS) return null;
  if (!safeEqual(sha256Base64Url(verifier), sealed.challenge)) return null;
  return {
    token: sealJson({ ...sealed.session, kind: "app-session" } satisfies SealedSession, secret),
    expiresAt: new Date(sealed.session.expiresAt).toISOString(),
  };
}

export function readAppSession(authorization: string | null, secret: string, now = Date.now()): AppSession | null {
  const token = /^Bearer ([\w.-]{1,4096})$/.exec(authorization ?? "")?.[1];
  const session = token ? unsealJson<SealedSession>(token, secret) : null;
  return session?.kind === "app-session" && session.expiresAt > now ? session : null;
}

/** The part of the profile that the app shows. */
export function profileSummary({ texts, games, groups }: Profile) {
  const platforms = groups.find((group) => group.id === "platforms")?.options ?? [];
  return {
    about: texts.about.value,
    games: games.filter((game) => game.selected).map((game) => game.name),
    platforms: platforms.filter((option) => option.selected).map((option) => option.label),
  };
}

/** Names of hosts and players stay on the website until the privacy page also covers the app. */
export function appEvents(events: MemberEvents) {
  const sessions = events.sessions.map((session) =>
    Object.fromEntries(Object.entries(session).filter(([field]) => field !== "hosts" && field !== "playerNames")));
  return { ...events, sessions };
}

/** The privacy page names only the month of joining, so the exact day and time stay here. */
export function appCard(card: Card): Card {
  return { ...card, achievements: withKeys(card.achievements), since: `${new Date(card.since).toISOString().slice(0, 7)}-01T00:00:00Z` };
}

/** What a member can change in the app, with everything they can pick from. */
export function profileChoices({ texts, games, groups }: Profile) {
  return {
    texts,
    games: games.map(({ id, name, selected }) => ({ id, name, selected })),
    platforms: groups.find((group) => group.id === "platforms")?.options ?? [],
  };
}

const APP_SECTIONS = ["games", "options", "texts"] as const;

/** One change from the app as the bot expects it, or null. The bot checks the content itself. */
export function profileChange(body: string | null): { section: (typeof APP_SECTIONS)[number]; body: string } | null {
  try {
    const { section, change } = JSON.parse(body ?? "null") as Record<string, unknown>;
    const known = APP_SECTIONS.find((name) => name === section);
    return known && change && typeof change === "object" ? { section: known, body: JSON.stringify(change) } : null;
  } catch {
    return null;
  }
}

export function publicUser(user: DiscordUser) {
  return {
    name: user.globalName || user.username,
    avatarUrl: user.avatar
      ? `https://cdn.discordapp.com/avatars/${encodeURIComponent(user.id)}/${encodeURIComponent(user.avatar)}.png?size=256`
      : null,
  };
}

/** Reads a small JSON object; anything else is null. */
export async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  const length = Number(request.headers.get("content-length"));
  if (!Number.isInteger(length) || length < 1 || length > MAX_BODY) return null;
  try {
    const body: unknown = await request.json();
    return body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function appJson(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export function appError(status: number, code: string, message: string): Response {
  return appJson({ code, message }, status);
}

/** The bot's own reason, such as `full`, so that the app can explain it. */
export function appRefusal(code: string): Response {
  if (code === "sign_in_required") return appSignInRequired();
  return refusalStatus(code) === 503 ? appUnavailable() : appError(refusalStatus(code), code, "The bot refused this request.");
}

/** Answers with `respond` for a signed-in member of the app, otherwise with the matching error. */
export async function forAppMember(
  request: Request, sessionSecret: () => string, respond: (session: AppSession) => Promise<Response>,
): Promise<Response> {
  if (!appApiEnabled()) return appNotFound();
  const session = readAppSession(request.headers.get("authorization"), sessionSecret());
  return session ? respond(session) : appSignInRequired();
}

export const appNotFound = () => appError(404, "not_found", "Not found.");
export const appSignInRequired = () => appError(401, "sign_in_required", "Sign in with Discord again.");
export const appUnavailable = () => appError(503, "unavailable", "GamerHQ data is temporarily unavailable.");
