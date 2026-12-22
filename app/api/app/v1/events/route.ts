import { appApiEnabled, appJson, appNotFound, appUnavailable } from "../../../../../lib/app-api";
import { getEvents } from "../../../../../lib/public-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  if (!appApiEnabled()) return appNotFound();
  const events = await getEvents();
  return events ? appJson({ events }) : appUnavailable();
}
