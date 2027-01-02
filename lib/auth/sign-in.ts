import { NextResponse } from "next/server";
import type { DiscordOAuthConfig } from "./config";
import { randomBase64Url, sealJson, sha256Base64Url } from "./crypto";
import { OAUTH_COOKIE } from "./session";

export type OAuthAttempt = {
  state: string;
  verifier: string;
  returnTo: string;
  createdAt: number;
  /** Set when the mobile app started the sign-in; the result then goes back to the app. */
  appChallenge?: string;
  /** Set when someone joins our server with these games; no session starts then. */
  games?: string[];
};

/** Sends the browser to Discord and remembers the attempt in a sealed cookie. */
export function beginDiscordSignIn(
  config: DiscordOAuthConfig,
  scope: string,
  target: Pick<OAuthAttempt, "returnTo" | "appChallenge" | "games">,
) {
  const state = randomBase64Url();
  const verifier = randomBase64Url(48);
  const url = new URL("https://discord.com/oauth2/authorize");
  url.search = new URLSearchParams({
    client_id: config.clientId,
    response_type: "code",
    redirect_uri: config.redirectUri,
    scope,
    state,
    code_challenge: sha256Base64Url(verifier),
    code_challenge_method: "S256",
  }).toString();

  const attempt: OAuthAttempt = { ...target, state, verifier, createdAt: Date.now() };
  const response = NextResponse.redirect(url);
  response.cookies.set(OAUTH_COOKIE, sealJson(attempt, config.sessionSecret), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 10 * 60,
  });
  return response;
}
