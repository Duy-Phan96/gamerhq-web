import { NextResponse, type NextRequest } from "next/server";
import { getDiscordOAuthConfig } from "../../../../../lib/auth/config";
import { beginDiscordSignIn } from "../../../../../lib/auth/sign-in";
import { chosenGames, JOIN_PAGE, JOIN_SCOPE } from "../../../../../lib/join-games";
import { memberLoginEnabled } from "../../../../../lib/public-site";

export const runtime = "nodejs";

/** Asks Discord for the permission to add this person to our server. The callback does the rest. */
export async function GET(request: NextRequest) {
  const games = chosenGames(request.nextUrl.searchParams.getAll("game"));
  if (!games || !memberLoginEnabled(process.env.GAMERHQ_MEMBER_LOGIN_ENABLED)) return new NextResponse(null, { status: 404 });
  return beginDiscordSignIn(getDiscordOAuthConfig(), JOIN_SCOPE, { returnTo: JOIN_PAGE, games });
}
