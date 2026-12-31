import assert from "node:assert/strict";
import test from "node:test";
import { rankOf, ranks, xpForLevel } from "../lib/ranks.ts";

test("XP per level matches the table in the bot's progression.md", () => {
  assert.deepEqual([1, 2, 5, 10, 20, 35, 50, 75, 100].map(xpForLevel), [0, 100, 550, 1_800, 6_175, 17_425, 34_300, 74_925, 131_175]);
});

test("ranks follow each other without a gap", () => {
  ranks.slice(1).forEach((rank, i) => assert.equal(ranks[i].lastLevel, rank.level - 1));
  assert.equal(ranks.at(-1)?.lastLevel, null);
});

test("a step lights its windows, an unknown rank has no badge", () => {
  assert.equal(rankOf("Gold IV")?.lit, 1);
  assert.equal(rankOf("Gold I")?.lit, 4);
  assert.deepEqual([rankOf("Legend")?.rank.name, rankOf("Legend")?.lit], ["Legend", 0]);
  assert.equal(rankOf("Member"), null);
  assert.equal(rankOf(null), null);
});

test("each rank shows what it adds, like services/rank_perks.py in the bot", () => {
  const of = (name: string) => ranks.find((rank) => rank.name === name)?.benefits.join("\n") ?? "";
  assert.match(of("Silver"), /one at a time/);
  assert.match(of("Gold"), /Host 2 events[^]*twice an hour/);
  assert.match(of("Platinum"), /Host 3 events[^]*boss/);
  assert.match(of("Diamond"), /own monster/);
  assert.match(of("Master"), /colour and title/);
  assert.doesNotMatch(of("Bronze"), /event|ranks below/);
  assert.doesNotMatch(of("Legend"), /Top 100/); // the list is frozen (owner 2026-12-30)
});
