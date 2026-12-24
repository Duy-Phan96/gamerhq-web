import { appJson, appRefusal, forAppMember } from "../../../../../../lib/app-api";
import { getDiscordOAuthConfig } from "../../../../../../lib/auth/config";
import { getCollection } from "../../../../../../lib/member-profile";

export const runtime = "nodejs";

export function GET(request: Request): Promise<Response> {
  return forAppMember(request, () => getDiscordOAuthConfig().sessionSecret, async ({ accessToken }) => {
    const result = await getCollection(accessToken);
    return result.state === "ok" ? appJson(result.collection) : appRefusal(result.code);
  });
}
