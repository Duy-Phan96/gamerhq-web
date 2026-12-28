import assert from "node:assert/strict";
import test from "node:test";
import { groupsOf, parseDiscoveries } from "../lib/achievement-discoveries.ts";
import { anchorOf, parseCollection, rarityText, shareText } from "../lib/member-achievements.ts";

const common = { name: "Lone Wolf", xp: 25, percent: 12.5 };
const rare = { name: "Example", xp: 50, percent: 0.4 };
const list = { total: 60, hidden: 24, discovered: 2, discoveries: [rare, common], achievements: [] };

test("the list of hidden achievements is checked before use, the rarest first", () => {
  assert.deepEqual(parseDiscoveries({ ...list, discoveries: [{ ...common, emoji: "🐺", description: "How to get it", finders: [{ name: "Nova" }] }, rare] }), list);
  assert.deepEqual(parseDiscoveries({ ...list, discoveries: [null, { ...common, percent: 101 }, { ...common, percent: "1" }, rare, common] }), list);
  for (const body of [null, {}, { ...list, hidden: -1 }, { ...list, discoveries: null }]) assert.equal(parseDiscoveries(body), null);
});

test("the share of members is short and never claims zero for a found one", () => {
  assert.deepEqual([0, 0.04, 0.4, 3.4, 12.5, 100].map(shareText), ["0%", "Less than 0.1%", "0.4%", "3.4%", "12.5%", "100%"]);
  assert.deepEqual([0, 0.04, 17.5].map(rarityText), ["Nobody has it yet", "Less than 0.1% of members have it", "17.5% of members have it"]);
});

test("the own collection has a share only when the bot sends one", () => {
  const item = { name: "Event Regular", unlocked: false };
  const read = (percent?: unknown) => parseCollection({ total: 1, earned: 0, hidden: 0, achievements: [{ ...item, percent }] })?.achievements[0].percent;
  assert.deepEqual([read(4.2), read(0), read(), read("4"), read(-1)], [4.2, 0, undefined, undefined, undefined]);
});

test("open achievements are checked before use and may be missing", () => {
  const open = { name: "Voice Regular", description: "Spend 25 active hours in voice.", category: "Voice", xp: 250, percent: 8.1 };
  const read = (achievements?: unknown) => parseDiscoveries({ ...list, achievements })?.achievements;
  assert.deepEqual(read([open, { ...open, description: null }, null]), [open]);
  assert.deepEqual([read(), read("x")], [[], []]);
});

test("every achievement has an address of its own", () => {
  assert.deepEqual(["Voice Regular", "Hello, Anyone?", "Café 24/7"].map(anchorOf), ["achievement-voice-regular", "achievement-hello-anyone", "achievement-cafe-24-7"]);
});

test("achievements for thanks come last and say once that they give no XP", () => {
  const item = (category: string, xp?: number) => ({ name: category, description: "", category, xp });
  const groups = groupsOf([item("Appreciation", 0), item("Voice", 50), item("Events", 0), item("Events", 25), item("Community")]);
  assert.deepEqual(groups.map(({ title, honor }) => [title, honor]), [["Community", false], ["Events", false], ["Voice", false], ["Say Thanks", true]]);
});
