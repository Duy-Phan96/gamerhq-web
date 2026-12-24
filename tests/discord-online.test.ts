import assert from "node:assert/strict";
import test from "node:test";
import { parseOnline } from "../lib/discord-online.ts";

test("only a real number of people online is shown", () => {
  assert.equal(parseOnline({ profile: { online_count: 17 } }), 17);
  for (const body of [{ profile: { online_count: 0 } }, { profile: { online_count: "17" } }, { profile: {} }, {}, null]) assert.equal(parseOnline(body), null);
});
