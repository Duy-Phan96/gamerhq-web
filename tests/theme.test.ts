import assert from "node:assert/strict";
import test from "node:test";
import { parseTheme } from "../lib/theme.ts";

test("only a real choice overrides the device", () => {
  assert.equal(parseTheme("dark"), "dark");
  assert.equal(parseTheme("light"), "light");
  for (const value of [undefined, "", "auto", "DARK", '"><script>']) assert.equal(parseTheme(value), undefined);
});
