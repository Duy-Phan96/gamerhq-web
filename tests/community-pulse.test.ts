import assert from "node:assert/strict";
import test from "node:test";
import { busyFacts, parsePulse } from "../lib/community-pulse.ts";

const pulse = { days: 7, voiceHours: 36, achievements: 14, events: 2, games: [{ name: "Minecraft", players: 17 }] };

test("the community totals are checked before use", () => {
  assert.deepEqual(parsePulse(pulse), pulse);
  assert.deepEqual(parsePulse({ ...pulse, games: [...pulse.games, { name: "Rust", players: 0 }, { name: 1, players: 2 }, null] }), pulse);
  for (const body of [null, {}, { ...pulse, days: 0 }, { ...pulse, achievements: null }, { ...pulse, games: null }]) assert.equal(parsePulse(body), null);
});

test("a total the bot cannot tell stays unknown, not zero", () => {
  assert.deepEqual(parsePulse({ ...pulse, voiceHours: null, events: null }), { ...pulse, voiceHours: null, events: null });
});

test("the home page shows the totals only once a week has enough to tell", () => {
  assert.deepEqual(busyFacts({ ...pulse, voiceHours: 15, achievements: 12, events: 1 }), []);
  assert.deepEqual(busyFacts({ ...pulse, voiceHours: 86, achievements: 12, events: 1 }), []);
  assert.deepEqual(busyFacts({ ...pulse, voiceHours: 86, achievements: 41, events: null }).map(({ key }) => key), ["voice", "achievements"]);
});
