/** Members come back to their own area, or to a public page with an application form. */
const MEMBER_PATHS = ["/streamers/apply", "/team", "/team?as=event-manager", "/team?as=moderator", "/me/games", "/me/members", "/me/requests"];
export const memberReturnPath = (candidate: string | null) =>
  candidate && (MEMBER_PATHS.includes(candidate) || /^\/me\/members\?game=[\w%.!'()*-]{1,200}$/.test(candidate) ? candidate : null) || "/me";

const FALLBACK_RETURN_PATH = "/dashboard";
const RETURN_PATH_BASE = new URL("https://gamerhq.invalid");

/**
 * Accept only paths that resolve inside the current application origin.
 *
 * WHATWG URL parsing treats backslashes as path separators for special schemes,
 * so string-prefix checks alone are not sufficient to prevent an external
 * redirect.
 */
export function safeReturnToPath(candidate: string | null | undefined) {
  if (!candidate || !candidate.startsWith("/")) {
    return FALLBACK_RETURN_PATH;
  }

  try {
    const resolved = new URL(candidate, RETURN_PATH_BASE);
    if (resolved.origin !== RETURN_PATH_BASE.origin) {
      return FALLBACK_RETURN_PATH;
    }

    return `${resolved.pathname}${resolved.search}${resolved.hash}`;
  } catch {
    return FALLBACK_RETURN_PATH;
  }
}
