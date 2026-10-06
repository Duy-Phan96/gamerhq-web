import { NextRequest, NextResponse } from "next/server";
import { OAUTH_COOKIE, SESSION_COOKIE } from "../../../../lib/auth/session";

export async function POST(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/login", request.url), 303);
  response.cookies.delete(SESSION_COOKIE);
  response.cookies.delete(OAUTH_COOKIE);
  return response;
}
