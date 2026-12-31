import assert from "node:assert/strict";
import test from "node:test";
import type { Achievement } from "../lib/member-achievements.ts";
import { chosenMonth, monthFacts, neighbours, parseMonth, unlockedIn } from "../lib/member-month.ts";

const NOW = Date.parse("2027-01-10T12:00:00Z");

test("without a month in the address it is the last whole one", () => {
  for (const value of [undefined, "", "2027-13", "2027-02", "2026-01", "december", ["2026-11"]]) assert.equal(chosenMonth(value, NOW), "2026-12", String(value));
  assert.equal(chosenMonth("2026-11", NOW), "2026-11");
  assert.equal(chosenMonth("2027-01", NOW), "2027-01");
  assert.equal(chosenMonth(undefined, Date.parse("2026-12-31T23:30:00Z")), "2026-12", "in Berlin it is already January");
});

test("the way back ends with the first month, the way on with the current one", () => {
  assert.deepEqual(neighbours("2026-12", NOW), { before: "2026-11", after: "2027-01" });
  assert.deepEqual(neighbours("2027-01", NOW), { before: "2026-12", after: null });
  assert.deepEqual(neighbours("2026-02", NOW), { before: null, after: "2026-03" });
});

test("achievements count for the month in Berlin", () => {
  const item = (name: string, unlockedAt?: string) => ({ name, unlocked: Boolean(unlockedAt), unlockedAt }) as Achievement;
  const names = unlockedIn([item("b", "2026-12-31T22:59:00Z"), item("next", "2026-12-31T23:01:00Z"), item("a", "2026-11-30T23:01:00Z"), item("locked")], "2026-12").map(({ name }) => name);
  assert.deepEqual(names, ["a", "b"]);
});

test("unknown numbers are left out, and so are zeros", () => {
  assert.equal(parseMonth({ month: "2026-11", voiceMinutes: 1, events: 1, xp: 1 }, "2026-12"), null);
  assert.deepEqual(parseMonth({ month: "2026-12", voiceMinutes: 125, events: -1 }, "2026-12"), { voiceMinutes: 125, events: null, xp: null });
  assert.deepEqual(monthFacts({ voiceMinutes: 125, events: null, xp: 4200 }, 1), [{ value: "2", label: "hours in voice" }, { value: "1", label: "new achievement" }, { value: "4,200", label: "XP" }]);
  assert.deepEqual(monthFacts({ voiceMinutes: 45, events: 1, xp: null }, 0).map(({ value, label }) => `${value} ${label}`), ["45 minutes in voice", "1 event"]);
});
