const memberOperations = new Set(["my-events", "attendance-plan", "attendance-save", "invitations", "invite-response"]);

export function eventMemberContract(operation: string) {
  return memberOperations.has(operation) ? `event-manager.${operation}.v1` : null;
}

export function eventMemberPayload(operation: string, payload: Record<string, unknown>) {
  if (operation === "attendance-plan") return { eventId: payload.eventId, days: payload.days };
  if (operation === "attendance-save") return { eventId: payload.eventId, revision: payload.revision, changes: payload.changes };
  if (operation === "invite-response") return { eventId: payload.eventId, revision: payload.revision, accept: payload.accept };
  return {};
}
