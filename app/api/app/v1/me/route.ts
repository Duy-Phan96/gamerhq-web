import {
  appApiEnabled, appJson, appNotFound, appSignInRequired, appUnavailable, publicUser, readAppSession,
} from "../../../../../lib/app-api";
import { getDiscordOAuthConfig } from "../../../../../lib/auth/config";
import { getProgress } from "../../../../../lib/member-progress";

export const runtime = "nodejs";

export async function GET(request: Request): Promise<Response> {
  if (!appApiEnabled()) return appNotFound();
  const session = readAppSession(request.headers.get("authorization"), getDiscordOAuthConfig().sessionSecret);
  if (!session) return appSignInRequired();
  const result = await getProgress(session.accessToken);
  if (result.state === "signed-out") return appSignInRequired();
  if (result.state === "unavailable") return appUnavailable();
  const progress = result.state === "ok" ? result.progress : null;
  return appJson({ user: publicUser(session.user), member: progress !== null, progress });
}
