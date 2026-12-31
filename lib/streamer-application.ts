import { STREAMER, type MemberRequests } from "./member-requests.ts";

export { STREAMER };
/** Channel and games share the bot's one field of 250 characters. */
export const LIMITS = { link: 200, channel: 100, games: 140, motivation: 250 } as const;

export const streamerFields = (channel: string, games: string, motivation: string) => ({
  position: STREAMER, motivation: motivation.trim(), contribution: `${channel.trim()}\n${games.trim()}`,
});

/** People type "twitch.tv/name"; the bot takes only complete links. */
export function channelLink(value: string): string {
  const link = value.trim();
  return /^https?:\/\//i.test(link) ? link.replace(/^http:/i, "https:") : `https://${link}`;
}

/** The member's application that the team still works on. */
export const openApplication = (requests: MemberRequests) =>
  requests.tickets.find(({ type, status }) => type === "Streamer Application" && status !== "CLOSED");
