import type { NextRequest } from "next/server";
import { appApiEnabled, appJson, appNotFound, appUnavailable } from "../../../../../lib/app-api";
import { getDeals, runningDeals } from "../../../../../lib/public-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest): Promise<Response> {
  if (!appApiEnabled()) return appNotFound();
  const deals = await getDeals();
  return deals ? appJson({ deals: runningDeals(deals, request.nextUrl.searchParams.get("category")) }) : appUnavailable();
}
