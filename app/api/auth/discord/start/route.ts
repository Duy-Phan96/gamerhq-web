import { NextRequest, NextResponse } from "next/server";
import { getDiscordOAuthConfig } from "../../../../../lib/auth/config";
import { randomBase64Url, sealJson, sha256Base64Url } from "../../../../../lib/auth/crypto";
import { safeReturnToPath } from "../../../../../lib/auth/return-path";
import { dashboardEnabled } from "../../../../../lib/public-site";
import { OAUTH_COOKIE } from "../../../../../lib/auth/session";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const config = getDiscordOAuthConfig();
  // The public site needs only the member's identity, not their server list.
  const dashboard = dashboardEnabled(process.env.GAMERHQ_DASHBOARD_ENABLED);
  const state = randomBase64Url();
  const verifier = randomBase64Url(48);
  const challenge = sha256Base64Url(verifier);

  const authorizationUrl = new URL("https://discord.com/oauth2/authorize");
  authorizationUrl.searchParams.set("client_id", config.clientId);
  authorizationUrl.searchParams.set("response_type", "code");
  authorizationUrl.searchParams.set("redirect_uri", config.redirectUri);
  authorizationUrl.searchParams.set("scope", dashboard ? "identify guilds" : "identify");
  authorizationUrl.searchParams.set("state", state);
  authorizationUrl.searchParams.set("code_challenge", challenge);
  authorizationUrl.searchParams.set("code_challenge_method", "S256");

  const response = NextResponse.redirect(authorizationUrl);
  response.cookies.set(
    OAUTH_COOKIE,
    sealJson(
      {
        state,
        verifier,
        returnTo: dashboard ? safeReturnToPath(request.nextUrl.searchParams.get("returnTo")) : "/me",
        createdAt: Date.now(),
      },
      config.sessionSecret,
    ),
    {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 10 * 60,
    },
  );

  return response;
}
