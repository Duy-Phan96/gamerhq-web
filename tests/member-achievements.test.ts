import assert from "node:assert/strict";
import test from "node:test";
import { pictureOf } from "../lib/achievement-pictures.ts";
import { closestFirst, lastUnlocked, nearlyDone, parseCollection, stepsOf } from "../lib/member-achievements.ts";
import { publicSiteDecision } from "../lib/public-site.ts";

const item = (name: string, more = {}) => ({ name, description: "", category: "Voice", unlocked: false, secret: false, times: 0, progress: null, ...more });

test("the collection is checked before use", () => {
  const body = { total: 3, earned: 1, hidden: 0, achievements: [item("A", { times: 2, unlocked: true }), item("B", { progress: { current: 1, target: 0 } }), null, { name: 1 }] };
  assert.deepEqual(parseCollection(body)?.achievements.map(({ name, times, progress }) => [name, times, progress]), [["A", 2, null], ["B", 0, null]]);
  assert.equal(parseCollection({ ...body, earned: "1" }), null);
  assert.equal(parseCollection(null), null);
});

test("only a real date counts as the day of unlocking", () => {
  const dates = ["2026-12-23T20:00:00Z", "soon", null].map((unlockedAt) => item("A", { unlocked: true, unlockedAt }));
  assert.deepEqual(parseCollection({ total: 3, earned: 3, hidden: 0, achievements: dates })?.achievements.map((one) => one.unlockedAt), ["2026-12-23T20:00:00Z", undefined, undefined]);
});

test("the last unlocked and the nearly finished achievements are picked", () => {
  const day = (name: string, unlockedAt?: string) => item(name, { unlocked: true, unlockedAt });
  assert.deepEqual(lastUnlocked([day("Old", "2026-01-01T00:00:00Z"), day("No date"), item("Locked"), day("New", "2026-12-01T00:00:00Z")], 2).map(({ name }) => name), ["New", "Old"]);
  const near = [item("Untouched", { progress: { current: 0, target: 5 } }), item("Near", { progress: { current: 4, target: 5 } }), item("Started", { progress: { current: 1, target: 5 } }), item("Uncounted")];
  assert.deepEqual(nearlyDone(near, 3).map(({ name }) => name), ["Near", "Started"]);
});

test("the closest achievement comes first, unlocked ones last", () => {
  const items = [item("Done", { unlocked: true }), item("Far", { progress: { current: 1, target: 9 } }), item("Near", { progress: { current: 8, target: 9 } }), item("Open")];
  assert.deepEqual(closestFirst(items).map(({ name }) => name), ["Near", "Far", "Open", "Done"]);
});

test("every locked achievement has steps, voice time in hours", () => {
  assert.deepEqual(stepsOf(item("One step")), { current: 0, target: 1, unit: "" });
  assert.deepEqual(stepsOf(item("Count", { progress: { current: 3, target: 10 } })), { current: 3, target: 10, unit: "" });
  const voice = { description: "Spend 500 active hours in voice with other members.", progress: { current: 659, target: 30_000 } };
  assert.deepEqual(stepsOf(item("Voice", voice)), { current: 10, target: 500, unit: " hours" });
  assert.deepEqual(stepsOf(item("Changed goal", { ...voice, progress: { current: 60, target: 600 } })), { current: 60, target: 600, unit: "" });
});

test("an unknown achievement gets the picture of its category", () => {
  assert.equal(pictureOf("Hello? Anyone?", "Voice"), "hello-anyone");
  assert.equal(pictureOf("GamerHQ Legend"), "gamerhq-legend");
  assert.equal(pictureOf("Renamed by the owner", "Events"), "event-regular");
  assert.equal(pictureOf("Renamed by the owner", "constructor"), "trophy");
});

test("the new pages need the member features", () => {
  for (const path of ["/me/progress", "/me/games", "/me/games/12"]) {
    assert.equal(publicSiteDecision("GET", path, true), "not-found");
    assert.equal(publicSiteDecision("GET", path, true, true), "allow");
    assert.equal(publicSiteDecision("POST", path, true, true), "method-not-allowed");
  }
  assert.equal(publicSiteDecision("GET", "/me/games/x", true, true), "not-found");
});

test("an achievement is secret only when the bot says so", () => {
  const read = (kind?: unknown) => parseCollection({ total: 1, earned: 1, hidden: 0, achievements: [item("A", { unlocked: true, kind })] })?.achievements[0].secret;
  assert.deepEqual([read("hidden"), read("standard"), read()], [true, false, false]);
});
