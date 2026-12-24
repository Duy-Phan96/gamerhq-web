import { appApiEnabled, appJson, appNotFound, appUnavailable } from "../../../../../lib/app-api";
import { getNews } from "../../../../../lib/public-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  if (!appApiEnabled()) return appNotFound();
  const news = await getNews();
  return news ? appJson({ news }) : appUnavailable();
}
