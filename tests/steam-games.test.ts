import assert from "node:assert/strict";
import test from "node:test";
import { parseCards } from "../lib/member-cards.ts";
import { findSteamGames, refusalStatus } from "../lib/member-profile.ts";
import { audienceOf, startSearch } from "../lib/player-search.ts";
import { publicSiteDecision } from "../lib/public-site.ts";
import { parseSteamGames, searchText } from "../lib/steam-games.ts";

const game = { id: "steam:3722330", name: "Shift", url: "https://store.steampowered.com/app/3722330" };

test("only games with their page on Steam are read", () => {
  assert.deepEqual(parseSteamGames({ games: [{ ...game, extra: 1 }, { ...game, id: "12" }, { ...game, url: "https://evil.example/app/1" }, null] }), [game]);
  assert.equal(parseSteamGames({}), null);
});

test("short texts are not sent, long ones are cut", () => {
  assert.equal(searchText("  ab "), null);
  assert.equal(searchText(null), null);
  assert.equal(searchText(" shift   at  midnight "), "shift at midnight");
  assert.equal(searchText("a".repeat(200))?.length, 80);
});

test("the text reaches the bot encoded, and its reasons come back", async () => {
  const settings = { url: "http://bot.test", secret: "s" };
  let asked = "";
  const fine = (async (url: URL) => { asked = url.href; return new Response(JSON.stringify({ games: [game] })); }) as unknown as typeof fetch;
  assert.deepEqual(await findSteamGames("a&b=c", "token", settings, fine), { ok: true, games: [game] });
  assert.equal(asked, "http://bot.test/public/v1/me/steam-games?search=a%26b%3Dc");
  const down = (async () => new Response(JSON.stringify({ code: "steam_unavailable" }), { status: 503 })) as typeof fetch;
  assert.deepEqual(await findSteamGames("shift", "token", settings, down), { ok: false, code: "steam_unavailable" });
  assert.equal(refusalStatus("no_game"), 409);
});

test("a search for a Steam game never claims that phones get a message", () => {
  const choice = { id: game.id, name: game.name, discord: true };
  assert.deepEqual(startSearch({ alerts: true }, choice, 2), { game: game.id, hours: 2, discord: true });
  const lines = audienceOf({ alerts: true }, choice);
  assert.equal(lines.length, 2);
  assert.match(lines[1], /#gaming-chat.*Other Games/);
  assert.equal(audienceOf({ alerts: true }, { ...choice, discord: false }).length, 1);
});

test("an older bot offers no Steam games, and only Steam pages are linked", () => {
  const until = "2027-01-08T19:00:00Z";
  const list = { visible: true, cards: [], looking: { game: "Shift", until, url: game.url } };
  assert.equal(parseCards(list)!.steam, null);
  assert.deepEqual(parseCards({ ...list, steam: { discord: true } })!.steam, { discord: true });
  assert.deepEqual(parseCards(list)!.looking, { game: "Shift", until, url: game.url });
  assert.deepEqual(parseCards({ ...list, looking: { game: "Shift", until, url: "https://evil.example" } })!.looking, { game: "Shift", until });
});

test("the address is open to signed-in members only for reading", () => {
  assert.equal(publicSiteDecision("GET", "/api/me/steam-games", true, true), "allow");
  assert.equal(publicSiteDecision("PUT", "/api/me/steam-games", true, true), "method-not-allowed");
  assert.equal(publicSiteDecision("GET", "/api/me/steam-games", true, false), "not-found");
});
