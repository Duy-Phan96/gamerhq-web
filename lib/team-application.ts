import { ON_HOLD, type MemberRequests } from "./member-requests.ts";

/** The team roles with their own page, in the bot's words (services/team_recruitment_board.py). */
export const TEAM: Record<string, { title: string; join: string; text: string }> = {
  COMMENTATOR_APPLICATION: { title: "Caster", join: "Join as a caster", text: "Bring events to life with live commentary. Explain the action, point out great plays and keep everyone watching." },
  EVENT_MANAGER_APPLICATION: { title: "Event manager", join: "Join as an event manager", text: "Run gaming nights, tournaments and community events. Find a day that works and bring players together." },
  MODERATOR_APPLICATION: { title: "Moderator", join: "Join as a moderator", text: "Welcome new members, answer questions, keep discussions friendly and help when there is a conflict." },
};
/** The roles we look for right now. */
export const WANTED = Object.entries(TEAM).filter(([position]) => !ON_HOLD.includes(position)).map(([position, role]) => ({ position, ...role }));
/** The name of a role in an address: /team?as=event-manager. */
export const roleName = (position: string) => position.replace("_APPLICATION", "").replaceAll("_", "-").toLowerCase();
export const TEAM_LIMIT = 250;
/** The bot's name for each position's application. */
const LABELS: Record<string, string> = {
  COMMENTATOR_APPLICATION: "Commentator Application",
  EVENT_MANAGER_APPLICATION: "Event Manager Application",
  MODERATOR_APPLICATION: "Moderator Application",
};

/** How the website names a chat with the team about a role. Other chats keep the bot's name. */
export function chatName(type: string): string {
  const position = Object.keys(LABELS).find((key) => LABELS[key] === type);
  return position ? TEAM[position].join : type;
}

/** What a member sees: the applications the team still works on, the positions still open to them, and the paused ones. */
export function teamState({ tickets, applications }: MemberRequests) {
  const known = applications.filter(({ position }) => Object.hasOwn(TEAM, position));
  const running = tickets.filter(({ type, status }) => status !== "CLOSED"
    && Object.values(LABELS).includes(type));
  const paused = WANTED.filter(({ position }) => !known.some((open) => open.position === position)
    && !running.some(({ type }) => LABELS[position] === type)).map(({ title }) => title);
  return { running, paused, positions: known.filter(({ label }) => !running.some(({ type }) => type === `${label} Application`)) };
}
