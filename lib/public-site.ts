/** Programs that fetch a shared link to draw its preview. Apps' own browsers must not match: people belong on Discord at once. */
const LINK_PREVIEW = /^WhatsApp\/|\b(?:Discordbot|TelegramBot|Twitterbot|facebookexternalhit|Slackbot|LinkedInBot|redditbot|SkypeUriPreview|Pinterestbot)\b/i;

export function isLinkPreview(userAgent: string | null): boolean {
  return LINK_PREVIEW.test(userAgent ?? "");
}

/** Paths that belong to the signed-in dashboard rather than the public site. */
const DASHBOARD_PREFIXES = ["/dashboard", "/servers", "/events", "/login", "/api/auth"];

/** The community's public invite. GAMERHQ_DISCORD_INVITE_URL replaces it without a new build. */
export const DEFAULT_INVITE_URL = "https://discord.gg/AV9S2RjrwN";

const INVITE_HOSTS = new Set(["discord.gg", "discord.com", "www.discord.com"]);

export function dashboardEnabled(value: string | undefined): boolean {
  return value?.trim().toLowerCase() === "true";
}

/** Members can sign in to see their own progress. Off unless exactly "true". */
export function memberLoginEnabled(value: string | undefined): boolean {
  return value?.trim().toLowerCase() === "true";
}

/** The mobile app's routes and the methods each one accepts. */
const APP_PATHS = new Map([
  ["/api/app/v1/login", ["GET", "HEAD"]],
  ["/api/app/v1/token", ["POST"]],
  ["/api/app/v1/me", ["GET", "HEAD"]],
  ["/api/app/v1/me/profile", ["GET", "HEAD", "PUT"]],
  ["/api/app/v1/me/achievements", ["GET", "HEAD"]],
  ["/api/app/v1/me/events", ["GET", "HEAD", "PUT"]],
  ["/api/app/v1/me/hunt", ["GET", "HEAD", "PUT"]],
  ["/api/app/v1/me/members", ["GET", "HEAD"]],
  ["/api/app/v1/me/looking", ["GET", "HEAD", "PUT"]],
  ["/api/app/v1/me/looking-alerts", ["PUT"]],
  ["/api/app/v1/events", ["GET", "HEAD"]],
  ["/api/app/v1/streamers", ["GET", "HEAD"]],
  ["/api/app/v1/news", ["GET", "HEAD"]],
  ["/api/app/v1/deals", ["GET", "HEAD"]],
  // Discord returns every sign-in to this one registered address.
  ["/api/auth/discord/callback", ["GET", "HEAD"]],
]);

const APP_CARD_PATH = /^\/api\/app\/v1\/me\/members\/\d{1,20}$/;

/** The methods an app route accepts, or undefined for any other path. */
export const appMethods = (pathname: string) => APP_PATHS.get(pathname) ?? (APP_CARD_PATH.test(pathname) ? ["GET", "HEAD"] : undefined);

/** Signed-in members can change their own profile, join events and send requests. Needs the sign-in; off unless exactly "true". */
export function memberEditEnabled(environment: Record<string, string | undefined>): boolean {
  return memberLoginEnabled(environment.GAMERHQ_MEMBER_LOGIN_ENABLED)
    && environment.GAMERHQ_MEMBER_EDIT_ENABLED?.trim().toLowerCase() === "true";
}

const EDIT_PATHS = new Set(["games", "options", "texts", "leaderboard", "events", "invitations", "reminders", "requests", "card", "looking", "streamer-card", "streamer-card-visible", "messages", "invite"].map((section) => `/api/me/${section}`));
const EDIT_READS = new Set(["/api/me/steam-games"]);
const EDIT_PAGES = new Set(["/me/profile", "/me/notifications", "/me/events", "/me/requests", "/me/members", "/me/games", "/me/progress", "/me/legends", "/me/recap", "/me/invite", "/me/streamer"]);
const DETAIL_PAGE = /^\/me\/(members|games)\/\d{1,20}$/;
const MEMBER_PATHS = new Set(["/me", "/api/auth/discord/start", "/api/auth/discord/join", "/api/auth/discord/callback"]);

export function isDashboardPath(pathname: string): boolean {
  const path = pathname.toLowerCase();
  return DASHBOARD_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
}

/**
 * While the dashboard is off the site is read-only. Server Actions can be posted
 * to any page URL, so refusing every write method also closes that way in.
 */
export function publicSiteDecision(
  method: string,
  pathname: string,
  memberLogin = false,
  memberEdit = false,
  appApi = false,
): "allow" | "not-found" | "method-not-allowed" {
  const allowed = appApi ? appMethods(pathname) : undefined;
  if (allowed) return allowed.includes(method) ? "allow" : "method-not-allowed";
  if (pathname.toLowerCase().startsWith("/api/app/")) return "not-found";
  if (memberLogin && pathname === "/api/auth/logout") return method === "POST" ? "allow" : "method-not-allowed";
  if (memberLogin && MEMBER_PATHS.has(pathname)) return method === "GET" || method === "HEAD" ? "allow" : "method-not-allowed";
  if (memberEdit && (EDIT_PAGES.has(pathname) || EDIT_READS.has(pathname) || DETAIL_PAGE.test(pathname))) return method === "GET" || method === "HEAD" ? "allow" : "method-not-allowed";
  // Applications work without a sign-in, but only together with the rest of the forms.
  if (memberEdit && pathname === "/api/applications") return method === "PUT" ? "allow" : "method-not-allowed";
  if (memberEdit && EDIT_PATHS.has(pathname)) return method === "PUT" ? "allow" : "method-not-allowed";
  if (/^\/(api\/)?me(\/|$)/i.test(pathname)) return "not-found";
  if (isDashboardPath(pathname)) return "not-found";
  if (method !== "GET" && method !== "HEAD") return "method-not-allowed";
  return "allow";
}

/** Returns the configured or default invite, or null for an unsafe setting so /join never redirects elsewhere. */
export function discordInviteUrl(value: string | undefined): string | null {
  const raw = value?.trim() || DEFAULT_INVITE_URL;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  if (!INVITE_HOSTS.has(url.hostname)) return null;
  const code = url.hostname === "discord.gg" ? /^\/[\w-]+$/ : /^\/invite\/[\w-]+$/;
  return code.test(url.pathname) ? `https://${url.hostname}${url.pathname}` : null;
}
