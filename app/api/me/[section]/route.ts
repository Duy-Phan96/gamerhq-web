import { NextResponse } from "next/server";
import { getSession } from "../../../../lib/auth/session";
import { fromOurSite, isSection, readBody, refusalStatus, saveSection } from "../../../../lib/member-profile";
import { memberEditEnabled } from "../../../../lib/public-site";

const refuse = (code: string) =>
  NextResponse.json({ code }, { status: refusalStatus(code), headers: { "Cache-Control": "no-store" } });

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
