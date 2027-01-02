import assert from "node:assert/strict";
import test from "node:test";
import { choicesOf, filterCards, nowFirst, parseCard, parseCards, PHONE_MESSAGES, type Card } from "../lib/member-cards.ts";
import { getMemberCard, getMemberCards, saveSection } from "../lib/member-profile.ts";
import { publicSiteDecision } from "../lib/public-site.ts";

const summary = { id: "7001", name: "Nova", rank: "Gold", games: ["Arena", "Minecraft"], platforms: ["PC"], lookingFor: "Mates", now: null };
const luna = { id: "7002", name: "Luna", rank: null, games: ["Minecraft"], platforms: [], lookingFor: "", now: { game: "Minecraft", until: "2026-12-23T20:00:00Z" } };
const list = { visible: true, own: "7001", alerts: null, steam: null, looking: null, games: [{ id: "1", name: "Arena", discord: false }], cards: [summary, luna] };
const card: Card = {
  ...summary, about: "Hi", interests: "", since: "2026-12-01T00:00:00Z", level: 7,
  achievements: [{ name: "First Steps", times: 1 }], url: "https://discord.com/channels/1/2/7001",
};
const settings = { url: "http://bot:8081", secret: "s".repeat(32) };
const answer = (status: number, json: unknown) => (async () => new Response(JSON.stringify(json), { status })) as typeof fetch;

test("the bot's cards are checked before use", async () => {
  assert.deepEqual(parseCards(list), list);
  assert.deepEqual(parseCards({ ...list, own: 7, cards: [{ ...luna, id: "../x" }, null, luna] }), { visible: true, own: null, alerts: null, steam: null, looking: null, games: list.games, cards: [luna] });
  // A bot with a key for Google offers messages to phones, but the website keeps them off until they work on Production.
  assert.equal(parseCards({ ...list, alerts: true })!.alerts, PHONE_MESSAGES ? true : null);
  assert.equal(parseCards({ cards: [] }), null);
  assert.deepEqual(parseCard(card), card);
  assert.equal(parseCard({ ...card, url: "https://evil.example/channels/1/2/3" }), null);
  assert.equal(parseCard({ ...card, level: undefined })?.level, null);
  assert.deepEqual(await getMemberCards("t", settings, answer(200, list)), { state: "ok", list });
  assert.deepEqual(await getMemberCard("7001", "t", settings, answer(404, { code: "gone" })), { state: "refused", code: "gone" });
});

test("a card address can only name a card", async () => {
  const never = (async () => { throw new Error("must not be called"); }) as typeof fetch;
  assert.deepEqual(await getMemberCard("../profile", "t", settings, never), { state: "refused", code: "gone" });
  assert.equal(publicSiteDecision("GET", "/me/members/7001", true, true), "allow");
  assert.equal(publicSiteDecision("POST", "/me/members/7001", true, true), "method-not-allowed");
  for (const path of ["/me/members/x", "/me/members/7001/x", "/api/me/members"]) {
    assert.equal(publicSiteDecision("GET", path, true, true), "not-found");
  }
  assert.equal(publicSiteDecision("GET", "/me/members", true, false), "not-found");
  assert.equal(publicSiteDecision("PUT", "/api/me/card", true, true), "allow");
  assert.equal((await saveSection("card", '{"visible":false}', "t", settings, answer(200, { saved: true }))).ok, true);
});

test("members are found by name, game and platform", () => {
  const names = (filter: object) => filterCards(list.cards, { name: "", game: "", platform: "", ...filter }).map((item) => item.name);
  assert.deepEqual(names({}), ["Nova", "Luna"]);
  assert.deepEqual(names({ name: " LUN" }), ["Luna"]);
  assert.deepEqual(names({ game: "Minecraft", platform: "PC" }), ["Nova"]);
  assert.deepEqual(nowFirst(list.cards).map((item) => item.name), ["Luna", "Nova"]);
  assert.equal(publicSiteDecision("PUT", "/api/me/looking", true, true), "allow");
  assert.deepEqual(choicesOf(list.cards, "games"), ["Arena", "Minecraft"]);
});
