/** Server-only: read and change a signed-in member's own profile through the bot. */
import { SECTIONS, TEXT_NAMES, type Profile, type Section, type TextName } from "./profile-changes.ts";

export type ProfileResult = { state: "ok"; profile: Profile } | { state: "refused"; code: string };
const MAX_BODY = 16_000;
const CODES = new Set([
  "sign_in_required", "not_a_member", "rules_first", "timed_out", "changed", "invalid", "too_long", "too_many",
]);

const settingsOf = (environment = process.env) => ({
  url: environment.GAMERHQ_PUBLIC_API_URL?.trim(),
  secret: environment.GAMERHQ_PUBLIC_API_SECRET?.trim(),
});

async function ask(
  path: string, accessToken: string, init: RequestInit, timeout: number,
  settings: { url?: string; secret?: string }, fetchImpl: typeof fetch,
): Promise<{ ok: true; body: unknown } | { ok: false; code: string }> {
  if (!settings.url || !settings.secret) return { ok: false, code: "unavailable" };
  try {
    const response = await fetchImpl(new URL(`/public/v1/me/${path}`, settings.url), {
      ...init,
      headers: { ...init.headers, Authorization: `Bearer ${settings.secret}`, "X-Discord-Access-Token": accessToken },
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
      id: game.id, name: game.name, tags: list(game.tags).filter(text), selected: game.selected === true,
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

/** Discord takes one step per role, so a large change can need a while. */
export async function saveSection(
  section: Section, body: string, accessToken: string, settings = settingsOf(), fetchImpl: typeof fetch = fetch,
): Promise<{ ok: true } | { ok: false; code: string }> {
  const answer = await ask(section, accessToken, {
    method: "PUT", body, headers: { "Content-Type": "application/json" },
  }, 90_000, settings, fetchImpl);
  return answer.ok ? { ok: true } : answer;
}

export const isSection = (value: string): value is Section => (SECTIONS as readonly string[]).includes(value);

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
