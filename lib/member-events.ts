import { chatLink } from "./member-requests.ts";

/** Shared by server and browser: the events a signed-in member can see. */
export type MemberSession = {
  event: string;
  start: number;
  startsAt: string;
  title: string;
  game: string | null;
  languages: string[];
  /** Names of the hosts, and of the players who show their member card. Empty while the bot does not return them. */
  hosts: string[];
  playerNames: string[];
  description: string;
  /** The event card in Discord. null for older bots and events without a card. */
  url: string | null;
  players: number;
  capacity: number;
  recurring: boolean;
  official: boolean;
  streamer: boolean;
  public: boolean;
  paused: boolean;
  host: boolean;
  member: boolean;
  joined: boolean;
  needsApplication: boolean;
};
export type Invitation = { event: string; revision: number; title: string; needsApplication: boolean };
export type MemberEvents = { available: boolean; reminders: boolean; sessions: MemberSession[]; invitations: Invitation[] };

const FLAGS = ["recurring", "official", "streamer", "public", "paused", "host", "member", "joined", "needsApplication"] as const;

const texts = (value: unknown): string[] => Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
function parseSession(item: any): MemberSession | null {
  if (typeof item?.event !== "string" || typeof item.title !== "string" || Number.isNaN(Date.parse(item.startsAt))) return null;
  if (![item.start, item.players, item.capacity].every(Number.isSafeInteger)) return null;
  if (!FLAGS.every((flag) => typeof item[flag] === "boolean")) return null;
  const { event, start, startsAt, title, players, capacity } = item;
  return {
    event, start, startsAt, title, players, capacity,
    game: typeof item.game === "string" ? item.game : null,
    languages: texts(item.languages),
    hosts: texts(item.hosts),
    playerNames: texts(item.playerNames),
    description: typeof item.description === "string" ? item.description : "",
    url: chatLink(item.url),
    ...(Object.fromEntries(FLAGS.map((flag) => [flag, item[flag]])) as Record<(typeof FLAGS)[number], boolean>),
  };
}

export function parseEvents(body: unknown): MemberEvents | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
  const data = body as any;
  if (typeof data?.available !== "boolean" || typeof data.reminders !== "boolean") return null;
  if (!Array.isArray(data.sessions) || !Array.isArray(data.invitations)) return null;
  return {
    available: data.available,
    reminders: data.reminders,
    sessions: data.sessions.map(parseSession).filter((item: MemberSession | null) => item !== null),
    invitations: data.invitations
      .filter((item: Invitation) => typeof item?.event === "string" && Number.isSafeInteger(item.revision) && typeof item.title === "string")
      .map(({ event, revision, title, needsApplication }: Invitation) => ({ event, revision, title, needsApplication: needsApplication === true })),
  };
}

/** What the member can do with a session here. The bot decides again when they do it. */
export function choicesFor(session: MemberSession): { join: boolean; leave: boolean; quit: boolean; note: string | null } {
  const { joined, recurring, host, member } = session;
  const note = session.paused ? "Paused by the host"
    : joined ? null
      : session.needsApplication ? "Apply in Discord"
        : session.players >= session.capacity ? "Full" : null;
  return {
    join: !joined && note === null,
    leave: joined && (recurring || !host),
    quit: recurring && member && !host,
    note: host ? "You host this event. Manage it in Discord." : note,
  };
}
