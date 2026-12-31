import assert from "node:assert/strict";
import test from "node:test";
import { boxCode, boxHeaders, boxPage } from "../lib/event-box.ts";
import type { PublicEvent } from "../lib/public-data.ts";

const event = (title: string, day: number, more: Partial<PublicEvent> = {}): PublicEvent => ({
  title, game: "Valheim", languages: [], startsAt: `2027-01-0${day}T19:00:00Z`, players: 3, capacity: 10, recurring: false, official: false, streamer: false, ...more,
});

test("the box shows the next three events, a repeated one once", () => {
  const page = boxPage([event("D", 8), event("A", 4), event("A", 5), event("B", 6), event("C", 7)], "dark");
  assert.deepEqual([...page.matchAll(/<b>(.*?)<\/b>/g)].map(([, title]) => title), ["A", "B", "C"]);
  assert.match(page, /href="\/calendar\/a-2027-01-04"/);
  assert.match(page, /20:00<\/time>/);
  assert.match(page, /3 of 10 players/);
});

test("text from an event never becomes code", () => {
  const page = boxPage([event('<img src=x onerror="a">', 4, { game: "<script>1</script>" })], "light");
  assert.ok(!page.includes("<img src=x") && !page.includes("<script>1"));
});

test("without events or without the bot the box still leads to Discord", () => {
  for (const events of [[], null]) {
    const page = boxPage(events, "dark");
    assert.ok(page.includes('href="/join"') && !page.includes("<ul>") && !page.includes("<script>"));
  }
  assert.match(boxPage(null, "dark"), /taking a break/);
});

test("the box may be embedded over https and can do nothing else", () => {
  const headers = new Map(boxHeaders("production").map(({ key, value }) => [key, value]));
  assert.ok(!headers.has("X-Frame-Options"));
  assert.ok(headers.has("Strict-Transport-Security") && headers.has("X-Content-Type-Options"));
  const policy = headers.get("Content-Security-Policy")!;
  assert.match(policy, /default-src 'none'.*script-src 'sha256-[^']+'; .*frame-ancestors 'self' https:$/);
});

test("the code to copy keeps the visitor's page private", () => {
  assert.match(boxCode("light"), /embed\?theme=light".*referrerpolicy="no-referrer"/);
  assert.ok(!boxCode("dark").includes("theme"));
});
