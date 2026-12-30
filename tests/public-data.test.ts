import assert from "node:assert/strict";
import test from "node:test";
import { groupByDay, onePerTitle, timeOf } from "../lib/event-days.ts";
import { apiLoader, cached, getEvents, getGames, parseEvents, parseGames, parseLeaderboard, parseStreamers, streamPlatform } from "../lib/public-data.ts";

const event = (startsAt: string, title = "Night") => ({
  title, game: null, languages: ["en"], startsAt, players: 2, capacity: 8, recurring: false, official: true, streamer: false,
});

test("without a configured API the calendar is unavailable and the library is built in", async () => {
  delete process.env.GAMERHQ_PUBLIC_API_URL;
  assert.equal(await getEvents(), null);
  assert.ok((await getGames()).length > 200);
  assert.equal(apiLoader({ url: "http://bot:8081" }), null);
});

test("an unavailable calendar differs from an empty one", () => {
  assert.equal(parseEvents({ available: false, events: [] }), null);
  assert.deepEqual(parseEvents({ available: true, events: [] }), []);
  assert.equal(parseEvents("nonsense"), null);
});

test("only known, valid fields are used", () => {
  const parsed = parseEvents({ available: true, events: [{ ...event("2027-01-08T19:00:00Z"), host: "x" }, { title: 1 }, null] });
  assert.deepEqual(parsed, [event("2027-01-08T19:00:00Z")]);
  assert.deepEqual(parseGames({ games: [{ name: "Rust", tags: ["Survival", 3] }, {}] }), [{ name: "Rust", tags: ["Survival"] }]);
  assert.equal(parseGames({ games: [] }), null);
});

test("the leaderboard keeps only valid entries and expires early", async () => {
  const entry = { name: "Example", rank: "Gold III", level: 13, totalXp: 9200 };
  assert.deepEqual(parseLeaderboard({ entries: [{ ...entry, id: "1" }, { name: "x" }, null] }), [entry]);
  assert.deepEqual(parseLeaderboard({ entries: [] }), []);
  assert.equal(parseLeaderboard({}), null);
  let now = 0;
  let down = false;
  const read = cached(async () => { if (down) throw new Error("down"); return "good"; }, () => now, 300_000);
  assert.equal(await read(), "good");
  down = true;
  now = 299_000;
  assert.equal(await read(), "good");
  now = 300_000;
  assert.equal(await read(), null);
});

test("streamer cards link only to known stream platforms", () => {
  const card = { name: "Example", link: "https://www.twitch.tv/example", games: "Rust", when: "Wed", about: "Hi" };
  assert.deepEqual(parseStreamers({ streamers: [{ ...card, id: "1" }, { ...card, about: 1 }, null] }), [{ ...card, platform: "Twitch", languages: [] }]);
  assert.deepEqual(parseStreamers({ streamers: [{ ...card, languages: ["de", 1] }] })?.[0].languages, ["de"]);
  assert.deepEqual(parseStreamers({ streamers: [{ ...card, link: "https://twitch.tv.example.com/x" }] }), []);
  assert.equal(parseStreamers({}), null);
  assert.equal(streamPlatform("https://youtu.be/x"), "YouTube");
  for (const link of ["javascript:alert(1)", "http://twitch.tv/x", "https://a@twitch.tv/x", "https://twitch.tv:8443/x", "https://nottwitch.tv", 7]) {
    assert.equal(streamPlatform(link), null);
  }
});

test("other channels of a streamer lead only to known networks, planned streams need a time", () => {
  const card = { name: "Example", link: "https://www.twitch.tv/example", games: "Rust", when: "Wed", about: "Hi" };
  const [parsed] = parseStreamers({ streamers: [{ ...card,
    links: [{ url: card.link }, { platform: "x", name: "Free money", url: "https://x.com/example" }, { url: "https://evil.example/x" }, { url: "javascript:alert(1)" }, null],
    nextStreams: [{ startsAt: "2027-01-08T19:00:00Z", endsAt: null, title: null }, { startsAt: "soon", title: "x" }, null],
  }] })!;
  assert.deepEqual(parsed.channels, [{ name: "X", link: "https://x.com/example" }]);
  assert.deepEqual(parsed.nextStreams, [{ title: null, startsAt: "2027-01-08T19:00:00Z" }]);
});

test("a failed refresh keeps the last good answer for an hour", async () => {
  let now = 0;
  let calls = 0;
  const read = cached(async () => {
    calls += 1;
    if (calls > 1) throw new Error("down");
    return "good";
  }, () => now);
  assert.deepEqual(await Promise.all([read(), read()]), ["good", "good"]);
  assert.equal(calls, 1);
  now = 61_000;
  assert.equal(await read(), "good");
  now = 62_000;
  await read();
  assert.equal(calls, 2, "a failure is not retried on every request");
  now = 3_700_000;
  assert.equal(await read(), null);
});

test("a visitor does not wait for a refresh, except where a withdrawal counts", async () => {
  let now = 0;
  let answer = Promise.resolve("first");
  const events = cached(() => answer, () => now);
  const consent = cached(() => answer, () => now, 300_000);
  const news = cached(() => answer, () => now, 300_000, 300_000);
  assert.deepEqual([await events(), await consent(), await news()], ["first", "first", "first"]);
  let finish: (value: string) => void = () => {};
  answer = new Promise((resolve) => { finish = resolve; });
  now = 61_000;
  assert.deepEqual([await events(), await news()], ["first", "first"], "shown at once");
  const waiting = consent();
  finish("second");
  assert.equal(await waiting, "second");
  assert.equal(await events(), "second", "the next visitor gets the new answer");
  answer = Promise.resolve("third");
  now += 600_000;
  assert.equal(await events(), "third", "an old answer is not shown");
});

test("events are grouped by the visitor's own day", () => {
  const late = event("2027-01-08T23:30:00Z");
  const now = Date.parse("2027-01-08T12:00:00Z");
  assert.equal(groupByDay([late], "Europe/Berlin", now)[0].label, "Saturday 9 January");
  assert.match(groupByDay([late], "America/New_York", now)[0].label, /^Today, Friday/);
  assert.equal(timeOf(late, "Europe/Berlin"), "00:30");
  assert.deepEqual(groupByDay([late, event("2027-01-08T10:00:00Z", "Early")], "UTC", now)[0].events.map((e) => e.title), ["Early", "Night"]);
});

test("a short list shows a repeating event once, with its next date", () => {
  const event = (title: string, startsAt: string) => ({ title, startsAt });
  const list = [event("Lounge", "2027-01-11T18:00:00Z"), event("Raid", "2027-01-05T18:00:00Z"), event("Lounge", "2027-01-04T18:00:00Z")];
  assert.deepEqual(onePerTitle(list).map(({ title, startsAt }) => [title, startsAt.slice(0, 10)]), [["Lounge", "2027-01-04"], ["Raid", "2027-01-05"]]);
  assert.match(timeOf(list[2], "Europe/Berlin", true), /^19:00 (CET|GMT\+1)$/);
});
