import { appJson, appRefusal, forAppMember } from "../../../../../../lib/app-api";
import { getDiscordOAuthConfig } from "../../../../../../lib/auth/config";
import { getHunt, hitMonster, readBody } from "../../../../../../lib/member-profile";

export const runtime = "nodejs";

const sessionSecret = () => getDiscordOAuthConfig().sessionSecret;

export function GET(request: Request): Promise<Response> {
  return forAppMember(request, sessionSecret, async ({ accessToken }) => {
    const result = await getHunt(accessToken);
    return result.state === "ok" ? appJson(result.hunt) : appRefusal(result.code);
  });
}

/** Hits the monster once. The bot applies the same rules as in Discord. */
export function PUT(request: Request): Promise<Response> {
  return forAppMember(request, sessionSecret, async ({ accessToken }) => {
    const body = await readBody(request);
    if (body === null) return appRefusal("invalid");
    const result = await hitMonster(body, accessToken);
    return result.state === "ok" ? appJson(result.hit) : appRefusal(result.code);
  });
}
