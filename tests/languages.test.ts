import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { knownLanguages, LANGUAGES } from "../lib/languages.ts";

test("every language has a flag picture", () => {
  for (const code of Object.keys(LANGUAGES)) assert.ok(existsSync(new URL(`../public/flags/${code}.svg`, import.meta.url)), code);
});

test("unknown and repeated codes are left out, the main language stays first", () => {
  assert.deepEqual(knownLanguages(["de", "xx", "toString", "de", "en", "fr"]), ["de", "en"]);
  assert.deepEqual(knownLanguages([]), []);
});
