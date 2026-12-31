import assert from "node:assert/strict";
import test from "node:test";
import { parseHit, parseHunt } from "../lib/member-hunt.ts";
import { getHunt, hitMonster } from "../lib/member-profile.ts";

const settings = { url: "http://bot:8081", secret: "s" };
const hunt = {
  monster: {
    key: "lag-snail", name: "Lag Snail", rank: "F", line: "It moved.", health: 9, maxHealth: 15, reward: 10, hunters: 2,
    lastHits: [{ name: "Nova", damage: 4, isMe: false }, { name: null, damage: 2, isMe: true }], leavesAt: 1798405200,
  },
  nextAt: null, readyAt: 1798401600, hitsPerHour: 2, awayUntil: null, url: "https://discord.com/channels/1/2",
};

test("the hunt reaches the app as the bot sends it, without unknown fields", () => {
  assert.deepEqual(parseHunt(hunt), hunt);
  assert.deepEqual(parseHunt({ ...hunt, memberId: "7", monster: { ...hunt.monster, memberId: "7" } }), hunt);
  assert.deepEqual(parseHunt({ ...hunt, monster: null }), { ...hunt, monster: null });
  assert.equal(parseHunt({ ...hunt, hitsPerHour: undefined })?.hitsPerHour, null);
  assert.equal(parseHunt({ ...hunt, url: "https://example.com" })?.url, null);
  for (const body of [null, {}, { ...hunt, monster: {} }, { ...hunt, monster: { ...hunt.monster, key: "../x" } }]) assert.equal(parseHunt(body), null);
});

test("a hit sends the member's token once and keeps the reason of a refusal", async () => {
  const seen: unknown[] = [];
  const bot = (status: number, body: unknown) => (async (url: URL, init: RequestInit) => {
    seen.push([String(url), init.method, init.body, new Headers(init.headers).get("x-discord-access-token")]);
    return Response.json(body, { status });
  }) as typeof fetch;
  const hit = { hunt, damage: 4, xp: 2, defeated: false };
  assert.deepEqual(await hitMonster("{}", "t", settings, bot(200, hit)), { state: "ok", hit });
  assert.deepEqual(seen, [["http://bot:8081/public/v1/me/hunt-hit", "PUT", "{}", "t"]]);
  assert.deepEqual(await hitMonster("{}", "t", settings, bot(409, { code: "resting" })), { state: "refused", code: "resting" });
  assert.deepEqual(await getHunt("t", settings, bot(409, { code: "hunt_off" })), { state: "refused", code: "hunt_off" });
  assert.deepEqual(await getHunt("t", settings, bot(404, { code: "not_found" })), { state: "refused", code: "unavailable" });
  assert.equal(parseHit({ hunt, damage: "4", xp: 2 }), null);
});
