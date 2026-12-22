import { NextResponse } from "next/server";
import { dashboardEnabled } from "../../../../lib/public-site";
import { OAUTH_COOKIE, SESSION_COOKIE } from "../../../../lib/auth/session";

export async function POST() {
  const response = new NextResponse(null, {
    status: 303,
    headers: { location: dashboardEnabled(process.env.GAMERHQ_DASHBOARD_ENABLED) ? "/login" : "/" },
  });
  response.cookies.delete(SESSION_COOKIE);
  response.cookies.delete(OAUTH_COOKIE);
  return response;
}
