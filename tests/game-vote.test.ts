import assert from "node:assert/strict";
import test from "node:test";
import { parseVote, standings } from "../lib/game-vote.ts";
import { isSection } from "../lib/member-profile.ts";
import { publicSiteDecision } from "../lib/public-site.ts";

const body = {
  endsAt: "2026-12-27T23:00:00Z", own: "2", last: { games: ["Tetris"], votes: 3 },
  games: [{ id: "1", name: "B", votes: 1 }, { id: "2", name: "A", votes: 1 }, { id: "3", name: "C", votes: 0 }, { id: "4", name: "D", votes: 5 }],
};

test("the vote is checked before use", () => {
  assert.deepEqual(parseVote(body), body);
  assert.equal(parseVote({ ...body, endsAt: "soon" }), null);
  assert.equal(parseVote({ ...body, last: { games: [], votes: 0 } })?.last, null);
  assert.deepEqual(parseVote({ ...body, games: [{ id: 1, name: "B", votes: 1 }, null] })?.games, []);
});

test("only games with votes are ranked", () => {
  assert.deepEqual(standings(body.games).map((game) => game.name), ["D", "A", "B"]);
});

test("voting needs the member features", () => {
  assert.ok(isSection("vote"));
  assert.equal(publicSiteDecision("GET", "/me/vote", true), "not-found");
  assert.equal(publicSiteDecision("GET", "/me/vote", true, true), "allow");
  assert.equal(publicSiteDecision("PUT", "/api/me/vote", true, true), "allow");
});
