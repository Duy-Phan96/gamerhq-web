import { NextResponse } from "next/server";
import { getSession } from "../../../../lib/auth/session";
import { fromOurSite, isSection, readBody, saveSection } from "../../../../lib/member-profile";
import { memberEditEnabled } from "../../../../lib/public-site";

const STATUS: Record<string, number> = {
  sign_in_required: 401, not_a_member: 403, rules_first: 403, timed_out: 403,
  changed: 409, full: 409, paused: 409, application: 409, host: 409, events_off: 409,
  game_exists: 409, closed: 409, not_ready: 409, wait: 429, invalid: 400, too_long: 400, too_many: 429,
};
const refuse = (code: string) =>
  NextResponse.json({ code }, { status: STATUS[code] ?? 503, headers: { "Cache-Control": "no-store" } });

export async function PUT(request: Request, { params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!memberEditEnabled(process.env) || !isSection(section)) return new NextResponse(null, { status: 404 });
  if (!fromOurSite(request.headers)) return refuse("invalid");
  const session = await getSession();
  if (!session) return refuse("sign_in_required");
  const body = await readBody(request);
  if (body === null) return refuse("invalid");
  const result = await saveSection(section, body, session.discord.accessToken);
  if (!result.ok) return refuse(result.code);
  const { pending, existing, url } = result;
  return NextResponse.json({ saved: true, pending, existing, url }, { headers: { "Cache-Control": "no-store" } });
}
