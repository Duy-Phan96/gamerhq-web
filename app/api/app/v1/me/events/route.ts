import { appEvents, appJson, appRefusal, forAppMember } from "../../../../../../lib/app-api";
import { getDiscordOAuthConfig } from "../../../../../../lib/auth/config";
import { getMemberEvents, readBody, saveSection } from "../../../../../../lib/member-profile";

export const runtime = "nodejs";

const sessionSecret = () => getDiscordOAuthConfig().sessionSecret;

export function GET(request: Request): Promise<Response> {
  return forAppMember(request, sessionSecret, async ({ accessToken }) => {
    const result = await getMemberEvents(accessToken);
    return result.state === "ok" ? appJson(appEvents(result.events)) : appRefusal(result.code);
  });
}

/** Joins or leaves a session. The bot checks the request and decides. */
export function PUT(request: Request): Promise<Response> {
  return forAppMember(request, sessionSecret, async ({ accessToken }) => {
    const body = await readBody(request);
    if (body === null) return appRefusal("invalid");
    const result = await saveSection("events", body, accessToken);
    return result.ok ? appJson({ saved: true, pending: result.pending }) : appRefusal(result.code);
  });
}
