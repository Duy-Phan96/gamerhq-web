import assert from "node:assert/strict";
import test from "node:test";
import { channelInvite } from "../lib/join-links.ts";
import links from "../lib/join-links.json" with { type: "json" };
import { DEFAULT_INVITE_URL, discordInviteUrl } from "../lib/public-site.ts";

test("every channel has an invite of its own or none yet", () => {
  const set = Object.entries(links as Record<string, string | null>).filter(([, invite]) => invite !== null);
  for (const [channel, invite] of set) {
    assert.match(channel, /^[a-z]+$/);
    assert.equal(discordInviteUrl(invite!), invite, channel);
    assert.notEqual(invite, DEFAULT_INVITE_URL, `${channel} would not be counted on its own`);
  }
  assert.equal(new Set(set.map(([, invite]) => invite)).size, set.length, "two channels share an invite");
});

test("a channel leads to its invite, everything else to the normal one", () => {
  const invites = new Map([["tiktok", "https://discord.gg/abc123"], ["x", null], ["bad", "https://example.com/abc"]]);
  assert.equal(channelInvite("tiktok", invites), "https://discord.gg/abc123");
  assert.equal(channelInvite("TikTok", invites), "https://discord.gg/abc123");
  for (const channel of [undefined, "", "x", "bad", "nope", "constructor"]) assert.equal(channelInvite(channel, invites), null, String(channel));
});
