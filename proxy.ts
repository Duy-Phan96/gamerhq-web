import { NextResponse, type NextRequest } from "next/server";
import { dashboardEnabled, memberEditEnabled, memberLoginEnabled, publicSiteDecision } from "./lib/public-site";

export function proxy(request: NextRequest) {
  if (dashboardEnabled(process.env.GAMERHQ_DASHBOARD_ENABLED)) return NextResponse.next();
  const decision = publicSiteDecision(
    request.method,
    request.nextUrl.pathname,
    memberLoginEnabled(process.env.GAMERHQ_MEMBER_LOGIN_ENABLED),
    memberEditEnabled(process.env),
  );
  if (decision === "not-found") {
    return NextResponse.rewrite(new URL("/page-not-available", request.url));
  }
  if (decision === "method-not-allowed") {
    const path = request.nextUrl.pathname;
    const allow = path === "/api/auth/logout" ? "POST" : path.startsWith("/api/me/") ? "PUT" : "GET, HEAD";
    return new NextResponse(null, { status: 405, headers: { Allow: allow } });
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/static/).*)"] };
