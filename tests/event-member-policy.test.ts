import assert from "node:assert/strict";
import { test } from "node:test";
import { eventMemberContract, eventMemberPayload } from "../lib/event-member-policy.ts";

test("member Web routes cannot dispatch organizer or generic Skill contracts", () => {
  assert.equal(eventMemberContract("attendance-save"), "event-manager.attendance-save.v1");
  assert.equal(eventMemberContract("invite-response"), "event-manager.invite-response.v1");
  for (const operation of ["update", "delete", "list", "get", "reconcile", "event-manager.update.v1", "__proto__"]) {
    assert.equal(eventMemberContract(operation), null);
  }
});

test("member Web requests forward only contract fields and discard forged authority", () => {
  const forged = { eventId: "raid", days: 14, revision: 2, accept: true, actorId: "60", manager: true };
  assert.deepEqual(eventMemberPayload("attendance-plan", forged), { eventId: "raid", days: 14 });
  assert.deepEqual(eventMemberPayload("invite-response", forged), { eventId: "raid", revision: 2, accept: true });
  assert.deepEqual(eventMemberPayload("invitations", forged), {});
});
