import assert from "node:assert/strict";
import test from "node:test";
import { parseInline, parseNewsText } from "../lib/news-text.ts";
import { parseNews } from "../lib/public-data.ts";

const text = (value: string) => ({ kind: "text", text: value });

test("announcement Markdown becomes headings, paragraphs and lists", () => {
  assert.deepEqual(parseNewsText("## Events\n**New:** read #faq\nand more\n\n- one\n• two\n> quote"), [
    { kind: "heading", parts: [text("Events")] },
    { kind: "paragraph", lines: [[{ kind: "bold", parts: [text("New:")] }, text(" read #faq")], [text("and more")]] },
    { kind: "list", lines: [[text("one")], [text("two")]] },
    { kind: "paragraph", lines: [[text("quote")]] },
  ]);
  assert.deepEqual(parseNewsText(""), []);
  assert.deepEqual(parseNewsText("{event-announcements}, {a b}"), [{ kind: "paragraph", lines: [[text("#event-announcements, {a b}")]] }]);
});

test("only https links become links, everything else stays text", () => {
  assert.deepEqual(parseInline("[Vote](https://gamerhq.app/vote) or https://www.gamerhq.app/."), [
    { kind: "link", text: "Vote", href: "https://gamerhq.app/vote" }, text(" or "),
    { kind: "link", text: "gamerhq.app", href: "https://www.gamerhq.app/" }, text("."),
  ]);
  assert.deepEqual(parseInline("[x](javascript:alert)"), [text("x")]);
  assert.deepEqual(parseInline("<script>alert(1)</script>"), [text("<script>alert(1)</script>")]);
  assert.deepEqual(parseInline("\\*no\\*"), [text("*"), text("no"), text("*")]);
  assert.deepEqual(parseInline("`#a_b_c` 2 * 3 * 4"), [{ kind: "code", text: "#a_b_c" }, text(" 2 * 3 * 4")]);
});

test("news without a title, text or date are left out", () => {
  const item = { id: "release-1", title: "🎮 GamerHQ update", text: "Hi", publishedAt: "2026-12-24T19:00:00Z", editedAt: null };
  assert.deepEqual(parseNews({ news: [item, { ...item, publishedAt: "x" }, { ...item, title: null }, null] }),
    [{ id: "release-1", title: "GamerHQ update", text: "Hi", publishedAt: item.publishedAt }]);
  assert.equal(parseNews({}), null);
});
