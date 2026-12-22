import { NextResponse, type NextRequest } from "next/server";
import { dashboardEnabled, publicSiteDecision } from "./lib/public-site";

export function proxy(request: NextRequest) {
  if (dashboardEnabled(process.env.GAMERHQ_DASHBOARD_ENABLED)) return NextResponse.next();
  const decision = publicSiteDecision(request.method, request.nextUrl.pathname);
  if (decision === "not-found") {
    return NextResponse.rewrite(new URL("/page-not-available", request.url));
  }
  if (decision === "method-not-allowed") {
    return new NextResponse(null, { status: 405, headers: { Allow: "GET, HEAD" } });
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/static/).*)"] };
