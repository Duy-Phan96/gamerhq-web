import type { GamerHQSession } from "./session";

const DISCORD_API_BASE = "https://discord.com/api/v10";
const ADMINISTRATOR = 1n << 3n;
const MANAGE_GUILD = 1n << 5n;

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

function canManageGuild(guild: DiscordGuild) {
  if (guild.owner) {
    return true;
  }

  try {
    const permissions = BigInt(guild.permissions);
    return (
      (permissions & ADMINISTRATOR) === ADMINISTRATOR ||
      (permissions & MANAGE_GUILD) === MANAGE_GUILD
    );
  } catch {
    return false;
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
