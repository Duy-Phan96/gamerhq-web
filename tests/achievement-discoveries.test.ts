import assert from "node:assert/strict";
import test from "node:test";
import { parseDiscoveries } from "../lib/achievement-discoveries.ts";
import { parseCollection } from "../lib/member-achievements.ts";
import { isSection } from "../lib/member-profile.ts";
import { publicSiteDecision } from "../lib/public-site.ts";

const found = { name: "Lone Wolf", xp: 25, members: 2, finders: [{ name: null, date: "2026-12-26" }, { name: "Example", date: "2026-12-28" }] };
const list = { total: 60, hidden: 24, discovered: 1, discoveries: [found] };

test("the list of hidden achievements is checked before use", () => {
  assert.deepEqual(parseDiscoveries({ ...list, discoveries: [{ ...found, emoji: "🐺", description: "How to get it" }] }), list);
  assert.deepEqual(parseDiscoveries({ ...list, discoveries: [null, { ...found, finders: [] }, { ...found, members: "2" }, found] }), list);
  for (const body of [null, {}, { ...list, hidden: -1 }, { ...list, discoveries: null }]) assert.equal(parseDiscoveries(body), null);
});

test("a finder without a name stays anonymous, one without a day is left out", () => {
  const finders = [{ name: 7, date: "2026-12-26" }, { name: "Nova", date: "yesterday" }, null];
  assert.deepEqual(parseDiscoveries({ ...list, discoveries: [{ ...found, finders }] })?.discoveries[0].finders, [{ name: null, date: "2026-12-26" }]);
});

test("the own name can only be switched by a signed-in member", () => {
  const collection = { total: 1, earned: 0, hidden: 1, achievements: [] };
  assert.equal(parseCollection({ ...collection, nameVisible: false })?.nameVisible, false);
  assert.equal(parseCollection(collection)?.nameVisible, undefined);
  assert.ok(isSection("achievement-name"));
  assert.equal(publicSiteDecision("PUT", "/api/me/achievement-name", true, true), "allow");
  assert.equal(publicSiteDecision("PUT", "/api/me/achievement-name", true, false), "not-found");
});
