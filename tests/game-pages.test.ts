import assert from "node:assert/strict";
import test from "node:test";
import { gamesWithPage, slugOf } from "../lib/game-pages.ts";
import { parseGames } from "../lib/public-data.ts";

const game = (name: string, players: number) => ({ name, tags: [], community: { players, platforms: [{ name: "PC", players: 3 }, { name: "Xbox", players: 2 }], alsoPlay: [] } });

test("only games with enough members get a page, and small groups stay private", () => {
  const pages = gamesWithPage([game("Rust", 10), game("Minecraft", 18), game("Valheim", 9), { name: "Terraria", tags: [] }]);
  assert.deepEqual(pages.map(({ slug }) => slug), ["minecraft", "rust"]);
  assert.deepEqual(pages[0].platforms, [{ name: "PC", players: 3 }]);
});

test("an existing page stays reachable when a member or two leave", () => {
  assert.deepEqual(gamesWithPage([game("Rust", 8), game("Valheim", 7)], true).map(({ slug }) => slug), ["rust"]);
});

test("addresses are readable and the built-in library has no two games with the same one", async () => {
  assert.equal(slugOf("Baldur's Gate 3"), "baldur-s-gate-3");
  assert.equal(slugOf("Pokémon GO"), "pokemon-go");
  const { default: library } = await import("../lib/game-library.json", { with: { type: "json" } });
  assert.equal(new Set(library.map(({ name }) => slugOf(name))).size, library.length);
});

test("an older bot sends no numbers, and wrong ones are ignored", () => {
  assert.deepEqual(parseGames({ games: [{ name: "Rust", tags: [] }, { name: "Valheim", tags: [], players: "many" }] }), [{ name: "Rust", tags: [] }, { name: "Valheim", tags: [] }]);
  assert.deepEqual(parseGames({ games: [{ name: "Rust", tags: [], players: 12, platforms: [{ name: "PC", players: 9 }, null, { name: "Xbox" }] }] })?.[0].community,
    { players: 12, platforms: [{ name: "PC", players: 9 }], alsoPlay: [] });
});
