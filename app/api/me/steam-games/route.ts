import { NextResponse } from "next/server";
import { getSession } from "../../../../lib/auth/session";
import { findSteamGames, refusalStatus } from "../../../../lib/member-profile";
import { memberEditEnabled } from "../../../../lib/public-site";
import { searchText } from "../../../../lib/steam-games";

const answer = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Games from Steam by name, for a player search. */
export async function GET(request: Request) {
  if (!memberEditEnabled(process.env)) return new NextResponse(null, { status: 404 });
  const session = await getSession();
  if (!session) return answer({ code: "sign_in_required" }, 401);
  const text = searchText(new URL(request.url).searchParams.get("search"));
  if (!text) return answer({ games: [] });
  const result = await findSteamGames(text, session.discord.accessToken);
  return result.ok ? answer({ games: result.games }) : answer({ code: result.code }, refusalStatus(result.code));
}
