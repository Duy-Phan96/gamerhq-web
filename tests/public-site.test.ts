import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_INVITE_URL,
  dashboardEnabled,
  discordInviteUrl,
  isDashboardPath,
  isLinkPreview,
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

test("only link previews get the page behind /join, people go to Discord at once", () => {
  for (const agent of [
    "Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)", "WhatsApp/2.23.20.0 A", "TelegramBot (like TwitterBot)",
    "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)", "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)",
  ]) assert.equal(isLinkPreview(agent), true, agent);
  for (const agent of [
    null, "", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 discord/1.0.9219 Chrome/138.0 Electron/37.6 Safari/537.36",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Instagram 400.0",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 [FBAN/FBIOS;FBAV/500.0]",
  ]) assert.equal(isLinkPreview(agent), false, String(agent));
});
