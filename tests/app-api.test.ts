import assert from "node:assert/strict";
import test from "node:test";
import { appApiEnabled, appCard, appEvents, appLoginUrl, appRefusal, createAppCode, profileChange, profileChoices, profileSummary, publicUser, readAppSession, readBody, redeemAppCode, validChallenge } from "../lib/app-api.ts";
import { randomBase64Url, sealJson, sha256Base64Url } from "../lib/auth/crypto.ts";
import { parseEvents } from "../lib/member-events.ts";
import { appMethods, publicSiteDecision } from "../lib/public-site.ts";

const secret = "s".repeat(32);
const now = Date.UTC(2027, 0, 5);
const verifier = randomBase64Url(48);
const challenge = sha256Base64Url(verifier);
const session = {
  user: { id: "1", username: "example", globalName: "Example", avatar: null },
  accessToken: "discord-token",
  expiresAt: now + 3_600_000,
};
const bearer = (token: string) => `Bearer ${token}`;

test("the app trades its code and verifier for a session", () => {
  assert.ok(validChallenge(challenge));
  const result = redeemAppCode(createAppCode(session, challenge, secret, now), verifier, secret, now + 5_000);
  assert.ok(result);
  assert.equal(result.expiresAt, "2027-01-05T01:00:00.000Z");
  assert.ok(!result.token.includes("discord-token"));
  assert.equal(readAppSession(bearer(result.token), secret, now)?.accessToken, "discord-token");
  assert.equal(readAppSession(bearer(result.token), secret, session.expiresAt), null);
  assert.equal(readAppSession(bearer(result.token), "x".repeat(32), now), null);
});

test("a code is refused without its verifier or after a minute", () => {
  const code = createAppCode(session, challenge, secret, now);
  assert.equal(redeemAppCode(code, randomBase64Url(48), secret, now), null);
  assert.equal(redeemAppCode(code, undefined, secret, now), null);
  assert.equal(redeemAppCode("a.b.c", verifier, secret, now), null);
  assert.equal(redeemAppCode(code, verifier, secret, now + 60_001), null);
});

test("codes, website cookies and other values never work as an app session", () => {
  const website = sealJson({ user: session.user, discord: { accessToken: "t" }, expiresAt: session.expiresAt }, secret);
  for (const value of [createAppCode(session, challenge, secret, now), website, "", "x"]) {
    assert.equal(readAppSession(bearer(value), secret, now), null);
  }
  assert.equal(readAppSession(null, secret, now), null);
});

test("a sign-in returns only to the app", () => {
  assert.equal(appLoginUrl({ error: "discord_denied" }), "gamerhq://login?error=discord_denied");
  for (const value of [null, "", "short", `${challenge}=`, "a".repeat(44)]) assert.equal(validChallenge(value), false);
});

test("the app sees a name and picture, not the member's other account data", () => {
  assert.deepEqual(publicUser(session.user), { name: "Example", avatarUrl: null });
  const url = publicUser({ ...session.user, globalName: null, avatar: "abc" });
  assert.deepEqual(url, { name: "example", avatarUrl: "https://cdn.discordapp.com/avatars/1/abc.png?size=256" });
});

test("the app gets events without the names of hosts and players", () => {
  const flags = Object.fromEntries(["recurring", "official", "streamer", "public", "paused", "host", "member", "joined", "needsApplication"].map((flag) => [flag, false]));
  const events = parseEvents({
    available: true, reminders: true, invitations: [],
    sessions: [{ ...flags, event: "e1", start: 1798398000, startsAt: "2026-12-27T19:00:00Z", minutes: 120, title: "Raid", players: 1, capacity: 6,
      hosts: ["Host name"], playerNames: ["Player name"] }],
  });
  assert.deepEqual(events?.sessions[0].hosts, ["Host name"]);
  const sent = appEvents(events!);
  assert.equal(sent.sessions[0].title, "Raid");
  assert.ok(!/hosts|playerNames|Host name|Player name/.test(JSON.stringify(sent)));
});

test("a member card in the app names only the month of joining and has the keys of achievements", () => {
  const card = {
    id: "7001", name: "Nova", rank: null, games: [], platforms: [], lookingFor: "", now: null, about: "", interests: "",
    since: "2026-12-17T18:42:05Z", level: 7, achievements: [{ name: "First Mate", times: 1 }], url: "https://discord.com/channels/1/2/7001",
  };
  assert.deepEqual(appCard(card), { ...card, since: "2026-12-01T00:00:00Z", achievements: [{ name: "First Mate", times: 1, key: "first-mate" }] });
});

test("only small JSON objects are read", async () => {
  const post = (body: string, length = String(body.length)) =>
    readBody(new Request("http://web/", { method: "POST", body, headers: { "content-length": length } }));
  assert.deepEqual(await post('{"code":"a"}'), { code: "a" });
  assert.equal(await post("[]"), null);
  assert.equal(await post("no json"), null);
  assert.equal(await post("{}", "5000"), null);
});

test("the app routes exist only while they are switched on", () => {
  assert.equal(appApiEnabled(undefined), false);
  assert.equal(appApiEnabled("true"), true);
  for (const path of ["/api/app/v1/me", "/api/app/v1/events", "/api/app/v1/login"]) {
    assert.equal(publicSiteDecision("GET", path), "not-found");
    assert.equal(publicSiteDecision("GET", path, true, true), "not-found");
    assert.equal(publicSiteDecision("GET", path, false, false, true), "allow");
    assert.equal(publicSiteDecision("POST", path, false, false, true), "method-not-allowed");
  }
  assert.equal(publicSiteDecision("POST", "/api/app/v1/token", false, false, true), "allow");
  assert.equal(publicSiteDecision("GET", "/api/app/v1/token", false, false, true), "method-not-allowed");
  assert.equal(publicSiteDecision("GET", "/api/app/v1/other", false, false, true), "not-found");
  assert.equal(publicSiteDecision("GET", "/api/auth/discord/callback", false, false, true), "allow");
  assert.equal(publicSiteDecision("GET", "/api/auth/discord/start", false, false, true), "not-found");
  assert.equal(publicSiteDecision("GET", "/me", false, false, true), "not-found");
});

test("only the member's events, profile and hunt accept a change", () => {
  const allows = (method: string, path: string) => publicSiteDecision(method, path, false, false, true) === "allow";
  for (const path of ["/api/app/v1/me/profile", "/api/app/v1/me/achievements", "/api/app/v1/me/legends", "/api/app/v1/me/members", "/api/app/v1/me/members/7001", "/api/app/v1/me/events", "/api/app/v1/me/hunt", "/api/app/v1/streamers", "/api/app/v1/news", "/api/app/v1/deals"]) {
    assert.ok(allows("GET", path));
    assert.equal(allows("PUT", path), ["/me/events", "/me/profile", "/me/hunt"].some((end) => path.endsWith(end)));
    assert.equal(allows("POST", path), false);
    assert.equal(publicSiteDecision("GET", path, true, true), "not-found");
  }
  assert.deepEqual(appMethods("/api/app/v1/token"), ["POST"]);
  for (const id of ["x", "7001/x", "../profile", "1".repeat(21), ""]) assert.equal(allows("GET", `/api/app/v1/me/members/${id}`), false);
});

test("a refusal keeps the bot's reason and hides everything else", async () => {
  const answer = async (code: string) => {
    const response = appRefusal(code);
    return [response.status, (await response.json()).code];
  };
  assert.deepEqual(await answer("full"), [409, "full"]);
  assert.deepEqual(await answer("sign_in_required"), [401, "sign_in_required"]);
  assert.deepEqual(await answer("gone"), [404, "gone"]);
  for (const code of ["resting", "no_monster", "away", "hunt_off"]) assert.deepEqual(await answer(code), [409, code]);
  assert.deepEqual(await answer("something_new"), [503, "unavailable"]);
});

const text = (value: string) => ({ value, limit: 100 });
const option = (label: string, selected: boolean) => ({ key: label, label, selected });
const profile = {
  name: "Example",
  leaderboard: false,
  texts: { about: text("Hi"), interests: text("private"), lookingFor: text("") },
  games: [
    { id: "1", name: "Minecraft", tags: [], selected: true, url: null },
    { id: "2", name: "Valorant", tags: [], selected: false, url: null },
  ],
  groups: [
    { id: "platforms", single: false, options: [option("PC", true), option("Xbox", false)] },
    { id: "age", single: true, options: [option("18+", true)] },
  ],
};

test("the profile summary contains only what the member chose", () => {
  assert.deepEqual(profileSummary(profile), { about: "Hi", games: ["Minecraft"], platforms: ["PC"] });
});

test("the choices for editing leave out personal details such as the age group", () => {
  assert.deepEqual(profileChoices(profile), {
    texts: profile.texts,
    games: [{ id: "1", name: "Minecraft", selected: true }, { id: "2", name: "Valorant", selected: false }],
    platforms: [option("PC", true), option("Xbox", false)],
  });
});

test("the app changes only the parts of a profile it shows", () => {
  const change = { add: ["1"], remove: [] };
  assert.deepEqual(profileChange(JSON.stringify({ section: "games", change })), { section: "games", body: JSON.stringify(change) });
  for (const body of [null, "", "[]", "{}", "null", JSON.stringify({ section: "games" }),
    JSON.stringify({ section: "leaderboard", change: { visible: true } }), JSON.stringify({ section: "../me", change })]) {
    assert.equal(profileChange(body), null);
  }
});
