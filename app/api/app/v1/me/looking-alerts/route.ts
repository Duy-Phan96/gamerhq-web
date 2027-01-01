import { appJson, appNotFound, appRefusal, forAppMember, readBody } from "../../../../../../lib/app-api";
import { getDiscordOAuthConfig } from "../../../../../../lib/auth/config";
import { getMemberCards, saveSection } from "../../../../../../lib/member-profile";
import { alertsChange } from "../../../../../../lib/player-search";

export const runtime = "nodejs";

/** Turns messages about player searches on or off for one phone. Only the bot stores its address. */
export function PUT(request: Request): Promise<Response> {
  return forAppMember(request, () => getDiscordOAuthConfig().sessionSecret, async ({ accessToken }) => {
    const change = alertsChange(await readBody(request));
    const offered = await getMemberCards(accessToken);
    if (offered.state === "refused") return appRefusal(offered.code);
    // Only an older bot has no such route. One without a key for Google still removes a phone and refuses a new one itself.
    if (offered.list.alerts === null) return appNotFound();
    if (!change) return appRefusal("invalid");
    const saved = await saveSection("looking-alerts", change, accessToken);
    return saved.ok ? appJson({ saved: true }) : appRefusal(saved.code);
  });
}
