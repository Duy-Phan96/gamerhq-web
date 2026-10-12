import type { GamerHQSession } from "./session";
import { canManageGuild } from "./guild-permissions.ts";

const DISCORD_API_BASE = "https://discord.com/api/v10";

type DiscordGuild = {
  id: string;
  name: string;
  owner?: boolean;
  permissions: string;
};

export class DiscordSessionExpiredError extends Error {
  constructor() {
    super("Discord session is no longer valid.");
    this.name = "DiscordSessionExpiredError";
  }
}

export async function listManageableDiscordGuildIds(
  session: GamerHQSession,
): Promise<string[]> {
  const response = await fetch(`${DISCORD_API_BASE}/users/@me/guilds`, {
    headers: {
      authorization: `${session.discord.tokenType} ${session.discord.accessToken}`,
    },
    cache: "no-store",
  });

  if (response.status === 401) {
    throw new DiscordSessionExpiredError();
  }
  if (!response.ok) {
    throw new Error("Discord guild lookup failed.");
  }

  const guilds = (await response.json()) as DiscordGuild[];
  return guilds.filter(canManageGuild).map((guild) => guild.id);
}
