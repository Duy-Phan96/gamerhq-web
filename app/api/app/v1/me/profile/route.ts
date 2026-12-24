import { appJson, appRefusal, forAppMember, profileChange, profileChoices, profileSummary } from "../../../../../../lib/app-api";
import { getDiscordOAuthConfig } from "../../../../../../lib/auth/config";
import { getProfile, readBody, saveSection } from "../../../../../../lib/member-profile";

export const runtime = "nodejs";

const sessionSecret = () => getDiscordOAuthConfig().sessionSecret;

export function GET(request: Request): Promise<Response> {
  return forAppMember(request, sessionSecret, async ({ accessToken }) => {
    const result = await getProfile(accessToken);
    if (result.state !== "ok") return appRefusal(result.code);
    return appJson({ ...profileSummary(result.profile), choices: profileChoices(result.profile) });
  });
}

/** Changes one part of the member's own profile. The bot checks the change and decides. */
export function PUT(request: Request): Promise<Response> {
  return forAppMember(request, sessionSecret, async ({ accessToken }) => {
    const change = profileChange(await readBody(request));
    if (change === null) return appRefusal("invalid");
    const result = await saveSection(change.section, change.body, accessToken);
    return result.ok ? appJson({ saved: true }) : appRefusal(result.code);
  });
}
