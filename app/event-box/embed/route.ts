import { boxPage } from "../../../lib/event-box";
import { getEvents } from "../../../lib/public-data";
import { parseTheme } from "../../../lib/theme";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const theme = parseTheme(new URL(request.url).searchParams.get("theme") ?? undefined);
  return new Response(boxPage(await getEvents(), theme), {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=60" },
  });
}
