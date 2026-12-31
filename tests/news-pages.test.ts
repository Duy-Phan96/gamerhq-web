import assert from "node:assert/strict";
import test from "node:test";
import { newsHref, newsSummary, newsWithPage } from "../lib/news-pages.ts";

const item = (id: string) => ({ id, title: "Update", text: "Hi", publishedAt: "2026-12-24T19:00:00Z" });

test("an announcement has a page, one with an unusual ID only its place in the list", () => {
  assert.equal(newsHref(item("release-1.0.0-beta.2-rc40")), "/news/release-1.0.0-beta.2-rc40");
  assert.equal(newsHref(item("a/b")), "/news#a%2Fb");
  assert.equal(newsHref(item("..")), "/news#..");
  assert.deepEqual(newsWithPage([item("a/b"), item("post-1")]).map(({ id }) => id), ["post-1"]);
});

test("the summary has no Markdown, no headings and ends at a word", () => {
  assert.equal(newsSummary("## Events\n**New:** read [the rules](https://gamerhq.app/x)\n- one *two*"), "New: read the rules one two");
  assert.equal(newsSummary("alpha beta gamma", 12), "alpha beta …");
  assert.equal(newsSummary(""), "");
});
