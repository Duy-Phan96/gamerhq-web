const ADMINISTRATOR = 1n << 3n;
const MANAGE_GUILD = 1n << 5n;

export type DiscordGuildPermissionSnapshot = {
  owner?: boolean;
  permissions: string;
};

export function canManageGuild(guild: DiscordGuildPermissionSnapshot) {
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
