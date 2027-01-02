import assert from "node:assert/strict";
import test from "node:test";
import type { CardList } from "../lib/member-cards.ts";
import { alertsChange, audienceOf, searchChange, searchState, startSearch } from "../lib/player-search.ts";
import { publicSiteDecision } from "../lib/public-site.ts";

const arena = { id: "1", name: "Arena", discord: true };
const chess = { id: "2", name: "Chess", discord: false };
const card = { id: "7", name: "Nova", rank: null, games: [], platforms: [], lookingFor: "", now: { game: "Arena", until: "2027-01-08T19:00:00Z" } };
const list: CardList = { visible: true, own: "7", alerts: true, steam: null, looking: null, games: [arena, chess], cards: [card] };
const change = (body: Record<string, unknown> | null, part: Partial<CardList> = {}) => {
  const result = searchChange({ ...list, ...part }, body);
  return "code" in result ? result.code : JSON.parse(result.body);
};

test("the bot tells others only what the member read before", () => {
  assert.deepEqual(startSearch(list, arena, 2), { game: "1", hours: 2, discord: true, informed: true });
  assert.deepEqual(startSearch({ alerts: false }, chess, 2), { game: "2", hours: 2 });
  assert.equal(audienceOf(list, arena).length, 3);
  assert.equal(audienceOf({ alerts: null }, chess).length, 1);
  assert.match(audienceOf({ alerts: false }, arena)[1], /Arena channel/);
});

test("the app sees its own search and why it cannot start one", () => {
  assert.deepEqual(searchState(list), { games: [arena, chess], hours: [1, 2, 4], now: card.now, card: "shown", inDiscord: true });
  const hidden = searchState({ ...list, visible: false, cards: [], looking: card.now });
  assert.deepEqual([hidden.card, hidden.now], ["hidden", card.now]);
  assert.deepEqual(searchState({ ...list, own: null, games: [chess] }), { games: [chess], hours: [1, 2, 4], now: null, card: "missing", inDiscord: false });
});

test("a search from the app is checked, and without `informed` it stays silent", () => {
  assert.deepEqual(change({ game: "1", hours: 4, informed: true }), { game: "1", hours: 4, discord: true, informed: true });
  assert.deepEqual(change({ game: "1", hours: 4 }), { game: "1", hours: 4 });
  assert.deepEqual(change({ game: "1", hours: 4, informed: "yes", extra: 1 }), { game: "1", hours: 4 });
  assert.deepEqual(change({ game: null, hours: null }, { visible: false }), { game: null, hours: null });
  for (const body of [null, {}, { game: "1", hours: 3 }, { game: 1, hours: 1 }, { game: null, hours: 1 }]) assert.equal(change(body), "invalid");
  assert.equal(change({ game: "1", hours: 1 }, { visible: false }), "no_card");
  assert.equal(change({ game: "9", hours: 1 }), "changed");
});

test("a phone address reaches the bot whatever service it belongs to", () => {
  const phone = { token: "ExponentPushToken[abc-_123]", on: true, language: "de", platform: "android" };
  assert.deepEqual(JSON.parse(alertsChange({ ...phone, extra: 1 })!), phone);
  assert.equal(JSON.parse(alertsChange({ ...phone, token: "dQw4:APA91b_x-y" })!).token, "dQw4:APA91b_x-y");
  assert.equal(JSON.parse(alertsChange({ ...phone, language: "xx" })!).language, "en");
  for (const part of [{ token: "" }, { token: "a b" }, { token: "a".repeat(2001) }, { on: "true" }, { platform: undefined }, { language: null }]) assert.equal(alertsChange({ ...phone, ...part }), null);
});

test("the routes exist only for the app", () => {
  assert.equal(publicSiteDecision("PUT", "/api/app/v1/me/looking", true, true, true), "allow");
  assert.equal(publicSiteDecision("GET", "/api/app/v1/me/looking-alerts", true, true, true), "method-not-allowed");
  assert.equal(publicSiteDecision("PUT", "/api/me/looking-alerts", true, true), "not-found");
});
