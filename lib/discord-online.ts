/** Server-only: how many people are online on the Discord server. Discord tells it to everyone with the invite. */
import { cached } from "./public-data.ts";
import { discordInviteUrl } from "./public-site.ts";

const STALE_MS = 15 * 60_000;

export function parseOnline(body: unknown): number | null {
  const online = (body as { profile?: { online_count?: unknown } } | null)?.profile?.online_count;
  return Number.isSafeInteger(online) && (online as number) > 0 ? (online as number) : null;
}

/** null while Discord does not answer. The short timeout keeps the home page fast even then. */
export const getOnline = cached(async () => {
  const invite = discordInviteUrl(process.env.GAMERHQ_DISCORD_INVITE_URL);
  if (!invite) return null;
  const response = await fetch(`https://discord.com/api/v10/invites/${invite.split("/").at(-1)}?with_counts=true`, {
    cache: "no-store", redirect: "error", signal: AbortSignal.timeout(1_500),
  });
  if (!response.ok) throw new Error(`Discord answered ${response.status}`);
  return parseOnline(await response.json());
}, undefined, STALE_MS);
