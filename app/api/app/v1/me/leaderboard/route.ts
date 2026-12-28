import { appJson, appRefusal, forAppMember } from "../../../../../../lib/app-api";
import { getDiscordOAuthConfig } from "../../../../../../lib/auth/config";
import { getMemberBoard } from "../../../../../../lib/member-profile";

export const runtime = "nodejs";

export function GET(request: Request): Promise<Response> {
  return forAppMember(request, () => getDiscordOAuthConfig().sessionSecret, async ({ accessToken }) => {
    const result = await getMemberBoard(accessToken);
    return result.state === "ok" ? appJson(result.board) : appRefusal(result.code);
  });
}
