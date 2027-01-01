import assert from "node:assert/strict";
import test from "node:test";
import { parseInvite } from "../lib/member-invite.ts";
import { getInvite, isSection, refusalStatus } from "../lib/member-profile.ts";

const ANSWER = { available: true, url: "https://discord.gg/aB3-x", joined: 4, stayed: 2, open: 1 };
const INVITE = { url: ANSWER.url, joined: 4, stayed: 2, open: 1 };

test("only a complete answer with a Discord invite is read", () => {
  assert.deepEqual(parseInvite({ ...ANSWER, names: ["x"] }), INVITE);
  assert.deepEqual(parseInvite({ ...ANSWER, url: null }), { ...INVITE, url: null });
  for (const change of [{ available: false }, { url: "https://example.com/a" }, { url: "javascript:alert(1)" }, { url: undefined }, { joined: -1 }, { open: "1" }]) {
    assert.equal(parseInvite({ ...ANSWER, ...change }), null);
  }
  assert.equal(parseInvite(null), null);
});

test("the page is off for an older bot and while the links are switched off", async () => {
  const settings = { url: "http://bot.test", secret: "s" };
  const answering = (body: object, status = 200) => (async () => new Response(JSON.stringify(body), { status })) as typeof fetch;
  assert.deepEqual(await getInvite("token", settings, answering(ANSWER)), { state: "ok", invite: INVITE });
  assert.deepEqual(await getInvite("token", settings, answering({ ...ANSWER, available: false })), { state: "off" });
  assert.deepEqual(await getInvite("token", settings, answering({ error: "not found" }, 404)), { state: "off" });
  assert.deepEqual(await getInvite("token", settings, answering({ code: "rules_first" }, 403)), { state: "refused", code: "rules_first" });
});

test("creating a link keeps the bot's reasons", () => {
  assert.ok(isSection("invite"));
  assert.equal(refusalStatus("links_full"), 409);
  assert.equal(refusalStatus("not_open"), 409);
});
