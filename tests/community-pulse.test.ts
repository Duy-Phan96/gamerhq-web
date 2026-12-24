import assert from "node:assert/strict";
import test from "node:test";
import { parsePulse } from "../lib/community-pulse.ts";

const pulse = { days: 7, voiceHours: 36, achievements: 14, events: 2, games: [{ name: "Minecraft", players: 17 }] };

test("the community totals are checked before use", () => {
  assert.deepEqual(parsePulse(pulse), pulse);
  assert.deepEqual(parsePulse({ ...pulse, games: [...pulse.games, { name: "Rust", players: 0 }, { name: 1, players: 2 }, null] }), pulse);
  for (const body of [null, {}, { ...pulse, days: 0 }, { ...pulse, achievements: null }, { ...pulse, games: null }]) assert.equal(parsePulse(body), null);
});

test("a total the bot cannot tell stays unknown, not zero", () => {
  assert.deepEqual(parsePulse({ ...pulse, voiceHours: null, events: null }), { ...pulse, voiceHours: null, events: null });
});
