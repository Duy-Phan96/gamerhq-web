import assert from "node:assert/strict";
import test from "node:test";
import { coverStore } from "../lib/cover-store.ts";
import { ASKED, coverIds, coverOf, noCover, NOT_ALLOWED } from "../lib/game-covers.ts";
import covers from "../lib/game-covers.json" with { type: "json" };
import { describedGames } from "../lib/game-info.ts";

const IDS = new Set(["co1abc"]);
const picture = (type = "image/jpeg", status = 200, size = 3) => new Response(new Uint8Array(size), { status, headers: { "content-type": type } });

test("games whose publishers want a written yes first have no cover", () => {
  for (const name of [
    "League of Legends", "Valorant", "Teamfight Tactics", "Baldur's Gate 3", "baldur's gate 3", "ARMORED CORE VI: Fires of Rubicon", "Elden Ring",
    "Fallout 76", "Formula 1", "Starfield", "The Elder Scrolls Online", "Warframe", "Wuthering Waves",
    "Warhammer 40,000", "Vermintide 2", "Total War: Warhammer III", "Roblox", "BeamNG.drive", "PUBG: Battlegrounds", "Hunt: Showdown 1896", "Tekken 8",
    "Genshin Impact", "Honkai: Star Rail", "Zenless Zone Zero", "Star Citizen", "RuneScape", "SCUM", "Path of Exile 2",
    "Monster Hunter Wilds",
  ]) assert.equal(coverOf(name), null, name);
  assert.equal(coverOf(undefined), null);
  assert.ok(coverIds.size > 100);
  for (const id of coverIds) assert.match(id, /^[a-z0-9]+$/);
});

test("a cover is fetched once and only for our own list", async () => {
  const asked: string[] = [];
  const get = coverStore(IDS, async (url) => { asked.push(String(url)); return picture(); });
  const [first, second] = await Promise.all([get("big", "co1abc"), get("big", "co1abc")]);
  assert.equal(first!.type, "image/jpeg");
  assert.equal(second!.body.byteLength, 3);
  assert.deepEqual(asked, ["https://images.igdb.com/igdb/image/upload/t_cover_big/co1abc.jpg"]);
  for (const [size, id] of [["big", "co9zzz"], ["huge", "co1abc"], ["constructor", "co1abc"], ["big", "../co1abc"]]) assert.equal(await get(size, id), null);
  assert.equal(asked.length, 1);
});

test("a failed or strange answer is not kept", async () => {
  const answers = [picture("text/html"), picture("image/svg+xml"), picture("image/jpeg", 404), picture("image/jpeg", 200, 400_000), picture()];
  const get = coverStore(IDS, async () => answers.shift()!);
  for (let i = 0; i < 4; i += 1) await assert.rejects(get("small", "co1abc"));
  assert.ok(await get("small", "co1abc"));
});

test("every cover belongs to a game of ours", () => {
  const games = new Set(describedGames.map((name) => name.toLowerCase()));
  for (const name of Object.keys(covers)) assert.ok(games.has(name.toLowerCase()), name);
});

test("a game without a cover says why", () => {
  assert.equal(noCover("Minecraft"), null);
  assert.equal(noCover("valorant"), "Cover not shown: waiting for the publisher's permission");
  assert.equal(noCover("Roblox"), "Cover not shown: the publisher's rules do not allow it");
  assert.equal(noCover("A new game"), "No cover yet");
  const games = new Set(describedGames);
  for (const name of [...ASKED, ...NOT_ALLOWED]) {
    assert.ok(games.has(name), name);
    assert.equal(coverOf(name), null, name);
  }
});
