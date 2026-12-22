import { NextRequest, NextResponse } from "next/server";
import { getDiscordOAuthConfig } from "../../../../../lib/auth/config";
import { safeEqual, sealJson, unsealJson } from "../../../../../lib/auth/crypto";
import {
  DiscordApiUnavailableError,
  discordApiFetch,
} from "../../../../../lib/auth/discord-api";
import { dashboardEnabled } from "../../../../../lib/public-site";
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

const isDashboard = () => dashboardEnabled(process.env.GAMERHQ_DASHBOARD_ENABLED);

/** The container only knows its internal address, so redirects start from the configured public one. */
const publicUrl = (request: NextRequest, path: string) =>
  new URL(path, process.env.DISCORD_REDIRECT_URI?.trim() || request.url);

function redirectWithError(request: NextRequest, code: string) {
  const url = publicUrl(request, isDashboard() ? "/login" : "/me");
  url.searchParams.set("error", code);
  const response = NextResponse.redirect(url);
  response.cookies.delete(OAUTH_COOKIE);
  return response;
}

async function requestDiscord(
  input: Parameters<typeof fetch>[0],
  init: RequestInit,
): Promise<Response | null> {
  try {
    return await discordApiFetch(input, init);
  } catch (error) {
    if (error instanceof DiscordApiUnavailableError) {
      return null;
    }
    throw error;
  }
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

  const tokenResponse = await requestDiscord(
    "https://discord.com/api/v10/oauth2/token",
    {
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
    },
  );

  if (!tokenResponse) {
    return redirectWithError(request, "discord_unavailable");
  }
  if (!tokenResponse.ok) {
    return redirectWithError(request, "token_exchange_failed");
  }

  const token = (await tokenResponse.json()) as DiscordTokenResponse;
  const userResponse = await requestDiscord(
    "https://discord.com/api/v10/users/@me",
    {
      headers: { authorization: `${token.token_type} ${token.access_token}` },
    },
  );

  if (!userResponse) {
    return redirectWithError(request, "discord_unavailable");
  }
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
      // Members sign in again when the token ends; only the dashboard keeps a refresh token.
      refreshToken: isDashboard() ? token.refresh_token ?? null : null,
      tokenType: token.token_type,
      scope: token.scope,
      expiresAt: Date.now() + token.expires_in * 1000,
    },
  };

  const destination = publicUrl(request, attempt.returnTo || "/dashboard");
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
