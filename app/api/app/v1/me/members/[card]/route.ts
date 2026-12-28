import { appCard, appJson, appRefusal, forAppMember } from "../../../../../../../lib/app-api";
import { getDiscordOAuthConfig } from "../../../../../../../lib/auth/config";
import { getMemberCard } from "../../../../../../../lib/member-profile";

export const runtime = "nodejs";

export function GET(request: Request, { params }: { params: Promise<{ card: string }> }): Promise<Response> {
  return forAppMember(request, () => getDiscordOAuthConfig().sessionSecret, async ({ accessToken }) => {
    const result = await getMemberCard((await params).card, accessToken);
    return result.state === "ok" ? appJson(appCard(result.card)) : appRefusal(result.code);
  });
}
