import type { NextRequest } from "next/server";
import { appApiEnabled, appError, appNotFound, validChallenge } from "../../../../../lib/app-api";
import { getDiscordOAuthConfig } from "../../../../../lib/auth/config";
import { beginDiscordSignIn } from "../../../../../lib/auth/sign-in";

export const runtime = "nodejs";

export function GET(request: NextRequest): Response {
  if (!appApiEnabled()) return appNotFound();
  const challenge = request.nextUrl.searchParams.get("challenge");
  if (!validChallenge(challenge)) return appError(400, "invalid_challenge", "Start the sign-in from the app.");
  return beginDiscordSignIn(getDiscordOAuthConfig(), "identify", { returnTo: "/", appChallenge: challenge });
}
