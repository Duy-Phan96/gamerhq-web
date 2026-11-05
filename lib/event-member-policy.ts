const memberOperations = new Set(["my-events", "attendance-plan", "attendance-save", "invitations", "invite-response"]);

export function eventMemberContract(operation: string) {
  return memberOperations.has(operation) ? `event-manager.${operation}.v1` : null;
}
