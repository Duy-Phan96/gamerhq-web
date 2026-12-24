import assert from "node:assert/strict";
import test from "node:test";
import { closestFirst, parseCollection } from "../lib/member-achievements.ts";
import { publicSiteDecision } from "../lib/public-site.ts";

const item = (name: string, more = {}) => ({ name, description: "", category: "Voice", unlocked: false, times: 0, progress: null, ...more });

test("the collection is checked before use", () => {
  const body = { total: 3, earned: 1, hidden: 0, achievements: [item("A", { times: 2, unlocked: true }), item("B", { progress: { current: 1, target: 0 } }), null, { name: 1 }] };
  assert.deepEqual(parseCollection(body)?.achievements.map(({ name, times, progress }) => [name, times, progress]), [["A", 2, null], ["B", 0, null]]);
  assert.equal(parseCollection({ ...body, earned: "1" }), null);
  assert.equal(parseCollection(null), null);
});

test("the closest achievement comes first, unlocked ones last", () => {
  const items = [item("Done", { unlocked: true }), item("Far", { progress: { current: 1, target: 9 } }), item("Near", { progress: { current: 8, target: 9 } }), item("Open")];
  assert.deepEqual(closestFirst(items).map(({ name }) => name), ["Near", "Far", "Open", "Done"]);
});

test("the new pages need the member features", () => {
  for (const path of ["/me/progress", "/me/games", "/me/games/12"]) {
    assert.equal(publicSiteDecision("GET", path, true), "not-found");
    assert.equal(publicSiteDecision("GET", path, true, true), "allow");
    assert.equal(publicSiteDecision("POST", path, true, true), "method-not-allowed");
  }
  assert.equal(publicSiteDecision("GET", "/me/games/x", true, true), "not-found");
});
