import type { GamerHQSession } from "./auth/session";
import { listDiscordGuilds, listManageableDiscordGuildIds } from "./auth/discord-guilds";
import { HttpGamerHQPlatformClient } from "./gamerhq-api";
import { eventMemberContract, eventMemberPayload } from "./event-member-policy";
import {
  createHostRequestSignal,
  resolveHostApiTimeoutMs,
} from "./host-request-policy";

function requiredServerEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required server environment variable: ${name}`);
  }
  return value;
}

function platformClient(session: GamerHQSession, authorizedGuildIds: string[]) {
  const baseUrl = requiredServerEnv("GAMERHQ_HOST_API_URL").replace(/\/$/, "");
  const serviceSecret = requiredServerEnv("GAMERHQ_HOST_API_SECRET");
  const timeoutMs = resolveHostApiTimeoutMs();

  const trustedFetch: typeof fetch = (input, init) => {
    const headers = new Headers(init?.headers);
    headers.set("authorization", `Bearer ${serviceSecret}`);
    headers.set("x-gamerhq-actor-id", session.user.id);
    headers.set(
      "x-gamerhq-authorized-guild-ids",
      authorizedGuildIds.join(","),
    );

    return fetch(input, {
      ...init,
      headers,
      cache: "no-store",
      redirect: "error",
      signal: createHostRequestSignal(timeoutMs, init?.signal),
    });
  };

  return {
    authorizedGuildIds,
    client: new HttpGamerHQPlatformClient(baseUrl, trustedFetch),
  };
}

export async function createAuthorizedPlatformClient(session: GamerHQSession) {
  return platformClient(session, await listManageableDiscordGuildIds(session));
}

export async function createEventMemberClient(session: GamerHQSession, guildId: string) {
  const guilds = await listDiscordGuilds(session);
  if (!guilds.some(guild => guild.id === guildId)) return null;
  const { client } = platformClient(session, [guildId]);
  return (operation: string, payload: Record<string, unknown>) => {
    const contract = eventMemberContract(operation);
    if (!contract) {
      throw new Error("Unsupported event member operation.");
    }
    return client.callManagement(guildId, "event-manager", contract, eventMemberPayload(operation, payload));
  };
}

export async function resolveAuthorizedServer(
  session: GamerHQSession,
  guildId: string,
) {
  const context = await createAuthorizedPlatformClient(session);
  if (!context.authorizedGuildIds.includes(guildId)) {
    return { ...context, server: null };
  }

  const servers = await context.client.listServers();
  const server = servers.find((item) => item.id === guildId) ?? null;
  return { ...context, server };
}
