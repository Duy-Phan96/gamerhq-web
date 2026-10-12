import type { GamerHQSession } from "./session";
import { canManageGuild } from "./guild-permissions.ts";
import {
  discordApiFetch,
  type DiscordApiRequestOptions,
} from "./discord-api.ts";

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
  options: DiscordApiRequestOptions = {},
): Promise<string[]> {
  const response = await discordApiFetch(
    `${DISCORD_API_BASE}/users/@me/guilds`,
    {
      headers: {
        authorization: `${session.discord.tokenType} ${session.discord.accessToken}`,
      },
    },
    options,
  );

  if (response.status === 401) {
    throw new DiscordSessionExpiredError();
  }
  if (!response.ok) {
    throw new Error("Discord guild lookup failed.");
  }

  const guilds = (await response.json()) as DiscordGuild[];
  return guilds.filter(canManageGuild).map((guild) => guild.id);
}
