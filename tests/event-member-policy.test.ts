import assert from "node:assert/strict";
import { test } from "node:test";
import { eventMemberContract } from "../lib/event-member-policy.ts";

test("member Web routes cannot dispatch organizer or generic Skill contracts", () => {
  assert.equal(eventMemberContract("attendance-save"), "event-manager.attendance-save.v1");
  assert.equal(eventMemberContract("invite-response"), "event-manager.invite-response.v1");
  for (const operation of ["update", "delete", "list", "get", "reconcile", "event-manager.update.v1", "__proto__"]) {
    assert.equal(eventMemberContract(operation), null);
  }
});
