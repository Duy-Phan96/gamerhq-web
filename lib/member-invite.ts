/** A member's own invite link. Numbers only: the bot never says who joined. `url` is null until the member creates the link. */
export type Invite = { url: string | null; joined: number; stayed: number; open: number };

const INVITE = /^https:\/\/discord\.gg\/[\w-]+$/;
const isCount = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0;

/** Null while the bot does not offer the links. */
export function parseInvite(body: unknown): Invite | null {
  const { available, url, joined, stayed, open } = (body ?? {}) as Record<string, unknown>;
  if (available !== true || !isCount(joined) || !isCount(stayed) || !isCount(open)) return null;
  if (url !== null && !(typeof url === "string" && INVITE.test(url))) return null;
  return { url, joined, stayed, open };
}
