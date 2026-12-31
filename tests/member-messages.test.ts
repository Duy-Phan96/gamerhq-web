import assert from "node:assert/strict";
import test from "node:test";
import { parseMessages } from "../lib/member-messages.ts";
import { getMessages } from "../lib/member-profile.ts";

test("only complete switches are read, and an older bot offers none", () => {
  assert.deepEqual(parseMessages({ messages: [{ key: "giveaways", on: false, extra: 1 }, { key: "let-follow" }, null] }), [{ key: "giveaways", on: false }]);
  assert.equal(parseMessages({}), null);
  assert.equal(parseMessages(null), null);
});

test("a bot without the switches leaves them out", async () => {
  const settings = { url: "http://bot.test", secret: "s" };
  const old = async () => new Response(JSON.stringify({ code: "gone" }), { status: 404 });
  assert.deepEqual(await getMessages("token", settings, old as typeof fetch), []);
  const current = async () => new Response(JSON.stringify({ messages: [{ key: "let-follow", on: true }] }));
  assert.deepEqual(await getMessages("token", settings, current as typeof fetch), [{ key: "let-follow", on: true }]);
});
