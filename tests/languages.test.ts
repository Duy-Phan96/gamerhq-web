import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { inLanguage, knownLanguages, languageChoices, LANGUAGES } from "../lib/languages.ts";

test("every language has a flag picture", () => {
  for (const code of Object.keys(LANGUAGES)) assert.ok(existsSync(new URL(`../public/flags/${code}.svg`, import.meta.url)), code);
});

test("unknown and repeated codes are left out, the main language stays first", () => {
  assert.deepEqual(knownLanguages(["de", "xx", "toString", "de", "en", "fr"]), ["de", "en"]);
  assert.deepEqual(knownLanguages([]), []);
});

test("events can be filtered by main and second language, English stands in while none is set", () => {
  const events = [["de"], ["de", "en"], [], ["vi"], ["xx"]].map((languages, id) => ({ id, languages }));
  assert.deepEqual(languageChoices(events), [{ code: "en", count: 3 }, { code: "de", count: 2 }, { code: "vi", count: 1 }]);
  assert.deepEqual(inLanguage(events, "de").map(({ id }) => id), [0, 1]);
  assert.deepEqual(inLanguage(events, "en").map(({ id }) => id), [1, 2, 4]);
  assert.equal(inLanguage(events, null).length, 5);
  assert.equal(inLanguage(events, "fr").length, 5);
});
