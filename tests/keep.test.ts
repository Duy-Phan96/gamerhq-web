import assert from "node:assert/strict";
import test from "node:test";
import { keeper } from "../lib/keep.ts";

test("finished work is shared, for a while only", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const keep = keeper<number>(1_000, 5);
  let made = 0;
  const make = async () => (made += 1);
  assert.deepEqual(await Promise.all([keep("a", make), keep("a", make)]), [1, 1]);
  assert.equal(await keep("b", make), 2);
  t.mock.timers.tick(999);
  assert.equal(await keep("a", make), 1);
  t.mock.timers.tick(1);
  assert.equal(await keep("a", make), 3);
});

test("a failure is not kept", async () => {
  const keep = keeper<string>(1_000, 5);
  await assert.rejects(keep("a", async () => { throw new Error("no"); }));
  assert.equal(await keep("a", async () => "yes"), "yes");
});

test("the oldest goes when there are too many", async () => {
  const keep = keeper<string>(1_000, 2);
  for (const key of ["a", "b", "c"]) await keep(key, async () => `first ${key}`);
  assert.equal(await keep("c", async () => "again"), "first c");
  assert.equal(await keep("a", async () => "again"), "again");
});
