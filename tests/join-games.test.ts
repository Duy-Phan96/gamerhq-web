import assert from "node:assert/strict";
import test from "node:test";
import { chosenGames, parseJoined } from "../lib/join-games.ts";
import { joinWithGames } from "../lib/member-profile.ts";
import { parseGames } from "../lib/public-data.ts";
import { publicSiteDecision } from "../lib/public-site.ts";

const URL_ = "https://discord.com/channels/1/2";
const ANSWER = { joined: true, existing: false, games: "saved", url: URL_ };
const settings = { url: "http://bot.test", secret: "s" };

test("only IDs of games are taken from the address, each once", () => {
  assert.deepEqual(chosenGames(["12", "3", "12"]), ["12", "3"]);
  for (const values of [[], ["x"], ["1", ""], ["1".repeat(21)], Array.from({ length: 201 }, (_, i) => String(i))]) assert.equal(chosenGames(values), null);
});

test("joining counts only when the bot clearly says so, and the link stays on Discord", () => {
  assert.deepEqual(parseJoined(ANSWER), { existing: false, games: "saved", url: URL_ });
  assert.equal(parseJoined({ ...ANSWER, url: "https://evil.example" })?.url, null);
  for (const body of [null, {}, { ...ANSWER, joined: "yes" }, { ...ANSWER, games: "new" }]) assert.equal(parseJoined(body), null);
});

test("the bot gets the games and the token once, and its reasons are kept", async () => {
  const calls: [string, RequestInit][] = [];
  const answering = (body: object, status = 200) => (async (url: URL, init: RequestInit) => {
    calls.push([url.pathname, init]);
    return new Response(JSON.stringify(body), { status });
  }) as unknown as typeof fetch;
  assert.deepEqual(await joinWithGames(["12"], "token", settings, answering(ANSWER)), { games: ["12"], joined: { existing: false, games: "saved", url: URL_ } });
  const [[path, init]] = calls;
  assert.equal(path, "/public/v1/join");
  assert.equal(init.method, "PUT");
  assert.equal(init.body, '{"games":["12"]}');
  assert.equal((init.headers as Record<string, string>)["X-Discord-Access-Token"], "token");
  for (const code of ["sign_in_required", "consent_missing", "banned", "server_limit", "invalid", "too_many"]) {
    assert.deepEqual(await joinWithGames(["1"], "t", settings, answering({ code }, 403)), { games: ["1"], problem: code });
  }
  assert.deepEqual(await joinWithGames(["1"], "t", settings, answering({})), { games: ["1"], problem: "unavailable" });
});

test("the way is open only with the sign-in, and only for reading", () => {
  assert.equal(publicSiteDecision("GET", "/api/auth/discord/join", true), "allow");
  assert.equal(publicSiteDecision("POST", "/api/auth/discord/join", true), "method-not-allowed");
  assert.equal(publicSiteDecision("GET", "/api/auth/discord/join"), "not-found");
});

test("a game has an ID only when the bot sends a proper one", () => {
  assert.deepEqual(parseGames({ games: [{ name: "A", tags: [], id: "7" }, { name: "B", tags: [], id: 7 }] }), [{ name: "A", tags: [], id: "7" }, { name: "B", tags: [] }]);
});
