import { appJson, appNotFound, appRefusal, forAppMember, readBody } from "../../../../../../lib/app-api";
import { getDiscordOAuthConfig } from "../../../../../../lib/auth/config";
import { getMemberCards, saveSection } from "../../../../../../lib/member-profile";
import { searchChange, searchState } from "../../../../../../lib/player-search";

export const runtime = "nodejs";

const sessionSecret = () => getDiscordOAuthConfig().sessionSecret;

/** `404` tells the app that the bot cannot send messages about a search yet. The app then hides the whole search. */
async function current(accessToken: string): Promise<Response> {
  const result = await getMemberCards(accessToken);
  if (result.state === "refused") return appRefusal(result.code);
  return result.list.alerts ? appJson(searchState(result.list)) : appNotFound();
}

export function GET(request: Request): Promise<Response> {
  return forAppMember(request, sessionSecret, ({ accessToken }) => current(accessToken));
}

/** Starts or ends the member's search and answers with the new state. */
export function PUT(request: Request): Promise<Response> {
  return forAppMember(request, sessionSecret, async ({ accessToken }) => {
    const body = await readBody(request);
    const before = await getMemberCards(accessToken);
    if (before.state === "refused") return appRefusal(before.code);
    if (!before.list.alerts) return appNotFound();
    const change = searchChange(before.list, body);
    if ("code" in change) return appRefusal(change.code);
    const saved = await saveSection("looking", change.body, accessToken);
    return saved.ok ? current(accessToken) : appRefusal(saved.code);
  });
}
