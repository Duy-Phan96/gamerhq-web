import { NextRequest, NextResponse } from "next/server";
import { appApiEnabled, appLoginUrl, createAppCode } from "../../../../../lib/app-api";
import { getDiscordOAuthConfig } from "../../../../../lib/auth/config";
import type { OAuthAttempt } from "../../../../../lib/auth/sign-in";
import { safeEqual, sealJson, unsealJson } from "../../../../../lib/auth/crypto";
import {
  DiscordApiUnavailableError,
  discordApiFetch,
} from "../../../../../lib/auth/discord-api";
import { JOIN_COOKIE, JOIN_PAGE, type JoinAnswer } from "../../../../../lib/join-games";
import { joinWithGames } from "../../../../../lib/member-profile";
import { dashboardEnabled, memberLoginEnabled } from "../../../../../lib/public-site";
import {
  OAUTH_COOKIE,
  SESSION_COOKIE,
  type DiscordUser,
  type GamerHQSession,
} from "../../../../../lib/auth/session";

export const runtime = "nodejs";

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

function readAttempt(request: NextRequest): OAuthAttempt | null {
  const sealed = request.cookies.get(OAUTH_COOKIE)?.value;
  return sealed ? unsealJson<OAuthAttempt>(sealed, getDiscordOAuthConfig().sessionSecret) : null;
}

/** Back to the mobile app. NextResponse.redirect accepts only web addresses. */
function redirectToApp(result: Parameters<typeof appLoginUrl>[0]) {
  const response = new NextResponse(null, {
    status: 302,
    headers: { location: appLoginUrl(result), "cache-control": "no-store" },
  });
  response.cookies.delete(OAUTH_COOKIE);
  return response;
}

/** Back to the page for joining, which shows what happened. */
function redirectToJoin(request: NextRequest, answer: JoinAnswer) {
  const response = NextResponse.redirect(publicUrl(request, `${JOIN_PAGE}?done`));
  response.cookies.delete(OAUTH_COOKIE);
  response.cookies.set(JOIN_COOKIE, sealJson(answer, getDiscordOAuthConfig().sessionSecret), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: JOIN_PAGE, maxAge: 10 * 60,
  });
  return response;
}

function redirectWithError(request: NextRequest, code: string) {
  const attempt = readAttempt(request);
  if (attempt?.appChallenge) return redirectToApp({ error: code });
  if (attempt?.games) return redirectToJoin(request, { games: attempt.games, problem: code });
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
  const attempt = readAttempt(request);
  if (!code || !state || !request.cookies.has(OAUTH_COOKIE)) {
    return redirectWithError(request, "invalid_oauth_callback");
  }

  const config = getDiscordOAuthConfig();
  const expired = !attempt || Date.now() - attempt.createdAt > 10 * 60 * 1000;
  if (expired || !attempt || !safeEqual(attempt.state, state)) {
    return redirectWithError(request, "invalid_oauth_state");
  }
  // The app's sign-in and the website's have separate switches.
  if (attempt.appChallenge ? !appApiEnabled() : !isDashboard() && !memberLoginEnabled(process.env.GAMERHQ_MEMBER_LOGIN_ENABLED)) {
    return new NextResponse(null, { status: 404 });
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
  // Joining ends here: no session, and nobody keeps the token.
  if (attempt.games) return redirectToJoin(request, await joinWithGames(attempt.games, token.access_token));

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

  const expiresAt = Date.now() + token.expires_in * 1000;

  if (attempt.appChallenge) {
    const appSession = { user, accessToken: token.access_token, expiresAt };
    return redirectToApp({ code: createAppCode(appSession, attempt.appChallenge, config.sessionSecret) });
  }

  const session: GamerHQSession = {
    user,
    discord: {
      accessToken: token.access_token,
      // Members sign in again when the token ends; only the dashboard keeps a refresh token.
      refreshToken: isDashboard() ? token.refresh_token ?? null : null,
      tokenType: token.token_type,
      scope: token.scope,
      expiresAt,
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
