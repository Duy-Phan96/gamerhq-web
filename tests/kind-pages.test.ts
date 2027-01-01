import assert from "node:assert/strict";
import test from "node:test";
import { describedGames, gameInfo } from "../lib/game-info.ts";
import { slugOf } from "../lib/game-pages.ts";
import { gamesOfKind, KIND_PAGES, kindPages } from "../lib/kind-pages.ts";

const games = describedGames.map((name) => ({ name, tags: [] }));

test("every kind with a page has enough games, a text of its own and first games of that kind", () => {
  assert.deepEqual(kindPages(games), KIND_PAGES);
  const texts = KIND_PAGES.flatMap(({ intro, tips, first }) => [intro, ...tips.flat(), ...first.map(([, why]) => why)]);
  assert.equal(new Set(texts).size, texts.length);
  for (const page of KIND_PAGES) {
    const names = gamesOfKind(page, games).map(({ name }) => name);
    for (const [name] of page.first) assert.ok(names.includes(name), `${name} is not in ${page.kind}`);
    assert.equal(page.slug, slugOf(page.kind));
    assert.ok(page.intro.length > 120 && page.intro.length < 240, page.slug);
  }
});

test("co-op and kinds choose the right games, and a kind with too few has no page", () => {
  const coop = KIND_PAGES.find(({ slug }) => slug === "co-op")!;
  assert.ok(gamesOfKind(coop, games).every(({ name }) => gameInfo(name).coop));
  assert.deepEqual(kindPages(games.slice(0, 2)), []);
});

test("no game takes the address of the kinds", () => {
  assert.ok(!describedGames.some((name) => slugOf(name) === "kind"));
});
