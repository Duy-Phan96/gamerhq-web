/** Shared by server and browser: what a signed-in member can ask the team, and their own requests. */
export type MemberRequests = {
  eventRequests: boolean;
  applications: { position: string; label: string; question: string }[];
  tickets: { type: string; subject: string; status: string; createdAt: string; url: string | null }[];
  suggestions: { title: string; status: string; createdAt: string }[];
  /** Joining as a streamer without an application. Missing: the bot is older and takes applications. */
  streamer?: { open: boolean; joined: boolean };
};
/** The positions that people without membership can see, and whether streamers can join (null: the bot is older). */
export type OpenPositions = { positions: MemberRequests["applications"]; streamer: { open: boolean } | null };
export type Field = { name: string; label: string; limit: number; rows?: number; hint?: string; optional?: boolean; choices?: string[] };
export type RequestKind = "support" | "event" | "suggestion" | "game" | "application";

export const FORMS: Record<RequestKind, { title: string; intro: string; fields: Field[] }> = {
  support: {
    title: "Get help",
    intro: "This opens a private chat with the team in Discord. Please do not include passwords or payment details.",
    fields: [
      { name: "subject", label: "Subject", limit: 100 },
      { name: "text", label: "What do you need help with?", limit: 900, rows: 6 },
    ],
  },
  event: {
    title: "Suggest an event",
    intro: "The event team plans it with you in a private chat in Discord.",
    fields: [
      { name: "title", label: "Event title", limit: 80 },
      { name: "game", label: "Game", limit: 70 },
      { name: "schedule", label: "Preferred day, time and time zone", limit: 100, hint: "For example: Friday, 8 PM, Berlin" },
      { name: "rhythm", label: "How often?", limit: 50, choices: ["Weekly", "Every two weeks", "Monthly", "One-time"] },
      { name: "description", label: "What happens at the event?", limit: 300, rows: 4 },
    ],
  },
  suggestion: {
    title: "Suggest an improvement",
    intro: "For the server, the bot or this website. The team reads every idea.",
    fields: [
      { name: "title", label: "Title", limit: 100 },
      { name: "idea", label: "Your idea", limit: 1000, rows: 5 },
      { name: "reason", label: "Why would it be useful? (optional)", limit: 1000, rows: 3, optional: true },
    ],
  },
  game: {
    title: "Suggest a game",
    intro: "Is your game missing? Tell us which one we should add.",
    fields: [{ name: "name", label: "Name of the game", limit: 100 }],
  },
  application: {
    title: "Join the team",
    intro: "The team answers in a private chat in Discord.",
    fields: [
      { name: "motivation", label: "Why would you like to join the team?", limit: 250, rows: 4 },
      { name: "contribution", label: "", limit: 250, rows: 4 },
    ],
  },
};

export const STREAMER = "STREAMER_APPLICATION";

/** Only links to a Discord chat, or a message in it, are passed on. */
export function chatLink(value: unknown): string | null {
  return typeof value === "string" && /^https:\/\/discord\.com\/channels\/\d{1,20}\/\d{1,20}(?:\/\d{1,20})?$/.test(value) ? value : null;
}

export function parseRequests(body: unknown): MemberRequests | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
  const data = body as any;
  if (typeof data?.eventRequests !== "boolean") return null;
  if (![data.applications, data.tickets, data.suggestions].every(Array.isArray)) return null;
  const complete = (names: string[]) => (item: Record<string, unknown> | null) => names.every((name) => typeof item?.[name] === "string");
  const { streamer } = data;
  const joining = typeof streamer?.open === "boolean" && typeof streamer.joined === "boolean";
  return {
    eventRequests: data.eventRequests,
    applications: data.applications.filter(complete(["position", "label", "question"]))
      .filter(({ position }: { position: string }) => !joining || position !== STREAMER)
      .map(({ position, label, question }: MemberRequests["applications"][number]) => ({ position, label, question })),
    tickets: data.tickets.filter(complete(["type", "subject", "status", "createdAt"]))
      .map(({ type, subject, status, createdAt, url }: MemberRequests["tickets"][number]) => ({ type, subject, status, createdAt, url: chatLink(url) })),
    suggestions: data.suggestions.filter(complete(["title", "status", "createdAt"]))
      .map(({ title, status, createdAt }: MemberRequests["suggestions"][number]) => ({ title, status, createdAt })),
    ...(joining && { streamer: { open: streamer.open, joined: streamer.joined } }),
  };
}

/** The open positions, for people without a sign-in. */
export function parseOpenPositions(body: unknown): OpenPositions | null {
  const { applications, streamer } = (body ?? {}) as { applications?: unknown; streamer?: { open?: unknown } };
  const requests = parseRequests({ eventRequests: false, applications, tickets: [], suggestions: [], streamer: { open: streamer?.open, joined: false } });
  return requests && { positions: requests.applications, streamer: requests.streamer ? { open: requests.streamer.open } : null };
}

const STATUS: Record<string, string> = {
  OPEN: "Open", IN_PROGRESS: "In progress", WAITING_FOR_USER: "Waiting for you", CLOSED: "Closed",
  NEW: "New", REVIEWING: "In review", ACCEPTED: "Accepted", DECLINED: "Declined", IMPLEMENTED: "Done",
};
export const statusText = (status: string) => STATUS[status] ?? "Open";
