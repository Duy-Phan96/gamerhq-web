import assert from "node:assert/strict";
import test from "node:test";
import { pageNumber, parseDailies, parseHistory } from "../lib/member-dailies.ts";
import { getDailies, getXpHistory } from "../lib/member-profile.ts";

const task = { key: "messages", label: "Write 10 messages", value: 4, goal: 10, unit: "", done: false, xp: 10 };
const resetAt = "2026-12-24T23:00:00Z";

test("Dailies are left out while they are off or damaged", () => {
  for (const body of [null, {}, { tasks: [] }, { tasks: [task] }, { resetAt, tasks: [{ ...task, goal: 0 }] }]) assert.equal(parseDailies(body), null);
  const dailies = parseDailies({ resetAt, tasks: [task, { key: 1 }], bonus: { xp: 10, done: false } });
  assert.deepEqual(dailies, { resetAt, tasks: [task], bonus: { xp: 10, done: false } });
  assert.equal(parseDailies({ resetAt, tasks: [task] })?.bonus, null);
});

test("the XP history drops damaged entries and the bot's emojis", () => {
  const entries = [{ at: resetAt, source: "🎙️ Voice", xp: 5 }, { at: "?", source: "Chat", xp: 1 }, null];
  assert.deepEqual(parseHistory({ page: 0, more: true, entries }), { page: 0, more: true, entries: [{ at: resetAt, source: "Voice", xp: 5 }] });
  assert.equal(parseHistory({ entries }), null);
});

test("only plain page numbers are passed on", () => {
  for (const value of [undefined, "", "-1", "1.5", "123456", ["1"], "1&x=2"]) assert.equal(pageNumber(value), 0);
  assert.equal(pageNumber("12"), 12);
});

test("an older bot without the routes hides both parts", async () => {
  const settings = { url: "http://bot.internal", secret: "s" };
  const asked: string[] = [];
  const missing = (async (url: URL) => { asked.push(`${url.pathname}${url.search}`); return Response.json({ code: "gone" }, { status: 404 }); }) as unknown as typeof fetch;
  assert.equal(await getDailies("t", settings, missing), null);
  assert.equal(await getXpHistory(2, "t", settings, missing), null);
  assert.deepEqual(asked, ["/public/v1/me/dailies", "/public/v1/me/xp-history?page=2"]);
});
