import links from "./join-links.json" with { type: "json" };
import { discordInviteUrl } from "./public-site.ts";

const INVITES = new Map<string, string | null>(Object.entries(links));

/** The own invite of a channel (/join/tiktok), or null when there is none and the normal invite applies. */
export function channelInvite(channel: string | string[] | undefined, invites: ReadonlyMap<string, string | null> = INVITES): string | null {
  const invite = typeof channel === "string" ? invites.get(channel.toLowerCase()) : null;
  return invite ? discordInviteUrl(invite) : null;
}
