import assert from "node:assert/strict";
import test from "node:test";
import { findEvent, withPages } from "../lib/event-pages.ts";
import type { PublicEvent } from "../lib/public-data.ts";

const event = (title: string, startsAt: string): PublicEvent =>
  ({ title, startsAt, game: null, languages: [], players: 1, capacity: 8, recurring: false, official: false, streamer: false });
const NOW = Date.parse("2027-01-04T12:00:00Z");
const slugs = (...events: PublicEvent[]) => withPages(events).map(({ slug }) => slug);

test("title and day in Berlin are the address of an event", () => {
  assert.deepEqual(slugs(event("Monday Chill Lounge", "2027-01-04T18:00:00Z")), ["monday-chill-lounge-2027-01-04"]);
  assert.deepEqual(slugs(event("🎮 Späte Runde!", "2027-01-04T23:30:00Z")), ["spate-runde-2027-01-05"]);
  assert.deepEqual(slugs(event("🎮🎮", "2027-07-04T22:30:00Z")), ["event-2027-07-05"]);
});

test("two events with the same title on one day have two addresses", () => {
  const pages = slugs(event("Raid", "2027-01-08T20:00:00Z"), event("Raid", "2027-01-08T17:00:00Z"));
  assert.deepEqual(pages, ["raid-2027-01-08", "raid-2027-01-08-2"]);
});

test("a new time on the same day keeps the link", () => {
  const found = findEvent([event("Raid", "2027-01-08T21:00:00Z")], "raid-2027-01-08", NOW);
  assert.equal(found?.event?.startsAt, "2027-01-08T21:00:00Z");
});

test("an old link leads to the next session with the same title", () => {
  const events = [event("Raid", "2027-01-15T20:00:00Z"), event("Raid", "2027-01-08T20:00:00Z"), event("Raid Prep", "2027-01-05T20:00:00Z")];
  const found = findEvent(events, "raid-2027-01-01", NOW);
  assert.deepEqual(found && !found.event && [found.past, found.next?.slug], [true, "raid-2027-01-08"]);
});

test("an event that is not public looks like any other unknown date", () => {
  assert.deepEqual(findEvent([], "secret-raid-2027-01-08", NOW), { event: null, past: false, next: null });
  assert.deepEqual(findEvent([], "never-existed-2027-01-08", NOW), { event: null, past: false, next: null });
});

test("anything else is no address of an event", () => {
  for (const slug of ["raid", "2027-01-08", "raid-2027-13-45", "Raid-2027-01-08", "raid-2027-01-08-x"]) assert.equal(findEvent([], slug, NOW), null, slug);
});
