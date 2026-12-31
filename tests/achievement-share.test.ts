import assert from "node:assert/strict";
import test from "node:test";
import { shareable } from "../lib/achievement-pictures.ts";

test("only an unlocked, open achievement can be shared", () => {
  const item = { name: "Voice Legend", unlocked: true, secret: false };
  assert.equal(shareable(item), "/achievements/voice-legend.webp");
  assert.equal(shareable({ ...item, unlocked: false }), null);
  assert.equal(shareable({ ...item, secret: true }), null);
  assert.equal(shareable({ ...item, name: "Something the website does not know" }), null, "it could be a hidden one of an older bot");
});
