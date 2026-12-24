import type { MemberRequests } from "./member-requests";

export const STREAMER = "STREAMER_APPLICATION";
/** Channel and games share the bot's one field of 250 characters. */
export const LIMITS = { channel: 100, games: 140, motivation: 250 } as const;

export const streamerFields = (channel: string, games: string, motivation: string) => ({
  position: STREAMER, motivation: motivation.trim(), contribution: `${channel.trim()}\n${games.trim()}`,
});

/** The member's application that the team still works on. */
export const openApplication = (requests: MemberRequests) =>
  requests.tickets.find(({ type, status }) => type === "Streamer Application" && status !== "CLOSED");
