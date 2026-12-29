import assert from "node:assert/strict";
import test from "node:test";
import { withPages } from "../lib/event-pages.ts";
import { lookBack } from "../lib/past-events.ts";
import type { PublicEvent } from "../lib/public-data.ts";

const NOW = Date.parse("2027-01-10T12:00:00Z");
const event = (title: string, startsAt: string, players = 4): PublicEvent =>
  ({ title, game: null, languages: [], startsAt, players, capacity: null, recurring: false, official: true, streamer: false });

test("a weekly event is one entry with its last date, its count and its next date", () => {
  const next = withPages([event("Chill", "2027-01-11T19:00:00Z")]);
  const past = [event("Chill", "2026-12-28T19:00:00Z", 3), event("Raid", "2027-01-02T19:00:00Z"), event("Chill", "2027-01-04T19:00:00Z", 6)];
  const [chill, raid] = lookBack(past, next, NOW);
  assert.deepEqual([chill.title, chill.startsAt, chill.players, chill.times, chill.next?.slug], ["Chill", "2027-01-04T19:00:00Z", 6, 2, next[0].slug]);
  assert.deepEqual([raid.title, raid.times, raid.next], ["Raid", 1, null]);
});

test("fewer than three past dates are not shown, and nothing that is still to come", () => {
  const two = [event("A", "2027-01-01T19:00:00Z"), event("B", "2027-01-02T19:00:00Z")];
  assert.deepEqual(lookBack(two, [], NOW), []);
  assert.deepEqual(lookBack([...two, event("C", "2027-01-12T19:00:00Z")], [], NOW), []);
});
