import assert from "node:assert/strict";
import test from "node:test";
import { getMemberRequests, saveSection } from "../lib/member-profile.ts";
import { chatLink, parseRequests, statusText } from "../lib/member-requests.ts";
import { memberReturnPath } from "../lib/auth/return-path.ts";
import { teamState } from "../lib/team-application.ts";
import { LIMITS, openApplication, STREAMER, streamerFields } from "../lib/streamer-application.ts";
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
  for (const page of ["/streamers/apply", "/team"]) assert.equal(memberReturnPath(page), page);
  for (const other of [null, "/", "//evil.example", "https://evil.example/streamers/apply", "/streamers/apply/../x"]) assert.equal(memberReturnPath(other), "/me");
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
