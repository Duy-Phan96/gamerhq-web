/** Paths that belong to the signed-in dashboard rather than the public site. */
const DASHBOARD_PREFIXES = ["/dashboard", "/servers", "/events", "/login", "/api/auth"];

/** The community's public invite. GAMERHQ_DISCORD_INVITE_URL replaces it without a new build. */
export const DEFAULT_INVITE_URL = "https://discord.gg/AV9S2RjrwN";

const INVITE_HOSTS = new Set(["discord.gg", "discord.com", "www.discord.com"]);

export function dashboardEnabled(value: string | undefined): boolean {
  return value?.trim().toLowerCase() === "true";
}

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
): "allow" | "not-found" | "method-not-allowed" {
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
