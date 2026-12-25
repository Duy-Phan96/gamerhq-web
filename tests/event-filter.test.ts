import assert from "node:assert/strict";
import test from "node:test";
import { choicesOf, filterEvents, NO_FILTER, someFull, validFilter } from "../lib/event-filter.ts";

const event = (id: number, part: object) => ({ id, game: null as string | null, languages: [] as string[], official: false, streamer: false, players: 1, capacity: null as number | null, ...part });
const events = [
  event(0, { game: "Minecraft", languages: ["de"], official: true, players: 8, capacity: 8 }),
  event(1, { game: "minecraft ", languages: ["en", "de"], players: 3, capacity: 8 }),
  event(2, { game: "Rust", streamer: true, official: true }),
  event(3, { languages: ["vi"] }),
];
const ids = (part: object) => filterEvents(events, { ...NO_FILTER, ...part }).map(({ id }) => id);

test("events are filtered by every choice at once", () => {
  assert.deepEqual(ids({}), [0, 1, 2, 3]);
  assert.deepEqual(ids({ game: "minecraft" }), [0, 1]);
  assert.deepEqual(ids({ language: "de" }), [0, 1]);
  assert.deepEqual(ids({ kind: "official" }), [0]);
  assert.deepEqual(ids({ kind: "streamer" }), [2]);
  assert.deepEqual(ids({ free: true }), [1, 2, 3]);
  assert.deepEqual(ids({ game: "minecraft", language: "de", free: true }), [1]);
});

test("an event without a language counts as English", () => {
  assert.deepEqual(ids({ language: "en" }), [1, 2]);
});

test("choices name each game once, English first, and are left out when they change nothing", () => {
  assert.deepEqual(choicesOf(events, "game").map(({ value }) => value), ["minecraft", "rust"]);
  assert.deepEqual(choicesOf(events, "language").map(({ label }) => label), ["English", "German", "Vietnamese"]);
  assert.deepEqual(choicesOf(events, "kind").map(({ value }) => value), ["official", "streamer", "community"]);
  for (const field of ["game", "language", "host", "player", "kind"] as const) assert.deepEqual(choicesOf([events[3]], field), []);
  const sameTeam = [1, 2].map((id) => event(id, { playerNames: ["Kim", "Nova"], languages: ["en", "de"] }));
  assert.deepEqual([choicesOf(sameTeam, "player"), choicesOf(sameTeam, "language")], [[], []]);
  assert.equal(someFull(events), true);
  assert.equal(someFull([events[0]]), false);
});

test("a choice that no event offers any more is dropped", () => {
  const filter = { game: "rust", language: "de", host: "", player: "", kind: "", free: true };
  assert.deepEqual(validFilter(events, filter), filter);
  assert.deepEqual(validFilter(events.slice(0, 2), filter), { ...filter, game: "" });
});

test("members filter by host and player, the public calendar has no names", () => {
  assert.deepEqual(choicesOf(events, "host"), []);
  const named = [event(0, { hosts: ["Nova"], playerNames: ["Kim", "Nova"] }), event(1, { hosts: ["Kim", "Mia"], playerNames: ["Kim"] }), event(2, {})];
  assert.deepEqual(choicesOf(named, "host").map(({ value }) => value), ["Kim", "Mia", "Nova"]);
  assert.deepEqual(filterEvents(named, { ...NO_FILTER, host: "Mia" }).map(({ id }) => id), [1]);
  assert.deepEqual(filterEvents(named, { ...NO_FILTER, player: "Kim" }).map(({ id }) => id), [0, 1]);
});
