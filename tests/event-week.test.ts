import assert from "node:assert/strict";
import test from "node:test";
import { weekOf, weekRows } from "../lib/event-week.ts";

const event = (startsAt: string, title = "Raid") => ({ startsAt, title, game: null });
const days = (now: string, ...starts: string[]) => weekOf(starts.map((at) => event(at)), Date.parse(now)).events.map(({ startsAt }) => startsAt);

test("the week goes from Monday to Sunday in Berlin", () => {
  const week = weekOf([], Date.parse("2026-12-30T20:00:00Z"));
  assert.deepEqual([week.monday, week.label], ["2026-12-28", "28 December to 3 January"]);
  // Sunday 23:30 in Berlin still belongs to the week, Monday 00:30 does not, although both are Sunday in UTC.
  assert.deepEqual(days("2026-12-30T20:00:00Z", "2027-01-03T23:30:00Z", "2027-01-03T22:30:00Z", "2026-12-30T18:00:00Z"), ["2026-12-30T18:00:00Z", "2027-01-03T22:30:00Z"]);
});

test("Sunday belongs to the week that ends, Monday begins the next", () => {
  assert.equal(weekOf([], Date.parse("2027-01-03T22:59:00Z")).monday, "2026-12-28");
  assert.equal(weekOf([], Date.parse("2027-01-03T23:01:00Z")).monday, "2027-01-04");
});

test("the change to summer time does not move a week", () => {
  const week = weekOf([event("2027-03-28T21:30:00Z"), event("2027-03-28T22:30:00Z")], Date.parse("2027-03-28T10:00:00Z"));
  assert.deepEqual([week.monday, week.label, week.events.length], ["2027-03-22", "22 March to 28 March", 1]);
});

test("the picture lists six events, or five and the number of the rest", () => {
  const events = (count: number) => Array.from({ length: count }, () => event("2027-01-01T19:00:00Z"));
  assert.deepEqual(weekRows(events(1)).rows, [{ day: "Fri 1 Jan", time: "20:00", title: "Raid", game: null }]);
  assert.deepEqual([6, 7, 9].map((count) => { const { rows, more } = weekRows(events(count)); return [rows.length, more]; }), [[6, 0], [5, 2], [5, 4]]);
});
