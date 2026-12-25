import assert from "node:assert/strict";
import test from "node:test";
import { achievementGroups, achievementHref } from "../lib/achievement-list.ts";
import { showcase } from "../lib/site-content.ts";

const names = achievementGroups.flatMap(({ achievements }) => achievements.map(({ name }) => name));

test("every achievement has one place of its own in the list", () => {
  assert.equal(names.length, 26); // the bot on 2026-12-25: 49 in total, 23 of them hidden
  assert.equal(new Set(names.map(achievementHref)).size, names.length);
  assert.equal(achievementHref("GamerHQ Legend"), "/achievements#gamerhq-legend");
});

test("achievements on the home page are in the list, and an unknown one gets no link", () => {
  for (const name of showcase) assert.ok(achievementHref(name), name);
  assert.equal(achievementHref("Renamed or hidden"), undefined);
});
