import { NextResponse } from "next/server";
import { getSession } from "../../../lib/auth/session";
import { fromOurSite, readBody, refusalStatus, sendOpenApplication } from "../../../lib/member-profile";
import { openApplicationBody } from "../../../lib/open-applications";
import { memberEditEnabled } from "../../../lib/public-site";

const refuse = (code: string) =>
  NextResponse.json({ code }, { status: refusalStatus(code), headers: { "Cache-Control": "no-store" } });

/** An application without membership. It never leaves without a contact: a Discord sign-in or an email address. */
export async function PUT(request: Request) {
  if (!memberEditEnabled(process.env)) return new NextResponse(null, { status: 404 });
  if (!fromOurSite(request.headers)) return refuse("invalid");
  const raw = await readBody(request);
  if (raw === null) return refuse("invalid");
  const session = await getSession();
  const checked = openApplicationBody(raw, session !== null);
  if ("code" in checked) return refuse(checked.code);
  const result = await sendOpenApplication(checked.body, session?.discord.accessToken ?? null);
  if (!result.ok) return refuse(result.code);
  return NextResponse.json({ saved: true }, { headers: { "Cache-Control": "no-store" } });
}
