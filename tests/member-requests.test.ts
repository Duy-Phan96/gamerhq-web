import assert from "node:assert/strict";
import test from "node:test";
import { getMemberRequests, refusalStatus, saveSection, sendOpenApplication } from "../lib/member-profile.ts";
import { chatLink, parseOpenPositions, parseRequests, statusText } from "../lib/member-requests.ts";
import { memberReturnPath } from "../lib/auth/return-path.ts";
import { teamState } from "../lib/team-application.ts";
import { channelLink, LIMITS, openApplication, STREAMER, streamerFields } from "../lib/streamer-application.ts";
import { EMAIL_LIMIT, isEmail, openApplicationBody, PER_VISITOR, visitorKey, visitorLimit } from "../lib/open-applications.ts";
import { publicSiteDecision } from "../lib/public-site.ts";

const url = "https://discord.com/channels/1/22";
const body = {
  eventRequests: true,
  applications: [{ position: "STREAMER_APPLICATION", label: "Streamer", question: "Where do you stream?" }],
  tickets: [{ type: "General Support", subject: "Voice", status: "OPEN", createdAt: "2026-12-23T15:00:00Z", url }],
  suggestions: [{ title: "Game: X", status: "NEW", createdAt: "2026-12-23T15:00:00Z" }],
};
const settings = { url: "http://bot:8081", secret: "s".repeat(32) };
const answer = (status: number, json: unknown) => (async () => new Response(JSON.stringify(json), { status })) as typeof fetch;

test("the bot's requests are checked before use", async () => {
  assert.deepEqual(parseRequests(body), body);
  assert.deepEqual(parseRequests({ ...body, tickets: [null, { subject: "x" }] })?.tickets, []);
  assert.equal(parseRequests({ ...body, suggestions: undefined }), null);
  assert.deepEqual(await getMemberRequests("t", settings, answer(200, body)), { state: "ok", requests: body });
});

test("only links to a Discord chat reach the page", async () => {
  assert.equal(chatLink(url), url);
  for (const bad of ["javascript:alert(1)", `${url}?x=1`, "https://discord.com.evil.example/channels/1/2", null, 5]) assert.equal(chatLink(bad), null);
  assert.deepEqual(await saveSection("requests", "{}", "t", settings, answer(200, { saved: true, existing: true, url })),
    { ok: true, pending: false, existing: true, url });
});

test("requests use the member switch, unknown states stay readable", () => {
  assert.equal(publicSiteDecision("GET", "/me/requests", true, true), "allow");
  assert.equal(publicSiteDecision("PUT", "/api/me/requests", true, true), "allow");
  assert.equal(statusText("WAITING_FOR_USER"), "Waiting for you");
  assert.equal(statusText("SOMETHING"), "Open");
});

test("a streamer application fits the bot's fields", () => {
  assert.deepEqual(streamerFields(" twitch.tv/x ", "Rust", "Fun "), { position: STREAMER, motivation: "Fun", contribution: "twitch.tv/x\nRust" });
  assert.ok(streamerFields("x".repeat(LIMITS.channel), "x".repeat(LIMITS.games), "").contribution.length <= 250);
});

test("only an application the team still works on replaces the form", () => {
  const requests = (type: string, status: string) => ({ ...body, tickets: [{ ...body.tickets[0], type, status }] });
  assert.equal(openApplication(requests("Streamer Application", "WAITING_FOR_USER"))?.url, url);
  assert.equal(openApplication(requests("Streamer Application", "CLOSED")), undefined);
  assert.equal(openApplication(requests("Moderator Application", "OPEN")), undefined);
});

test("the sign-in returns only to known pages", () => {
  for (const page of ["/streamers/apply", "/team", "/me/games", "/me/members", "/me/members?game=Baldur's%20Gate%203", "/me/requests"]) assert.equal(memberReturnPath(page), page);
  for (const other of [null, "/", "//evil.example", "https://evil.example/streamers/apply", "/streamers/apply/../x", "/me/members?game=a&x=//evil.example", "/me/members?game=/../"]) assert.equal(memberReturnPath(other), "/me");
});

test("the team page offers open positions without a running application", () => {
  const position = (key: string, label: string) => ({ position: `${key}_APPLICATION`, label, question: "?" });
  const ticket = (type: string, status: string) => ({ type, subject: type, status, createdAt: "", url: null });
  const state = teamState({
    eventRequests: true, suggestions: [],
    applications: [position("MODERATOR", "Moderator"), position("EVENT_MANAGER", "Event Manager"), position("STREAMER", "Streamer")],
    tickets: [ticket("Moderator Application", "OPEN"), ticket("Event Manager Application", "CLOSED"), ticket("Streamer Application", "OPEN"), ticket("General Support", "OPEN")],
  });
  assert.deepEqual(state.running.map(({ type }) => type), ["Moderator Application"]);
  assert.deepEqual(state.positions.map(({ label }) => label), ["Event Manager"]);
  assert.deepEqual(state.paused, ["Caster"]);
});

const guest = { position: STREAMER, motivation: "Fun", contribution: "twitch.tv/x", email: "", trap: "" };

test("no application without membership leaves without a contact", () => {
  const check = (change: object, signedIn = false) => openApplicationBody(JSON.stringify({ ...guest, ...change }), signedIn);
  assert.deepEqual(check({}), { code: "contact_missing" });
  assert.deepEqual(check({ email: "not an address" }, true), { code: "contact_missing" });
  const { position, motivation, contribution } = guest;
  assert.deepEqual(check({ email: " a@example.com " }), { body: JSON.stringify({ position, motivation, contribution, email: "a@example.com" }) });
  assert.deepEqual(check({}, true), { body: JSON.stringify({ position, motivation, contribution, email: null }) });
  for (const bad of [{ trap: "x" }, { trap: undefined }, { email: null }, { motivation: " " }, { position: 5 }]) assert.deepEqual(check({ email: "a@example.com", ...bad }), { code: "invalid" });
  for (const raw of ["", "null", "[]", "5"]) assert.deepEqual(openApplicationBody(raw, true), { code: "invalid" });
});

test("email addresses are checked for typing mistakes", () => {
  for (const good of ["a@example.com", "first.last+gaming@mail.example.co.uk"]) assert.ok(isEmail(good), good);
  for (const bad of ["a@example", "a@@example.com", "a b@example.com", "@example.com", "a@example.com\n", "<a@example.com>", `${"a".repeat(EMAIL_LIMIT)}@example.com`]) assert.ok(!isEmail(bad), bad);
});

test("the bot gets the sign-in only when there is one", async () => {
  const seen: { url: string; token: string | null }[] = [];
  const bot = (async (address: URL, init: RequestInit) => {
    seen.push({ url: String(address), token: new Headers(init.headers).get("X-Discord-Access-Token") });
    return new Response(JSON.stringify({ saved: true }));
  }) as unknown as typeof fetch;
  assert.deepEqual(await sendOpenApplication("{}", null, settings, bot), { ok: true });
  assert.deepEqual(await sendOpenApplication("{}", "t", settings, bot), { ok: true });
  assert.deepEqual(seen, [null, "t"].map((token) => ({ url: "http://bot:8081/public/v1/applications", token })));
  assert.deepEqual(await sendOpenApplication("{}", null, settings, answer(400, { code: "contact_missing" })), { ok: false, code: "contact_missing" });
  assert.equal(refusalStatus("contact_missing"), 400);
});

test("open positions and the way in", () => {
  assert.deepEqual(parseOpenPositions({ applications: [...body.applications, null] }), { positions: body.applications, streamer: null });
  assert.deepEqual(parseOpenPositions({ applications: body.applications, streamer: { open: true } }), { positions: [], streamer: { open: true } });
  for (const bad of [null, {}, { applications: 5 }]) assert.equal(parseOpenPositions(bad), null);
  assert.equal(publicSiteDecision("PUT", "/api/applications", true, true), "allow");
  assert.equal(publicSiteDecision("POST", "/api/applications", true, true), "method-not-allowed");
  assert.equal(publicSiteDecision("PUT", "/api/applications", true, false), "method-not-allowed");
});

test("one visitor cannot use up the applications of everyone", () => {
  let time = 0;
  const allowed = visitorLimit(() => time);
  for (let i = 0; i < PER_VISITOR; i++) assert.ok(allowed("a"));
  assert.ok(!allowed("a"));
  assert.ok(allowed("b"));
  time = 3_600_000;
  assert.ok(allowed("a"));
});

test("a visitor is the address that our own proxy saw", () => {
  assert.equal(visitorKey("6.6.6.6, 203.0.113.5"), "203.0.113.5");
  assert.equal(visitorKey(null), "");
  assert.equal(visitorKey("2001:db8:1:2:3:4:5:6"), "2001:db8:1:2");
  assert.equal(visitorKey("2001:db8::1"), "2001:db8:0:0");
  assert.equal(visitorKey("::ffff:203.0.113.5"), "::ffff:203.0.113.5");
});

test("a newer bot lets streamers join instead of applying", async () => {
  const streamer = { open: true, joined: false };
  assert.deepEqual(parseRequests({ ...body, streamer }), { ...body, applications: [], streamer });
  for (const older of [undefined, null, {}, { open: true }]) assert.deepEqual(parseRequests({ ...body, streamer: older }), body);
  assert.deepEqual(await saveSection("requests", "{}", "t", settings, answer(200, { saved: true, existing: false, url: null })),
    { ok: true, pending: false, existing: false, url: null });
  for (const [code, status] of [["invalid_link", 400], ["removed", 409], ["closed", 409], ["not_ready", 409]] as const) {
    assert.deepEqual(await saveSection("requests", "{}", "t", settings, answer(status, { code })), { ok: false, code });
    assert.equal(refusalStatus(code), status);
  }
});

test("a channel may be typed without https", () => {
  assert.equal(channelLink(" twitch.tv/name "), "https://twitch.tv/name");
  assert.equal(channelLink("http://kick.com/name"), "https://kick.com/name");
  assert.equal(channelLink("https://www.youtube.com/@name"), "https://www.youtube.com/@name");
});
