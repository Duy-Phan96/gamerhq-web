import assert from "node:assert/strict";
import { test } from "node:test";
import { collectionDraftReviewed, collectionPreview, collectionRevisionPayload } from "../lib/collection-review.ts";
import type { ManagementCollectionSchema } from "../lib/platform-types.ts";

const schema: ManagementCollectionSchema = {
  operations: { listContract: "events.list.v1", createContract: "events.create.v1" },
  itemFields: [], itemIdPath: "id", itemIdPayloadKey: "eventId", titlePath: "name",
  revisionPath: "state.revision", expectedRevisionKey: "expectedRevision", previewRequired: true,
};

test("collection edits and deletes retain the server revision without numeric coercion", () => {
  assert.deepEqual(collectionRevisionPayload(schema, { state: { revision: 12 } }), { expectedRevision: 12 });
  assert.deepEqual(collectionRevisionPayload(schema, { state: { revision: "9007199254740993" } }),
    { expectedRevision: "9007199254740993" });
  assert.throws(() => collectionRevisionPayload(schema, {}), /Reload/);
  assert.deepEqual(collectionRevisionPayload({ ...schema, revisionPath: null, expectedRevisionKey: null }, {}), {});
});

test("changing any field invalidates the reviewed preview", () => {
  const draft = { name: "Raid", weekdays: ["0", "2", "4"] };
  const reviewed = JSON.stringify(draft);
  assert.equal(collectionDraftReviewed(true, draft, null), false);
  assert.equal(collectionDraftReviewed(true, draft, reviewed), true);
  assert.equal(collectionDraftReviewed(true, { ...draft, weekdays: ["1"] }, reviewed), false);
  assert.equal(collectionDraftReviewed(true, { ...draft, name: "Changed" }, reviewed), false);
  assert.equal(collectionDraftReviewed(false, draft, null), true);
});

test("schedule preview displays the backend instant in its declared timezone", () => {
  const preview = collectionPreview({ summary: "Every Monday at 19:00.", nextOccurrence: 1894042800,
    config: { timezone: "Europe/Berlin" }, retention: "History retained." });
  assert.equal(preview.summary, "Every Monday at 19:00.");
  assert.equal(preview.retention, "History retained.");
  assert.ok(preview.nextOccurrence?.label.endsWith("(Europe/Berlin)"));
  assert.equal(preview.nextOccurrence?.iso, new Date(1894042800000).toISOString());
  assert.equal(collectionPreview({ nextOccurrence: Infinity }).nextOccurrence, null);
  assert.equal(collectionPreview({ nextOccurrence: 1, config: { timezone: "invalid" } }).nextOccurrence, null);
});

test("event details retain distinct first and upcoming sessions from the Skill", () => {
  const first = 1894042800;
  const next = first + 86400;
  const preview = collectionPreview({ state: { firstOccurrence: first, nextOccurrence: next,
    upcomingOccurrences: [next, next + 86400], config: { timezone: "Europe/Berlin" } } });
  assert.equal(preview.firstOccurrence?.iso, new Date(first * 1000).toISOString());
  assert.equal(preview.nextOccurrence?.iso, new Date(next * 1000).toISOString());
  assert.equal(preview.upcomingOccurrences.length, 2);
  assert.ok(preview.upcomingOccurrences[0]?.label.endsWith("(Europe/Berlin)"));
  assert.equal(collectionPreview({}).firstOccurrence, null);
});
