/** Shared by server and browser: which private messages of the bot a member can switch, in this order. */
export type MessageSwitch = { key: string; on: boolean };
type Topic = { key: string; label: string; hint: string };
export const GROUPS: readonly { title: string; text: string; topics: readonly Topic[] }[] = [
  {
    title: "What is new", text: "All off until you switch them on.", topics: [
      { key: "new-events", label: "New events", hint: "When a new public event opens, with a button to it." },
      { key: "giveaways", label: "Giveaways", hint: "When a giveaway starts, and how to enter it." },
      { key: "gaming-news", label: "Gaming news", hint: "News about games, at most one message a day." },
      { key: "gaming-deals", label: "Gaming deals", hint: "Advertising: discounts on games, at most one message a day." },
    ],
  },
  {
    title: "Your events", text: "On until you switch them off.", topics: [
      { key: "reminders", label: "Event reminders", hint: "Before an event you joined starts, with the time and a button to open it." },
    ],
  },
  {
    title: "Your member card", text: "What other members can do with your card in Discord.", topics: [
      { key: "say-hi", label: "Say Hi", hint: "Members can greet you once a day. You get their name and a link to their profile. On until you switch it off." },
      { key: "let-follow", label: "Let members follow me", hint: "They get a message when you join a public event. Off until you switch it on. Switching it off removes all followers." },
    ],
  },
];

/** The bot lists only what is on at the server. Null while it does not offer the switches at all. */
export function parseMessages(body: unknown): MessageSwitch[] | null {
  const found = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(found)) return null;
  return found.filter((item) => typeof item?.key === "string" && typeof item.on === "boolean").map(({ key, on }) => ({ key, on }));
}
