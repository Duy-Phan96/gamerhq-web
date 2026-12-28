import assert from "node:assert/strict";
import test from "node:test";
import { describedGames, gameInfo, KINDS } from "../lib/game-info.ts";
import { gameHref } from "../lib/game-pages.ts";

test("every described game has known kinds and a safe link", () => {
  for (const name of describedGames) {
    const { kinds, link } = gameInfo(name);
    assert.ok(kinds.length && kinds.every((kind) => KINDS.includes(kind)), name);
    assert.equal(new URL(link!.url).protocol, "https:", name);
    assert.equal(link!.label === "Steam", link!.url.startsWith("https://store.steampowered.com/"), name);
  }
});

test("every kind in the filter finds a game", () => {
  for (const kind of KINDS) assert.ok(describedGames.some((name) => gameInfo(name).kinds.includes(kind)), kind);
});

test("a game the website does not know shows the kinds of the bot's tags and no link", () => {
  assert.deepEqual(gameInfo("Brand New Game", ["RTS", "Co-op", "Indie"]), { kinds: ["Strategy"], coop: true, link: null });
});

test("a click on a game leads to its page, or to the list with only this game", () => {
  const games = [{ name: "Minecraft", tags: [], community: { players: 18, platforms: [], alsoPlay: [] } }, { name: "Baldur's Gate 3", tags: [] }];
  assert.equal(gameHref("Minecraft", games), "/games/minecraft");
  assert.equal(gameHref("Baldur's Gate 3", games), "/games?q=Baldur's%20Gate%203");
});
