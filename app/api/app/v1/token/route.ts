import { appApiEnabled, appError, appJson, appNotFound, readBody, redeemAppCode } from "../../../../../lib/app-api";
import { getDiscordOAuthConfig } from "../../../../../lib/auth/config";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<Response> {
  if (!appApiEnabled()) return appNotFound();
  const body = await readBody(request);
  const result = redeemAppCode(body?.code, body?.verifier, getDiscordOAuthConfig().sessionSecret);
  return result ? appJson(result) : appError(400, "invalid_code", "The sign-in has expired. Please try again.");
}
