import { withKeys } from "../../../../../lib/achievement-pictures";
import { appJson, appSignInRequired, appUnavailable, forAppMember, publicUser } from "../../../../../lib/app-api";
import { getDiscordOAuthConfig } from "../../../../../lib/auth/config";
import { getProgress } from "../../../../../lib/member-progress";

export const runtime = "nodejs";

export function GET(request: Request): Promise<Response> {
  return forAppMember(request, () => getDiscordOAuthConfig().sessionSecret, async (session) => {
    const result = await getProgress(session.accessToken);
    if (result.state === "signed-out") return appSignInRequired();
    if (result.state === "unavailable") return appUnavailable();
    const progress = result.state === "ok" ? { ...result.progress, achievements: withKeys(result.progress.achievements) } : null;
    return appJson({ user: publicUser(session.user), member: progress !== null, progress });
  });
}
