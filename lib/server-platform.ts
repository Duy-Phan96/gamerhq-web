import { HttpGamerHQPlatformClient } from "./gamerhq-api";
import type { GamerHQSession } from "./auth/session";
import { listManageableDiscordGuildIds } from "./auth/discord-guilds";

function requiredServerEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required server environment variable: ${name}`);
  }
  return value;
}

export async function createAuthorizedPlatformClient(session: GamerHQSession) {
  const authorizedGuildIds = await listManageableDiscordGuildIds(session);
  const baseUrl = requiredServerEnv("GAMERHQ_HOST_API_URL").replace(/\/$/, "");
  const serviceSecret = requiredServerEnv("GAMERHQ_HOST_API_SECRET");

  const trustedFetch: typeof fetch = (input, init) => {
    const headers = new Headers(init?.headers);
    headers.set("authorization", `Bearer ${serviceSecret}`);
    headers.set(
      "x-gamerhq-authorized-guild-ids",
      authorizedGuildIds.join(","),
    );

    return fetch(input, {
      ...init,
      headers,
      cache: "no-store",
    });
  };

  return {
    authorizedGuildIds,
    client: new HttpGamerHQPlatformClient(baseUrl, trustedFetch),
  };
}
