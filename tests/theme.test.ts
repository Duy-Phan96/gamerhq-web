import assert from "node:assert/strict";
import test from "node:test";
import { parseTheme } from "../lib/theme.ts";

test("the website is dark until the visitor chooses light", () => {
  assert.equal(parseTheme("light"), "light");
  for (const value of ["dark", undefined, "", "auto", "LIGHT", '"><script>']) assert.equal(parseTheme(value), "dark");
});
