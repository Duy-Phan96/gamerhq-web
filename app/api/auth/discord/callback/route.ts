import { NextRequest, NextResponse } from "next/server";
import { getDiscordOAuthConfig } from "../../../../../lib/auth/config";
import { safeEqual, sealJson, unsealJson } from "../../../../../lib/auth/crypto";
import {
  OAUTH_COOKIE,
  SESSION_COOKIE,
  type DiscordUser,
  type GamerHQSession,
} from "../../../../../lib/auth/session";

export const runtime = "nodejs";

type OAuthAttempt = {
  state: string;
  verifier: string;
  returnTo: string;
  createdAt: number;
};

type DiscordTokenResponse = {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  scope: string;
};

type DiscordApiUser = {
  id: string;
  username: string;
  global_name?: string | null;
  avatar?: string | null;
};

function redirectWithError(request: NextRequest, code: string) {
  const url = new URL("/login", request.url);
  url.searchParams.set("error", code);
  const response = NextResponse.redirect(url);
  response.cookies.delete(OAUTH_COOKIE);
  return response;
}

export async function GET(request: NextRequest) {
  const oauthError = request.nextUrl.searchParams.get("error");
  if (oauthError) {
    return redirectWithError(request, "discord_denied");
  }

  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const encryptedAttempt = request.cookies.get(OAUTH_COOKIE)?.value;
  if (!code || !state || !encryptedAttempt) {
    return redirectWithError(request, "invalid_oauth_callback");
  }

  const config = getDiscordOAuthConfig();
  const attempt = unsealJson<OAuthAttempt>(encryptedAttempt, config.sessionSecret);
  const expired = !attempt || Date.now() - attempt.createdAt > 10 * 60 * 1000;
  if (expired || !attempt || !safeEqual(attempt.state, state)) {
    return redirectWithError(request, "invalid_oauth_state");
  }

  const tokenResponse = await fetch("https://discord.com/api/v10/oauth2/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      grant_type: "authorization_code",
      code,
      redirect_uri: config.redirectUri,
      code_verifier: attempt.verifier,
    }),
    cache: "no-store",
  });

  if (!tokenResponse.ok) {
    return redirectWithError(request, "token_exchange_failed");
  }

  const token = (await tokenResponse.json()) as DiscordTokenResponse;
  const userResponse = await fetch("https://discord.com/api/v10/users/@me", {
    headers: { authorization: `${token.token_type} ${token.access_token}` },
    cache: "no-store",
  });

  if (!userResponse.ok) {
    return redirectWithError(request, "discord_profile_failed");
  }

  const rawUser = (await userResponse.json()) as DiscordApiUser;
  const user: DiscordUser = {
    id: rawUser.id,
    username: rawUser.username,
    globalName: rawUser.global_name ?? null,
    avatar: rawUser.avatar ?? null,
  };

  const session: GamerHQSession = {
    user,
    discord: {
      accessToken: token.access_token,
      refreshToken: token.refresh_token ?? null,
      tokenType: token.token_type,
      scope: token.scope,
      expiresAt: Date.now() + token.expires_in * 1000,
    },
  };

  const destination = new URL(attempt.returnTo || "/dashboard", request.url);
  const response = NextResponse.redirect(destination);
  response.cookies.delete(OAUTH_COOKIE);
  response.cookies.set(SESSION_COOKIE, sealJson(session, config.sessionSecret), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: Math.max(60, token.expires_in),
  });
  return response;
}
