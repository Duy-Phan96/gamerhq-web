import type { MemberRequests } from "./member-requests";

/** The team roles with their own page, in the bot's words (services/team_recruitment_board.py). */
export const TEAM: Record<string, { title: string; text: string }> = {
  COMMENTATOR_APPLICATION: { title: "Caster", text: "Bring events to life with live commentary. Explain the action, point out great plays and keep everyone watching." },
  EVENT_MANAGER_APPLICATION: { title: "Event manager", text: "Run gaming nights, tournaments and community events. Find a day that works and bring players together." },
  MODERATOR_APPLICATION: { title: "Moderator", text: "Welcome new members, answer questions, keep discussions friendly and help when there is a conflict." },
};
export const TEAM_LIMIT = 250;

/** What a member sees: the applications the team still works on, and the positions still open to them. */
export function teamState({ tickets, applications }: MemberRequests) {
  const known = applications.filter(({ position }) => Object.hasOwn(TEAM, position));
  const running = tickets.filter(({ type, status }) => status !== "CLOSED"
    && ["Commentator", "Event Manager", "Moderator"].some((label) => type === `${label} Application`));
  return { running, positions: known.filter(({ label }) => !running.some(({ type }) => type === `${label} Application`)) };
}
