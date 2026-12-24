import assert from "node:assert/strict";
import test from "node:test";
import { getProgress, parseProgress } from "../lib/member-progress.ts";
import { publicSiteDecision } from "../lib/public-site.ts";

const settings = { url: "http://bot:8081", secret: "s".repeat(32) };
const body = {
  member: true, level: 3, totalXp: 700, levelXp: 50, levelXpNeeded: 300,
  rank: { name: "Bronze II", level: 3 }, nextRank: { name: "Bronze I", level: 4 },
  sources: [{ label: "🎙️ Voice", xp: 700 }, { label: 1 }], achievements: [{ name: "First Steps", times: 2 }, null],
};
const answer = (status: number, json: unknown = {}) =>
  (async () => new Response(JSON.stringify(json), { status })) as typeof fetch;

test("a member's own token goes to the bot and valid fields come back", async () => {
  let sent: Headers | undefined;
  const result = await getProgress("member-token", settings, (async (_url, init) => {
    sent = new Headers(init?.headers);
    return new Response(JSON.stringify(body));
  }) as typeof fetch);
  assert.equal(sent?.get("x-discord-access-token"), "member-token");
  assert.ok(result.state === "ok");
  assert.equal(result.progress.rank, "Bronze II");
  assert.deepEqual(result.progress.sources, [{ label: "Voice", xp: 700 }]);
  assert.equal(result.progress.achievements.length, 1);
});

test("every other answer has its own state", async () => {
  assert.equal((await getProgress("t", settings, answer(403))).state, "signed-out");
  assert.equal((await getProgress("t", settings, answer(503))).state, "unavailable");
  assert.equal((await getProgress("t", settings, (async () => { throw new Error("down"); }) as typeof fetch)).state, "unavailable");
  assert.equal((await getProgress("t", { url: "", secret: "" }, answer(200, body))).state, "unavailable");
  assert.equal(parseProgress({ member: false }).state, "not-a-member");
  assert.equal(parseProgress({ member: true, level: "3" }).state, "unavailable");
  const top = parseProgress({ ...body, levelXpNeeded: null, nextRank: null });
  assert.ok(top.state === "ok" && top.progress.levelXpNeeded === null);
});

test("the sign-in opens only its own paths", () => {
  assert.equal(publicSiteDecision("GET", "/me"), "not-found");
  assert.equal(publicSiteDecision("GET", "/ME", true), "not-found");
  for (const path of ["/me", "/api/auth/discord/start", "/api/auth/discord/callback"]) {
    assert.equal(publicSiteDecision("GET", path, true), "allow");
    assert.equal(publicSiteDecision("POST", path, true), "method-not-allowed");
  }
  assert.equal(publicSiteDecision("POST", "/api/auth/logout", true), "allow");
  assert.equal(publicSiteDecision("GET", "/api/auth/logout", true), "method-not-allowed");
  for (const path of ["/dashboard", "/login", "/servers/1", "/api/auth/discord"]) {
    assert.equal(publicSiteDecision("GET", path, true), "not-found");
  }
  assert.equal(publicSiteDecision("POST", "/", true), "method-not-allowed");
});
