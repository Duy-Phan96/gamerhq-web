import assert from "node:assert/strict";
import test from "node:test";
import { eventFile, googleCalendarLink, isSeries } from "../lib/event-file.ts";
import { withPages } from "../lib/event-pages.ts";
import { parseEvents } from "../lib/public-data.ts";

const NOW = Date.parse("2027-01-04T12:00:00Z");
const MONDAYS = { weekdays: [0], timezone: "Europe/Berlin", lastDate: "2027-03-29" };
const event = (more: object = {}) => withPages(parseEvents({ available: true, events: [{ title: "Raid", startsAt: "2027-01-04T18:00:00Z", minutes: 120, ...more }] })!)[0];
const lines = (more?: object) => eventFile(event(more), NOW)!.replaceAll("\r\n ", "").split("\r\n");

test("a single event is one date in UTC", () => {
  const file = lines();
  assert.ok(file.includes("DTSTART:20270104T180000Z") && file.includes("DTEND:20270104T200000Z"));
  assert.ok(file.includes("UID:raid-2027-01-04@gamerhq.app") && file.includes("DTSTAMP:20270104T120000Z"));
  assert.ok(!file.some((line) => /^RRULE|TZID/.test(line)));
});

test("a weekly event keeps its time in Berlin and ends after its last date", () => {
  const file = lines({ repeat: MONDAYS });
  assert.ok(file.includes("DTSTART;TZID=Europe/Berlin:20270104T190000") && file.includes("DTEND;TZID=Europe/Berlin:20270104T210000"));
  // 29 March is already summer time, two hours ahead of UTC.
  assert.ok(file.includes("RRULE:FREQ=WEEKLY;BYDAY=MO;UNTIL=20270329T215959Z"));
  assert.ok(lines({ repeat: { ...MONDAYS, weekdays: [2, 6], lastDate: "2027-01-31" } }).includes("RRULE:FREQ=WEEKLY;BYDAY=WE,SU;UNTIL=20270131T225959Z"));
  assert.ok(lines({ repeat: { ...MONDAYS, lastDate: null } }).includes("RRULE:FREQ=WEEKLY;BYDAY=MO"));
  assert.ok(file.includes("BEGIN:VTIMEZONE"));
});

test("a series that is not understood is only its next session", () => {
  for (const repeat of [{ ...MONDAYS, timezone: "America/New_York" }, { ...MONDAYS, weekdays: [7] }, { ...MONDAYS, weekdays: [] }, { ...MONDAYS, lastDate: "soon" }, "weekly", null]) {
    assert.equal(isSeries(event({ repeat })), false);
    assert.ok(lines({ repeat }).includes("DTSTART:20270104T180000Z"));
  }
});

test("Google gets the same dates", () => {
  const single = new URL(googleCalendarLink(event())!).searchParams;
  assert.equal(single.get("dates"), "20270104T180000Z/20270104T200000Z");
  const series = new URL(googleCalendarLink(event({ repeat: MONDAYS }))!).searchParams;
  assert.deepEqual([series.get("dates"), series.get("ctz"), series.get("recur")], ["20270104T190000/20270104T210000", "Europe/Berlin", "RRULE:FREQ=WEEKLY;BYDAY=MO;UNTIL=20270329T215959Z"]);
});

test("a title cannot add lines of its own, and long lines are folded between letters", () => {
  const title = `Raid, fun; more\\\r\nATTENDEE:x ${"🎮ä".repeat(40)}`;
  const file = eventFile(event({ title }), NOW)!;
  assert.ok(file.split("\r\n").every((line) => Buffer.byteLength(line) <= 75));
  assert.ok(!file.split("\r\n").some((line) => line.startsWith("ATTENDEE")));
  assert.ok(file.replaceAll("\r\n ", "").includes(`SUMMARY:Raid\\, fun\\; more\\\\\\nATTENDEE:x ${"🎮ä".repeat(40)}`));
});

test("without a length there is nothing to add", () => {
  assert.equal(eventFile(event({ minutes: undefined }), NOW), null);
  assert.equal(googleCalendarLink(event({ minutes: 0 })), null);
});
