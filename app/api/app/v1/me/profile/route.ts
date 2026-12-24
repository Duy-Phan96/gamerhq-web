import { appJson, appRefusal, forAppMember, profileSummary } from "../../../../../../lib/app-api";
import { getDiscordOAuthConfig } from "../../../../../../lib/auth/config";
import { getProfile } from "../../../../../../lib/member-profile";

export const runtime = "nodejs";

export function GET(request: Request): Promise<Response> {
  return forAppMember(request, () => getDiscordOAuthConfig().sessionSecret, async ({ accessToken }) => {
    const result = await getProfile(accessToken);
    return result.state === "ok" ? appJson(profileSummary(result.profile)) : appRefusal(result.code);
  });
}
