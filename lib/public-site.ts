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

/** The mobile app's routes and the method each one accepts. */
const APP_PATHS = new Map([
  ["/api/app/v1/login", "GET"],
  ["/api/app/v1/token", "POST"],
  ["/api/app/v1/me", "GET"],
  ["/api/app/v1/events", "GET"],
  // Discord returns every sign-in to this one registered address.
  ["/api/auth/discord/callback", "GET"],
]);

const MEMBER_PATHS = new Set(["/me", "/api/auth/discord/start", "/api/auth/discord/callback"]);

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
  appApi = false,
): "allow" | "not-found" | "method-not-allowed" {
  const appMethod = appApi ? APP_PATHS.get(pathname) : undefined;
  if (appMethod) return method === appMethod || (appMethod === "GET" && method === "HEAD") ? "allow" : "method-not-allowed";
  if (pathname.toLowerCase().startsWith("/api/app/")) return "not-found";
  if (memberLogin && pathname === "/api/auth/logout") return method === "POST" ? "allow" : "method-not-allowed";
  if (memberLogin && MEMBER_PATHS.has(pathname)) return method === "GET" || method === "HEAD" ? "allow" : "method-not-allowed";
  if (pathname.toLowerCase() === "/me") return "not-found";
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
