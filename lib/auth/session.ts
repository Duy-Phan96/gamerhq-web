import { cookies } from "next/headers";
import { getDiscordOAuthConfig } from "./config";
import { unsealJson } from "./crypto";

export const SESSION_COOKIE = "gamerhq_session";
export const OAUTH_COOKIE = "gamerhq_oauth";

export type DiscordUser = {
  id: string;
  username: string;
  globalName: string | null;
  avatar: string | null;
};

export type GamerHQSession = {
  user: DiscordUser;
  discord: {
    accessToken: string;
    refreshToken: string | null;
    tokenType: string;
    scope: string;
    expiresAt: number;
  };
};

export async function getSession(): Promise<GamerHQSession | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  if (!raw) {
    return null;
  }

  const { sessionSecret } = getDiscordOAuthConfig();
  const session = unsealJson<GamerHQSession>(raw, sessionSecret);
  if (!session?.user?.id || !session.discord?.accessToken) {
    return null;
  }

  return session;
}
