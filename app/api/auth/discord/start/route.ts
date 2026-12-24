import type { NextRequest } from "next/server";
import { getDiscordOAuthConfig } from "../../../../../lib/auth/config";
import { memberReturnPath, safeReturnToPath } from "../../../../../lib/auth/return-path";
import { beginDiscordSignIn } from "../../../../../lib/auth/sign-in";
import { dashboardEnabled } from "../../../../../lib/public-site";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  // The public site needs only the member's identity, not their server list.
  const dashboard = dashboardEnabled(process.env.GAMERHQ_DASHBOARD_ENABLED);
  return beginDiscordSignIn(getDiscordOAuthConfig(), dashboard ? "identify guilds" : "identify", {
    returnTo: (dashboard ? safeReturnToPath : memberReturnPath)(request.nextUrl.searchParams.get("returnTo")),
  });
}
