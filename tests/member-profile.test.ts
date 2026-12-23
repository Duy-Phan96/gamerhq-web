import assert from "node:assert/strict";
import test from "node:test";
import { fromOurSite, getProfile, parseProfile, readBody, saveSection } from "../lib/member-profile.ts";
import { changesBetween, draftOf, type Profile } from "../lib/profile-changes.ts";
import { memberEditEnabled, publicSiteDecision } from "../lib/public-site.ts";

const settings = { url: "http://bot:8081", secret: "s".repeat(32) };
const profile: Profile = {
  name: "Nova", leaderboard: false,
  games: [{ id: "1", name: "Minecraft", tags: ["Sandbox"], selected: true, url: "https://discord.com/channels/1/2" }, { id: "2", name: "Rocket League", tags: [], selected: false, url: null }],
  groups: [{ id: "age", single: true, options: [{ key: "age-18-20", label: "18–20", selected: true }, { key: "age-21-22", label: "21–22", selected: false }] }],
  texts: { about: { value: "Hi", limit: 400 }, interests: { value: "", limit: 200 }, lookingFor: { value: "", limit: 200 } },
};
const answer = (status: number, json: unknown = {}) =>
  (async () => new Response(JSON.stringify(json), { status })) as typeof fetch;

test("only real differences are sent, in one request per section", () => {
  const saved = draftOf(profile);
  assert.deepEqual(changesBetween(saved, draftOf(profile)), { count: 0, requests: [] });
  const { count, requests } = changesBetween(saved, {
    games: ["2"], options: ["age-21-22"], leaderboard: true, texts: { ...saved.texts, lookingFor: "Mates" },
  });
  assert.equal(count, 6);
  assert.deepEqual(requests, [
    { section: "games", body: { add: ["2"], remove: ["1"] } },
    { section: "options", body: { add: ["age-21-22"], remove: ["age-18-20"] } },
    { section: "texts", body: { about: "Hi", interests: "", lookingFor: "Mates" } },
    { section: "leaderboard", body: { visible: true } },
  ]);
});

test("the bot's profile is checked before use", () => {
  assert.deepEqual(parseProfile(profile), profile);
  assert.equal(parseProfile({ ...profile, texts: { about: { value: "Hi", limit: 400 } } }), null);
  assert.equal(parseProfile({ ...profile, leaderboard: "no" }), null);
  assert.equal(parseProfile(null), null);
  assert.deepEqual(parseProfile({ ...profile, games: [{ id: 1, name: "x" }, null] })?.games, []);
  assert.equal(parseProfile({ ...profile, games: [{ id: "1", name: "x", url: "https://evil.example/" }] })?.games[0].url, null);
});

test("a change goes to the bot with the member's own token", async () => {
  let sent: { url: string; init: RequestInit } | undefined;
  const result = await saveSection("games", '{"add":["2"],"remove":[]}', "member-token", settings, (async (url, init) => {
    sent = { url: String(url), init: init! };
    return new Response('{"saved":true}');
  }) as typeof fetch);
  assert.deepEqual(result, { ok: true, pending: false, existing: false, url: null });
  assert.equal(sent?.url, "http://bot:8081/public/v1/me/games");
  assert.equal(sent?.init.method, "PUT");
  assert.equal(new Headers(sent?.init.headers).get("x-discord-access-token"), "member-token");
});

test("refusals keep known codes and hide everything else", async () => {
  const save = (fetchImpl: typeof fetch) => saveSection("texts", "{}", "t", settings, fetchImpl);
  assert.deepEqual(await save(answer(409, { code: "changed", message: "internal" })), { ok: false, code: "changed" });
  assert.deepEqual(await save(answer(500, { code: "stack trace" })), { ok: false, code: "unavailable" });
  assert.deepEqual(await save((async () => { throw new Error("down"); }) as typeof fetch), { ok: false, code: "unavailable" });
  assert.deepEqual(await getProfile("t", settings, answer(403, { code: "sign_in_required" })), { state: "refused", code: "sign_in_required" });
  assert.deepEqual(await getProfile("t", { url: "", secret: "" }, answer(200, profile)), { state: "refused", code: "unavailable" });
});

test("only our own pages can send changes", () => {
  const redirect = "https://gamerhq.app/api/auth/discord/callback";
  const from = (headers: Record<string, string>) => fromOurSite(new Headers(headers), redirect);
  assert.equal(from({ origin: "https://gamerhq.app", "sec-fetch-site": "same-origin" }), true);
  assert.equal(from({ origin: "https://gamerhq.app" }), true);
  assert.equal(from({ origin: "https://evil.example" }), false);
  assert.equal(from({ origin: "https://gamerhq.app", "sec-fetch-site": "same-site" }), false);
  assert.equal(from({ origin: "null" }), false);
  assert.equal(from({}), false);
  assert.equal(fromOurSite(new Headers({ origin: "null" }), undefined), false);
});

test("only small JSON bodies are read", async () => {
  const request = (body: string, type = "application/json") =>
    new Request("http://x/", { method: "PUT", body, headers: { "content-type": type } });
  assert.equal(await readBody(request('{"a":"ü"}')), '{"a":"ü"}');
  assert.equal(await readBody(request("{}", "text/plain")), null);
  assert.equal(await readBody(request("x".repeat(16_001))), null);
});

test("editing has its own switch and opens only its own paths", () => {
  assert.equal(memberEditEnabled({ GAMERHQ_MEMBER_EDIT_ENABLED: "true" }), false);
  assert.equal(memberEditEnabled({ GAMERHQ_MEMBER_EDIT_ENABLED: "true", GAMERHQ_MEMBER_LOGIN_ENABLED: "true" }), true);
  for (const path of ["/me/profile", "/me/events", "/me/requests", "/api/me/games", "/api/me/requests"]) {
    assert.equal(publicSiteDecision("GET", path), "not-found");
    assert.equal(publicSiteDecision("PUT", path, true), "not-found");
  }
  assert.equal(publicSiteDecision("GET", "/me/profile", true, true), "allow");
  assert.equal(publicSiteDecision("POST", "/me/profile", true, true), "method-not-allowed");
  assert.equal(publicSiteDecision("PUT", "/api/me/games", true, true), "allow");
  assert.equal(publicSiteDecision("GET", "/api/me/games", true, true), "method-not-allowed");
  for (const path of ["/api/me/profile", "/api/me/games/x", "/API/ME/games"]) {
    assert.equal(publicSiteDecision("PUT", path, true, true), "not-found", path);
  }
});
