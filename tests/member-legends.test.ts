import assert from "node:assert/strict";
import test from "node:test";
import { legendsLine, parseLegends } from "../lib/member-legends.ts";

const body = {
  rank: { name: "Legend", level: 100 }, level: 100, place: 2,
  entries: [{ place: 1, name: null, level: 104, isMe: false }, { place: 2, name: "Me", level: 100, isMe: true }],
};

test("the Top 100 Legends keep only valid rows and nothing else", () => {
  assert.deepEqual(parseLegends({ ...body, entries: [{ ...body.entries[0], xp: 5 }, body.entries[1], null, { place: "3" }] }),
    { rank: body.rank, place: 2, entries: body.entries });
  assert.deepEqual(parseLegends({ rank: null, place: null, entries: [] }), { rank: null, place: null, entries: [] });
  assert.equal(parseLegends({}), null);
});

test("one sentence tells members where they stand", () => {
  assert.equal(legendsLine(parseLegends(body)!), "You are number 2 of the Top 100 Legends.");
  assert.equal(legendsLine(parseLegends({ ...body, place: null })!), "Reach Legend at level 100 to join the list.");
  assert.equal(legendsLine(parseLegends({ ...body, place: null, entries: [] })!), "Reach Legend at level 100 to be the first on the list.");
  assert.equal(legendsLine({ rank: null, place: null, entries: [] }), "Reach the highest rank to be the first on the list.");
});
