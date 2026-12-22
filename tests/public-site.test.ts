import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_INVITE_URL,
  dashboardEnabled,
  discordInviteUrl,
  isDashboardPath,
  publicSiteDecision,
} from "../lib/public-site.ts";

test("the dashboard is off unless it is switched on explicitly", () => {
  for (const value of [undefined, "", "false", "1", "yes"]) assert.equal(dashboardEnabled(value), false);
  assert.equal(dashboardEnabled(" TRUE "), true);
});

test("dashboard paths are recognised without catching similar public paths", () => {
  for (const path of ["/dashboard", "/servers/1/skills", "/events", "/login", "/api/auth/discord/start", "/Dashboard"]) {
    assert.equal(isDashboardPath(path), true, path);
  }
  for (const path of ["/", "/join", "/events-calendar", "/api/health"]) {
    assert.equal(isDashboardPath(path), false, path);
  }
});

test("the public site hides the dashboard and refuses every write", () => {
  assert.equal(publicSiteDecision("GET", "/"), "allow");
  assert.equal(publicSiteDecision("HEAD", "/api/health"), "allow");
  assert.equal(publicSiteDecision("POST", "/"), "method-not-allowed");
  assert.equal(publicSiteDecision("POST", "/api/auth/logout"), "not-found");
});

test("only real Discord invites are used for /join", () => {
  assert.equal(discordInviteUrl("https://discord.gg/abc-123"), "https://discord.gg/abc-123");
  assert.equal(discordInviteUrl("https://discord.com/invite/abc?x=1"), "https://discord.com/invite/abc");
  for (const value of [undefined, "", " "]) assert.equal(discordInviteUrl(value), DEFAULT_INVITE_URL);
  for (const value of [
    "abc", "http://discord.gg/abc", "https://discord.gg/", "https://discord.com/login",
    "https://discord.gg.evil.example/abc", "https://user@discord.gg/abc", "javascript:alert(1)",
  ]) assert.equal(discordInviteUrl(value), null, String(value));
});
