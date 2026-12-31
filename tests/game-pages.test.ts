import assert from "node:assert/strict";
import test from "node:test";
import { describedGames } from "../lib/game-info.ts";
import { findGame, gameHref, slugOf } from "../lib/game-pages.ts";
import { gameText } from "../lib/game-texts.ts";
import { parseGames } from "../lib/public-data.ts";

const game = (name: string) => ({ name, tags: [] });

test("every game of the list has a page, whatever the number of members", () => {
  assert.equal(findGame("baldur-s-gate-3", [game("Rust"), game("Baldur's Gate 3")])?.name, "Baldur's Gate 3");
  assert.equal(findGame("brand-new-game", [game("Brand New Game")])?.name, "Brand New Game");
  assert.equal(findGame("no-such-game", [game("Rust")]), undefined);
});

test("a game we describe keeps its page while the list of the bot is missing", () => {
  assert.equal(findGame("call-of-duty", [game("Rust")])?.name, "Call of Duty");
});

test("a click on a game leads to its page, or to the list when we do not have it", () => {
  assert.equal(gameHref("Baldur's Gate 3", [game("Baldur's Gate 3")]), "/games/baldur-s-gate-3");
  assert.equal(gameHref("Baldur's Gate 3", []), "/games?q=Baldur's%20Gate%203");
});

test("addresses are readable and no two games have the same one", async () => {
  assert.equal(slugOf("Baldur's Gate 3"), "baldur-s-gate-3");
  assert.equal(slugOf("Pokémon GO"), "pokemon-go");
  const { default: library } = await import("../lib/game-library.json", { with: { type: "json" } });
  const names = [...new Set([...library.map(({ name }) => name), ...describedGames])];
  assert.equal(new Set(names.map(slugOf)).size, names.length);
});

test("every described game has a text of its own", () => {
  const texts = describedGames.map((name) => {
    const text = gameText(name);
    assert.ok(text && text.about.length > 40 && text.together.length > 60, name);
    assert.ok(text.together.length < 175, `${name}: too long for a search result`);
    return [text.about, text.together];
  }).flat();
  assert.equal(new Set(texts).size, texts.length);
  assert.equal(gameText("Brand New Game"), null);
});

test("an older bot sends no numbers, and wrong ones are ignored", () => {
  assert.deepEqual(parseGames({ games: [game("Rust"), { ...game("Valheim"), players: "many" }, { ...game("Raft"), players: 12 }] }), [game("Rust"), game("Valheim"), { ...game("Raft"), players: 12 }]);
});
