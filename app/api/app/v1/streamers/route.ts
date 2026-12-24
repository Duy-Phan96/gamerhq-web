import { appApiEnabled, appJson, appNotFound, appUnavailable } from "../../../../../lib/app-api";
import { getStreamers } from "../../../../../lib/public-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  if (!appApiEnabled()) return appNotFound();
  const streamers = await getStreamers();
  return streamers ? appJson({ streamers }) : appUnavailable();
}
