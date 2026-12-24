import assert from "node:assert/strict";
import test from "node:test";
import { appApiEnabled, appLoginUrl, createAppCode, publicUser, readAppSession, readBody, redeemAppCode, validChallenge } from "../lib/app-api.ts";
import { randomBase64Url, sealJson, sha256Base64Url } from "../lib/auth/crypto.ts";
import { publicSiteDecision } from "../lib/public-site.ts";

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
