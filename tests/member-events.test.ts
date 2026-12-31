import assert from "node:assert/strict";
import test from "node:test";
import { choicesFor, parseEvents, type MemberSession } from "../lib/member-events.ts";
import { getMemberEvents, saveSection } from "../lib/member-profile.ts";
import { publicSiteDecision } from "../lib/public-site.ts";

const session: MemberSession = {
  event: "1c", start: 1798398000, startsAt: "2026-12-27T19:00:00Z", title: "Friday Raid", game: "Arena", languages: ["en", "de"], hosts: ["Nova"], playerNames: ["Kim"], description: "", url: "https://discord.com/channels/1/2/3",
  players: 3, capacity: 6, recurring: false, official: false, streamer: false, public: true, paused: false,
  host: false, member: false, joined: false, needsApplication: false,
};
const body = { available: true, reminders: true, sessions: [session], invitations: [{ event: "9f", revision: 4, title: "Raid", needsApplication: false }] };
const settings = { url: "http://bot:8081", secret: "s".repeat(32) };
const answer = (status: number, json: unknown) => (async () => new Response(JSON.stringify(json), { status })) as typeof fetch;
const can = (part: Partial<MemberSession>) => choicesFor({ ...session, ...part });

test("the bot's events are checked before use", async () => {
  assert.deepEqual(parseEvents(body), body);
  assert.deepEqual(parseEvents({ ...body, sessions: [{ ...session, joined: "yes" }, { ...session, startsAt: "soon" }, null] })?.sessions, []);
  assert.deepEqual(parseEvents({ ...body, sessions: [{ ...session, languages: undefined }] })?.sessions[0].languages, []);
  assert.deepEqual(parseEvents({ ...body, sessions: [{ ...session, hosts: undefined }] })?.sessions[0].hosts, []);
  for (const url of [undefined, null, "https://example.com/channels/1/2/3"]) assert.equal(parseEvents({ ...body, sessions: [{ ...session, url }] })?.sessions[0].url, null);
  assert.equal(parseEvents({ ...body, invitations: undefined }), null);
  assert.equal(parseEvents(null), null);
  assert.deepEqual(await getMemberEvents("t", settings, answer(200, body)), { state: "ok", events: body });
  assert.deepEqual(await getMemberEvents("t", settings, answer(200, {})), { state: "refused", code: "unavailable" });
});

test("members get only the buttons that work", () => {
  assert.deepEqual(can({}), { join: true, leave: false, quit: false, note: null });
  assert.deepEqual(can({ players: 6 }), { join: false, leave: false, quit: false, note: "Full" });
  assert.deepEqual(can({ needsApplication: true }), { join: false, leave: false, quit: false, note: "Apply in Discord" });
  assert.deepEqual(can({ joined: true, players: 6 }), { join: false, leave: true, quit: false, note: null });
  assert.deepEqual(can({ joined: true, recurring: true, member: true }), { join: false, leave: true, quit: true, note: null });
  assert.equal(can({ paused: true, recurring: true, member: true }).join, false);
  const host = can({ host: true, joined: true, member: true });
  assert.deepEqual([host.leave, host.quit], [false, false]);
});

test("a change that Discord still has to follow is reported", async () => {
  assert.deepEqual(await saveSection("events", "{}", "t", settings, answer(200, { saved: true, pending: true })), { ok: true, pending: true, existing: false, url: null });
  assert.deepEqual(await saveSection("events", "{}", "t", settings, answer(409, { code: "full" })), { ok: false, code: "full" });
});

test("event changes use the member switch", () => {
  assert.equal(publicSiteDecision("GET", "/me/events", true, true), "allow");
  for (const name of ["events", "invitations", "reminders"]) {
    assert.equal(publicSiteDecision("PUT", `/api/me/${name}`, true, true), "allow");
    assert.equal(publicSiteDecision("PUT", `/api/me/${name}`, true, false), "not-found");
  }
});
